import type { Metadata, Viewport } from "next";
import "../styles/base.css";
import "../styles/hero.css";
import "../styles/routes.css";
import "../styles/standard.css";
import "../styles/amenities.css";
import "../styles/partners.css";
import "../styles/developer.css";
import "../styles/footer.css";

export const viewport: Viewport = { themeColor: "#071a31" };
export const metadata: Metadata = {
  title: "Vista Hub — Grade A offices in Majan, Dubai",
  description: "Explore freehold Grade A offices, executive amenities and retail spaces at Vista Hub in Majan, Dubai, by Prestige One Developments in collaboration with Drake & Scull International."
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <link rel="preload" href="/assets/google-sans-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body className="vh-page">{children}</body>
    </html>
  );
}
