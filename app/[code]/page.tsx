import { notFound, redirect } from "next/navigation";
import { checkCode } from "../actions";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false } };

// A creator's short link: eveholm.com/CODE. Real pages always win over codes.
export default async function CreatorLink({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const c = /^[A-Za-z0-9]{3,20}$/.test(code) ? await checkCode(code).catch(() => "") : "";
  if (!c) notFound();
  redirect(`/?by=${c}`);
}
