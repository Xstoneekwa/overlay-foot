"use client";

import { useEffect, useState } from "react";
import type { MatchData } from "@/lib/apiFootball";

export type MatchBlock = "score" | "stats" | "lineups" | "compo" | "terrain" | "full";

type UseMatchOptions = {
  mock?: boolean;
  block?: MatchBlock;
  pollMs?: number;
  delay?: number;
};

// Hook partagé : interroge notre route /api/match toutes les `pollMs` ms.
export function useMatch(
  fixtureId: string,
  optionsOrMock: UseMatchOptions | boolean = {},
  legacyPollMs = 15000
) {
  const [data, setData] = useState<MatchData | null>(null);
  const options =
    typeof optionsOrMock === "boolean"
      ? { mock: optionsOrMock, pollMs: legacyPollMs }
      : optionsOrMock;
  const mock = options.mock ?? false;
  const block = options.block ?? "full";
  const pollMs = options.pollMs ?? 15000;
  const delay = Math.max(0, options.delay ?? 0);

  useEffect(() => {
    let alive = true;
    const qs = new URLSearchParams({ block });
    if (mock) qs.set("mock", "1");
    if (delay > 0) qs.set("delay", String(delay));
    const url = `/api/match/${fixtureId}?${qs.toString()}`;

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
  }, [fixtureId, mock, block, pollMs, delay]);

  return data;
}
