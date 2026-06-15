// app/api/match/[fixtureId]/route.ts
// Le navigateur OBS interroge CETTE route (pas API-Football directement).
// Avantages : la clé reste côté serveur, et le cache Next limite les appels.

import { NextRequest, NextResponse } from "next/server";
import { getMatch, mockMatch, type MatchData } from "@/lib/apiFootball";

export const dynamic = "force-dynamic"; // on gère le cache nous-mêmes via revalidate

export async function GET(
  req: NextRequest,
  { params }: { params: { fixtureId: string } }
) {
  const fixtureId = Number(params.fixtureId);
  const useMock =
    req.nextUrl.searchParams.get("mock") === "1" || !process.env.FOOTBALL_API_KEY;

  let data: MatchData;
  try {
    data = useMock ? mockMatch(fixtureId || 0) : await getMatch(fixtureId);
  } catch (err) {
    // En cas d'erreur API, on renvoie le mock pour que l'overlay reste à l'écran.
    console.error("[overlay] erreur API:", err);
    data = mockMatch(fixtureId || 0);
  }

  return NextResponse.json(data, {
    headers: { "Cache-Control": "no-store" },
  });
}
