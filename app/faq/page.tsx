import type { Metadata } from "next";
import Site from "../Site";
import { RegionProvider } from "../Region";
import { visitorQuote } from "@/lib/quote";
import { loadDoc } from "@/lib/content";
import { ldJson, SITE } from "@/lib/agent";
import { faqLd } from "@/lib/faq";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "AI Companion Doll FAQ: Price, Silicone vs TPE, Privacy | Eveholm",
  description: "Straight answers about AI companion dolls and realistic sex dolls: what they are, AI voice, silicone or TPE, price, discreet delivery, care and returns.",
  alternates: { canonical: "/faq", types: { "text/plain": "/llms.txt" } },
};

export default async function FaqRoute() {
  const [doc, start] = await Promise.all([loadDoc(), visitorQuote()]);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(faqLd(doc, `${SITE}/faq`)) }} />
      <RegionProvider start={start}><Site doc={doc} faq /></RegionProvider>
    </>
  );
}
