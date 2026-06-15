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
  events: MatchEvent[];
  stats: { home: SideStats; away: SideStats };
  lineups: { home: SideLineup; away: SideLineup };
  fetchedAt: string;
  source: "live" | "mock";
};

// ---------- Helpers d'appel ----------

function authHeaders(): HeadersInit {
  const key = process.env.FOOTBALL_API_KEY;
  if (!key) throw new Error("FOOTBALL_API_KEY manquante");
  return { "x-apisports-key": key };
}

async function call(path: string): Promise<any> {
  const res = await fetch(`${BASE}${path}`, {
    headers: authHeaders(),
    // Cache Next.js : on rafraîchit souvent le live, mais on évite de marteler l'API.
    next: { revalidate: 12 },
  });
  if (!res.ok) throw new Error(`API-Football ${path} -> ${res.status}`);
  const json = await res.json();
  return json.response ?? [];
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
  const [fixtures, events, statistics, lineups] = await Promise.all([
    call(`/fixtures?id=${fixtureId}`),
    call(`/fixtures/events?fixture=${fixtureId}`),
    call(`/fixtures/statistics?fixture=${fixtureId}`),
    call(`/fixtures/lineups?fixture=${fixtureId}`),
  ]);

  const fx = fixtures[0];
  if (!fx) throw new Error("Match introuvable");

  const homeId = fx.teams.home.id;
  const awayId = fx.teams.away.id;

  return {
    fixtureId,
    status: {
      short: fx.fixture.status.short,
      elapsed: fx.fixture.status.elapsed ?? null,
    },
    home: {
      id: homeId,
      name: fx.teams.home.name,
      code: codeFor(fx.teams.home.name),
      goals: fx.goals.home ?? 0,
    },
    away: {
      id: awayId,
      name: fx.teams.away.name,
      code: codeFor(fx.teams.away.name),
      goals: fx.goals.away ?? 0,
    },
    events: (events ?? []).map((e: any) => ({
      minute: e?.time?.elapsed ?? 0,
      type: e?.type ?? "",
      detail: e?.detail ?? "",
      team: e?.team?.name ?? "",
      player: e?.player?.name ?? "",
    })),
    stats: {
      home: sideStats(statistics, homeId),
      away: sideStats(statistics, awayId),
    },
    lineups: {
      home: sideLineup(lineups, homeId),
      away: sideLineup(lineups, awayId),
    },
    fetchedAt: new Date().toISOString(),
    source: "live",
  };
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
    events: [
      { minute: 19, type: "Goal", detail: "Normal Goal", team: "Egypt", player: "Ashour" },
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
