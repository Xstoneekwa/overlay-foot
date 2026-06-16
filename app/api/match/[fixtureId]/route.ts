// app/api/match/[fixtureId]/route.ts
// Le navigateur OBS interroge CETTE route (pas API-Football directement).
// Avantages : la clé reste côté serveur, et le cache Next limite les appels.

import { NextRequest, NextResponse } from "next/server";
import { mockMatch, type MatchData } from "@/lib/apiFootball";
import { getCachedMatch, type MatchBlock } from "@/lib/matchCache";

export const dynamic = "force-dynamic"; // on gère le cache nous-mêmes via revalidate

export async function GET(
  req: NextRequest,
  { params }: { params: { fixtureId: string } }
) {
  const fixtureId = Number(params.fixtureId);
  const block = parseBlock(req.nextUrl.searchParams.get("block"));
  const delay = Math.max(0, parseInt(req.nextUrl.searchParams.get("delay") ?? "0", 10) || 0);
  const useMock =
    req.nextUrl.searchParams.get("mock") === "1" || !process.env.FOOTBALL_API_KEY;

  let data: MatchData;
  let cacheState = "MOCK";
  let upstreamCalls = 0;
  let snapshotAgeSeconds = 0;

  try {
    if (useMock) {
      data = mockMatch(fixtureId || 0);
    } else {
      const result = await getCachedMatch(fixtureId, block);
      data = result.data;
      cacheState = result.cacheState;
      upstreamCalls = result.upstreamCalls;
      snapshotAgeSeconds = result.snapshotAgeSeconds;
    }
  } catch (err) {
    // En cas d'erreur API, on renvoie le mock pour que l'overlay reste à l'écran.
    console.error("[overlay] erreur API:", err);
    data = mockMatch(fixtureId || 0);
    cacheState = "MOCK";
  }

  return NextResponse.json(data, {
    headers: {
      "Cache-Control": "no-store",
      "x-overlay-cache": cacheState,
      "x-overlay-block": block,
      "x-overlay-fixture-id": String(fixtureId || 0),
      "x-overlay-upstream-calls": String(upstreamCalls),
      "x-overlay-delay": String(delay),
      "x-overlay-snapshot-age": String(snapshotAgeSeconds),
    },
  });
}

function parseBlock(value: string | null): MatchBlock {
  if (
    value === "score" ||
    value === "stats" ||
    value === "lineups" ||
    value === "compo" ||
    value === "terrain" ||
    value === "full"
  ) {
    return value;
  }
  return "full";
}
