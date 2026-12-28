import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Kairo | Daily planner",
    short_name: "Kairo",
    description: "Plan your day, start a two-minute task and practise a skill.",
    start_url: "/",
    display: "standalone",
    theme_color: "#153f36",
    background_color: "#faf8f0",
    icons: [192,512].map(size => ({
      src: "/kairo-"+size+".png", sizes: size+"x"+size, type: "image/png"
    }))
  };
}
