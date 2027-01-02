import type { Metadata } from "next";
import Site from "../Site";
import Guide from "../Guide";
import { RegionProvider } from "../Region";
import { visitorQuote } from "@/lib/quote";
import { loadDoc } from "@/lib/content";
import { crumbsLd, ldJson, share } from "@/lib/agent";

export const dynamic = "force-dynamic";
const PATH = "/terms";
const title = "Terms of Sale | Eveholm";
const description = "The terms for buying from Eveholm: who can order, prices and payment, delivery, 14-day returns, faulty items and your legal rights.";
const mail = <a href="mailto:hello@eveholm.com">hello@eveholm.com</a>;

export async function generateMetadata(): Promise<Metadata> {
  return { title, description, alternates: { canonical: PATH }, ...share(await loadDoc(), PATH, title, description) };
}

export default async function TermsRoute() {
  const [doc, start] = await Promise.all([loadDoc(), visitorQuote()]);
  const s = doc.shop;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(crumbsLd("Terms of sale", PATH)) }} />
      <RegionProvider start={start}>
        <Site doc={doc} article={
          <Guide title="Terms of sale" dek="The terms that apply when you use eveholm.com or buy from us, in plain language." by={<>Last updated <time dateTime="2027-01-02">2 January 2027</time>.</>}>
            <div className="art-b">
              <h2>Who you are buying from</h2>
              <p>You are buying from Eveholm, the store at eveholm.com, operated by Eveholm LLC, a Wyoming limited liability company in the United States. You can reach us at {mail}.</p>
              <h2>Who can order</h2>
              <p>You must be 18 or older. Rules on adult dolls differ between countries, so check that you may own and import one where you live before you order.</p>
              <h2>Your order</h2>
              <p>You place an order when you pay, and our agreement starts when the payment is confirmed. If we cannot supply what you ordered, or a price was clearly wrong, we tell you and refund what you paid. If an AI assistant shops for you, you must approve the order and confirm your age yourself.</p>
              <h2>Prices and payment</h2>
              <ul>
                <li>The total is shown before you pay. We cover import duties for some orders, but not all. Unless we have confirmed in writing that yours is covered, import duties and local taxes are not included and you pay them if they apply.</li>
                <li>Card payments are processed by Stripe and appear on your statement as {s.billingName || "IT FLEW!"}.</li>
                <li>Klarna payment plans are an agreement between you and Klarna, under Klarna’s own terms. Klarna decides who is approved.</li>
                <li>Crypto payments are arranged by email at <a href="mailto:hello@eveholm.com">hello@eveholm.com</a>. Send the exact amount to the address and network we confirm with you. A transfer sent to another address or network usually cannot be recovered.</li>
              </ul>
              <h2>Reservations</h2>
              <p>On some models you can pay a small amount to reserve. It holds your place and the price shown that day, with no end date, and comes off the total. Import duties and air freight are not part of that price. You can cancel and get the amount back in full any time before you pay the rest. If we can no longer supply the model, we refund it.</p>
              <h2>The product</h2>
              <p>Series 1 is a limited first run for the first 250 customers. Height can be customized from 160 to 170 cm if you agree it with us by email before you order. Weight and measurements can vary slightly by build. Series 1 does not talk or move by itself unless you add an AI add-on that does so, and it does not walk.</p>
              <h2>Delivery</h2>
              <p>Delivery times are estimates: 3 to 4 weeks by sea and 2 to 3 weeks by air. If your order is running late, email us. You keep any right the law gives you to cancel and be refunded when a delivery is late. The options are on <a href="/delivery-returns">delivery and returns</a>.</p>
              <h2>Changing your mind</h2>
              <p>You have 14 days from the day your order arrives to tell us you want to return it. You do not have to give a reason. Email {mail} with your order number before you send anything, and we send you the return details. Want to cancel before it ships? Email us as soon as you can.</p>
              <h2>Faulty or damaged items</h2>
              <p>If something is faulty, damaged or not what you ordered, email us with your order number and photos. The legal guarantee in your country applies. In the EU it is at least two years from delivery.</p>
              <h2>Using the product</h2>
              <p>Follow the care advice in our <a href="/faq">FAQ</a>. She is heavy, so plan for two people when you lift the box. We are not responsible for damage caused by using, cleaning or storing her against that advice.</p>
              <h2>The website and chat</h2>
              <p>The text, photos and design on this site belong to Eveholm or its partners, and you may not copy them to sell your own products. The chat gives automatic answers that can be wrong. For anything important, email us.</p>
              <h2 id="creators">Creator program</h2>
              <p>Creators share a code and earn commission on orders placed with it. By joining you agree to this:</p>
              <ul>
                <li>You earn 10% of the price of the order in US dollars, without freight. It is shown in your creator account.</li>
                <li>We pay it after the order is delivered and its 14-day return period has ended. Cancelled, returned, refunded or disputed orders earn nothing, and neither do your own orders.</li>
                <li>Say clearly in every post that you earn from sales, for example “ad” or “paid partnership”. The law requires it in most countries.</li>
                <li>Only say things that are true. Don’t pretend to be Eveholm, send spam, or promote us to anyone under 18, and follow the rules of the platform you post on.</li>
                <li>You are 18 or older, and you pay any tax on what you earn.</li>
                <li>You can leave at any time. We can change or end the program, or switch off a code that breaks these rules. Commission you have already earned fairly is still paid.</li>
              </ul>
              <h2>Our responsibility</h2>
              <p>We are responsible for loss you suffer because we broke these terms, as long as that loss was foreseeable. Nothing here limits responsibility that the law does not allow us to limit.</p>
              <h2>Your legal rights come first</h2>
              <p>These terms do not take away the consumer rights you have in the country where you live. If a term here conflicts with them, those rights apply. If something goes wrong, email us first so we can try to fix it. You can also turn to your local consumer authority or court.</p>
              <h2>Changes</h2>
              <p>The terms on this page when you order are the ones that apply to that order. How we handle your data is in our <a href="/privacy">privacy policy</a>.</p>
            </div>
          </Guide>
        } />
      </RegionProvider>
    </>
  );
}
