import Site from "./Site";
import type { Metadata } from "next";
import { loadDoc } from "@/lib/content";
import { catalog, ldJson, SITE } from "@/lib/agent";

export const metadata: Metadata = { alternates: { canonical: "/", types: { "text/plain": "/llms.txt" } } };

export const dynamic = "force-dynamic";

export default async function Home() {
  const doc = await loadDoc();
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": `${SITE}/#org`, name: "Eveholm", url: SITE, logo: `${SITE}/icon.png`, email: "hello@eveholm.com" },
      { "@type": "ItemList", name: doc.shop.title, itemListElement: catalog(doc).map((m, i) => ({ "@type": "ListItem", position: i + 1, name: m.name, url: m.url })) },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(ld) }} />
      <Site doc={doc} />
    </>
  );
}
