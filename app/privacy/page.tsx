import type { Metadata } from "next";
import Site from "../Site";
import Guide, { Table } from "../Guide";
import CookieChoice from "../CookieChoice";
import { GOOGLE_CLIENT_ID } from "@/lib/google";
import { RegionProvider } from "../Region";
import { visitorQuote } from "@/lib/quote";
import { loadDoc } from "@/lib/content";
import { crumbsLd, ldJson, share } from "@/lib/agent";

export const dynamic = "force-dynamic";
const PATH = "/privacy";
const title = "Privacy Policy | Eveholm";
const description = "What Eveholm collects when you visit, order or sign in, why we need it, who handles it for us, and how to see, correct or delete it.";
const mail = <a href="mailto:hello@eveholm.com">hello@eveholm.com</a>;

export async function generateMetadata(): Promise<Metadata> {
  return { title, description, alternates: { canonical: PATH }, ...share(await loadDoc(), PATH, title, description) };
}

// Describes what the code really does. Update it when data collection, cookies or providers change.
export default async function PrivacyRoute() {
  const [doc, start] = await Promise.all([loadDoc(), visitorQuote()]);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(crumbsLd("Privacy policy", PATH)) }} />
      <RegionProvider start={start}>
        <Site doc={doc} article={
          <Guide title="Privacy policy" dek="What you buy here is your business. This page says what we collect, why, and who sees it." by={<>Last updated <time dateTime="2027-01-02">2 January 2027</time>.</>}>
            <div className="art-b">
              <section className="art-key">
                <h2>In short</h2>
                <ul>
                  <li>We do not sell your personal data, and we run no advertising trackers.</li>
                  <li>We never see or store your card number.</li>
                  <li>Analytics cookies are used only if you accept them.</li>
                </ul>
              </section>
              <h2>Who is responsible</h2>
              <p>Eveholm LLC, a Wyoming limited liability company that operates eveholm.com, decides how your data is used. For any privacy question or request, email {mail}.</p>
              <h2>What we collect and why</h2>
              <Table head={["When", "What", "Why"]} rows={[
                ["You order", "Name, email, phone, delivery address, what you bought, the amount and the order status", "To take payment, deliver, send updates and handle returns. Needed for our contract with you, and for tax and accounting law"],
                ["You sign in", "Your email, sign-in times and a one-time code", "To show your orders. Needed to give you the account you asked for"],
                ...(GOOGLE_CLIENT_ID ? [["You sign in with Google", "Your email address, confirmed by Google. We do not keep your Google name or photo. Google knows that you signed in to eveholm.com", "To open your account without a code. Only if you choose it"]] : []),
                ["You order with a creator code", "The code. The creator sees the date and their commission, never who you are", "To pay the creator. Our legitimate interest in running the program"],
                ["You join the creator program", "Your email, code, profile link, commission and where to pay you", "To run your creator account and pay you. Needed for our contract with you, and for tax and accounting law"],
                ["You sign up for emails", "Your email address, and the model page you signed up on", "To email you about new models and prices. Only with your consent, until you unsubscribe or ask us to stop"],
                ["You use the chat", "The messages you send", "To answer you. Our legitimate interest in helping customers"],
                ["You email us", "Your email address and message", "To answer you and keep a record of what was agreed"],
                ["You visit", "Pages viewed, the site you came from, approximate location (country, region, city), and type of device and browser", "To count visits, show the right currency and improve the site. Our legitimate interest, or your consent for cookies"],
              ]} />
              <p>Your IP address is used for a moment to work out your approximate location and to count visits. Without cookies, it goes into a one-way code that changes every day. We do not keep the IP address in our visit statistics.</p>
              <h2>An adult store</h2>
              <p>An order here can say something about your private life, so we keep it to the people who need it. The box is plain, and the card statement shows only {doc.shop.billingName || "IT FLEW!"}. We do not build profiles about your sex life or orientation.</p>
              <h2>Who handles data for us</h2>
              <ul>
                <li><strong>Payment:</strong> Stripe, and Klarna if you choose a payment plan. They also use your data under their own privacy policies.</li>
                <li><strong>Website, database and email:</strong> Vercel, Supabase, Resend and Apple iCloud Mail.</li>
                <li><strong>Chat:</strong> your messages can be processed by an AI provider through Vercel. Please leave out card numbers and other sensitive details.</li>
                <li><strong>Delivery:</strong> the suppliers and carriers that need your name, address and phone number to get the parcel to you, and customs where required.</li>
              </ul>
              <p>We also share data when the law requires it. If you pay with crypto, the payment is public on that coin’s blockchain and nobody can delete it there.</p>
              <p>Some of these companies work outside your country, including in the United States. Where the law requires it, transfers rely on safeguards such as the European Commission’s standard contractual clauses or an adequacy decision.</p>
              <h2 id="cookies">Cookies and storage</h2>
              <Table head={["Name", "What it does", "How long"]} rows={[
                ["eve_vid, eve_sid", "Analytics. Only after you accept", "1 year, and until you close the tab"],
                ["eve_consent", "Remembers your cookie choice", "Until you clear it"],
                ["eve_bag", "Remembers your bag and wishlist, only in your own browser", "Until you remove the items or clear it"],
                ["eve_by", "Remembers the creator code you came with", "Until you close the tab, or 30 days if you accepted cookies"],
                ["eve_region", "Remembers your country and currency", "1 year"],
                ["eve_account", "Keeps you signed in", "90 days"],
                ...(GOOGLE_CLIENT_ID ? [["eve_google", "Keeps Google sign-in secure while it opens", "10 minutes"]] : []),
                ["eve_adult", "Remembers that you confirmed you are 18 or older", "Until you clear it"],
                ["eve_checkout, chat", "Keep your checkout and chat while you browse", "Until you close the tab"],
              ]} caption="Stripe and Klarna can set their own cookies on pages with payment, to process it and prevent fraud. Our film on the home page and some product videos are shown with YouTube’s player in its privacy-enhanced mode. When the player loads, YouTube gets your IP address, and it can store data in your browser, especially if you press play." />
              <p>You can change your choice here at any time.</p>
              <CookieChoice />
              <h2>How long we keep it</h2>
              <p>We keep order details for as long as we need them for delivery, returns and claims, and for as long as tax and accounting law requires. Account details stay until you ask us to delete the account. Everything else is kept only as long as it is useful for the purposes above.</p>
              <h2>Your rights</h2>
              <p>Depending on where you live, you can ask to see your data, correct it, delete it, get a copy, limit how it is used or object to its use, and withdraw consent at any time. Email {mail} from the address you ordered with. In the EU and UK we answer within one month. You can also complain to the data protection authority in your country.</p>
              <h2>Adults only</h2>
              <p>Eveholm is for people aged 18 and over. We do not knowingly collect data from anyone younger. If you think we have, email us and we will delete it.</p>
              <h2>Changes</h2>
              <p>If we change this policy, we update this page and the date at the top. See also our <a href="/terms">terms of sale</a>.</p>
            </div>
          </Guide>
        } />
      </RegionProvider>
    </>
  );
}
