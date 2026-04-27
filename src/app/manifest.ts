import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MetroNon — Premium Metronome",
    short_name: "MetroNon",
    description: "Precision metronome with sequencing, profiles, and beautiful design.",
    start_url: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#0a0b0d",
    theme_color: "#0a0b0d",
    categories: ["music", "productivity", "utilities"],
    icons: [
      {
        src: "/icons/icon-192.svg",
        sizes: "192x192",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.svg",
        sizes: "512x512",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.svg",
        sizes: "512x512",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
  };
}
