import TerrainBlock from "@/components/TerrainBlock";

// URL : /overlay/{fixtureId}/terrain  (+ ?mock=1 pour la démo)
// Compteur visuel de tirs par équipe — positions schématiques, PAS les coordonnées réelles
// (API-Football fournit les compteurs, pas la position des frappes).
export default function TerrainOnly({
  params,
  searchParams,
}: {
  params: { fixtureId: string };
  searchParams: { mock?: string };
}) {
  return (
    <TerrainBlock fixtureId={params.fixtureId} mock={searchParams.mock === "1"} />
  );
}
