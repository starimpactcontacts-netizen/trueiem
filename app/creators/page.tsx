import type { Metadata } from "next";
import Site from "../Site";
import Creators, { type Creator } from "../Creators";
import { RegionProvider } from "../Region";
import { visitorQuote } from "@/lib/quote";
import { loadDoc, modelsOf } from "@/lib/content";
import { priced } from "@/lib/pricing";
import { db, token } from "@/lib/account";
import { crumbsLd, ldJson, share } from "@/lib/agent";

export const dynamic = "force-dynamic";
const PATH = "/creators";
const title = "Creators: Earn 10% on Every Sale | Eveholm";
const description = "Share Eveholm with your own code and earn 10% of every order, up to $249 on a single model. Free to join. 18+.";
export async function generateMetadata(): Promise<Metadata> {
  return { title, description, alternates: { canonical: PATH }, ...share(await loadDoc(), PATH, title, description, "https://eveholm.com/creators-earn.png") };
}
const usd = (c: number) => `$${Math.floor(c / 100).toLocaleString("en-US")}`;

async function me(): Promise<Creator | null> {
  const t = await token();
  return t ? ((await db().rpc("eve_creator", { token: t })).data as Creator | null) : null;
}

export default async function CreatorsRoute() {
  const [doc, start, creator] = await Promise.all([loadDoc(), visitorQuote(), me()]);
  // What each model pays, from its real price. Models that cost the same share a row.
  const rows = new Map<number, string[]>();
  for (const m of modelsOf(doc)) { const c = priced(doc, m.slug).total; if (c) rows.set(c, [...(rows.get(c) || []), m.short]); }
  const pays = [...rows].sort((a, b) => b[0] - a[0]);
  const top = usd((pays[0]?.[0] || 0) / 10);
  const own = !!creator?.code;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(crumbsLd("Creators", PATH)) }} />
      <RegionProvider start={start}>
        <Site doc={doc} article={
          <div className="cr">
            {own ? <h1 className="cr-only">Creators</h1> : (
              <>
                <header className="cr-top">
                  <div>
                    <h1>Get paid for every sale</h1>
                    <p>Share Eveholm with your own code and earn 10% of every order. That&apos;s up to {top} for one sale.</p>
                    <a className="pdp-btn" href="#start">Get your code</a>
                  </div>
                  <img src="/creators-earn.png" width={1080} height={1350} alt={`${top} for every Bonnie you sell. 10% of every order.`} />
                </header>
                <ol className="cr-steps">
                  <li><h2>Choose your code</h2><p>Sign in with your email and pick a code. It takes a minute and it&apos;s free.</p></li>
                  <li><h2>Post your link</h2><p>Put it in your posts and bio. People can also type your code at checkout.</p></li>
                  <li><h2>Get paid</h2><p>We pay you by PayPal or USDT once the buyer&apos;s 14-day return period has ended.</p></li>
                </ol>
                <section className="cr-pay">
                  <h2>What you earn</h2>
                  <dl>{pays.map(([c, names]) => <div key={c}><dt>{names.join(", ")}<small>{usd(c)}</small></dt><dd>{usd(c / 10)}<small>per sale</small></dd></div>)}</dl>
                  <p>Paid options count too. Freight doesn&apos;t.</p>
                </section>
                <section className="cr-show">
                  <img src="/creators-views.png" width={1080} height={1350} loading="lazy" alt="3M views in 24 hours, @aaronmaniaa on X" />
                  <div>
                    <h2>One post can go far</h2>
                    <p>@aaronmaniaa posted about Bonnie on X and passed 3 million views in 24 hours. You don&apos;t need a big account to start.</p>
                    <p className="cr-fine">Views vary, and you earn when someone buys.</p>
                  </div>
                </section>
              </>
            )}
            <div id="start"><Creators me={creator} bonnie={!!doc.products?.bonnie} /></div>
          </div>
        } />
      </RegionProvider>
    </>
  );
}
