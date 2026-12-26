import Site from "./Site";
import { RegionProvider } from "./Region";
import { visitorQuote } from "@/lib/quote";
import type { Metadata } from "next";
import { loadDoc } from "@/lib/content";
import { metadata as base } from "./layout";
import { FILM, SOCIALS } from "@/lib/social";
import { catalog, ldJson, share, SITE } from "@/lib/agent";

export async function generateMetadata(): Promise<Metadata> {
  return { alternates: { canonical: "/", types: { "text/plain": "/llms.txt" } }, ...share(await loadDoc(), "/", String(base.title), String(base.description)) };
}

export const dynamic = "force-dynamic";

export default async function Home() {
  const [doc, start] = await Promise.all([loadDoc(), visitorQuote()]);
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "OnlineStore", "@id": `${SITE}/#org`, name: "Eveholm", description: "Online store for life-size, realistic AI companion dolls.", url: SITE, logo: `${SITE}/icon.png`, email: "hello@eveholm.com", contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: "hello@eveholm.com" }, sameAs: [...SOCIALS.map((s) => s.href), "https://www.trustpilot.com/review/eveholm.com"] },
      { "@type": "WebSite", "@id": `${SITE}/#site`, name: "Eveholm", url: SITE, publisher: { "@id": `${SITE}/#org` } },
      { "@type": "VideoObject", name: FILM.title, description: "Introducing Eveholm. Life-size, realistic AI companion dolls.", thumbnailUrl: `${SITE}/film.jpg`, uploadDate: FILM.date, duration: FILM.length, embedUrl: `https://www.youtube.com/embed/${FILM.id}`, publisher: { "@id": `${SITE}/#org` } },
      { "@type": "ItemList", name: doc.shop.title, itemListElement: catalog(doc).map((m, i) => ({ "@type": "ListItem", position: i + 1, name: m.name, url: m.url })) },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(ld) }} />
      <RegionProvider start={start}><Site doc={doc} /></RegionProvider>
    </>
  );
}
