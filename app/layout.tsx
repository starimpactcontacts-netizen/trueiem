import type { Metadata } from "next";
import { Marcellus } from "next/font/google";
import "./globals.css";

const marcellus = Marcellus({ weight: "400", subsets: ["latin"], variable: "--font-display" });

export const metadata: Metadata = {
  title: "EVEHOLM",
  description: "Eveholm AI Companion. Now available to order, with discreet billing and plain packaging.",
  metadataBase: new URL("https://eveholm.com"),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={marcellus.variable}>
      <body>{children}</body>
    </html>
  );
}
