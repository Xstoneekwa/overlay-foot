import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Overlay Match — Xstone Ekwa",
  description: "Overlay live foot transparent pour OBS",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
