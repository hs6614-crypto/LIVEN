import type { MetadataRoute } from "next";

const base = "https://livenhome.co.kr";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/reviews`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/quote`, changeFrequency: "monthly", priority: 0.7 },
  ];
}
