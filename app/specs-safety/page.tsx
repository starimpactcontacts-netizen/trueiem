import type { Metadata } from "next";
import Site from "../Site";
import Guide, { Table } from "../Guide";
import Local from "../Local";
import { RegionProvider } from "../Region";
import { visitorQuote } from "@/lib/quote";
import { loadDoc } from "@/lib/content";
import { catalog, crumbsLd, ldJson, share, SITE } from "@/lib/agent";

export const dynamic = "force-dynamic";
const PATH = "/specs-safety";
const title = "AI Companion Figure Specs, Safety and Privacy | Eveholm";
const description = "Height, weight, materials and parcel size for every Eveholm companion figure, plus how to lift, clean and store her safely and what stays private.";

export async function generateMetadata(): Promise<Metadata> {
  return { title, description, alternates: { canonical: PATH, types: { "text/plain": "/llms.txt" } }, ...share(await loadDoc(), PATH, title, description) };
}

export default async function SpecsSafetyRoute() {
  const [doc, full, start] = await Promise.all([loadDoc(), loadDoc(true), visitorQuote()]);
  const adult = catalog(doc).flatMap((m) => { const a = full.products?.[m.slug]?.adult; return a?.length ? [{ name: m.name, a }] : []; });
  const models = catalog(doc).filter((m) => m.series1);
  const spec = (label: string) => models.map((m) => m.specs.find((x) => x.label === label)?.value);
  const row = (label: string, values: (string | undefined)[]) => [label, ...values.map((v) => v || "")];
  const mail = <a href="mailto:hello@eveholm.com">hello@eveholm.com</a>;
  const ld = [{ "@context": "https://schema.org", "@type": "WebPage", "@id": `${SITE}${PATH}#page`, url: SITE + PATH, name: title, description }, crumbsLd("Specs and safety", PATH)];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(ld) }} />
      <RegionProvider start={start}>
        <Site doc={doc} article={
          <Guide title="Specs, safety and privacy" dek="What she is made of, how to handle her safely, and what stays private." by={<>Last updated <time dateTime="2026-12-28">28 December 2026</time>.</>}>
            <div className="art-b">
              <h2 id="specs">Specifications</h2>
              <Table head={["Series 1", ...models.map((m) => m.name.split(" ").pop()!)]} rows={[
                row("Height", spec("Height")),
                row("Custom height", models.map(() => "160–170 cm")),
                row("Builds", models.map((m) => m.builds.map((b) => b.name).join(", "))),
                row("Skeleton", spec("Skeleton")),
                row("Exterior", spec("Exterior")),
                ["Price", ...models.map((m) => <Local key={m.slug} usd={doc.shop.price || "$1,900"} />)],
              ]} caption={<>Packed, the 168 cm model weighs about 30 kg (66 lb) in a parcel of 136 × 36 × 23 cm. For a custom height, email {mail} before you order. Series 1 is limited to the first 250 customers.</>} />
              <h2>Materials</h2>
              <Table head={["Build", "What it is", "Good to know"]} rows={[
                ["Full silicone", "Silicone from head to toe", "The most durable and the easiest to clean"],
                ["Hybrid", "Silicone head, TPE body", "Detailed face, softer body. Care for the body as TPE"],
                ["TPE", "TPE from head to toe", "Soft and flexible. More porous, so it needs more care"],
              ]} />
              <h2 id="safety">Using her safely</h2>
              <ul>
                <li><strong>Lifting:</strong> she is heavy. Plan for two people to lift the parcel, and support her body and head when you move her.</li>
                <li><strong>Joints:</strong> move them slowly and stop when you feel resistance. Keep fingers clear of the joints as they bend.</li>
                <li><strong>Standing or sitting:</strong> do not leave her where she can tip over or fall on someone.</li>
                <li><strong>Hygiene:</strong> wash her before first use and after every use with lukewarm water and mild, unscented soap. Dry her fully, inside and out.</li>
                <li><strong>Material compatibility:</strong> use water-based products only, lubricants included. Silicone-based lubricants can damage silicone, and oil-based cleaners, lotions and lubricants can damage TPE.</li>
                <li><strong>Skin:</strong> stop if you notice irritation, and do not use her on broken or irritated skin.</li>
                <li><strong>Heat:</strong> keep her away from flames, heaters and strong sun.</li>
                <li><strong>Water and electronics:</strong> the outside is waterproof, but modules are not. Keep water away from the neck joint and any module. Switch off and unplug anything electric before cleaning, and do not leave heating on unattended.</li>
                <li><strong>Children and pets:</strong> store her out of their reach.</li>
              </ul>
              <p>She is not a medical device or a toy. If anything looks broken or sharp, stop using her and email {mail} with photos.</p>
              <h2 id="adult">Adults only (18+)</h2>
              <p>You must be 18 or older to buy. Every model we sell is an adult product and represents an adult.</p>
              {adult.map((m) => <p key={m.name}><strong>{m.name}:</strong> {m.a.map((x) => `${x.label}: ${x.value}`).join(". ")}.</p>)}
              <h2 id="privacy">Your privacy</h2>
              <ul>
                <li><strong>Your parcel:</strong> one plain, unmarked box.</li>
                <li><strong>Your card statement:</strong> only {doc.shop.billingName || "IT FLEW!"}. Nothing about what you bought.</li>
                <li><strong>Your payment:</strong> Stripe handles cards. We never see your card number.</li>
                <li><strong>Your data:</strong> we do not sell it, and we run no advertising trackers. The <a href="/privacy">privacy policy</a> lists what we collect and who handles it.</li>
              </ul>
              <h2 id="ai">AI and your conversations</h2>
              <p>Without an AI add-on she does not talk or connect to an app. You pose her by hand.</p>
              <p>The AI add-ons work through the Eveholm app. AI that talks with you has to process what you say, so you should know what is stored, where and for how long before you buy one. Email {mail} with any question about it.</p>
              <p>AI can be wrong. Do not rely on it for medical, legal or emergency help.</p>
              <p>The chat on this website is separate. Your messages there can be processed by an AI provider, so leave out card numbers and private details.</p>
              <p><a href="/shop">Shop AI companion figures</a></p>
            </div>
          </Guide>
        } />
      </RegionProvider>
    </>
  );
}
