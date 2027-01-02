import { modelsOf, type Doc } from "./content";
import { kindOf, priced, showBuild } from "./pricing";
import { COUNTRY_NAMES } from "./countries";
import { faqs } from "./faq";

// Machine-readable shop facts for AI agents and search engines: llms.txt, /api/products and JSON-LD.
export const SITE = "https://eveholm.com";
const AIR_USD = 450;

export function catalog(doc: Doc) {
  return modelsOf(doc).map((m) => {
    const p = doc.products?.[m.slug];
    const { own, total: cents } = priced(doc, m.slug);
    return {
      slug: m.slug,
      name: m.name,
      url: `${SITE}/shop/${m.slug}`,
      summary: p?.summary || "",
      price_usd: cents ? cents / 100 : null,
      offer: own && p?.offer ? { regular_price_usd: p.offer.regular, first_orders: p.offer.first, note: p.offer.note } : null,
      available: !!cents,
      series1: !own,
      adult_product: true,
      builds: (p?.builds || []).map((b) => ({ name: b.name, description: b.body })),
      options: (p?.options || []).map((o) => ({ name: o.title, choices: o.choices.map((c) => ({ label: c.label, build_text: showBuild(c.add || ""), extra_usd: c.usd || 0 })) })),
      specs: (p?.specs || []).map((x) => ({ label: x.label, value: x.value })),
      images: m.photos.filter((x) => x?.kind === "image").map((x) => new URL(x!.url, SITE).href),
    };
  });
}

export function delivery(doc: Doc) {
  return [
    { id: "sea", name: "Sea freight", weeks: "3-4", price_usd: (doc.shop.shipCents || 0) / 100 },
    { id: "air", name: "Air freight", weeks: "2-3", price_usd: AIR_USD },
  ];
}

export function productLd(doc: Doc, slug: string) {
  const m = catalog(doc).find((x) => x.slug === slug);
  if (!m) return null;
  const ship = (d: { price_usd: number }, min: number, max: number) => ({
    "@type": "OfferShippingDetails",
    shippingRate: { "@type": "MonetaryAmount", value: d.price_usd, currency: "USD" },
    shippingDestination: { "@type": "DefinedRegion", addressCountry: COUNTRY_NAMES.map(([c]) => c) },
    deliveryTime: { "@type": "ShippingDeliveryTime", transitTime: { "@type": "QuantitativeValue", minValue: min, maxValue: max, unitCode: "DAY" } },
  });
  const [sea, air] = delivery(doc);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${m.url}#product`,
    name: m.name,
    sku: m.slug,
    description: m.summary,
    image: m.images,
    url: m.url,
    brand: { "@type": "Brand", name: doc.products?.[slug]?.brand || "Eveholm" },
    audience: { "@type": "PeopleAudience", suggestedMinAge: 18 },
    additionalProperty: [
      ...m.specs.map((x) => ({ "@type": "PropertyValue", name: x.label, value: x.value })),
      ...(m.builds.length ? [{ "@type": "PropertyValue", name: "Available builds", value: m.builds.map((b) => b.name).join(", ") }] : []),
    ],
    ...(m.price_usd ? {
      offers: {
        "@type": "Offer",
        url: m.url,
        price: m.price_usd.toFixed(2),
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
        itemCondition: "https://schema.org/NewCondition",
        seller: { "@type": "Organization", name: "Eveholm", url: SITE },
        shippingDetails: [ship(sea, 21, 28), ship(air, 14, 21)],
        hasMerchantReturnPolicy: {
          "@type": "MerchantReturnPolicy",
          applicableCountry: COUNTRY_NAMES.map(([c]) => c),
          returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
          merchantReturnDays: 14,
        },
      },
    } : {}),
  };
}

export const crumbsLd = (name: string, path: string) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Eveholm", item: SITE },
    { "@type": "ListItem", position: 2, name, item: SITE + path },
  ],
});

export const shots = (doc: Doc) => catalog(doc).filter((m) => m.images[0]).map((m) => ({ url: m.images[0].replace(SITE, ""), name: m.name, href: `/shop/${m.slug}`, slug: m.slug, kind: kindOf(doc, m.slug), item: priced(doc, m.slug) }));

// Title, text and photo shown when a page is shared or previewed.
export function share(doc: Doc, path: string, title: string, description: string, image?: string) {
  const images = image ? [image] : catalog(doc).filter((m) => m.series1).flatMap((m) => m.images.slice(0, 1)).slice(0, 1);
  return {
    openGraph: { type: "website" as const, siteName: "Eveholm", url: path, title, description, images },
    twitter: { card: "summary_large_image" as const, title, description, images },
  };
}

// Safe to place inside a <script> tag.
export const ldJson = (x: unknown) => JSON.stringify(x).replace(/</g, "\\u003c");

export function llmsTxt(doc: Doc) {
  const s = doc.shop;
  const items = catalog(doc);
  const eg = items.find((m) => m.series1);
  const [sea, air] = delivery(doc);
  const usd = (n: number) => (n ? `$${n.toLocaleString("en-US")}` : "free");
  return `# Eveholm

> Online store for life-size, realistic AI companion figures (adult dolls, 18+) with optional AI voice and AI movement add-ons. Series 1 is on sale now, limited to the first 250 customers, and a more advanced series is coming soon. For buyers aged 18 and over. AI agents are welcome to browse, take screenshots and help a person buy.

## Who Eveholm suits

- A good fit: an adult who wants a life-size, realistic companion figure at one published price (${usd(items.find((m) => m.series1 && m.price_usd)?.price_usd || 0)}), a choice of silicone, hybrid or TPE, and a plain box with a neutral card statement
- Price in context (published or announced, December 2026): Eveholm $1,900 and available now. Lovense Emily $4,000 to $8,000, planned for 2027. Realbotix full body $59,950 plus a monthly plan, shipping in 2027. Those are robots that talk and move. Eveholm Series 1 figures are posed by hand, and need an optional AI add-on to talk or move. Sources: ${SITE}/research/ai-sex-robots-2027
- Coming soon: a more advanced Eveholm series. Details and prices are not announced yet
- Not a fit: someone who wants a robot that walks, or anyone under 18

## Products

${items.map((m) => `### [${m.name}](${m.url})
${m.summary}
- Price: ${m.price_usd ? `${usd(m.price_usd)} USD, any build${m.offer ? `. New Year price for the first ${m.offer.first_orders} orders, regular price ${usd(m.offer.regular_price_usd)}. ${m.offer.note}` : ""}` : "not on sale"}
- Builds: ${m.builds.map((b) => b.name).join(", ")}
${m.options.map((o) => `- ${o.name}: ${o.choices.map((c) => (c.build_text ? `${c.label} (+${usd(c.extra_usd)}, add ", ${c.build_text}" to the build)` : c.label)).join(", ")}\n`).join("")}${m.specs.map((x) => `- ${x.label}: ${x.value}`).join("\n")}
- Adult product (18+): full details are in the 18+ section of ${SITE}/specs-safety#adult`).join("\n\n")}
${s.addon ? `\nAdd-on: AI voice module, ${s.addon.price.replace("+", "")}, ${s.addon.status.toLowerCase()}. The figures do not talk without a voice or AI upgrade.\n` : ""}${s.upgrade ? `\nAI upgrade: ${s.upgrade.name.replace(/^add /i, "")}, ${s.upgrade.price.replace("+", "")}, ${s.upgrade.status.toLowerCase()}. Fits every Series 1 model. ${s.upgrade.body}\n` : ""}
## How to buy in a browser

1. Open the product page, for example ${eg?.url}
2. Pick a build and a delivery option. You can preselect both in the link: ${eg?.url}?build=Hybrid&delivery=air
3. Buying confirms that the buyer is 18 or older. Only go on once the person you are buying for has confirmed it.
4. Press "Buy now". This opens the checkout page for the address and payment, processed by Stripe. To pay with crypto instead, email hello@eveholm.com.

The cookie and location prompts are optional and can be closed.

## How to buy with the API

- Catalog: GET ${SITE}/api/products
- Local price: GET ${SITE}/api/quote?c=SE (two-letter country code; "amount" and "air" are in minor units, so 1990000 is 19 900 kr)
- Checkout link: POST ${SITE}/api/checkout with JSON
  {"slug": "ruby", "build": "Hybrid", "delivery": "sea", "country": "US", "adult": true}
  Returns {"url": "..."}, a Stripe checkout page. Nothing is charged until the person pays there.
- Send "adult": true only after the person has confirmed they are 18 or older.
- Show the person the model, build, delivery and total, and get their approval before paying.

## Delivery

- Sea freight: ${sea.weeks} weeks, ${usd(sea.price_usd)}
- Air freight: ${air.weeks} weeks, about ${usd(air.price_usd)}, converted to local currency
- Ships in one plain, unmarked box, worldwide
- Import duties: Eveholm covers them for some orders, not all. Email hello@eveholm.com before ordering to confirm. Unless confirmed, import duties and local taxes are not included in the price

## Payment, returns and help

- Card checkout by Stripe. The card statement shows ${s.billingName || "EVEHOLM"}
- Klarna payment plans are offered in some European countries
- Returns: 14 days from the day the order arrives. Email hello@eveholm.com with the order number
- Track an order: ${SITE}/#track with the order number (starts with EH) and email
- Contact: hello@eveholm.com

## Research

- [AI Sex Robots in 2027: How Close Are We to the Companion Movie?](${SITE}/research/ai-sex-robots-2027): what exists, what it costs and what is planned for 2027, comparing Realbotix, Lovense Emily, Somnia Lab, WMDoll, RealDoll and Eveholm, with numbered sources. Published by Eveholm, which sells companion figures.

## More pages

- [Shop](${SITE}/shop): all models, heights and builds compared
- [Delivery and returns](${SITE}/delivery-returns): times, countries, packaging and returns
- [Specs, safety and privacy](${SITE}/specs-safety): sizes, weight, materials, safe use, and what stays private
- [Privacy policy](${SITE}/privacy) and [terms of sale](${SITE}/terms)
- [Realbotix alternatives](${SITE}/realbotix-alternatives): prices, features and availability side by side

## Questions and answers

Also at ${SITE}/faq

${faqs(doc).flatMap((g) => g.items).map((x) => `### ${x.q}
${x.a}`).join("\n\n")}
`;
}
