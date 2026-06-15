import Overlay from "./Overlay";

// URL : /overlay/{fixtureId}
//   ?mock=1   -> données de démo (aucune clé requise)
//   ?guides=1 -> affiche les contours des zones (pour caler le placement dans OBS)

export default function OverlayPage({
  params,
  searchParams,
}: {
  params: { fixtureId: string };
  searchParams: { mock?: string; guides?: string };
}) {
  return (
    <Overlay
      fixtureId={params.fixtureId}
      mock={searchParams.mock === "1"}
      guides={searchParams.guides === "1"}
    />
  );
}
