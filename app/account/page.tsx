import type { Metadata } from "next";
import Site from "../Site";
import AccountView from "../Account";
import { RegionProvider } from "../Region";
import { visitorQuote } from "@/lib/quote";
import { loadDoc } from "@/lib/content";
import { loadAccount } from "@/lib/account";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your account", robots: { index: false } };

export default async function AccountRoute() {
  const [doc, start, account] = await Promise.all([loadDoc(), visitorQuote(), loadAccount()]);
  return <RegionProvider start={start}><Site doc={doc} article={<AccountView account={account} />} /></RegionProvider>;
}
