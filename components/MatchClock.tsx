"use client";

import { useEffect, useRef, useState } from "react";

// L'API ne renvoie que la minute entière (ex: 58). Pour que le chrono
// défile en douceur entre deux requêtes, on incrémente localement les secondes,
// puis on resynchronise à chaque nouveau fetch.

type Props = {
  status: string; // 1H / HT / 2H / FT / NS / ET...
  elapsed: number | null; // minutes renvoyées par l'API
  fetchedAt: string; // pour resync
};

const LIVE_STATUSES = ["1H", "2H", "ET", "LIVE"];

export default function MatchClock({ status, elapsed, fetchedAt }: Props) {
  const [display, setDisplay] = useState("00:00");
  const base = useRef({ sec: 0, at: Date.now() });

  // À chaque nouvelle donnée, on cale la base.
  useEffect(() => {
    base.current = { sec: (elapsed ?? 0) * 60, at: Date.parse(fetchedAt) || Date.now() };
  }, [elapsed, fetchedAt]);

  useEffect(() => {
    const tick = () => {
      let totalSec = base.current.sec;
      if (LIVE_STATUSES.includes(status)) {
        totalSec += (Date.now() - base.current.at) / 1000;
      }
      const m = Math.floor(totalSec / 60);
      const s = Math.floor(totalSec % 60);
      setDisplay(`${m}:${s < 10 ? "0" + s : s}`);
    };
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [status]);

  // Affichage spécial pour les états non-joués.
  if (status === "HT") return <span className="tabular-nums">MI-TEMPS</span>;
  if (status === "FT") return <span className="tabular-nums">TERMINÉ</span>;
  if (status === "NS") return <span className="tabular-nums">À VENIR</span>;

  return <span className="tabular-nums">{display}</span>;
}
