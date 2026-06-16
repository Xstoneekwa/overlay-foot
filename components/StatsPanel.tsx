"use client";

import type { MatchData } from "@/lib/apiFootball";
import type { Theme } from "@/lib/themes";

// Possession + tirs. Pas de xG (non fourni par API-Football).
// La possession peut ne pas faire exactement 100% (arrondis) — on tolère.

export default function StatsPanel({ data, theme }: { data: MatchData; theme: Theme }) {
  const h = data.stats.home;
  const a = data.stats.away;
  const belPct = Math.max(0, Math.min(100, h.possession || 50));

  return (
    <div
      className="rounded-2xl border px-7 py-4 backdrop-blur-sm"
      style={{ background: theme.panelBg, borderColor: theme.panelBorder }}
    >
      <div className="mb-2 flex items-center justify-between text-xl">
        <span className="font-medium text-bel">{h.possession}%</span>
        <span className="tracking-wide text-muted">POSSESSION</span>
        <span className="font-medium text-egy">{a.possession}%</span>
      </div>

      <div className="flex h-2.5 overflow-hidden rounded-full bg-white/10">
        <div
          className="bg-bel transition-[width] duration-700 ease-out"
          style={{ width: `${belPct}%` }}
        />
        <div className="flex-1 bg-[#CE1126]" />
      </div>

      <div className="mt-3 flex items-center justify-between text-xl text-soft">
        <span>
          Tirs <span className="font-medium text-white">{h.shotsTotal}</span>
          <span className="text-muted"> ({h.shotsOn} cadrés)</span>
        </span>
        <span>
          <span className="text-muted">({a.shotsOn} cadrés) </span>
          <span className="font-medium text-white">{a.shotsTotal}</span> Tirs
        </span>
      </div>
    </div>
  );
}
