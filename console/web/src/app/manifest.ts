import type { MetadataRoute } from "next";

// Lets a phone add the console to its home screen as an app of its own (audit 2, P2-16).
export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "S.C.O.U.T. Console",
    short_name: "SCOUT",
    description: "The S.C.O.U.T. team console: the buoys, shore stations and team.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [{ src: "/apple-icon.png", sizes: "180x180", type: "image/png" }, { src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
