import type { Metadata } from "next";
import Site from "../Site";
import { RegionProvider } from "../Region";
import { visitorQuote } from "@/lib/quote";
import { loadDoc } from "@/lib/content";
import { crumbsLd, ldJson, share, SITE } from "@/lib/agent";
import { faqLd } from "@/lib/faq";

export const dynamic = "force-dynamic";
const title = "AI Companion Doll FAQ: Price, Silicone vs TPE, Privacy | Eveholm";
const description = "Straight answers about AI companion dolls and realistic sex dolls: what they are, AI voice, silicone or TPE, price, discreet delivery, care and returns.";
export async function generateMetadata(): Promise<Metadata> {
  return { title, description, alternates: { canonical: "/faq", types: { "text/plain": "/llms.txt" } }, ...share(await loadDoc(), "/faq", title, description) };
}

export default async function FaqRoute() {
  const [doc, start] = await Promise.all([loadDoc(), visitorQuote()]);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([faqLd(doc, `${SITE}/faq`), crumbsLd("Questions and answers", "/faq")]) }} />
      <RegionProvider start={start}><Site doc={doc} faq /></RegionProvider>
    </>
  );
}
