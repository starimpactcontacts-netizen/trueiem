import type { MetadataRoute } from "next";
import { loadDoc } from "@/lib/content";
import { catalog, SITE } from "@/lib/agent";
import { ARTICLE } from "@/lib/article";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return [{ url: SITE }, { url: `${SITE}/faq` }, { url: SITE + ARTICLE.path, lastModified: ARTICLE.date }, ...catalog(await loadDoc()).map((m) => ({ url: m.url, images: m.images }))];
}
