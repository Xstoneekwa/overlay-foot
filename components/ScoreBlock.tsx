"use client";

import { useEffect, useRef, useState } from "react";
import { useMatch } from "./useMatch";
import { getTheme } from "@/lib/themes";
import ScoreBar from "./ScoreBar";
import type { MatchData } from "@/lib/apiFootball";

// Sous-ensemble du MatchData qu'on bufférise pour le décalage.
type ScoreSnapshot = {
  t: number;           // Date.now() côté client au moment de la réception
  goalsHome: number;
  goalsAway: number;
  status: string;
  elapsed: number | null;
  fetchedAt: string;   // référence serveur pour que MatchClock tick juste
};

// Rendu du bloc score UNIQUEMENT, avec décalage temporel optionnel.
// Stats et compo ne passent PAS ici — ils restent en temps réel via Block.tsx.
export default function ScoreBlock({
  fixtureId,
  mock,
  delay,
}: {
  fixtureId: string;
  mock: boolean;
  delay: number; // secondes (0 = comportement actuel, aucun décalage)
}) {
  const data = useMatch(fixtureId, { mock, block: "score", delay });
  const bufferRef = useRef<ScoreSnapshot[]>([]);
  const [snap, setSnap] = useState<ScoreSnapshot | null>(null);

  // À chaque poll, empiler un snapshot dans le buffer.
  useEffect(() => {
    if (!data) return;
    bufferRef.current.push({
      t: Date.now(),
      goalsHome: data.home.goals,
      goalsAway: data.away.goals,
      status: data.status.short,
      elapsed: data.status.elapsed,
      fetchedAt: data.fetchedAt,
    });
    // Garder seulement les 10 dernières minutes (largement suffisant).
    const floor = Date.now() - 10 * 60 * 1000;
    bufferRef.current = bufferRef.current.filter((s) => s.t >= floor);
  }, [data]);

  // Toutes les 250 ms, choisir le bon snapshot à afficher.
  useEffect(() => {
    const pick = () => {
      const buf = bufferRef.current;
      if (buf.length === 0) return;

      if (delay <= 0) {
        setSnap(buf[buf.length - 1]);
        return;
      }

      const threshold = Date.now() - delay * 1000;
      // Snapshot le plus récent qui date d'au moins `delay` secondes.
      for (let i = buf.length - 1; i >= 0; i--) {
        if (buf[i].t <= threshold) {
          setSnap(buf[i]);
          return;
        }
      }
      // Pas encore assez d'historique : afficher le plus ancien disponible.
      setSnap(buf[0]);
    };

    pick();
    const id = setInterval(pick, 250);
    return () => clearInterval(id);
  }, [delay]);

  if (!data || !snap) return null;

  // Thème basé sur la league live (ne change pas pendant un match).
  const theme = getTheme(data.league.id);

  // Momentum calculé ICI depuis les stats LIVE — jamais retardé.
  // Si on laissait ScoreBar lire depuis delayedData, une désynchronisation
  // entre le render de data et celui de snap pourrait figer la bille à 50%.
  const liveH = data.stats.home;
  const liveA = data.stats.away;
  const liveShots = liveH.shotsTotal + liveA.shotsTotal;
  const momentumPct =
    liveH.possession === 0 && liveShots === 0
      ? 50
      : Math.min(
          95,
          Math.max(
            5,
            liveH.possession * 0.7 +
              (liveH.shotsTotal / (liveShots || 1)) * 100 * 0.3
          )
        );

  console.log(
    "[ScoreBlock momentum] possession=", liveH.possession,
    "shots=", liveH.shotsTotal, "/", liveA.shotsTotal,
    "→ momentumPct=", momentumPct.toFixed(1)
  );

  // Fusionner : infos équipes réelles + score/chrono retardés.
  const delayedData: MatchData = {
    ...data,
    home: { ...data.home, goals: snap.goalsHome },
    away: { ...data.away, goals: snap.goalsAway },
    status: { short: snap.status, elapsed: snap.elapsed },
    fetchedAt: snap.fetchedAt, // permet à MatchClock de ticker depuis le bon référentiel
  };

  return (
    <div className="w-[1000px] p-2 text-white">
      <ScoreBar data={delayedData} theme={theme} momentumPct={momentumPct} />
    </div>
  );
}
