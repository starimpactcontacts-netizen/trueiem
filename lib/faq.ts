import { priceCents, type Doc } from "./content";
import { WORLDWIDE } from "./countries";

// Questions and answers for the home page, product pages, /faq, llms.txt and structured data.
// Amounts are written in USD and converted to the shopper's currency where they are shown.
export type Faq = { q: string; a: string; home?: boolean; product?: boolean; series?: boolean }; // series: only true for Series 1
export type FaqGroup = { title: string; items: Faq[] };

export function faqs(doc: Doc): FaqGroup[] {
  const s = doc.shop;
  const cents = priceCents(s.price);
  const price = s.price || "";
  const air = "$450";
  const voice = s.addon?.price.replace("+", "") || "";
  const move = s.upgrade?.price.replace("+", "") || "";
  const statement = s.billingName || "EVEHOLM";
  const coin = s.crypto?.address ? `${s.crypto.coin || "USDT"} on ${s.crypto.network || "Solana"}` : "";
  const group = (title: string, items: (Faq | false)[]) => ({ title, items: items.filter((x): x is Faq => !!x) });

  // Models with their own price sit outside Series 1.
  const extra = Object.entries(doc.products || {}).filter(([, p]) => p.usd).map(([k, p]) => ` ${k[0].toUpperCase()}${k.slice(1)} is a separate ${(p.kind || "model").replace(/^life-size /, "")}, ${p.specs.find((x) => /^height$/i.test(x.label))?.value || ""}, with her own price and options.`).join("");

  return [
    group("AI companion dolls", [
      { home: true, q: "What is an AI companion doll?", a: "An AI companion doll is a life-size, realistic doll that can be fitted with AI, so she can hold a conversation with you. Eveholm makes that choice optional: the doll is complete on her own, and AI voice and AI movement are separate add-ons." },
      { home: true, q: "Can an Eveholm doll talk?", a: `Yes, with an add-on. The AI voice module lets her talk back to you${voice ? ` and costs ${voice}` : ""}.${move ? ` The AI movement upgrade costs ${move}. She talks with you, and her head, eyes and mouth move too. It runs through the Eveholm app and needs a yearly AI subscription.` : ""} Each product page shows what is in stock.` },
      { q: "Is this an AI girlfriend?", a: "An AI girlfriend is usually an app on your phone. An Eveholm companion is a real, full-size doll you can see, hold and pose. The optional AI add-ons let her talk with you, and move too." },
      { home: true, q: "Is she a robot? Can she walk or move?", a: `Without add-ons she is a doll. She has an articulated alloy skeleton, and you pose her by hand.${move ? " With the optional AI movement upgrade she moves by herself: her head turns, her eyes and mouth move, and she can move into positions." : ""} She does not walk.` },
      { q: "Are Eveholm companions sex dolls?", a: "Yes. They are realistic adult dolls, also called sex dolls or love dolls, with complete anatomical detail. Many people also want one for company, photography or display. They are sold to adults aged 18 and over only." },
      { q: "What is the difference between a sex doll, a love doll and a companion doll?", a: "They are mostly different names for the same thing: a realistic, life-size adult doll. Companion doll is often used when company matters as much as intimacy. AI companion doll means she can also have AI voice or movement." },
    ]),
    group("Models and materials", [
      { home: true, q: "Which models can I choose from?", a: `Series 1 has three models. Ruby is 168 cm (5'6"), Onyx is 165 cm (5'5") and Pearl is 170 cm (5'7"). Height can be customized from 160 to 170 cm. All three come in full silicone, hybrid or TPE. Series 1 is limited to the first 250 customers, and a more advanced series is coming soon.${extra}` },
      { q: "What comes after Series 1?", a: "A new, more advanced series, shaped by feedback from the first 250 Series 1 customers. Names, details and prices will be shown on the shop page first." },
      { home: true, product: true, series: true, q: "Silicone or TPE: which should I choose?", a: "Full silicone is the most durable option, holds fine detail well and is the easiest to keep clean. TPE is softer and more flexible, but needs more care. Hybrid gives you a detailed silicone head on a soft TPE body. All three cost the same at Eveholm." },
      { product: true, series: true, q: "How realistic are they?", a: "Every Series 1 model is full size, with lifelike skin texture, humanlike proportions and complete anatomical detail." },
      { product: true, series: true, q: "Can I pose her?", a: "Yes. The articulated alloy skeleton inside lets you bend her joints and set her in natural positions. Move the joints slowly and don't force them past where they stop." },
      { q: "How heavy is a life-size doll?", a: "Ruby weighs about 30 kg (66 lb) gross, which means packed in her box. Plan for two people to lift the parcel, or open it where you want to keep her." },
      { product: true, series: true, q: "What add-ons are there?", a: `The optional modules are internal heating, an intimate motion module, AI voice${move ? " and AI movement" : ""}. Each product page shows the AI add-ons and what is in stock. Email hello@eveholm.com before you order if you want heating or motion.` },
      { q: "Can I customize the face, hair or outfit?", a: "Pearl is listed with customizable styling and facial configuration, and the TPE builds work with custom styling wigs. Height can be customized on every Series 1 model, from 160 to 170 cm. Email hello@eveholm.com before you order and we tell you what is possible." },
    ]),
    group("Price and payment", [
      !!cents && { home: true, q: "How much does an AI companion doll cost at Eveholm?", a: `Every Series 1 model is ${price}, whichever build you choose, and delivery by sea is free.${voice ? ` The optional AI voice module is ${voice}.` : ""}${move ? ` The AI movement upgrade is ${move}, plus a yearly AI subscription.` : ""}${extra}` },
      { product: true, q: "Can I pay monthly?", a: "Yes, with Klarna in some countries. Longer monthly plans are offered in Sweden, Norway, Germany, Austria and Finland. Three payments are offered in the UK, Ireland, France, the Netherlands, Spain, Italy, Portugal, Denmark, Poland, Czechia and Romania. Klarna decides whether to approve each order. If a plan is available to you, a Payment plan button shows on the product page." },
      { q: "Which payment methods do you take?", a: `You can pay by card, processed by Stripe${coin ? `, or with ${coin}` : ""}. Klarna is offered in some European countries.` },
      { home: true, product: true, q: "What shows on my bank statement?", a: `The card statement shows ${statement}. It says nothing about dolls or what you bought.` },
      { q: "Do you show prices in my currency?", a: "Yes, for the currencies we support. Prices follow your location, and you can change it at the bottom of any page. Everywhere else you see US dollars." },
    ]),
    group("Delivery and privacy", [
      { home: true, q: "How long does delivery take?", a: `Sea freight takes 3 to 4 weeks and is free. Air freight takes 2 to 3 weeks and costs ${air} extra. You choose on the product page and get an email with tracking when your order ships.` },
      { home: true, q: "Is the packaging discreet?", a: "Yes. She ships in one plain, unmarked, reinforced box, with nothing on the outside about what is inside." },
      { q: "Which countries do you ship to?", a: WORLDWIDE },
      { q: "Will I have to pay customs or import tax?", a: "It depends on your country. We cover import duties for some orders, but not all. Email hello@eveholm.com before you order and we confirm whether yours is covered. If it is not, you pay any import duties and local taxes that apply." },
      { q: "Is it legal to own a sex doll?", a: "Rules differ between countries and can change, so check your local law and import rules before you order. You must be 18 or older to buy from Eveholm." },
      { q: "How do I track my order?", a: "Tap the person icon at the top of the site, then enter your order number, which starts with EH, and the email you used. You see the status and tracking there." },
    ]),
    group("Care and storage", [
      { product: true, q: "How do I clean her?", a: "The outside is waterproof and hand-washable. Use lukewarm water and a mild, unscented soap, then pat her dry with a soft towel and let her air dry fully. Keep water away from the neck joint and any electronic module." },
      { q: "Does a TPE doll need extra care?", a: "Yes. TPE is a softer, more porous material, so dry it well and dust it lightly with cornstarch or a powder made for dolls. Keep it away from strong heat, sharp edges and oily products." },
      { q: "Which lubricant is safe to use?", a: "Use a water-based lubricant. It is safe for both silicone and TPE. Silicone-based lubricant can damage silicone skin, and oil can damage TPE." },
      { q: "Can clothes stain her skin?", a: "Dark or strongly dyed fabric can leave colour on silicone and TPE, most of all on light skin. Wash new clothes first and don't leave dark ones on her for long." },
      { q: "How should I store her?", a: "Keep her in a relaxed, neutral position, lying on something soft, away from direct sun and heat. Don't leave her in a bent pose for days." },
    ]),
    group("Trust and returns", [
      { home: true, q: "Is Eveholm legit?", a: "Yes. Eveholm is a real store that sells and ships life-size companion dolls. Card payments go through Stripe, so we never see your card number. Every order gets an order number you can track, you have 14 days to return it, and you can reach us at hello@eveholm.com." },
      { home: true, product: true, q: "Can I return her?", a: "Yes. You have 14 days from the day your order arrives. Email hello@eveholm.com with your order number and we send you the return details." },
      { q: "How do I leave a review?", a: "Email hello@eveholm.com with your order number and tell us how it went, good or bad." },
      { q: "What if something arrives damaged?", a: "Take photos of the box and the damage, keep the packaging and email hello@eveholm.com with your order number as soon as you can." },
      { q: "How do I contact Eveholm?", a: "Email hello@eveholm.com, or use the chat on the site for quick answers about models, payment, delivery and tracking." },
    ]),
  ];
}

export function faqLd(doc: Doc, url: string) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${url}#faq`,
    url,
    mainEntity: faqs(doc).flatMap((g) => g.items).map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })),
  };
}
