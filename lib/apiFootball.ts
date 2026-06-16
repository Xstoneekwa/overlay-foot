// lib/apiFootball.ts
// Couche d'accès API-Football (API-SPORTS v3).
// Tout s'exécute CÔTÉ SERVEUR : la clé n'est jamais envoyée au navigateur OBS.

const BASE = "https://v3.football.api-sports.io";

// ---------- Forme des données renvoyées à l'overlay ----------

export type TeamSide = {
  id: number | null;
  name: string;
  code: string; // 3 lettres (BEL, EGY...) — on n'affiche PAS le logo (image protégée)
  goals: number;
};

export type MatchEvent = {
  minute: number;
  type: string; // "Goal" | "Card" | "subst"
  detail: string;
  team: string;
  player: string;
  assist: string; // Pour subst : nom du joueur sortant (assist.name dans l'API)
};

export type SideStats = {
  possession: number; // en %
  shotsTotal: number;
  shotsOn: number;
};

export type LineupPlayer = {
  number: number | null;
  name: string;
  pos: string; // G, D, M, F...
};

export type SideLineup = {
  formation: string; // "4-2-3-1"
  players: LineupPlayer[];
};

export type MatchData = {
  fixtureId: number;
  status: { short: string; elapsed: number | null }; // 1H / HT / 2H / FT / NS...
  home: TeamSide;
  away: TeamSide;
  league: { id: number; name: string };
  events: MatchEvent[];
  stats: { home: SideStats; away: SideStats };
  lineups: { home: SideLineup; away: SideLineup };
  fetchedAt: string;
  source: "live" | "mock";
};

export type RawFixture = any;
export type RawEvent = any;
export type RawStatistic = any;
export type RawLineup = any;

// ---------- Helpers d'appel ----------

function authHeaders(): HeadersInit {
  const key = process.env.FOOTBALL_API_KEY;
  if (!key) throw new Error("FOOTBALL_API_KEY manquante");
  return { "x-apisports-key": key };
}

async function call(path: string): Promise<any> {
  const res = await fetch(`${BASE}${path}`, {
    headers: authHeaders(),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`API-Football ${path} -> ${res.status}`);
  const json = await res.json();
  return json.response ?? [];
}

export async function fetchFixture(fixtureId: number): Promise<RawFixture> {
  if (process.env.NODE_ENV !== "production") {
    console.log("[api-football]", "/fixtures", fixtureId, "cache=MISS");
  }
  const fixtures = await call(`/fixtures?id=${fixtureId}`);
  const fx = fixtures[0];
  if (!fx) throw new Error("Match introuvable");
  return fx;
}

export async function fetchEvents(fixtureId: number): Promise<RawEvent[]> {
  if (process.env.NODE_ENV !== "production") {
    console.log("[api-football]", "/fixtures/events", fixtureId, "cache=MISS");
  }
  return call(`/fixtures/events?fixture=${fixtureId}`);
}

export async function fetchStatistics(fixtureId: number): Promise<RawStatistic[]> {
  if (process.env.NODE_ENV !== "production") {
    console.log("[api-football]", "/fixtures/statistics", fixtureId, "cache=MISS");
  }
  return call(`/fixtures/statistics?fixture=${fixtureId}`);
}

export async function fetchLineups(fixtureId: number): Promise<RawLineup[]> {
  if (process.env.NODE_ENV !== "production") {
    console.log("[api-football]", "/fixtures/lineups", fixtureId, "cache=MISS");
  }
  return call(`/fixtures/lineups?fixture=${fixtureId}`);
}

// ---------- Parsing ----------

function parsePossession(value: unknown): number {
  if (typeof value === "string") return parseInt(value.replace("%", ""), 10) || 0;
  if (typeof value === "number") return value;
  return 0;
}

function statFor(list: any[], teamId: number, type: string): any {
  const block = list.find((b) => b?.team?.id === teamId);
  const stat = block?.statistics?.find((s: any) => s.type === type);
  return stat?.value ?? null;
}

function sideStats(list: any[], teamId: number): SideStats {
  return {
    possession: parsePossession(statFor(list, teamId, "Ball Possession")),
    shotsTotal: Number(statFor(list, teamId, "Total Shots")) || 0,
    shotsOn: Number(statFor(list, teamId, "Shots on Goal")) || 0,
  };
}

function sideLineup(list: any[], teamId: number): SideLineup {
  const block = list.find((b) => b?.team?.id === teamId);
  const players: LineupPlayer[] = (block?.startXI ?? []).map((p: any) => ({
    number: p?.player?.number ?? null,
    name: p?.player?.name ?? "",
    pos: p?.player?.pos ?? "",
  }));
  return { formation: block?.formation ?? "", players };
}

// ---------- Récupération complète d'un match ----------

export async function getMatch(fixtureId: number): Promise<MatchData> {
  const [fixture, events, statistics, lineups] = await Promise.all([
    fetchFixture(fixtureId),
    fetchEvents(fixtureId),
    fetchStatistics(fixtureId),
    fetchLineups(fixtureId),
  ]);

  return buildMatchData(fixtureId, fixture, events, statistics, lineups);
}

export function buildMatchData(
  fixtureId: number,
  fx: RawFixture,
  events: RawEvent[] = [],
  statistics: RawStatistic[] = [],
  lineups: RawLineup[] = [],
  fetchedAt = new Date().toISOString()
): MatchData {
  const homeId = fx?.teams?.home?.id ?? null;
  const awayId = fx?.teams?.away?.id ?? null;

  return {
    fixtureId,
    status: {
      short: fx?.fixture?.status?.short ?? "NS",
      elapsed: fx?.fixture?.status?.elapsed ?? null,
    },
    home: {
      id: homeId,
      name: fx?.teams?.home?.name ?? "",
      code: codeFor(fx?.teams?.home?.name ?? ""),
      goals: fx?.goals?.home ?? 0,
    },
    away: {
      id: awayId,
      name: fx?.teams?.away?.name ?? "",
      code: codeFor(fx?.teams?.away?.name ?? ""),
      goals: fx?.goals?.away ?? 0,
    },
    league: {
      id: fx?.league?.id ?? 0,
      name: fx?.league?.name ?? "",
    },
    events: (events ?? []).map((e: any) => ({
      minute: e?.time?.elapsed ?? 0,
      type: e?.type ?? "",
      detail: e?.detail ?? "",
      team: e?.team?.name ?? "",
      player: e?.player?.name ?? "",
      assist: e?.assist?.name ?? "",
    })),
    stats: {
      home: homeId === null ? emptyStats() : sideStats(statistics, homeId),
      away: awayId === null ? emptyStats() : sideStats(statistics, awayId),
    },
    lineups: {
      home: homeId === null ? emptyLineup() : sideLineup(lineups, homeId),
      away: awayId === null ? emptyLineup() : sideLineup(lineups, awayId),
    },
    fetchedAt,
    source: "live",
  };
}

function emptyStats(): SideStats {
  return { possession: 0, shotsTotal: 0, shotsOn: 0 };
}

function emptyLineup(): SideLineup {
  return { formation: "", players: [] };
}

// Petit helper : code 3 lettres à partir du nom (fallback simple).
// Tu peux remplacer par un mapping manuel si tu veux des codes propres.
function codeFor(name: string): string {
  return (name || "").slice(0, 3).toUpperCase();
}

// ---------- Données MOCK (pour tester l'overlay sans clé / sans abonnement) ----------

export function mockMatch(fixtureId: number): MatchData {
  return {
    fixtureId,
    status: { short: "2H", elapsed: 58 },
    home: { id: 1, name: "Belgium", code: "BEL", goals: 0 },
    away: { id: 2, name: "Egypt", code: "EGY", goals: 1 },
    league: { id: 1, name: "World Cup" },
    events: [
      { minute: 19, type: "Goal",  detail: "Normal Goal", team: "Egypt",   player: "Ashour",    assist: "" },
      { minute: 34, type: "Card",  detail: "Yellow Card", team: "Belgium", player: "Tielemans", assist: "" },
      { minute: 67, type: "subst", detail: "Substitution 1", team: "Belgium", player: "Mangala", assist: "De Bruyne" },
    ],
    stats: {
      home: { possession: 56, shotsTotal: 8, shotsOn: 0 },
      away: { possession: 44, shotsTotal: 7, shotsOn: 4 },
    },
    lineups: {
      home: {
        formation: "4-2-3-1",
        players: [
          { number: 1, name: "Courtois", pos: "G" },
          { number: 15, name: "Meunier", pos: "D" },
          { number: 4, name: "Mechele", pos: "D" },
          { number: 5, name: "Ngoy", pos: "D" },
          { number: 21, name: "Castagne", pos: "D" },
          { number: 24, name: "Onana", pos: "M" },
          { number: 8, name: "Tielemans", pos: "M" },
          { number: 7, name: "De Bruyne", pos: "M" },
          { number: 11, name: "Doku", pos: "M" },
          { number: 17, name: "De Ketelaere", pos: "M" },
          { number: 25, name: "Trossard", pos: "F" },
        ],
      },
      away: {
        formation: "4-3-3",
        players: [
          { number: 1, name: "Shobeir", pos: "G" },
          { number: 13, name: "Fatouh", pos: "D" },
          { number: 2, name: "Ibrahim", pos: "D" },
          { number: 3, name: "Hany", pos: "D" },
          { number: 14, name: "Fathy", pos: "D" },
          { number: 8, name: "Ashour", pos: "M" },
          { number: 17, name: "Lasheen", pos: "M" },
          { number: 19, name: "Attia", pos: "M" },
          { number: 22, name: "Marmoush", pos: "F" },
          { number: 10, name: "Salah", pos: "F" },
          { number: 11, name: "Ziko", pos: "F" },
        ],
      },
    },
    fetchedAt: new Date().toISOString(),
    source: "mock",
  };
}
