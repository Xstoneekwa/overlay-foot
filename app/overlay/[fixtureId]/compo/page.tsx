import CompoBlock from "@/components/CompoBlock";

// URL : /overlay/{fixtureId}/compo  (+ ?mock=1 pour la démo)
// Colonne unique verticale défilante — les deux équipes enchaînées en boucle.
export default function CompoOnly({
  params,
  searchParams,
}: {
  params: { fixtureId: string };
  searchParams: { mock?: string };
}) {
  return (
    <CompoBlock fixtureId={params.fixtureId} mock={searchParams.mock === "1"} />
  );
}
