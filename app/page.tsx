import Site from "./Site";
import { loadDoc } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function Home() {
  const doc = await loadDoc();
  return <Site doc={doc} />;
}
