"use client";

import { useMatch } from "@/components/useMatch";
import { getTheme } from "@/lib/themes";
import ScoreBar from "@/components/ScoreBar";
import StatsPanel from "@/components/StatsPanel";
import LineupTicker from "@/components/LineupTicker";

// Vue COMBINÉE : les 3 blocs déjà placés dans un canvas 1080x1920.
// (Pour déplacer les blocs librement à la souris, utilise plutôt les URLs par bloc :
//  /overlay/{id}/score , /overlay/{id}/stats , /overlay/{id}/lineups — une source OBS chacune.)

export default function Overlay({
  fixtureId,
  mock,
  guides,
}: {
  fixtureId: string;
  mock: boolean;
  guides: boolean; // ?guides=1 -> contours des zones (debug placement)
}) {
  const data = useMatch(fixtureId, { mock, block: "full" });
  const theme = data ? getTheme(data.league.id) : null;
  const guideBox = guides ? "outline outline-1 outline-dashed outline-white/25" : "";

  return (
    <div className="relative h-[1920px] w-[1080px] overflow-hidden text-white">
      {/* Zone haute réservée à la barre créateur TikTok */}
      <div className={`absolute left-0 right-0 top-0 h-[110px] ${guideBox}`} />

      {/* Barre de score + chrono */}
      <div className="absolute left-10 right-10 top-[130px]">
        {data && theme && <ScoreBar data={data} theme={theme} />}
      </div>

      {/* Possession + tirs */}
      <div className="absolute left-10 right-10 top-[290px]">
        {data && theme && <StatsPanel data={data} theme={theme} />}
      </div>

      {/* Compositions défilantes */}
      <div className="absolute left-10 right-10 top-[470px]">
        {data && theme && (
          <LineupTicker
            home={data.lineups.home}
            away={data.lineups.away}
            homeCode={data.home.code}
            awayCode={data.away.code}
            theme={theme}
          />
        )}
      </div>

      {/* Branding */}
      <div className="absolute left-10 top-[890px]">
        <div className="rounded-lg bg-[#E4002B] px-5 py-1.5 text-lg font-medium tracking-wide">
          XSTONE EKWA
        </div>
      </div>

      {/* Zone TikFinity laissée transparente (ajoutée dans OBS) */}
      <div className={`absolute left-10 right-10 top-[980px] h-[560px] ${guideBox}`}>
        {guides && (
          <div className="flex h-full items-center justify-center text-2xl text-white/30">
            Zone TikFinity (vide — ajoutée dans OBS)
          </div>
        )}
      </div>

      {/* Bas réservé aux commentaires + cadeaux TikTok */}
      <div className={`absolute bottom-0 left-0 right-0 h-[300px] ${guideBox}`} />
    </div>
  );
}
