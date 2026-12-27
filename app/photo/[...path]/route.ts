import { loadDoc, PHOTO_STORE } from "@/lib/content";
import { catalog } from "@/lib/agent";

// Shop photos, served from our own domain. The storage service marks its files "x-robots-tag: none"
// and "no-cache", which keeps them out of image search and makes browsers reload them on every visit.
// File names carry a timestamp and never change, so product photos can be cached for good.
// Only product photos belong in image search. Everything else (video stills, old uploads) says noindex,
// with a short cache so a picture that becomes a product photo is picked up.
export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  if (!path.every((x) => /^[\w-][\w.-]*$/.test(x)) || !/\.(jpe?g|png|webp|avif|gif)$/i.test(path[path.length - 1])) return new Response("Not found", { status: 404 });
  const file = path.join("/");
  const listed = loadDoc().then((doc) => catalog(doc).some((m) => m.images.some((u) => u.endsWith(`/photo/${file}`)))).catch(() => null);
  const r = await fetch(PHOTO_STORE + file, { cache: "no-store" }).catch(() => null);
  const type = r?.headers.get("content-type") || "";
  if (!r?.ok || !r.body || !type.startsWith("image/") || type.includes("svg")) return new Response("Not found", { status: r && r.status < 500 ? 404 : 502 });
  const size = r.headers.get("content-length");
  const product = await listed;
  return new Response(r.body, { headers: { "Content-Type": type, ...(size ? { "Content-Length": size } : {}), "Cache-Control": product ? "public, max-age=31536000, s-maxage=31536000, immutable" : "public, max-age=86400, s-maxage=300", ...(product === false ? { "X-Robots-Tag": "noindex" } : {}), "X-Content-Type-Options": "nosniff" } });
}
