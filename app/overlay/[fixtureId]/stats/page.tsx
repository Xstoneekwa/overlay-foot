import Block from "@/components/Block";

// URL : /overlay/{fixtureId}/stats  (+ ?mock=1 pour la démo)
// C'est ce bloc que tu peux placer en bas de ton image, par exemple.
export default function StatsOnly({
  params,
  searchParams,
}: {
  params: { fixtureId: string };
  searchParams: { mock?: string };
}) {
  return (
    <Block fixtureId={params.fixtureId} mock={searchParams.mock === "1"} block="stats" />
  );
}
