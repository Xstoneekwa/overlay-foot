"use client";

import { useMatch } from "./useMatch";
import { getTheme } from "@/lib/themes";
import LineupColumn from "./LineupColumn";

export default function CompoBlock({
  fixtureId,
  mock,
}: {
  fixtureId: string;
  mock: boolean;
}) {
  const data = useMatch(fixtureId, { mock, block: "compo" });
  if (!data) return null;
  const theme = getTheme(data.league.id);
  return (
    <div className="p-2 text-white">
      <LineupColumn
        home={data.lineups.home}
        away={data.lineups.away}
        homeCode={data.home.code}
        awayCode={data.away.code}
        events={data.events}
        theme={theme}
      />
    </div>
  );
}
