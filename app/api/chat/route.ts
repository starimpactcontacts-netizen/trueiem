import { NextResponse } from "next/server";
import { loadDoc } from "@/lib/content";

// Eveholm Assist: store help chat. Uses the Vercel AI Gateway (deployment OIDC token);
// falls back to fixed answers from the site's own content if the gateway is unavailable.
type Msg = { role: "user" | "assistant"; content: string };
const MODEL = "anthropic/claude-haiku-5.5";
const hits = new Map<string, number[]>();

const deal = (usd: number, o: { regular: number; first: number }) => `${Math.round((1 - usd / o.regular) * 100)}% off the $${o.regular.toLocaleString("en-US")} regular price, for the first ${o.first} orders`;

function facts(doc: Awaited<ReturnType<typeof loadDoc>>) {
  const s = doc.shop;
  const models = Object.entries(doc.products || {}).map(([k, p]) => {
    const pp = p as { summary?: string; builds?: { name: string; body?: string }[]; specs?: { label: string; value: string }[]; adult?: { label: string; value: string }[]; usd?: number; reserve?: number; maker?: string; listed?: string; offer?: { regular: number; first: number; note: string }; kind?: string; options?: { title: string; choices: { label: string; add?: string; usd?: number }[] }[] };
    return `- Eveholm ${k.charAt(0).toUpperCase() + k.slice(1)}: ${pp.summary || ""}\n  Builds: ${(pp.builds || []).map((b) => b.name + (b.body ? ` (${b.body})` : "")).join("; ")}\n  Specs: ${(pp.specs || []).map((x) => `${x.label}: ${x.value}`).join("; ")}${pp.adult?.length ? `\n  Adult details (18+, share only when asked): ${pp.adult.map((x) => `${x.label}: ${x.value}`).join("; ")}` : ""}${pp.usd ? `\n  Not Series 1: a ${pp.kind}, $${pp.usd.toLocaleString("en-US")}. ${pp.offer ? `New Year pricing: that is ${deal(pp.usd, pp.offer)}. ${pp.offer.note} ` : ""}${pp.reserve ? `Reserve for $${pp.reserve} on her page: it holds the shopper's spot and today's price with no deadline, comes off the total, and is refundable until the rest is paid with the link in the reservation email. ` : ""}${pp.maker ? `${pp.maker} ` : ""}${pp.listed ? `Other shops list her as "${pp.listed}". ` : ""}Only the facts listed here are known about her. Paid options on her page: ${(pp.options || []).map((o) => `${o.title} (${o.choices.filter((c) => c.add).map((c) => `${c.label} +$${c.usd}`).join(", ")})`).join("; ")}` : ""}`;
  }).join("\n");
  return `Height: customizable from 160 to 170 cm on every Series 1 model, agreed by email with hello@eveholm.com before ordering.
Price: ${s.price || "see site"} for any Series 1 model and build. Delivery, chosen above the Buy button: sea freight, 3-4 weeks, ${s.shipCents ? `$${(s.shipCents / 100).toFixed(2)}` : "free"}; or air freight, 2-3 weeks, about $450 extra. Customized orders can take longer than stated due to production time. Everything ships in one plain, unmarked box.
Add-on: ${s.addon ? `${s.addon.name} ${s.addon.price}, currently ${s.addon.status}` : "none"}.${s.upgrade ? `\nAI upgrade: ${s.upgrade.name.replace(/^add /i, "")} ${s.upgrade.price}, currently ${s.upgrade.status}. Fits every Series 1 model. ${s.upgrade.body}` : ""}
Payment: card through Stripe checkout (card statement shows ${s.billingName || "EVEHOLM"}, nothing about the product), or crypto by request: the shopper taps "Pay with crypto" on a product page, picks a coin and leaves an email, and Eveholm usually replies within minutes with how to pay.
Ships worldwide. Eveholm covers import duties for some orders, not all, depending on the country. Never promise that duties are covered: tell the shopper to email hello@eveholm.com before ordering to confirm. Unless confirmed, import duties and local taxes are not included.
Order tracking: tap the person icon at the top of the site, enter the order number (starts with EH) and the email used.
Returns: 14 days from the day the order arrives. Email hello@eveholm.com with the order number to start one.
Buyers must be 18 or older. Contact: hello@eveholm.com.
Models:
${models}`;
}

const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
const money = (n: number) => `$${n.toLocaleString("en-US")}`;
const and = (l: string[]) => (l.length > 1 ? `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}` : l[0] || "");
const WORDS: [RegExp, RegExp][] = [[/heat/i, /heat|warm/], [/sound/i, /sound|audio|moan/], [/jaw/i, /jaw|mouth/], [/eye/i, /\beyes?\b/]];

// Models with their own price and options, like Bonnie. Read from the shop's own data, so prices always match checkout.
function ownModels(doc: Awaited<ReturnType<typeof loadDoc>>) {
  return Object.entries(doc.products || {}).filter(([, p]) => (p.usd || 0) >= 1).map(([slug, p]) => ({
    slug, name: cap(slug), usd: p.usd!, offer: p.offer, summary: p.summary || "", anime: /anime/i.test(p.kind || ""),
    specs: p.specs || [],
    adult: p.adult || [],
    height: p.specs?.find((x) => /height/i.test(x.label))?.value || "",
    options: (p.options || []).map((o) => ({ title: o.title, usd: Math.max(0, ...o.choices.map((c) => c.usd || 0)), many: o.choices.filter((c) => c.add).length > 1 })),
  }));
}
type Own = ReturnType<typeof ownModels>[number];
const optionList = (m: Own) => and(m.options.map((o) => `${o.title.toLowerCase()} (+${money(o.usd)})`));

// The model a question is about: named in it, or named last in the shopper's earlier messages.
function about(msgs: Msg[], own: Own[], all: string[]) {
  for (const m of msgs.filter((x) => x.role === "user").reverse()) {
    const t = m.content.toLowerCase();
    const named = all.filter((n) => new RegExp(`\\b${n}['’]?s?\\b`).test(t));
    const hit = own.find((o) => named.includes(o.slug) || (o.anime && /anime/.test(t)));
    if (hit && named.every((n) => n === hit.slug)) return hit;
    if (named.length || /series 1/.test(t)) return undefined;
  }
}

function fallback(msgs: Msg[], doc: Awaited<ReturnType<typeof loadDoc>>) {
  const t = msgs[msgs.length - 1].content.toLowerCase();
  const s = doc.shop;
  const own = ownModels(doc);
  const her = about(msgs, own, Object.keys(doc.products || {}));
  if (/\b(dut(y|ies)|customs|import(ed|s)?|tariffs?)\b/.test(t)) return "We cover import duties for some orders, depending on your country, but not all. Email hello@eveholm.com before you order and we confirm whether yours is covered. If it isn't, any import duties and local taxes are yours to pay.";
  if (/\breserv|\bdeposit|hold (her|my|a|one)/.test(t)) {
    const [slug, p] = Object.entries(doc.products || {}).find(([, x]) => x.reserve) || [];
    if (slug && p?.reserve) return `You can reserve ${cap(slug)} for ${money(p.reserve)} on her page. It holds your spot and today's price for as long as you need, comes off the total, and is refundable until you pay the rest.`;
  }
  if (/\b(creators?|affiliates?|commission|referral|partner program|promote you|influencers?)\b/.test(t)) return "Creators earn 10% of every order placed with their code. Join at eveholm.com/creators with just your email, and you get your own link.";
  if (/suction/.test(t)) return "We don't offer suction on any model. Each product page shows the options you can add.";
  if (/return|refund|money back|send (it|her) back/.test(t)) return "You have 14 days from the day your order arrives to return it. Email hello@eveholm.com with your order number and we send you the return details.";
  if (her && /price|cost|how much|\$|total/.test(t) && !/weigh|heavy/.test(t)) {
    const asked = /\b(without|no|not)\b/.test(t) ? [] : her.options.filter((o) => WORDS.some(([a, b]) => a.test(o.title) && b.test(t)));
    const sum = her.usd + asked.reduce((n, o) => n + o.usd, 0);
    return `${her.name} is ${money(her.usd)}${her.offer ? `, ${deal(her.usd, her.offer)}` : ""}.${asked.length ? ` With ${and(asked.map((o) => o.title.toLowerCase()))} she's ${money(sum)}.` : ""} Her paid options are ${optionList(her)}. Sea freight is ${s.shipCents ? `$${(s.shipCents / 100).toFixed(2)}` : "free"}, and air freight is about $450 extra.`;
  }
  if (/how long|how fast|weeks|days|\bsea\b|\bair\b|freight|delivery time|shipping (time|cost|option)|express/.test(t)) return `Sea freight takes 3-4 weeks and is ${s.shipCents ? `$${(s.shipCents / 100).toFixed(2)}` : "free"}. Air freight takes 2-3 weeks for about $450 extra. Customized orders can take longer than stated due to production time. Pick one above the Buy button on any product page.`;
  if (/track|where.*order|status|shipped|deliver/.test(t)) return "Tap the person icon at the top of the page, then enter your order number (it starts with EH) and the email you used. You'll see the live status and tracking.";
  if (/pay|card|crypto|usdt|bitcoin|klarna|stripe/.test(t)) return `You can pay by card through Stripe, and crypto works too: tap "Pay with crypto" on a product page, pick your coin and leave your email. We usually reply within minutes.`;
  if (/statement|bank|billing|discreet|privacy|private|package|box/.test(t)) return `Your card statement shows only ${s.billingName || "EVEHOLM"}, nothing about the product. Orders ship in one plain, unmarked box, and our emails never describe what's inside.`;
  if (her) {
    const list = (re: RegExp) => her.specs.filter((x) => re.test(x.label)).map((x) => `${x.label}: ${x.value}`).join(". ");
    const ask = `${her.name}'s page lists everything confirmed so far. For that detail, email hello@eveholm.com and we'll check it for you before you order.`;
    const say = (re: RegExp) => { const l = list(re); return l ? `Here are ${her.name}'s details. ${l}.` : ask; };
    if (/weigh|heavy|\bkg\b|lbs|pound/.test(t)) return say(/weight/i);
    if (/anatom|vagin|genital|\banal\b|\boral\b|depth|butt|orifice|insert|hole|\bsex|nsfw|private part|nude|naked/.test(t)) { const l = her.adult.map((x) => `${x.label}: ${x.value}`).join(". "); return l ? `Here are ${her.name}'s details. ${l}.` : ask; };
    if (/measure|bust|waist|\bhips?\b|thigh|calf|calves|shoulder|\barms?\b|\blegs?\b|\bfeet\b|\bfoot\b|shoe|clothes|clothing|outfit/.test(t)) return say(/bust|waist|hip|shoulder|arm|leg|thigh|calf|feet/i);
    if (/height|tall|\bears?\b/.test(t)) return say(/height|ears|head to toe/i);
    if (/skeleton|pose|posing|bend|nipple/.test(t)) return ask;
    if (her.offer && /discount|\bsale\b|\bdeal|offer|coupon|promo|% ?off|\bnew\b|\bused\b|second.?hand|first.?hand|quality/.test(t)) return `${her.name} is ${money(her.usd)}, ${deal(her.usd, her.offer)}. ${her.offer.note}`;
  }
  if (her && WORDS.some(([, b]) => b.test(t)) || her && /option|add-?on|custom|upgrade|module|colou?r/.test(t)) return `Yes, you can customize ${her!.name}. Her paid options are ${optionList(her!)}. Pick them on her page and the price updates as you go.`;
  if (her && /\bai\b|voice|talk|walk|robot/.test(t)) return `The AI voice and AI movement add-ons are for Series 1. ${her.name}'s own options are ${optionList(her)}.`;
  if (her && /height|tall|size|cup|breast|boob|material|silicone|tpe|hybrid|build|model|tell me|about|who|what|spec|info|anime|bonnie/.test(t)) return `${her.summary} She's ${money(her.usd)}, and her page has the photos and full details.`;
  if (/series 2|next (series|batch|gen)|new (model|series|batch|doll)|coming soon|upcoming/.test(t)) return `${own.map((m) => `${m.name} is our newest model, at ${money(m.usd)}. `).join("")}A more advanced series is coming soon. Names, details and prices will be shown on the shop page first.`;
  if (/price|cost|how much|\$/.test(t) && !/weigh|heavy/.test(t)) return `Every Series 1 model is ${s.price}. ${own.map((m) => `${m.name} is ${money(m.usd)}, with paid options from ${money(Math.min(...m.options.map((o) => o.usd)))}. `).join("")}Sea freight is ${s.shipCents ? `$${(s.shipCents / 100).toFixed(2)}` : "free"}, and air freight is about $450 extra.`;
  if (/ship|country|countries|international/.test(t)) return "We ship worldwide, in one plain, unmarked box. Pick your country at checkout. We cover import duties for some orders, so email hello@eveholm.com before you order to check yours.";
  if (/anatom|vagin|genital|breast|boob|nipple|butt|orifice|insert|hole|intimate|sex|nsfw|private part|realistic body|nude|naked|function/.test(t)) return "Yes. Every Series 1 model (Ruby, Onyx and Pearl) has complete anatomical detail, with lifelike skin texture and an articulated alloy skeleton. The details are in the 18+ section of our specs and safety page. For anything not listed there, email hello@eveholm.com.";
  if (/heat|warm|motion|module|vibrat/.test(t)) return "Optional modules are internal heating, a motion module, AI voice and AI movement.";
  if (/clean|wash|water|shower|care/.test(t)) return "The exterior is waterproof and hand-washable.";
  if (/weigh|heavy|kg|lbs|pound/.test(t)) return "Ruby weighs about 30 kg packed. Height can be customized from 160 to 170 cm. All three models have an articulated alloy skeleton, and the Full silicone, Hybrid and TPE builds differ in feel and weight.";
  if (/pose|position|flexib|skeleton|joint|bend/.test(t)) return "Every model has an articulated internal alloy skeleton, so she can be posed naturally.";
  if (s.upgrade && /\bai\b|talk|move|walk|robot|animatron|express|blink|\bapp\b|subscri/.test(t)) return `The ${s.upgrade.name.replace(/^add /i, "")} upgrade (${s.upgrade.price}) fits all three models and is ${s.upgrade.status.toLowerCase()} right now. ${s.upgrade.body}`;
  if (/voice|ai|talk/.test(t)) return s.addon ? `The ${s.addon.name} module is ${s.addon.price} and is ${s.addon.status.toLowerCase()} right now.` : "Ask us at hello@eveholm.com.";
  if (/ruby|onyx|pearl|model|height|weight|size|build|silicone|tpe|hybrid/.test(t)) return `Ruby is 168 cm, Onyx is 165 cm and Pearl is 170 cm. Their height can be customized from 160 to 170 cm, and all three come in Full silicone, Hybrid or TPE builds.${own.map((m) => ` ${m.name} is ${m.height}${m.anime ? ", an anime character model" : ""}.`).join("")} Each product page lists the full specs.`;
  return "I can help with models, payment, privacy, shipping and order tracking. For anything else, email hello@eveholm.com.";
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((x) => now - x < 10 * 60_000);
  if (list.length >= 30) return NextResponse.json({ reply: "You're sending messages quickly. Give it a minute and try again." });
  list.push(now); hits.set(ip, list);

  let body: { messages?: Msg[] };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Bad request" }, { status: 400 }); }
  const msgs = (Array.isArray(body.messages) ? body.messages : [])
    .filter((m) => (m?.role === "user" || m?.role === "assistant") && typeof m.content === "string")
    .slice(-12)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 800) }));
  if (!msgs.length || msgs[msgs.length - 1].role !== "user") return NextResponse.json({ error: "Bad request" }, { status: 400 });
  const doc = await loadDoc(true);

  const token = process.env.AI_GATEWAY_API_KEY || req.headers.get("x-vercel-oidc-token") || process.env.VERCEL_OIDC_TOKEN;
  if (token) {
    try {
      const r = await fetch("https://ai-gateway.vercel.sh/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: MODEL,
          max_tokens: 400,
          messages: [
            { role: "system", content: `You are Eveholm Assist, the customer help chat on eveholm.com. Eveholm sells full-size, lifelike AI companion figures (adult products, 18+) with optional AI voice and AI movement add-ons. Series 1 (Ruby, Onyx, Pearl) is on sale now, a first run limited to the first 250 customers so their feedback can shape what comes next. You do not know how many are left. A more advanced series is coming soon, with no names, details, dates or prices announced yet.
Answer only questions about Eveholm's products, ordering, payment, privacy, shipping and order tracking, using the facts below. Be warm, brief and plain: two to four short sentences, no markdown, no lists, no emojis.
Never invent facts, prices, delivery times, discounts, policies or features that are not listed. If you don't know, say so and point to hello@eveholm.com.
Customers are adults shopping for an adult product, so answer questions about anatomy and adult features honestly and briefly when asked: confirm what the facts say and point to the 18+ section of the specs and safety page. Don't bring these details up yourself. Suction is not offered on any model. Use plain, factual product language, never erotic or graphic description. If they ask about a detail the facts don't cover (for example sizes or whether a part is removable), say it isn't listed yet and point them to hello@eveholm.com. Don't discuss anything unrelated to Eveholm.
Facts:
${facts(doc)}` },
            ...msgs,
          ],
        }),
        signal: AbortSignal.timeout(20000),
      });
      if (r.ok) {
        const j = await r.json();
        const reply = String(j?.choices?.[0]?.message?.content || "").trim();
        if (reply) return NextResponse.json({ reply });
      } else {
        console.error("chat gateway", r.status, (await r.text()).slice(0, 200));
      }
    } catch (e) { console.error("chat gateway", e); }
  }
  return NextResponse.json({ reply: fallback(msgs, doc) });
}
