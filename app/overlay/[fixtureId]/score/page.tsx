import ScoreBlock from "@/components/ScoreBlock";

// URL : /overlay/{fixtureId}/score  (+ ?mock=1 pour la démo, ?delay=N pour le décalage)
// delay=N (secondes) : retarde le score + chrono de N secondes pour compenser la latence vidéo.
// delay=0 ou absent => comportement identique à avant (aucun décalage).
export default function ScoreOnly({
  params,
  searchParams,
}: {
  params: { fixtureId: string };
  searchParams: { mock?: string; delay?: string };
}) {
  const delay = Math.max(0, parseInt(searchParams.delay ?? "0", 10) || 0);
  return (
    <ScoreBlock
      fixtureId={params.fixtureId}
      mock={searchParams.mock === "1"}
      delay={delay}
    />
  );
}
