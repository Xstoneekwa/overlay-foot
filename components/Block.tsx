"use client";

import { useMatch } from "./useMatch";
import ScoreBar from "./ScoreBar";
import StatsPanel from "./StatsPanel";
import LineupTicker from "./LineupTicker";

// Rend UN seul bloc, à sa taille naturelle, fond transparent.
// Sert aux URLs par bloc -> une source navigateur OBS par bloc, déplaçable à la souris.

export default function Block({
  fixtureId,
  mock,
  block,
}: {
  fixtureId: string;
  mock: boolean;
  block: "score" | "stats" | "lineups";
}) {
  const data = useMatch(fixtureId, mock);
  if (!data) return null;

  return (
    // Largeur fixe = largeur "naturelle" du bloc. Tu ajustes la taille via OBS si besoin.
    <div className="w-[1000px] p-2 text-white">
      {block === "score" && <ScoreBar data={data} />}
      {block === "stats" && <StatsPanel data={data} />}
      {block === "lineups" && (
        <LineupTicker
          home={data.lineups.home}
          away={data.lineups.away}
          homeCode={data.home.code}
          awayCode={data.away.code}
        />
      )}
    </div>
  );
}
