import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "FreeGym — Free Gym For All",
    short_name: "FreeGym",
    description:
      "تطبيقك المجاني لتنظيم تمارينك ومتابعة التقويم الشهري ومشاهدة شرح التمارين بالفيديو",
    start_url: "/",
    display: "standalone",
    background_color: "#09090b",
    theme_color: "#09090b",
    orientation: "portrait",
    icons: [
      {
        src: "/icon",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}