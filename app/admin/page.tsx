import type { Metadata } from "next";
import Admin from "./Admin";
import { loadDoc } from "@/lib/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Edit · EVEHOLM", robots: { index: false, follow: false } };

export default async function AdminPage() {
  return <Admin initial={await loadDoc(true)} />;
}
