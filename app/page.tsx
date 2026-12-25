import Site from "./Site";
import { RegionProvider } from "./Region";
import { visitorQuote } from "@/lib/quote";
import type { Metadata } from "next";
import { loadDoc } from "@/lib/content";
import { catalog, ldJson, SITE } from "@/lib/agent";

export const metadata: Metadata = { alternates: { canonical: "/", types: { "text/plain": "/llms.txt" } } };

export const dynamic = "force-dynamic";

export default async function Home() {
  const [doc, start] = await Promise.all([loadDoc(), visitorQuote()]);
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": `${SITE}/#org`, name: "Eveholm", description: "Online store for life-size, realistic AI companion dolls.", url: SITE, logo: `${SITE}/icon.png`, email: "hello@eveholm.com", sameAs: ["https://www.trustpilot.com/review/eveholm.com"] },
      { "@type": "WebSite", "@id": `${SITE}/#site`, name: "Eveholm", url: SITE, publisher: { "@id": `${SITE}/#org` } },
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
