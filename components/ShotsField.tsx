"use client";

import type { MatchData } from "@/lib/apiFootball";
import type { Theme } from "@/lib/themes";

// Couleurs équipes (identiques aux autres composants)
const HOME_COLOR       = "#FFD200"; // BEL — couleur pleine (tir non cadré)
const HOME_COLOR_LIGHT = "#FFF4A3"; // BEL — couleur claire (tir cadré)
const AWAY_COLOR       = "#FF5A6E"; // EGY — couleur pleine
const AWAY_COLOR_LIGHT = "#FFBCC7"; // EGY — couleur claire

// Générateur pseudo-aléatoire déterministe (LCG) — AUCUN Math.random.
// Mêmes paramètres que Numerical Recipes ; résultat stable entre les renders.
function seededRand(n: number): number {
  return ((Math.imul(1664525, n >>> 0) + 1013904223) >>> 0) / 4294967295;
}

// Position stable d'un point de tir, basée sur son index.
// Espaces de seed séparés (home: 0-based, away: 10000-based) pour éviter la symétrie.
function shotPos(idx: number, isHome: boolean): { x: number; y: number } {
  const seed = isHome ? idx * 2 : 10000 + idx * 2;
  const rx = seededRand(seed);
  const ry = seededRand(seed + 1);
  if (isHome) {
    // Moitié gauche : x ∈ [10, 177], y ∈ [8, 192]
    return { x: 10 + rx * 167, y: 8 + ry * 184 };
  } else {
    // Moitié droite : x ∈ [203, 370], y ∈ [8, 192]
    return { x: 203 + rx * 167, y: 8 + ry * 184 };
  }
}

export default function ShotsField({ data, theme }: { data: MatchData; theme: Theme }) {
  const h = data.stats.home;
  const a = data.stats.away;

  // Fond à 95% d'opacité : on ajoute F2 (≈95%) au hex #RRGGBB → #RRGGBBF2
  const panelBg95 = theme.panelBg.startsWith("#") ? theme.panelBg + "F2" : theme.panelBg;

  return (
    <div
      className="w-[300px] rounded-2xl border px-4 py-3 backdrop-blur-sm"
      style={{ background: panelBg95, borderColor: theme.panelBorder }}
    >
      {/* Libellés au-dessus du terrain */}
      <div className="mb-2 flex justify-between text-[13px] font-semibold">
        <span style={{ color: HOME_COLOR }}>{data.home.code} — {h.shotsTotal} tirs</span>
        <span style={{ color: AWAY_COLOR }}>{data.away.code} — {a.shotsTotal} tirs</span>
      </div>

      {/* SVG terrain vu du dessus */}
      <svg
        viewBox="0 0 380 200"
        className="w-full overflow-visible rounded-sm"
        aria-label="Terrain de tirs schématique"
      >
        <style>{`
          @keyframes shot-appear {
            from { opacity: 0; transform: scale(0); }
            to   { opacity: 1; transform: scale(1); }
          }
          .shot-dot {
            animation: shot-appear 0.4s ease-out forwards;
            transform-box: fill-box;
            transform-origin: center;
          }
          @media (prefers-reduced-motion: reduce) {
            .shot-dot { animation: none; }
          }
        `}</style>

        {/* Fond du terrain */}
        <rect width="380" height="200" fill="#13351f" rx="4" />

        {/* ── Lignes de terrain (#2e6b45) ── */}
        {/* Bordure intérieure */}
        <rect x="4" y="4" width="372" height="192" fill="none" stroke="#2e6b45" strokeWidth="1.5" />
        {/* Ligne médiane */}
        <line x1="190" y1="4" x2="190" y2="196" stroke="#2e6b45" strokeWidth="1" />
        {/* Rond central */}
        <circle cx="190" cy="100" r="28" fill="none" stroke="#2e6b45" strokeWidth="1" />
        <circle cx="190" cy="100" r="2" fill="#2e6b45" />

        {/* Surface domicile (gauche) */}
        <rect x="4"  y="56" width="76" height="88" fill="none" stroke="#2e6b45" strokeWidth="1" />
        <rect x="4"  y="74" width="36" height="52" fill="none" stroke="#2e6b45" strokeWidth="1" />
        <circle cx="58" cy="100" r="2" fill="#2e6b45" />

        {/* Surface extérieur (droite) */}
        <rect x="300" y="56" width="76" height="88" fill="none" stroke="#2e6b45" strokeWidth="1" />
        <rect x="340" y="74" width="36" height="52" fill="none" stroke="#2e6b45" strokeWidth="1" />
        <circle cx="322" cy="100" r="2" fill="#2e6b45" />

        {/* ── Points tirs domicile (moitié gauche) ── */}
        {Array.from({ length: h.shotsTotal }, (_, i) => {
          const { x, y } = shotPos(i, true);
          const cadre = i < h.shotsOn;
          return (
            <circle
              key={`h-${i}`}
              className="shot-dot"
              cx={x}
              cy={y}
              r={5}
              fill={cadre ? HOME_COLOR_LIGHT : HOME_COLOR}
              opacity={cadre ? 0.9 : 0.85}
            />
          );
        })}

        {/* ── Points tirs extérieur (moitié droite) ── */}
        {Array.from({ length: a.shotsTotal }, (_, i) => {
          const { x, y } = shotPos(i, false);
          const cadre = i < a.shotsOn;
          return (
            <circle
              key={`a-${i}`}
              className="shot-dot"
              cx={x}
              cy={y}
              r={5}
              fill={cadre ? AWAY_COLOR_LIGHT : AWAY_COLOR}
              opacity={cadre ? 0.9 : 0.85}
            />
          );
        })}
      </svg>

      {/* Légende */}
      <div className="mt-2 text-center text-[11px] text-[#7A8494]">
        tirs tentés · clair = cadré
      </div>
    </div>
  );
}
