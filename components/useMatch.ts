"use client";

import { useEffect, useState } from "react";
import type { MatchData } from "@/lib/apiFootball";

// Hook partagé : interroge notre route /api/match toutes les `pollMs` ms.
export function useMatch(fixtureId: string, mock: boolean, pollMs = 15000) {
  const [data, setData] = useState<MatchData | null>(null);

  useEffect(() => {
    let alive = true;
    const url = `/api/match/${fixtureId}${mock ? "?mock=1" : ""}`;

    const load = async () => {
      try {
        const res = await fetch(url, { cache: "no-store" });
        const json = (await res.json()) as MatchData;
        if (alive) setData(json);
      } catch (e) {
        console.error("[overlay] fetch échoué:", e);
      }
    };

    load();
    const id = setInterval(load, pollMs);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [fixtureId, mock, pollMs]);

  return data;
}
