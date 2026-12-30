import { site } from "@/lib/site";
import { lastUpdated } from "@/lib/rates";
export default function sitemap() {
  return [{ url: site.url, lastModified: lastUpdated, changeFrequency: "daily", priority: 1 }];
}
