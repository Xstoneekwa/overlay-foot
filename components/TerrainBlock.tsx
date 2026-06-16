"use client";

import { useMatch } from "./useMatch";
import { getTheme } from "@/lib/themes";
import ShotsField from "./ShotsField";

export default function TerrainBlock({
  fixtureId,
  mock,
}: {
  fixtureId: string;
  mock: boolean;
}) {
  const data = useMatch(fixtureId, { mock, block: "terrain" });
  if (!data) return null;
  const theme = getTheme(data.league.id);
  return (
    <div className="p-2 text-white">
      <ShotsField data={data} theme={theme} />
    </div>
  );
}
