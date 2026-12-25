import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Site from "../../Site";
import { RegionProvider } from "../../Region";
import { visitorQuote } from "@/lib/quote";
import { loadDoc, modelsOf, priceCents } from "@/lib/content";
import { ldJson, productLd } from "@/lib/agent";

export const dynamic = "force-dynamic";

type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const doc = await loadDoc();
  const m = modelsOf(doc).find((x) => x.slug === slug);
  if (!m) return {};
  const p = doc.products?.[slug];
  const img = m.photos.find((x) => x?.kind === "image")?.url;
  const h = p?.specs.find((x) => /^height$/i.test(x.label))?.value.split(" (")[0];
  return { title: `${m.name}: ${h ? `${h} ` : ""}Realistic AI Companion Doll, Silicone or TPE`, description: `${p?.summary || ""} A life-size love doll in full silicone, hybrid or TPE. Plain box, discreet billing, 14-day returns. 18+.`.trim(), alternates: { canonical: `/shop/${slug}`, types: { "text/plain": "/llms.txt" } }, openGraph: img ? { images: [img] } : undefined };
}

export default async function ProductRoute({ params }: P) {
  const { slug } = await params;
  const [doc, start] = await Promise.all([loadDoc(), visitorQuote()]);
  if (!modelsOf(doc).some((x) => x.slug === slug)) notFound();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(productLd(doc, slug)) }} />
      <RegionProvider start={start}><Site doc={doc} product={slug} canBuy={!!priceCents(doc.shop.price)} /></RegionProvider>
    </>
  );
}
