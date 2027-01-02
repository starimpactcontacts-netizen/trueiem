import type { NextConfig } from "next";

// The homepage reel is large and never changes under the same name, so browsers and the CDN keep it.
// To swap it, add a file with a new number instead of overwriting this one.
const config: NextConfig = {
  headers: async () => [{ source: "/hero-reel-:file", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }],
};

export default config;
