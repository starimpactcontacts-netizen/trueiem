import type { Metadata } from "next";
import { Marcellus } from "next/font/google";
import "./globals.css";

const marcellus = Marcellus({ weight: "400", subsets: ["latin"], variable: "--font-display" });

export const metadata: Metadata = {
  title: "AI Companion Dolls | Life-Size, Realistic Love Dolls | Eveholm",
  description: "The newest life-size, realistic AI companion dolls for $1,900. Meet Ruby, Onyx and Pearl in silicone, hybrid or TPE. Available now, in a plain box with discreet billing. 18+.",
  metadataBase: new URL("https://eveholm.com"),
  robots: { "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={marcellus.variable}>
      <body>{children}</body>
    </html>
  );
}
