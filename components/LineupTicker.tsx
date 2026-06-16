"use client";

import type { SideLineup, LineupPlayer } from "@/lib/apiFootball";
import type { Theme } from "@/lib/themes";

// Compos en TEXTE qui défilent en boucle (noms + numéros), AUCUNE photo de joueur.
// Le défilement continu = du mouvement réel à l'écran (signal "temps réel" pour TikTok).

function Column({
  lineup,
  numberColor,
}: {
  lineup: SideLineup;
  numberColor: string;
}) {
  // On duplique la liste pour une boucle sans couture (translate -50%).
  const doubled: LineupPlayer[] = [...lineup.players, ...lineup.players];

  return (
    <div className="min-w-0 flex-1">
      <div className="mb-1 text-lg font-medium" style={{ color: numberColor }}>
        {lineup.formation || "—"}
      </div>
      <div className="relative h-[260px] overflow-hidden">
        <div className="lineup-scroll">
          {doubled.map((p, i) => (
            <div key={i} className="flex items-center gap-2 py-[3px] text-lg leading-tight">
              <span
                className="w-7 text-right font-medium"
                style={{ color: numberColor }}
              >
                {p.number ?? ""}
              </span>
              <span className="truncate text-[#E6E9EF]">{p.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function LineupTicker({
  home,
  away,
  homeCode,
  awayCode,
  theme,
}: {
  home: SideLineup;
  away: SideLineup;
  homeCode: string;
  awayCode: string;
  theme: Theme;
}) {
  return (
    <div
      className="rounded-2xl border px-7 py-4 backdrop-blur-sm"
      style={{ background: theme.panelBg, borderColor: theme.panelBorder }}
    >
      <div className="mb-2 text-center text-lg tracking-wide text-muted">
        COMPOSITIONS
      </div>
      <div className="flex gap-5">
        <div className="min-w-0 flex-1">
          <div className="mb-1 text-center text-base font-medium text-bel">{homeCode}</div>
          <Column lineup={home} numberColor="#FFD200" />
        </div>
        <div className="w-px bg-white/10" />
        <div className="min-w-0 flex-1">
          <div className="mb-1 text-center text-base font-medium text-egy">{awayCode}</div>
          <Column lineup={away} numberColor="#FF5A6E" />
        </div>
      </div>
    </div>
  );
}
