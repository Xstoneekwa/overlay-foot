import Block from "@/components/Block";

// URL : /overlay/{fixtureId}/lineups  (+ ?mock=1 pour la démo)
export default function LineupsOnly({
  params,
  searchParams,
}: {
  params: { fixtureId: string };
  searchParams: { mock?: string };
}) {
  return (
    <Block fixtureId={params.fixtureId} mock={searchParams.mock === "1"} block="lineups" />
  );
}
