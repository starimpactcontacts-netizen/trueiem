import { NextResponse } from "next/server";
import { loadDoc } from "@/lib/content";

// Eveholm Assist: store help chat. Uses the Vercel AI Gateway (deployment OIDC token);
// falls back to fixed answers from the site's own content if the gateway is unavailable.
type Msg = { role: "user" | "assistant"; content: string };
const MODEL = "anthropic/claude-haiku-5.5";
const hits = new Map<string, number[]>();

function facts(doc: Awaited<ReturnType<typeof loadDoc>>) {
  const s = doc.shop;
  const models = Object.entries(doc.products || {}).map(([k, p]) => {
    const pp = p as { summary?: string; builds?: { name: string; body?: string }[]; specs?: { label: string; value: string }[]; usd?: number; kind?: string; options?: { title: string; choices: { label: string; add?: string; usd?: number }[] }[] };
    return `- Eveholm ${k.charAt(0).toUpperCase() + k.slice(1)}: ${pp.summary || ""}\n  Builds: ${(pp.builds || []).map((b) => b.name + (b.body ? ` (${b.body})` : "")).join("; ")}\n  Specs: ${(pp.specs || []).map((x) => `${x.label}: ${x.value}`).join("; ")}${pp.usd ? `\n  Not Series 1: a ${pp.kind}, $${pp.usd.toLocaleString("en-US")}. Only the facts listed here are known about her. Paid options on her page: ${(pp.options || []).map((o) => `${o.title} (${o.choices.filter((c) => c.add).map((c) => `${c.label} +$${c.usd}`).join(", ")})`).join("; ")}` : ""}`;
  }).join("\n");
  return `Height: customizable from 160 to 170 cm on every Series 1 model, agreed by email with hello@eveholm.com before ordering.
Price: ${s.price || "see site"} for any Series 1 model and build. Delivery, chosen above the Buy button: sea freight, 3-4 weeks, ${s.shipCents ? `$${(s.shipCents / 100).toFixed(2)}` : "free"}; or air freight, 2-3 weeks, about $450 extra. Everything ships in one plain, unmarked box.
Add-on: ${s.addon ? `${s.addon.name} ${s.addon.price}, currently ${s.addon.status}` : "none"}.${s.upgrade ? `\nAI upgrade: ${s.upgrade.name.replace(/^add /i, "")} ${s.upgrade.price}, currently ${s.upgrade.status}. Fits every Series 1 model. ${s.upgrade.body}` : ""}
Payment: card through Stripe checkout (card statement shows ${s.billingName || "EVEHOLM"}, nothing about the product), or USDT on ${s.crypto?.network || "Solana"} (choose "Pay with crypto" on a product page; send the exact amount shown).
Ships to: US, Canada, UK, Ireland, Australia, New Zealand, Germany, France, Netherlands, Belgium, Luxembourg, Austria, Switzerland, Norway, Sweden, Denmark, Finland, Spain, Portugal, Italy, Poland, Czechia, Greece, Romania, Hungary, Bulgaria, Croatia, Slovakia, Slovenia, Lithuania, Latvia, Estonia, Cyprus, Malta.
Order tracking: tap the person icon at the top of the site, enter the order number (starts with EH) and the email used.
Returns: 14 days from the day the order arrives. Email hello@eveholm.com with the order number to start one.
Buyers must be 18 or older. Contact: hello@eveholm.com.
Models:
${models}`;
}

function fallback(q: string, doc: Awaited<ReturnType<typeof loadDoc>>) {
  const t = q.toLowerCase();
  const s = doc.shop;
  if (/return|refund|money back|send (it|her) back/.test(t)) return "You have 14 days from the day your order arrives to return it. Email hello@eveholm.com with your order number and we send you the return details.";
  if (/how long|how fast|weeks|days|\bsea\b|\bair\b|freight|delivery time|shipping (time|cost|option)|express/.test(t)) return `Sea freight takes 3-4 weeks and is ${s.shipCents ? `$${(s.shipCents / 100).toFixed(2)}` : "free"}. Air freight takes 2-3 weeks for about $450 extra. Pick one above the Buy button on any product page.`;
  if (/track|where.*order|status|shipped|deliver/.test(t)) return "Tap the person icon at the top of the page, then enter your order number (it starts with EH) and the email you used. You'll see the live status and tracking.";
  if (/pay|card|crypto|usdt|bitcoin|klarna|stripe/.test(t)) return `You can pay by card through Stripe, or with USDT on ${s.crypto?.network || "Solana"} using "Pay with crypto" on any product page.`;
  if (/statement|bank|billing|discreet|privacy|private|package|box/.test(t)) return `Your card statement shows only ${s.billingName || "EVEHOLM"}, nothing about the product. Orders ship in one plain, unmarked box, and our emails never describe what's inside.`;
  if (/series 2|next (series|batch|gen)|new (model|series|batch|doll)|coming soon|upcoming/.test(t)) return "A more advanced series is coming soon. Names, details and prices will be shown on the shop page first.";
  if (/price|cost|how much|\$/.test(t)) return `Every Series 1 model is ${s.price}. Sea freight is ${s.shipCents ? `$${(s.shipCents / 100).toFixed(2)}` : "free"}, and air freight is about $450 extra.`;
  if (/ship|country|countries|international/.test(t)) return "We ship to the US, Canada, the UK, Ireland, Australia, New Zealand, the whole EU, Norway and Switzerland, in one plain, unmarked box.";
  if (/anatom|vagin|genital|breast|boob|nipple|butt|orifice|insert|hole|intimate|sex|nsfw|private part|realistic body|nude|naked|function/.test(t)) return "Yes. Every Series 1 model (Ruby, Onyx and Pearl) has complete anatomical detail, with lifelike skin texture and an articulated alloy skeleton. You can add internal heating and an intimate motion module, and the waterproof exterior is hand-washable. For a specific detail not listed on the product page, email hello@eveholm.com.";
  if (/heat|warm|motion|module|vibrat/.test(t)) return "Optional modules are internal heating, an intimate motion module, AI voice and AI movement.";
  if (/clean|wash|water|shower|care/.test(t)) return "The exterior is waterproof and hand-washable.";
  if (/weigh|heavy|kg|lbs|pound/.test(t)) return "Ruby weighs about 30 kg packed. Height can be customized from 160 to 170 cm. All three models have an articulated alloy skeleton, and the Full silicone, Hybrid and TPE builds differ in feel and weight.";
  if (/pose|position|flexib|skeleton|joint|bend/.test(t)) return "Every model has an articulated internal alloy skeleton, so she can be posed naturally.";
  if (s.upgrade && /\bai\b|talk|move|walk|robot|animatron|express|blink|\bapp\b|subscri/.test(t)) return `The ${s.upgrade.name.replace(/^add /i, "")} upgrade (${s.upgrade.price}) fits all three models and is ${s.upgrade.status.toLowerCase()} right now. ${s.upgrade.body}`;
  if (/voice|ai|talk/.test(t)) return s.addon ? `The ${s.addon.name} module is ${s.addon.price} and is ${s.addon.status.toLowerCase()} right now.` : "Ask us at hello@eveholm.com.";
  if (/ruby|onyx|pearl|model|height|weight|size|build|silicone|tpe|hybrid/.test(t)) return "Ruby is 168 cm, Onyx is 165 cm and Pearl is 170 cm. Height can be customized from 160 to 170 cm, and all three come in Full silicone, Hybrid or TPE builds. Each product page lists the full specs.";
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
  const doc = await loadDoc();
  const last = msgs[msgs.length - 1].content;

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
            { role: "system", content: `You are Eveholm Assist, the customer help chat on eveholm.com. Eveholm sells full-size, lifelike adult companions with optional AI voice and AI movement add-ons. Series 1 (Ruby, Onyx, Pearl) is on sale now, a first run limited to the first 250 customers so their feedback can shape what comes next. You do not know how many are left. A more advanced series is coming soon, with no names, details, dates or prices announced yet.
Answer only questions about Eveholm's products, ordering, payment, privacy, shipping and order tracking, using the facts below. Be warm, brief and plain: two to four short sentences, no markdown, no lists, no emojis.
Never invent facts, prices, delivery times, discounts, policies or features that are not listed. If you don't know, say so and point to hello@eveholm.com.
Customers are adults shopping for an adult product, so answer questions about anatomy and intimate features directly and confidently, like a knowledgeable sales associate: confirm what the facts say (every Series 1 model has complete anatomical detail; optional internal heating and intimate motion modules; waterproof, hand-washable exterior). Use plain, factual product language, never erotic or graphic description. If they ask about a detail the facts don't cover (for example sizes or whether a part is removable), say it isn't listed yet and point them to hello@eveholm.com. Don't discuss anything unrelated to Eveholm.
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
  return NextResponse.json({ reply: fallback(last, doc) });
}
