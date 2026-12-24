import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Site from "../../Site";
import { loadDoc, modelsOf, priceCents } from "@/lib/content";

export const dynamic = "force-dynamic";

type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const doc = await loadDoc();
  const m = modelsOf(doc).find((x) => x.slug === slug);
  if (!m) return {};
  const p = doc.products?.[slug];
  const img = m.photos.find((x) => x?.kind === "image")?.url;
  return { title: `${m.name} | ${doc.brand}`, description: p?.summary, openGraph: img ? { images: [img] } : undefined };
}

export default async function ProductRoute({ params }: P) {
  const { slug } = await params;
  const doc = await loadDoc();
  if (!modelsOf(doc).some((x) => x.slug === slug)) notFound();
  return <Site doc={doc} product={slug} canBuy={!!process.env.STRIPE_SECRET_KEY && !!priceCents(doc.shop.price)} />;
}
