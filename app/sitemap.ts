import type { MetadataRoute } from "next";
import { GAME_ROUTES } from "@/lib/game-guides";
import { getSiteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();

  return GAME_ROUTES.map((path) => ({
    url: `${siteUrl}${path}`,
    changeFrequency: "weekly",
    priority: path === "/game" ? 1 : 0.8,
  }));
}
