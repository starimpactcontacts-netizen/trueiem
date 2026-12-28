import type { Metadata } from "next";
import { Instrument_Sans, Marcellus } from "next/font/google";
import "./globals.css";

const marcellus = Marcellus({ weight: "400", subsets: ["latin"], variable: "--font-display" });
const ui = Instrument_Sans({ subsets: ["latin", "latin-ext"], variable: "--font-ui" });

export const metadata: Metadata = {
  title: "AI Companion Dolls | Life-Size, Realistic Love Dolls | Eveholm",
  description: "Life-size, realistic AI companion dolls for $1,900, a fraction of what companion robots cost. Available now, with a more advanced series coming soon. Plain box, discreet billing. 18+.",
  metadataBase: new URL("https://eveholm.com"),
  robots: { "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${marcellus.variable} ${ui.variable}`}>
      <body>{children}</body>
    </html>
  );
}
