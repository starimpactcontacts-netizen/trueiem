import type { Metadata } from "next";
import Site from "../Site";
import Guide, { Table } from "../Guide";
import { RegionProvider } from "../Region";
import { visitorQuote } from "@/lib/quote";
import { loadDoc } from "@/lib/content";
import { crumbsLd, ldJson, share, SITE } from "@/lib/agent";

export const dynamic = "force-dynamic";
const PATH = "/realbotix-alternatives";
const DATE = "2026-12-25";
const h1 = "Realbotix alternatives: prices, features and what you can order now";
const title = "Realbotix Alternatives 2027: Prices and Features | Eveholm";
const description = "Realbotix costs $11,950 to $59,950 and is due from the second half of 2027, US only. Compare it with Lovense Emily, Somnia Lab and Eveholm, on sale now for $1,900.";
const out = { target: "_blank", rel: "noopener" };

export async function generateMetadata(): Promise<Metadata> {
  return { title, description, alternates: { canonical: PATH, types: { "text/plain": "/llms.txt" } }, ...share(await loadDoc(), PATH, title, description) };
}

// Prices are in US dollars throughout, as the makers publish them. Checked on DATE.
export default async function AlternativesRoute() {
  const [doc, start] = await Promise.all([loadDoc(), visitorQuote()]);
  const ld = [
    {
      "@context": "https://schema.org", "@type": "Article", "@id": `${SITE}${PATH}#article`, headline: h1, description, url: SITE + PATH, mainEntityOfPage: SITE + PATH,
      datePublished: DATE, dateModified: DATE, inLanguage: "en", author: { "@type": "Organization", name: "Eveholm", url: SITE }, publisher: { "@id": `${SITE}/#org` },
    },
    crumbsLd("Realbotix alternatives", PATH),
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(ld) }} />
      <RegionProvider start={start}>
        <Site doc={doc} article={
          <Guide title={h1} dek="A full-body Realbotix robot is $59,950, and deliveries are expected from the second half of 2027. Here is what else there is, from $1,900."
            by={<>By Eveholm. We sell companion figures, so one of these is ours. <time dateTime={DATE}>25 December 2026</time>.</>}>
            <div className="art-b">
              <section className="art-key">
                <h2>In short</h2>
                <ul>
                  <li>Want a robot that talks and moves, and happy to wait and pay for it? Realbotix is the one to look at.</li>
                  <li>Want a life-size, realistic companion at home soon? Eveholm Series 1 is $1,900 and ships now.</li>
                  <li>Lovense Emily and Somnia Lab sit in between on price, but neither is a finished product on sale yet.</li>
                </ul>
              </section>
              <h2>Side by side</h2>
              <Table head={["Product", "Price", "What it does", "Can you get it?"]} rows={[
                [<a key="e" href="/shop">Eveholm Series 1</a>, "$1,900", "Life-size, posable figure in silicone, hybrid or TPE. AI voice and AI movement are optional add-ons. Does not walk.", "On sale now, 3 to 4 weeks by sea"],
                ["Lovense Emily", "$4,000 to $8,000 announced", "Talks, moves her head and lips, posable body", "Prototype, planned for 2027"],
                ["Realbotix, tabletop", "$11,950 plus AI plan", "Talks, moves its face. 31 to 32 inches tall", "Reservations, second half of 2027, US only"],
                ["Somnia Lab Model L", "$15,000 to $44,000 estimated", "Planned as a humanoid that talks and moves", "Deposits, promised for late 2027"],
                ["Realbotix, full body", "$59,950 plus AI plan", "Talks and moves, 39 degrees of freedom. 72 to 77 inches tall", "Reservations, second half of 2027, US only"],
              ]} caption="US dollar prices as listed or reported in December 2026, before shipping and tax." />
              <h2>What Realbotix really costs</h2>
              <ul>
                <li>$199 deposit today, half the price before it is built and the rest, plus shipping, before it is sent.</li>
                <li>An AI plan is required. It starts at $19.99 a month for 10 hours of conversation and goes up to $199.</li>
                <li>The vision system, which recognises who it is speaking with, is a $24,950 add-on.</li>
                <li>The first run is 225 tabletop and 25 full-body robots.</li>
              </ul>
              <h2>Choose Realbotix if</h2>
              <p>You want a machine that speaks, moves its face and holds a conversation, you live in the United States, and the budget and the wait are fine with you. Realbotix presents its robots as companions, hosts and helpers.</p>
              <h2>Choose Eveholm if</h2>
              <p>You want a full-size companion that looks and feels real, at a price that is not a car loan. There is no monthly plan, delivery by sea is free, the box is plain and you have 14 days to return her. You pose her by hand, and talking or moving by herself needs an optional AI add-on. A more advanced Eveholm series is coming soon.</p>
              <h2>Two different Series 1</h2>
              <p>Realbotix and Eveholm both use the name Series 1. The companies are not connected, and the products are very different, so check which one you are reading about.</p>
              <h2>Sources</h2>
              <ul>
                <li>Realbotix, <a href="https://www.realbotix.com/pricing" {...out}>What Realbotix Series 1 Costs</a></li>
                <li>Interesting Engineering, <a href="https://interestingengineering.com/ai-robotics/lovenses-companion-robot-doll-unveiled" {...out}>Lovense debuts AI companion robot</a></li>
                <li>Pasquale Pillitteri, <a href="https://pasqualepillitteri.it/en/news/13529/chinese-sex-robot-video-somnia-lab-mocap" {...out}>Somnia Lab reveals its Model L plan</a></li>
                <li>The Daily Caller, <a href="https://dailycaller.com/2026/12/04/china-ai-sex-robots-somnia-lab-model-l/" {...out}>price estimate for Model L</a></li>
                <li>Eveholm Research, <a href="/research/ai-sex-robots-2027">AI Sex Robots in 2027</a>, with the full source list</li>
              </ul>
              <p>Product names belong to their owners. Found a mistake? Write to <a href="mailto:hello@eveholm.com">hello@eveholm.com</a> and we will correct it.</p>
            </div>
          </Guide>
        } />
      </RegionProvider>
    </>
  );
}
