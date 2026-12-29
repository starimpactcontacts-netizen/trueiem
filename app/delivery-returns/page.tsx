import type { Metadata } from "next";
import Site from "../Site";
import Guide, { Table } from "../Guide";
import Local from "../Local";
import { RegionProvider } from "../Region";
import { visitorQuote } from "@/lib/quote";
import { loadDoc } from "@/lib/content";
import { WORLDWIDE } from "@/lib/countries";
import { crumbsLd, delivery, ldJson, share, SITE } from "@/lib/agent";

export const dynamic = "force-dynamic";
const PATH = "/delivery-returns";
const title = "Discreet Delivery and Returns: Plain Box, 14 Days | Eveholm";
const description = "How Eveholm delivers AI companion dolls: free sea freight in 3 to 4 weeks or air in 2 to 3, one plain box, a neutral card statement, tracking and 14-day returns.";

export async function generateMetadata(): Promise<Metadata> {
  return { title, description, alternates: { canonical: PATH, types: { "text/plain": "/llms.txt" } }, ...share(await loadDoc(), PATH, title, description) };
}

export default async function DeliveryRoute() {
  const [doc, start] = await Promise.all([loadDoc(), visitorQuote()]);
  const air = delivery(doc).find((d) => d.id === "air")!.price_usd;
  const ld = [{ "@context": "https://schema.org", "@type": "WebPage", "@id": `${SITE}${PATH}#page`, url: SITE + PATH, name: title, description }, crumbsLd("Delivery and returns", PATH)];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(ld) }} />
      <RegionProvider start={start}>
        <Site doc={doc} article={
          <Guide title="Delivery and returns" dek="Private from checkout to your door. Here is how she gets to you, and what to do if you change your mind.">
            <div className="art-b">
              <h2>Delivery options</h2>
              <Table head={["Option", "Time", "Price"]} rows={[["Sea freight", "3 to 4 weeks", "Free"], ["Air freight", "2 to 3 weeks", <Local key="air" usd={`$${air}`} air />]]} />
              <p>You choose at checkout. We email you the tracking when your order ships, and you can follow it any time with <a href="/#track">Track your order</a>.</p>
              <h2>What other people see</h2>
              <ul>
                <li><strong>The box:</strong> one plain, unmarked, reinforced box. Nothing on the outside says what is inside.</li>
                <li><strong>Your card statement:</strong> only {doc.shop.billingName || "IT FLEW!"}. Nothing about dolls or what you bought.</li>
              </ul>
              <h2>Where we deliver</h2>
              <p>{WORLDWIDE}</p>
              <h2>Import duties and tax</h2>
              <p>We cover import duties for some orders, depending on the country. Email <a href="mailto:hello@eveholm.com">hello@eveholm.com</a> before you order and we confirm whether yours is covered.</p>
              <p>Unless we have confirmed it, import duties and local taxes are not included in the price. Your customs office can tell you what applies.</p>
              <h2>Returns</h2>
              <p>You have 14 days from the day your order arrives. Email <a href="mailto:hello@eveholm.com">hello@eveholm.com</a> with your order number, which starts with EH, and we send you the return details.</p>
              <h2>If something arrives damaged</h2>
              <p>Keep the packaging, take photos of the box and the damage, and email us your order number as soon as you can.</p>
              <p><a href="/shop">Shop AI companion dolls</a></p>
            </div>
          </Guide>
        } />
      </RegionProvider>
    </>
  );
}
