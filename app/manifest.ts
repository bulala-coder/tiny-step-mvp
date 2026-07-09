import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "一點點｜TinyStep",
    short_name: "一點點",
    description: "每天一點點，慢慢變成你想成為的人。",
    start_url: "/",
    display: "standalone",
    background_color: "#F8F5EF",
    theme_color: "#8FB996",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
