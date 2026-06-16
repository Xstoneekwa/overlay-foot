export type Theme = {
  panelBg: string;
  panelBorder: string;
  accent: string;
  textColor: string;
  liveLabel: string;
};

const defaultTheme: Theme = {
  panelBg: "#0C0F14",
  panelBorder: "rgba(43,217,138,0.2)",
  accent: "#2BD98A",
  textColor: "#FFFFFF",
  liveLabel: "LIVE",
};

const themes: Record<number, Theme> = {
  1: defaultTheme, // World Cup
  2: {             // Champions League
    panelBg: "#0A0E2A",
    panelBorder: "#26307A",
    accent: "#5BD6FF",
    textColor: "#E8ECFF",
    liveLabel: "LIVE",
  },
  39: {            // Premier League
    panelBg: "#37003C",
    panelBorder: "#5A1A60",
    accent: "#00FF85",
    textColor: "#FFFFFF",
    liveLabel: "LIVE",
  },
  61: {            // Ligue 1
    panelBg: "#0B1B3A",
    panelBorder: "#28406E",
    accent: "#FFC400",
    textColor: "#FFFFFF",
    liveLabel: "LIVE",
  },
  140: {           // La Liga
    panelBg: "#101633",
    panelBorder: "#34406E",
    accent: "#FF4B44",
    textColor: "#FFFFFF",
    liveLabel: "EN DIRECTO",
  },
};

export function getTheme(leagueId: number): Theme {
  return themes[leagueId] ?? defaultTheme;
}
