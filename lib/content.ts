export type Media = { url: string; kind: "image" | "video"; poster?: string } | null;
export type Link = { label: string; href: string };
export type Card = { media: Media; caption: string };
export type Section = { kicker: string; title: string; cards: Card[] };
export type Product = { summary: string; buildsTitle: string; builds: { name: string; body: string }[]; specsTitle: string; specs: { label: string; value: string }[];
  // Anatomical details. Shown in the 18+ section of /specs-safety, and used by the chat when asked.
  // loadDoc() leaves them out, so they never travel with the other pages. loadDoc(true) has them.
  adult?: { label: string; value: string }[];
  // Only for a model that isn't Series 1: its own price in USD, paid options, what it is, and a big spot at the top of the shop.
  usd?: number; options?: Option[]; kind?: string; featured?: string;
  // A launch offer on that price: the regular price it goes back to after the first orders. Raise usd to regular once they are gone.
  offer?: { regular: number; first: number; note: string };
  // Name of a video in /public, with a .jpg still next to it. Sits at the top of the model's page, after the YouTube one if set.
  film?: string; youtube?: string;
  // What it costs, in USD, to reserve this model at today's price. It comes off the total. Leave out for no reservations.
  reserve?: number;
  // For a model made by another brand: that brand, the name other shops list it under, and who makes and sells it.
  // The last two show under the model's name.
  brand?: string; listed?: string; maker?: string };
export type Option = { title: string; choices: { label: string; add?: string; usd?: number; iris?: string; slit?: boolean }[] };
export type Doc = {
  announce: string;
  brand: string;
  logo?: Media;
  hero: { media: Media; clips?: Media[]; title: string; sub: string; cta: string; over: { title: string; body: string; cta: string; note: string } };
  sections: Section[];
  design: { title: string; body: string; cards: { media: Media; name: string }[]; cta: string };
  shop: { title: string; status: string; note: string; cta: string; price?: string; billingName?: string; shipCents?: number; crypto?: { address: string; network?: string; coin?: string }; addon?: { title: string; name: string; body: string; price: string; status: string }; upgrade?: { name: string; body: string; price: string; status: string } };
  products?: Record<string, Product>;
  why: { title: string; faces?: Media[]; items: { icon: string; title: string; body: string }[] };
  demos: { title: string; body: string; items: { media: Media; caption: string }[] };
  specs: { title: string; body: string; items: { value: string; label: string }[]; moreLabel: string; more: string };
  fine: string[];
  footer: { links: Link[]; socialNote: string; socials: Link[]; copy: string };
};

export const DEFAULT_DOC: Doc = {
  announce: "Introducing the Eveholm AI Companion | Now available to order | Discreet billing and plain packaging",
  brand: "EVEHOLM",
  hero: { media: null, title: "COMPANION", sub: "Eveholm | Robotics", cta: "Shop now", over: { title: "Meet the Eveholm AI Companion", body: "Designed for real, everyday connection. Available now.", cta: "Shop now", note: "Discreet billing and plain packaging." } },
  sections: [
    {
      kicker: "Conversation",
      title: "Someone to talk to",
      cards: [
        { media: null, caption: "Add a caption for this picture." },
        { media: null, caption: "Add a caption for this picture." },
        { media: null, caption: "Add a caption for this picture." },
      ],
    },
    {
      kicker: "Explore the Tech",
      title: "Built to be near you",
      cards: [
        { media: null, caption: "Add a caption for this picture." },
        { media: null, caption: "Add a caption for this picture." },
        { media: null, caption: "Add a caption for this picture." },
      ],
    },
  ],
  design: {
    title: "Companion Design",
    body: "Eveholm Companion is designed as an object you want in the room: sculptural, quiet and made to last.",
    cards: [
      { media: null, name: "Eveholm Companion - 01" },
      { media: null, name: "Eveholm Companion - 02" },
      { media: null, name: "Eveholm Companion - 03" },
    ],
    cta: "Shop now",
  },
  shop: {
    title: "Shop Eveholm",
    status: "Available now",
    note: "Pick your model to see builds, specs and checkout.",
    cta: "Join the Waitlist for",
  },
  why: {
    title: "Every Eveholm companion is made for conversation,|company and everyday connection.",
    items: [
      { icon: "wave", title: "Real conversation", body: "Talk in your own words, the way you would with anyone." },
      { icon: "face", title: "Lifelike presence", body: "A humanlike face and form, not a screen or a metal machine." },
      { icon: "sliders", title: "Make it yours", body: "Choose the model that suits you. More models are on the way." },
      { icon: "bell", title: "Discreet delivery", body: "Ships in one unmarked, reinforced parcel." },
    ],
  },
  demos: {
    title: "See it up close",
    body: "",
    items: [
      { media: null, caption: "" },
      { media: null, caption: "" },
    ],
  },
  specs: {
    title: "Everything You Need to Know",
    body: "Full specifications will be published before release.",
    items: [
      { value: "00", label: "Height" },
      { value: "00", label: "Weight" },
      { value: "00", label: "Battery" },
      { value: "00", label: "Microphones" },
      { value: "00", label: "Cameras" },
    ],
    moreLabel: "Learn More",
    more: "Add more details here.",
  },
  fine: [
    "Series 1: A limited first run for the first 250 customers. Your feedback helps shape the next series.\nHeight can be customized from 160 to 170 cm.",
    "Videos: May be shortened or edited.",
    "AI voice: The AI voice module is optional and sold separately.\nCompatibility and availability vary. Some features require setup or the companion app.",
    "Tech Specification: Actual height, weight and measurements may vary by build and measurement method. Specifications are subject to change.",
    "Payment and delivery: For adults 18 and over only. Prices are shown in local currency where available, otherwise in USD. Card payments are processed by Stripe and appear on your statement as IT FLEW!.\nOrders ship in plain, unmarked packaging. We cover import duties for some orders, but not all. Unless we confirm yours is covered, import duties and local taxes may apply.",
  ],
  footer: {
    links: [
      { label: "Track your order", href: "#track" },
      { label: "Shop", href: "/shop" },
      { label: "FAQ", href: "/faq" },
      { label: "Delivery and returns", href: "/delivery-returns" },
      { label: "Specs and safety", href: "/specs-safety" },
      { label: "Realbotix alternatives", href: "/realbotix-alternatives" },
      { label: "Research", href: "/research/ai-sex-robots-2027" },
      { label: "Our story on Medium", href: "https://medium.com/@Dailydigestofficial/ai-companions-are-real-now-eveholm-is-giving-them-a-body-1b952c02ad92" },
      { label: "Creators", href: "/creators" },
      { label: "Contact", href: "mailto:hello@eveholm.com" },
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
    ],
    socialNote: "",
    socials: [],
    copy: "© 2027 Eveholm LLC",
  },
};

export const SB_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
export const SB_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

export const PHOTO_STORE = `${SB_URL}/storage/v1/object/public/eve/`;
const PHOTO = /^https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/eve\/(.+\.(?:jpe?g|png|webp|avif|gif))$/i;
// Point stored photos at /photo on our own domain. Videos stay on the storage service.
function ownPhotos<T>(x: T): T {
  if (typeof x === "string") return x.replace(PHOTO, "/photo/$1") as T;
  if (Array.isArray(x)) return x.map(ownPhotos) as T;
  if (x && typeof x === "object") return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, ownPhotos(v)])) as T;
  return x;
}

// The editor asks for the stored version, so what it saves keeps the original links.
export async function loadDoc(stored = false): Promise<Doc> {
  const doc = await readDoc();
  if (stored) return doc;
  const products = doc.products && Object.fromEntries(Object.entries(doc.products).map(([k, { adult: _, ...p }]) => [k, p]));
  return ownPhotos({ ...doc, products });
}

// When the shop content last changed, for the sitemap.
export async function docUpdated(): Promise<Date | undefined> {
  try {
    const r = await fetch(`${SB_URL}/rest/v1/eve_content?id=eq.home&select=updated_at`, { headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` }, cache: "no-store" });
    const at = r.ok ? (await r.json())?.[0]?.updated_at : null;
    return at ? new Date(at) : undefined;
  } catch {
    return undefined;
  }
}

async function readDoc(): Promise<Doc> {
  try {
    const r = await fetch(`${SB_URL}/rest/v1/eve_content?id=eq.home&select=doc`, {
      headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` },
      cache: "no-store",
    });
    if (!r.ok) return DEFAULT_DOC;
    const rows = await r.json();
    const d = rows?.[0]?.doc;
    return d ? { ...DEFAULT_DOC, ...d, hero: { ...DEFAULT_DOC.hero, ...(d.hero || {}), over: { ...DEFAULT_DOC.hero.over, ...(d.hero?.over || {}) } } } : DEFAULT_DOC;
  } catch {
    return DEFAULT_DOC;
  }
}

export function getAt(obj: unknown, path: string): any {
  return path.split(".").reduce((o: any, k) => (o == null ? o : o[k]), obj);
}

export function setAt<T>(obj: T, path: string, value: unknown): T {
  const keys = path.split(".");
  const clone = (o: any) => (Array.isArray(o) ? [...o] : { ...o });
  const root: any = clone(obj);
  let cur = root;
  for (let i = 0; i < keys.length - 1; i++) {
    cur[keys[i]] = clone(cur[keys[i]]);
    cur = cur[keys[i]];
  }
  cur[keys[keys.length - 1]] = value;
  return root;
}

export function templateFor(listPath: string): unknown {
  if (listPath === "sections") return { kicker: "New", title: "New section", cards: [{ media: null, caption: "Add a caption for this picture." }] };
  if (/^sections\.\d+\.cards$/.test(listPath)) return { media: null, caption: "Add a caption for this picture." };
  if (listPath === "hero.clips") return null;
  if (listPath === "design.cards") return { media: null, name: "Product name" };
  if (/^products\.[a-z0-9-]+\.builds$/.test(listPath)) return { name: "Build", body: "Description" };
  if (/^products\.[a-z0-9-]+\.specs$/.test(listPath)) return { label: "Label", value: "Value" };
  if (listPath === "why.items") return { icon: "wave", title: "Title", body: "Text" };
  if (listPath === "demos.items") return { media: null, caption: "" };
  if (listPath === "specs.items") return { value: "00", label: "Label" };
  if (listPath === "fine") return "Fine print.";
  if (listPath === "footer.links" || listPath === "footer.socials") return { label: "Link", href: "#" };
  return null;
}

export type Model = { name: string; short: string; slug: string; photos: Media[] };

export function modelsOf(doc: Doc): Model[] {
  const out: Model[] = [];
  for (const c of doc.design.cards) {
    let m = out.find((x) => x.name === c.name);
    if (!m) {
      const short = c.name.replace(/^eveholm\s+/i, "").trim() || c.name;
      m = { name: c.name, short, slug: short.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30), photos: [] };
      out.push(m);
    }
    if (c.media) m.photos.push(c.media);
  }
  return out;
}


export function priceCents(price?: string): number | null {
  const n = Number(String(price || "").replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) && n >= 1 ? Math.round(n * 100) : null;
}
