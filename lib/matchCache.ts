import {
  buildMatchData,
  fetchEvents,
  fetchFixture,
  fetchLineups,
  fetchStatistics,
  type MatchData,
  type RawEvent,
  type RawFixture,
  type RawLineup,
  type RawStatistic,
} from "@/lib/apiFootball";

export type MatchBlock = "score" | "stats" | "lineups" | "compo" | "terrain" | "full";
export type CacheState = "HIT" | "MISS" | "STALE" | "MOCK";
export type Dataset = "fixture" | "events" | "statistics" | "lineups";

type CacheSource = "cache" | "api" | "mock";

type CacheEntry<T> = {
  data: T;
  updatedAt: number;
  expiresAt: number;
  source: CacheSource;
  history: Array<{ data: T; updatedAt: number }>;
};

type DatasetResult<T> = {
  data: T;
  state: Exclude<CacheState, "MOCK">;
  upstreamCalls: number;
  updatedAt: number;
};

export type CachedMatchResult = {
  data: MatchData;
  cacheState: CacheState;
  upstreamCalls: number;
  snapshotAgeSeconds: number;
};

const TTL = {
  fixtureLive: 30_000,
  fixtureNotStarted: 120_000,
  fixtureFinished: 60 * 60_000,

  statisticsLive: 30_000,
  statisticsNotStarted: 5 * 60_000,
  statisticsFinished: 60 * 60_000,

  eventsLive: 30_000,
  eventsNotStarted: 5 * 60_000,
  eventsFinished: 60 * 60_000,

  lineupsLive: 5 * 60_000,
  lineupsNotStarted: 5 * 60_000,
  lineupsFinished: 60 * 60_000,
};

const LIVE_STATUSES = new Set(["1H", "2H", "HT", "ET", "BT", "P", "LIVE"]);
const FINISHED_STATUSES = new Set(["FT", "AET", "PEN"]);

type GlobalMatchCache = Map<string, CacheEntry<unknown>>;
type GlobalInflight = Map<string, Promise<DatasetResult<unknown>>>;

declare global {
  // eslint-disable-next-line no-var
  var __MATCH_CACHE__: GlobalMatchCache | undefined;
  // eslint-disable-next-line no-var
  var __MATCH_INFLIGHT__: GlobalInflight | undefined;
}

const matchCache: GlobalMatchCache =
  globalThis.__MATCH_CACHE__ ?? (globalThis.__MATCH_CACHE__ = new Map());
const inflight: GlobalInflight =
  globalThis.__MATCH_INFLIGHT__ ?? (globalThis.__MATCH_INFLIGHT__ = new Map());

export async function getCachedMatch(
  fixtureId: number,
  block: MatchBlock
): Promise<CachedMatchResult> {
  const fixture = await getDataset<RawFixture>(
    fixtureId,
    "fixture",
    () => fetchFixture(fixtureId),
    fixtureTtl
  );

  const datasets = datasetsForBlock(block);
  const status = fixture.data?.fixture?.status?.short ?? "LIVE";

  const [events, statistics, lineups] = await Promise.all([
    datasets.includes("events")
      ? getDataset<RawEvent[]>(fixtureId, "events", () => fetchEvents(fixtureId), () => ttlFor("events", status))
      : emptyDataset<RawEvent[]>([]),
    datasets.includes("statistics")
      ? getDataset<RawStatistic[]>(
          fixtureId,
          "statistics",
          () => fetchStatistics(fixtureId),
          () => ttlFor("statistics", status)
        )
      : emptyDataset<RawStatistic[]>([]),
    datasets.includes("lineups")
      ? getDataset<RawLineup[]>(
          fixtureId,
          "lineups",
          () => fetchLineups(fixtureId),
          () => ttlFor("lineups", status)
        )
      : emptyDataset<RawLineup[]>([]),
  ]);

  const data = buildMatchData(
    fixtureId,
    fixture.data,
    events.data,
    statistics.data,
    lineups.data,
    new Date(fixture.updatedAt).toISOString()
  );
  const states = [fixture.state, events.state, statistics.state, lineups.state];

  return {
    data,
    cacheState: aggregateState(states),
    upstreamCalls:
      fixture.upstreamCalls + events.upstreamCalls + statistics.upstreamCalls + lineups.upstreamCalls,
    snapshotAgeSeconds: Math.max(0, Math.floor((Date.now() - fixture.updatedAt) / 1000)),
  };
}

function datasetsForBlock(block: MatchBlock): Dataset[] {
  if (block === "score") return ["statistics"];
  if (block === "stats" || block === "terrain") return ["statistics"];
  if (block === "lineups") return ["lineups"];
  if (block === "compo") return ["lineups", "events"];
  return ["events", "statistics", "lineups"];
}

async function getDataset<T>(
  fixtureId: number,
  dataset: Dataset,
  loader: () => Promise<T>,
  ttlForEntry: (data: T) => number
): Promise<DatasetResult<T>> {
  const cacheKey = `${dataset}:${fixtureId}`;
  const now = Date.now();
  const cached = matchCache.get(cacheKey) as CacheEntry<T> | undefined;

  if (cached && cached.expiresAt > now) {
    return {
      data: cached.data,
      state: "HIT",
      upstreamCalls: 0,
      updatedAt: cached.updatedAt,
    };
  }

  const active = inflight.get(cacheKey) as Promise<DatasetResult<T>> | undefined;
  if (active) {
    return active.then((result) => ({
      ...result,
      state: "HIT",
      upstreamCalls: 0,
    }));
  }

  const promise = (async (): Promise<DatasetResult<T>> => {
    try {
      const data = await loader();
      const updatedAt = Date.now();
      const expiresAt = updatedAt + ttlForEntry(data);
      const history = [...(cached?.history ?? []), { data, updatedAt }].filter(
        (item) => item.updatedAt >= updatedAt - 10 * 60_000
      );

      matchCache.set(cacheKey, {
        data,
        updatedAt,
        expiresAt,
        source: "api",
        history,
      });

      return { data, state: "MISS", upstreamCalls: 1, updatedAt };
    } catch (err) {
      if (cached) {
        console.error("[overlay] stale cache utilisé:", cacheKey, err);
        return {
          data: cached.data,
          state: "STALE",
          upstreamCalls: 1,
          updatedAt: cached.updatedAt,
        };
      }
      throw err;
    } finally {
      inflight.delete(cacheKey);
    }
  })();

  inflight.set(cacheKey, promise as Promise<DatasetResult<unknown>>);
  return promise;
}

function emptyDataset<T>(data: T): DatasetResult<T> {
  return {
    data,
    state: "HIT",
    upstreamCalls: 0,
    updatedAt: Date.now(),
  };
}

function fixtureTtl(fixture: RawFixture): number {
  return ttlFor("fixture", fixture?.fixture?.status?.short ?? "LIVE");
}

function ttlFor(dataset: Dataset, status: string): number {
  const phase = statusPhase(status);
  if (dataset === "fixture") {
    if (phase === "notStarted") return TTL.fixtureNotStarted;
    if (phase === "finished") return TTL.fixtureFinished;
    return TTL.fixtureLive;
  }
  if (dataset === "statistics") {
    if (phase === "notStarted") return TTL.statisticsNotStarted;
    if (phase === "finished") return TTL.statisticsFinished;
    return TTL.statisticsLive;
  }
  if (dataset === "events") {
    if (phase === "notStarted") return TTL.eventsNotStarted;
    if (phase === "finished") return TTL.eventsFinished;
    return TTL.eventsLive;
  }
  if (phase === "notStarted") return TTL.lineupsNotStarted;
  if (phase === "finished") return TTL.lineupsFinished;
  return TTL.lineupsLive;
}

function statusPhase(status: string): "live" | "notStarted" | "finished" {
  if (status === "NS") return "notStarted";
  if (FINISHED_STATUSES.has(status)) return "finished";
  if (LIVE_STATUSES.has(status)) return "live";
  return "live";
}

function aggregateState(states: Array<Exclude<CacheState, "MOCK">>): Exclude<CacheState, "MOCK"> {
  if (states.includes("MISS")) return "MISS";
  if (states.includes("STALE")) return "STALE";
  return "HIT";
}
