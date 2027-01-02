import type { Metadata } from "next";
import Site from "../Site";
import AccountView from "../Account";
import { RegionProvider } from "../Region";
import { visitorQuote } from "@/lib/quote";
import { loadDoc } from "@/lib/content";
import { loadAccount } from "@/lib/account";
import { GOOGLE_CLIENT_ID } from "@/lib/google";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your account", robots: { index: false } };

export default async function AccountRoute({ searchParams }: { searchParams: Promise<{ google?: string }> }) {
  const { google } = await searchParams;
  const [doc, start, account] = await Promise.all([loadDoc(), visitorQuote(), loadAccount()]);
  return <RegionProvider start={start}><Site doc={doc} article={<AccountView account={account} google={!!GOOGLE_CLIENT_ID} failed={google === "failed"} />} /></RegionProvider>;
}
