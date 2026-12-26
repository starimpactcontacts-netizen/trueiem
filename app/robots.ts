import type { MetadataRoute } from "next";

// Everyone is welcome, AI agents and crawlers included. Only the admin and order pages stay out.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/shop/thanks", "/checkout", "/account", "/api/e"] },
    sitemap: "https://eveholm.com/sitemap.xml",
  };
}
