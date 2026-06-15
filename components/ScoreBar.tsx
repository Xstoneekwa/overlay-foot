"use client";

import type { MatchData } from "@/lib/apiFootball";
import MatchClock from "./MatchClock";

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

export default function ScoreBar({ data }: { data: MatchData }) {
  return (
    <div className="rounded-2xl border border-live/20 bg-panel px-7 py-4 backdrop-blur-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <FlagBel />
          <span className="text-3xl font-medium text-white">{data.home.code}</span>
        </div>

        <div className="flex items-center gap-4 rounded-xl bg-white/[0.06] px-5 py-1">
          <span className="text-4xl font-medium text-white">{data.home.goals}</span>
          <span className="text-2xl text-muted">:</span>
          <span className="text-4xl font-medium text-white">{data.away.goals}</span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-3xl font-medium text-white">{data.away.code}</span>
          <FlagEgy />
        </div>
      </div>

      <div className="mt-2 flex items-center justify-center gap-3 text-xl">
        <span className="live-pulse inline-block h-2.5 w-2.5 rounded-full bg-live" />
        <span className="font-medium tracking-wide text-live">LIVE</span>
        <span className="font-medium text-white">
          <MatchClock
            status={data.status.short}
            elapsed={data.status.elapsed}
            fetchedAt={data.fetchedAt}
          />
        </span>
      </div>
    </div>
  );
}
