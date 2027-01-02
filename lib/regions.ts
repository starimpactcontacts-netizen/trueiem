// Shopper region: picks the currency (and Klarna) shown across the shop. Saved on this device only.
export const REGIONS: Record<string, { name: string; locale: string }> = {
  US: { name: "United States", locale: "en-US" }, EU: { name: "EU", locale: "en-IE" }, CA: { name: "Canada", locale: "en-CA" }, AU: { name: "Australia", locale: "en-AU" }, NZ: { name: "New Zealand", locale: "en-NZ" },
  GB: { name: "United Kingdom", locale: "en-GB" }, IE: { name: "Ireland", locale: "en-IE" }, DE: { name: "Germany", locale: "de-DE" }, FR: { name: "France", locale: "fr-FR" },
  NL: { name: "Netherlands", locale: "nl-NL" }, BE: { name: "Belgium", locale: "nl-BE" }, LU: { name: "Luxembourg", locale: "fr-LU" }, AT: { name: "Austria", locale: "de-AT" },
  CH: { name: "Switzerland", locale: "de-CH" }, NO: { name: "Norway", locale: "nb-NO" }, SE: { name: "Sweden", locale: "sv-SE" }, DK: { name: "Denmark", locale: "da-DK" },
  FI: { name: "Finland", locale: "fi-FI" }, ES: { name: "Spain", locale: "es-ES" }, PT: { name: "Portugal", locale: "pt-PT" }, IT: { name: "Italy", locale: "it-IT" },
  PL: { name: "Poland", locale: "pl-PL" }, CZ: { name: "Czechia", locale: "cs-CZ" },
  GR: { name: "Greece", locale: "el-GR" }, RO: { name: "Romania", locale: "ro-RO" }, HU: { name: "Hungary", locale: "hu-HU" }, BG: { name: "Bulgaria", locale: "bg-BG" },
  HR: { name: "Croatia", locale: "hr-HR" }, SK: { name: "Slovakia", locale: "sk-SK" }, SI: { name: "Slovenia", locale: "sl-SI" }, LT: { name: "Lithuania", locale: "lt-LT" },
  LV: { name: "Latvia", locale: "lv-LV" }, EE: { name: "Estonia", locale: "et-EE" }, CY: { name: "Cyprus", locale: "el-CY" }, MT: { name: "Malta", locale: "en-MT" },
};

export type Quote = { currency: string; amount: number; klarna: boolean; pk: string; country: string; detected?: string; monthly?: string; air?: number; month?: number; home?: string; rate?: number };

// Where Klarna's instalments stop below the price with air freight (minor units, from Stripe's Klarna docs).
const PLAN_MAX: Record<string, number> = { IE: 210000, PT: 210000 };
export const planAir = (q: Quote | null) => !q || q.amount + (q.air || 0) <= (PLAN_MAX[q.country] || Infinity);
// Belgium has no instalments, but Klarna lets shoppers there pay in 30 days.
export const payLater = (q: Quote | null) => !!q?.klarna && !q.month && /30 days/i.test(q.monthly || "");

// Smallest price step per currency (minor units), rounded down, same as checkout.
export const STEP: Record<string, number> = { eur: 1000, gbp: 1000, chf: 1000, pln: 1000, ron: 10000, nok: 10000, sek: 10000, dkk: 10000, czk: 10000 };

export function money(q: Quote, minor: number) {
  return new Intl.NumberFormat(REGIONS[q.country]?.locale || "en", { style: "currency", currency: q.currency.toUpperCase(), maximumFractionDigits: 0 }).format(Math.ceil(minor / 100));
}

// Rewrites every "$1,900" in a text into the shopper's currency. base: the model price in USD cents.
export function localText(text: string, q: Quote | null, base: number) {
  if (!q?.amount || q.currency === "usd" || !base) return text;
  return text.replace(/\$\s?(\d[\d,]*(?:\.\d+)?)/g, (_, n: string) => {
    const usd = Math.round(Number(n.replace(/,/g, "")) * 100);
    if (usd === base) return money(q, q.amount);
    if (usd === 45000 && q.air) return money(q, q.air);
    const raw = (usd * q.amount) / base, step = STEP[q.currency] || 100, unit = raw >= step * 10 ? step : 100;
    return money(q, Math.floor(raw / unit) * unit);
  });
}
