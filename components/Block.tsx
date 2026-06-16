"use client";

import { useMatch } from "./useMatch";
import { getTheme } from "@/lib/themes";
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
  const data = useMatch(fixtureId, {
    mock,
    block: block === "stats" || block === "lineups" ? block : "full",
  });
  if (!data) return null;

  const theme = getTheme(data.league.id);

  return (
    // Largeur fixe = largeur "naturelle" du bloc. Tu ajustes la taille via OBS si besoin.
    <div className="w-[1000px] p-2 text-white">
      {block === "score" && <ScoreBar data={data} theme={theme} />}
      {block === "stats" && <StatsPanel data={data} theme={theme} />}
      {block === "lineups" && (
        <LineupTicker
          home={data.lineups.home}
          away={data.lineups.away}
          homeCode={data.home.code}
          awayCode={data.away.code}
          theme={theme}
        />
      )}
    </div>
  );
}
