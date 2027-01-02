import type { Metadata } from "next";
import Site from "../../Site";
import Article from "../../Article";
import { RegionProvider } from "../../Region";
import { visitorQuote } from "@/lib/quote";
import { loadDoc } from "@/lib/content";
import { catalog, ldJson } from "@/lib/agent";
import { ARTICLE, articleLd } from "@/lib/article";

export const dynamic = "force-dynamic";

const shotsOf = (doc: Awaited<ReturnType<typeof loadDoc>>) =>
  catalog(doc).filter((m) => m.images[0]).map((m) => ({ url: m.images[0], name: m.name, href: `/shop/${m.slug}` }));

export async function generateMetadata(): Promise<Metadata> {
  const images = shotsOf(await loadDoc()).slice(-1).map((s) => s.url);
  return {
    title: ARTICLE.seoTitle,
    description: ARTICLE.description,
    alternates: { canonical: ARTICLE.path },
    openGraph: { type: "article", title: ARTICLE.title, description: ARTICLE.description, url: ARTICLE.path, siteName: "Eveholm", publishedTime: ARTICLE.date, images },
    twitter: { card: "summary_large_image", title: ARTICLE.title, description: ARTICLE.description, images },
    robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  };
}

export default async function Research() {
  const [doc, start] = await Promise.all([loadDoc(), visitorQuote()]);
  const shots = shotsOf(doc);
  const lead = shots[shots.length - 1];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(articleLd(lead?.url)) }} />
      <RegionProvider start={start}><Site doc={doc} article={<Article shots={shots} lead={lead} />} /></RegionProvider>
    </>
  );
}
