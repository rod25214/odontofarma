import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "OdontoFarma",
    short_name: "OdontoFarma",
    description: "Cálculo farmacológico odontopediátrico",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    // Dark theme background (oklch(0.145 0 0) = #0a0a0a). The installed
    // app paints the bottom system bar with this color and freezes it at
    // install time: it does not follow the in-app light/dark toggle.
    background_color: "#0a0a0a",
    theme_color: "#0a0a0a",
    lang: "pt-BR",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
