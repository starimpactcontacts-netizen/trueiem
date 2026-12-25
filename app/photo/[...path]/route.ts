import { PHOTO_STORE } from "@/lib/content";

// Shop photos, served from our own domain. The storage service marks its files "x-robots-tag: none"
// and "no-cache", which keeps them out of image search and makes browsers reload them on every visit.
// File names carry a timestamp and never change, so they can be cached for good.
export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  if (!path.every((x) => /^[\w-][\w.-]*$/.test(x)) || !/\.(jpe?g|png|webp|avif|gif)$/i.test(path[path.length - 1])) return new Response("Not found", { status: 404 });
  const r = await fetch(PHOTO_STORE + path.join("/"), { cache: "no-store" }).catch(() => null);
  const type = r?.headers.get("content-type") || "";
  if (!r?.ok || !r.body || !type.startsWith("image/") || type.includes("svg")) return new Response("Not found", { status: r && r.status < 500 ? 404 : 502 });
  const size = r.headers.get("content-length");
  return new Response(r.body, { headers: { "Content-Type": type, ...(size ? { "Content-Length": size } : {}), "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable", "X-Content-Type-Options": "nosniff" } });
}
