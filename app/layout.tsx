import type { Metadata, Viewport } from "next";
import GameTopControls from "@/components/GameTopControls";
import { GameSettingsProvider } from "@/components/GameSettingsProvider";
import MobileLandscapeHint from "@/components/MobileLandscapeHint";
import PWAInstaller from "@/components/PWAInstaller";
import "./globals.css";

// Applied before paint so day/night mode never flashes the wrong theme.
const themeScript = `
(function () {
  try {
    var saved = localStorage.getItem("neon-game-hub-theme");
    var light = saved
      ? saved === "light"
      : window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;
    document.documentElement.dataset.theme = light ? "light" : "dark";
  } catch (error) {
    document.documentElement.dataset.theme = "dark";
  }
})();
`;

export const metadata: Metadata = {
  title: "Game Hub by AungPyaeSoneUCS",
  applicationName: "Game Hub",
  description: "A collection of browser games by AungPyaeSoneUCS, built with Next.js.",
  authors: [{ name: "AungPyaeSoneUCS", url: "https://github.com/AungPyaeSoneUCS" }],
  creator: "AungPyaeSoneUCS",
  publisher: "AungPyaeSoneUCS",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icon-192.png",
    apple: "/icon-192.png",
  },
  appleWebApp: {
    capable: true,
    title: "Game Hub",
    statusBarStyle: "black-translucent",
  },
  formatDetection: {
    telephone: false,
  },
  verification: {
    google: "FQpaR_Tv1rs12td65W3__R1tAcFm_3LgKzhdnNZPazw",
  },
  other: {
    "google-site-verification": "vyG_LrozmDpy8fFdpRkY1h7iAb5YMue3bYys50hhSII",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  colorScheme: "dark light",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#020617" },
    { media: "(prefers-color-scheme: light)", color: "#f8fafc" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="bg-slate-950 text-slate-100 antialiased">
        <GameSettingsProvider>
          {children}
          <GameTopControls />
          <MobileLandscapeHint />
          <PWAInstaller />
        </GameSettingsProvider>
      </body>
    </html>
  );
}
