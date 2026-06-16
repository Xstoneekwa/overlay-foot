"use client";

import type { SideLineup, MatchEvent } from "@/lib/apiFootball";
import type { Theme } from "@/lib/themes";

// Passe à false pour masquer la légende en bas du panneau.
const SHOW_LEGEND = true;

// ---------- Mapping poste ----------

function mapPos(pos: string): string {
  if (pos === "G") return "G";
  if (pos === "D") return "D";
  if (pos === "M") return "M";
  if (pos === "F") return "A";
  return "";
}

// ---------- Marqueurs par joueur ----------

type PlayerMarkers = {
  goals: number[];
  yellowCards: number[];
  redCard: number | null;
  subOut: { minute: number; playerIn: string } | null;
};

function emptyMarkers(): PlayerMarkers {
  return { goals: [], yellowCards: [], redCard: null, subOut: null };
}

function buildEventIndex(events: MatchEvent[]): Map<string, PlayerMarkers> {
  const index = new Map<string, PlayerMarkers>();

  function get(name: string): PlayerMarkers {
    if (!index.has(name)) index.set(name, emptyMarkers());
    return index.get(name)!;
  }

  for (const ev of events) {
    if (ev.type === "Goal" && ev.player) {
      get(ev.player).goals.push(ev.minute);
    } else if (ev.type === "Card" && ev.player) {
      const m = get(ev.player);
      if (ev.detail === "Yellow Card") m.yellowCards.push(ev.minute);
      else if (ev.detail === "Red Card") m.redCard = ev.minute;
    } else if (ev.type === "subst" && ev.assist) {
      // assist = joueur sortant (dans le XI de départ), player = joueur entrant
      get(ev.assist).subOut = { minute: ev.minute, playerIn: ev.player };
    }
  }

  return index;
}

// ---------- Lignes DOM ----------

type Row =
  | { kind: "header"; code: string; formation: string; color: string }
  | { kind: "player"; number: number | null; name: string; pos: string; color: string; markers: PlayerMarkers }
  | { kind: "sub-in"; name: string; minute: number }
  | { kind: "separator" };

function buildRows(
  home: SideLineup,
  away: SideLineup,
  homeCode: string,
  awayCode: string,
  events: MatchEvent[]
): Row[] {
  const idx = buildEventIndex(events);
  const rows: Row[] = [];

  rows.push({ kind: "header", code: homeCode, formation: home.formation, color: "#FFD200" });
  for (const p of home.players) {
    const markers = idx.get(p.name) ?? emptyMarkers();
    rows.push({ kind: "player", number: p.number, name: p.name, pos: mapPos(p.pos), color: "#FFD200", markers });
    if (markers.subOut) {
      rows.push({ kind: "sub-in", name: markers.subOut.playerIn, minute: markers.subOut.minute });
    }
  }

  rows.push({ kind: "separator" });

  rows.push({ kind: "header", code: awayCode, formation: away.formation, color: "#FF5A6E" });
  for (const p of away.players) {
    const markers = idx.get(p.name) ?? emptyMarkers();
    rows.push({ kind: "player", number: p.number, name: p.name, pos: mapPos(p.pos), color: "#FF5A6E", markers });
    if (markers.subOut) {
      rows.push({ kind: "sub-in", name: markers.subOut.playerIn, minute: markers.subOut.minute });
    }
  }

  return rows;
}

// ---------- Composant ----------

export default function LineupColumn({
  home,
  away,
  homeCode,
  awayCode,
  events,
  theme,
}: {
  home: SideLineup;
  away: SideLineup;
  homeCode: string;
  awayCode: string;
  events: MatchEvent[];
  theme: Theme;
}) {
  const rows = buildRows(home, away, homeCode, awayCode, events);
  const doubled = [...rows, ...rows];

  return (
    <div
      className="w-[264px] rounded-2xl border px-4 py-3 backdrop-blur-sm"
      style={{ background: theme.panelBg, borderColor: theme.panelBorder }}
    >
      {/* Zone de défilement */}
      <div className="h-[360px] overflow-hidden">
        <div className="lineup-scroll" style={{ animationDuration: "20s" }}>
          {doubled.map((row, i) => {
            if (row.kind === "header") {
              return (
                <div key={i} className="flex items-center gap-2 py-1.5">
                  <span
                    className="inline-block h-2.5 w-2.5 flex-shrink-0 rounded-full"
                    style={{ background: row.color }}
                  />
                  <span className="text-sm font-semibold tracking-wide" style={{ color: row.color }}>
                    {row.code}
                  </span>
                  <span className="text-sm text-[#7A8494]">· {row.formation || "—"}</span>
                </div>
              );
            }

            if (row.kind === "separator") {
              return <div key={i} className="my-2 h-px bg-white/10" />;
            }

            if (row.kind === "sub-in") {
              return (
                <div key={i} className="flex items-center gap-1 py-[2px] pl-8 text-xs" style={{ color: "#2BD98A" }}>
                  <span className="flex-shrink-0">↗</span>
                  <span className="min-w-0 flex-1 truncate">{row.name}</span>
                  <span className="flex-shrink-0">{row.minute}'</span>
                </div>
              );
            }

            // kind === "player"
            const { markers } = row;
            const isSubbed = markers.subOut !== null;

            return (
              <div key={i} className="flex items-center gap-1.5 py-[3px] text-sm leading-tight">
                {/* Numéro */}
                <span
                  className="w-6 flex-shrink-0 text-right font-medium"
                  style={{ color: row.color }}
                >
                  {row.number ?? ""}
                </span>

                {/* Nom (barré + grisé si sorti) */}
                <span
                  className={`min-w-0 flex-1 truncate ${
                    isSubbed ? "line-through text-[#6B7280]" : "text-[#E6E9EF]"
                  }`}
                >
                  {row.name}
                </span>

                {/* Marqueurs inline */}
                {markers.yellowCards.map((_, j) => (
                  <span
                    key={`y${j}`}
                    className="flex-shrink-0 inline-block"
                    style={{ width: 9, height: 13, borderRadius: 2, background: "#F2C200" }}
                  />
                ))}
                {markers.redCard !== null && (
                  <span
                    className="flex-shrink-0 inline-block"
                    style={{ width: 9, height: 13, borderRadius: 2, background: "#E23B3B" }}
                  />
                )}
                {markers.goals.map((min, j) => (
                  <span key={`g${j}`} className="flex-shrink-0 text-xs" style={{ color: "#2BD98A" }}>
                    ⚽{min}'
                  </span>
                ))}
                {isSubbed && (
                  <span className="flex-shrink-0 text-xs text-[#6B7280]">
                    ↘{markers.subOut!.minute}'
                  </span>
                )}

                {/* Poste (masqué si sorti pour gagner de la place) */}
                {!isSubbed && (
                  <span className="flex-shrink-0 text-xs text-[#7A8494]">{row.pos}</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Légende compacte */}
      {SHOW_LEGEND && (
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-0.5 border-t border-white/10 pt-1.5 text-[11px] text-[#6B7280]">
          <span className="flex items-center gap-1">
            <span className="inline-block flex-shrink-0" style={{ width: 7, height: 10, borderRadius: 2, background: "#F2C200" }} />
            jaune
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block flex-shrink-0" style={{ width: 7, height: 10, borderRadius: 2, background: "#E23B3B" }} />
            rouge
          </span>
          <span>⚽ but</span>
          <span style={{ color: "#2BD98A" }}>↗ entré</span>
          <span>↘ sorti</span>
        </div>
      )}
    </div>
  );
}
