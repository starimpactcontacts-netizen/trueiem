import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Site from "../../Site";
import { RegionProvider } from "../../Region";
import { visitorQuote } from "@/lib/quote";
import { loadDoc, modelsOf } from "@/lib/content";
import { priced } from "@/lib/pricing";
import { crumbsLd, ldJson, productLd, share } from "@/lib/agent";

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
  const price = priced(doc, slug);
  const kind = p?.kind || "";
  const title = p?.listed ? `${m.name} | ${p.listed}` : price.own ? `${m.name}: ${h ? `${h} ` : ""}${kind.replace(/^life-size /, "").replace(/\b[a-z]/g, (x) => x.toUpperCase())}` : `${m.name}: ${h ? `${h} ` : ""}Realistic AI Companion Doll, Silicone or TPE`;
  const description = price.own ? `Meet ${m.name}, a ${h ? `${h} ` : ""}${kind}. ${price.usd}, free sea freight, plain box, 14-day returns. 18+.` : `Meet ${m.name}, a ${h ? `${h} ` : ""}life-size, realistic AI companion doll in silicone, hybrid or TPE. ${doc.shop.price || ""}, free sea freight, plain box, 14-day returns. 18+.`;
  return { title, description, alternates: { canonical: `/shop/${slug}`, types: { "text/plain": "/llms.txt" } }, ...share(doc, `/shop/${slug}`, title, description, img) };
}

export default async function ProductRoute({ params }: P) {
  const { slug } = await params;
  const [doc, start] = await Promise.all([loadDoc(), visitorQuote()]);
  if (!modelsOf(doc).some((x) => x.slug === slug)) notFound();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([productLd(doc, slug), crumbsLd(modelsOf(doc).find((x) => x.slug === slug)!.name, `/shop/${slug}`)]) }} />
      <RegionProvider start={start}><Site doc={doc} product={slug} canBuy={!!priced(doc, slug).total} /></RegionProvider>
    </>
  );
}
