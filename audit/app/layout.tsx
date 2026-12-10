import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Product audit from a link",
  description: "Paste a link to your product and get an audit your team can act on: where people drop off, three hypotheses with thresholds, and a plan by weeks. Every number has a source.",
  openGraph: {
    title: "Paste a link. Get a product audit your team can act on.",
    description: "Where people drop off, three hypotheses with thresholds, and a plan by weeks. Every number has a source.",
    type: "website",
  },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
