import type { Metadata } from "next";
import { headers } from "next/headers";
import Script from "next/script";
import "../globals.css";
import { inter, montserrat } from "../fonts";
import { TopBar } from "@/components/TopBar";
import { Footer } from "@/components/Footer";
import { CookieNotice } from "@/components/CookieNotice";
import { Motion } from "@/components/Motion";
import { getContent } from "@/sanity/content";
import { cfEnv } from "@/server/env";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getContent("siteSettings");
  return {
    metadataBase: new URL("https://discoveryaerospace.aero"),
    title: { default: "Discovery Aerospace Corporation", template: "%s | Discovery Aerospace" },
    description: settings.description,
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "48x48" },
        { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
        { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
        { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
        { url: "/favicon.svg", type: "image/svg+xml" },
      ],
      apple: "/apple-touch-icon.png",
    },
    openGraph: { siteName: "Discovery Aerospace Corporation", type: "website", locale: "en_GB" },
  };
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  // Reading the request headers renders every page per request, so it gets the CSP nonce.
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  const [settings, env] = await Promise.all([getContent("siteSettings"), cfEnv()]);

  return (
    <html lang="en-GB" className={`${inter.variable} ${montserrat.variable}`}>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-white focus:p-3 focus:text-black">
          Skip to content
        </a>
        <TopBar />
        <main id="main">{children}</main>
        <Footer />
        <CookieNotice text={settings.cookieNotice} />
        <Motion planeEnabled={settings.planeEnabled} />
        {env.CF_ANALYTICS_TOKEN ? (
          <Script
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={JSON.stringify({ token: env.CF_ANALYTICS_TOKEN })}
            strategy="afterInteractive"
            nonce={nonce}
          />
        ) : null}
      </body>
    </html>
  );
}
