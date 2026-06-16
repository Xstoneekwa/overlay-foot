"use client";

import type { MatchData } from "@/lib/apiFootball";
import type { Theme } from "@/lib/themes";
import MatchClock from "./MatchClock";

// Passe à false pour masquer les libellés MOMENTUM / "qui pousse".
const SHOW_MOMENTUM_LABEL = true;

// Drapeaux/puces dessinés en CSS (3 bandes) — volontairement PAS de logo
// d'équipe (les écussons sont des images protégées qui déclenchent le flag TikTok).

function FlagBel() {
  return (
    <span className="inline-flex h-6 w-9 overflow-hidden rounded-sm">
      <span className="flex-1 bg-[#1a1a1a]" />
      <span className="flex-1 bg-[#FFD200]" />
      <span className="flex-1 bg-[#E4002B]" />
    </span>
  );
}

function FlagEgy() {
  return (
    <span className="inline-flex h-6 w-9 flex-col overflow-hidden rounded-sm">
      <span className="flex-1 bg-[#CE1126]" />
      <span className="flex-1 bg-white" />
      <span className="flex-1 bg-[#111]" />
    </span>
  );
}

function calcMomentum(data: MatchData): number {
  const h = data.stats.home;
  const a = data.stats.away;
  const shotsTotal = h.shotsTotal + a.shotsTotal;
  if (h.possession === 0 && shotsTotal === 0) return 50;
  const raw = h.possession * 0.7 + (h.shotsTotal / (shotsTotal || 1)) * 100 * 0.3;
  return Math.min(95, Math.max(5, raw));
}

export default function ScoreBar({
  data,
  theme,
  momentumPct,
}: {
  data: MatchData;
  theme: Theme;
  momentumPct?: number;
}) {
  const homePct = momentumPct ?? calcMomentum(data);

  return (
    <div
      className="rounded-2xl border px-7 py-4 backdrop-blur-sm"
      style={{ background: theme.panelBg, borderColor: theme.panelBorder }}
    >
      <div className="flex items-center justify-center gap-5">
        <FlagBel />
        <span className="text-3xl font-medium" style={{ color: theme.textColor }}>{data.home.code}</span>

        <div className="flex items-center gap-4 rounded-xl bg-white/[0.06] px-5 py-1">
          <span className="text-4xl font-medium text-white">{data.home.goals}</span>
          <span className="text-2xl text-muted">:</span>
          <span className="text-4xl font-medium text-white">{data.away.goals}</span>
        </div>

        <span className="text-3xl font-medium" style={{ color: theme.textColor }}>{data.away.code}</span>
        <FlagEgy />
      </div>

      <div className="mt-2 flex items-center justify-center gap-3 text-xl">
        <span className="live-pulse inline-block h-2.5 w-2.5 rounded-full" style={{ background: theme.accent }} />
        <span className="font-medium tracking-wide" style={{ color: theme.accent }}>{theme.liveLabel}</span>
        <span className="font-medium text-white">
          <MatchClock
            status={data.status.short}
            elapsed={data.status.elapsed}
            fetchedAt={data.fetchedAt}
          />
        </span>
      </div>

      {/* Barre momentum */}
      <div className="mt-[9px]">
        <div className="relative">
          {/* Track */}
          <div className="h-[5px] overflow-hidden rounded-[3px]" style={{ background: "#1b212c" }}>
            <div className="flex h-full">
              <div
                style={{
                  width: `${homePct}%`,
                  background: theme.accent,
                  opacity: 0.6,
                  transition: "width 0.8s ease",
                }}
              />
              <div style={{ flex: 1, background: "rgba(255,255,255,0.18)" }} />
            </div>
          </div>
          {/* Bille */}
          <div
            className="absolute top-[2.5px] h-[11px] w-[11px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white"
            style={{
              left: `${homePct}%`,
              border: `2px solid ${theme.panelBg}`,
              transition: "left 0.8s ease",
            }}
          />
        </div>

        {SHOW_MOMENTUM_LABEL && (
          <div className="mt-1.5 flex justify-between text-[10px]" style={{ color: "#7A8494" }}>
            <span>MOMENTUM</span>
            <span>qui pousse</span>
          </div>
        )}
      </div>
    </div>
  );
}
