import Block from "@/components/Block";

// URL : /overlay/{fixtureId}/score  (+ ?mock=1 pour la démo)
export default function ScoreOnly({
  params,
  searchParams,
}: {
  params: { fixtureId: string };
  searchParams: { mock?: string };
}) {
  return (
    <Block fixtureId={params.fixtureId} mock={searchParams.mock === "1"} block="score" />
  );
}
