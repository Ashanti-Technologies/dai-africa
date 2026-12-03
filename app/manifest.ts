import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "DAI-Africa — Development Advocacy Initiative – Africa",
    short_name: "DAI-Africa",
    start_url: "/",
    display: "standalone",
    background_color: "#fbf8f2",
    theme_color: "#2f6b3a",
    icons: [{ src: "/icon.png", sizes: "512x512", type: "image/png" }],
  };
}
