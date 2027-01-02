import type { Metadata } from "next";
import Site from "../Site";
import Guide, { Models, Table } from "../Guide";
import Local from "../Local";
import { RegionProvider } from "../Region";
import { visitorQuote } from "@/lib/quote";
import { loadDoc } from "@/lib/content";
import { catalog, crumbsLd, ldJson, share, shots, SITE } from "@/lib/agent";

export const dynamic = "force-dynamic";
const PATH = "/shop";

export async function generateMetadata(): Promise<Metadata> {
  const doc = await loadDoc();
  const title = "Shop AI Companion Figures: Life-Size, Silicone or TPE | Eveholm";
  const description = `Compare all Eveholm AI companion figures by height, material and build. Every Series 1 model is ${doc.shop.price}, with free sea freight, a plain box and 14-day returns. 18+.`;
  return { title, description, alternates: { canonical: PATH, types: { "text/plain": "/llms.txt" } }, ...share(doc, PATH, title, description) };
}

export default async function ShopRoute() {
  const [doc, start] = await Promise.all([loadDoc(), visitorQuote()]);
  const items = catalog(doc);
  const price = doc.shop.price || "";
  const height = (m: (typeof items)[number]) => m.specs.find((x) => /^height$/i.test(x.label))?.value || "";
  const builds = items.find((m) => m.series1)?.builds || [];
  const ld = [
    {
      "@context": "https://schema.org", "@type": "CollectionPage", "@id": `${SITE}${PATH}#page`, url: SITE + PATH, name: "Shop AI companion figures",
      mainEntity: { "@type": "ItemList", itemListElement: items.map((m, i) => ({ "@type": "ListItem", position: i + 1, name: m.name, url: m.url })) },
    },
    crumbsLd("Shop", PATH),
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(ld) }} />
      <RegionProvider start={start}>
        <Site doc={doc} article={
          <Guide title="Shop AI companion figures" dek={<>Life-size, realistic companions in silicone, hybrid or TPE. Every Series 1 model is <Local usd={price} />, whichever build you choose. Limited to the first 250 customers.</>}>
            <Models shots={shots(doc)} />
            <div className="art-b">
              <h2>Compare the models</h2>
              <Table head={["Model", "Height", "Builds"]} rows={items.map((m) => [<a key="a" href={`/shop/${m.slug}`}>{m.name}</a>, height(m), m.builds.map((b) => b.name).join(", ")])} />
              <p>Series 1 height can be customized from 160 to 170 cm. Email <a href="mailto:hello@eveholm.com">hello@eveholm.com</a> before you order.</p>
              <h2>Which build is right for you?</h2>
              <Table head={["Build", "What you get"]} rows={builds.map((b) => [b.name, b.description])} />
              <h2>New AI models</h2>
              <p>Series 1 is a small first run, so we can learn from the first 250 customers. A more advanced Eveholm series is coming soon. Details and prices will be shown here first.</p>
              <h2>Before you order</h2>
              <ul>
                <li>Sea freight is free and takes 3 to 4 weeks. Air freight takes 2 to 3 weeks. See <a href="/delivery-returns">delivery and returns</a>.</li>
                <li>She arrives in one plain, unmarked box, and your card statement shows only {doc.shop.billingName || "IT FLEW!"}.</li>
                <li>You have 14 days from delivery to return her.</li>
                <li>You must be 18 or older to buy.</li>
              </ul>
              <p>More questions? Read the <a href="/faq">FAQ</a>, or see how we compare with the <a href="/realbotix-alternatives">Realbotix robots</a>.</p>
            </div>
          </Guide>
        } />
      </RegionProvider>
    </>
  );
}
