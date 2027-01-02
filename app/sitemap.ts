import type { MetadataRoute } from "next";
import { docUpdated, loadDoc } from "@/lib/content";
import { catalog, SITE } from "@/lib/agent";
import { ARTICLE } from "@/lib/article";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [doc, changed] = await Promise.all([loadDoc(), docUpdated()]);
  const lastModified = changed;
  return [{ url: SITE, lastModified }, { url: `${SITE}/shop`, lastModified }, { url: `${SITE}/faq` }, { url: `${SITE}/creators` }, { url: `${SITE}/delivery-returns` }, { url: `${SITE}/specs-safety`, lastModified }, { url: `${SITE}/privacy` }, { url: `${SITE}/terms` }, { url: `${SITE}/realbotix-alternatives`, lastModified: "2026-12-25" }, { url: SITE + ARTICLE.path, lastModified: ARTICLE.date }, ...catalog(doc).map((m) => ({ url: m.url, lastModified, images: m.images }))];
}
