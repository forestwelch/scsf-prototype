import localFont from "next/font/local";
import "./globals.css";
import SiteShell from "@/components/SiteShell";
import Footer from "@/components/Footer";
import VisualEditingFrame from "@/components/VisualEditingFrame";
import Header from "@/components/Header";
import {SanityLive} from '@/sanity/lib/live';
import {isVisualPreview} from '@/sanity/lib/website-fetch';
import {previewReadToken} from '@/sanity/lib/preview-token';
import Script from "next/script";
import { getSiteSettings } from "@/lib/sanity.queries";

// Keep the first painted font when the visitor has a slow connection.
const GeistSans = localFont({
  src: "../node_modules/geist/dist/fonts/geist-sans/Geist-Variable.woff2",
  variable: "--font-geist-sans",
  weight: "100 900",
  display: "optional",
});

const newsreader = localFont({
  src: "../node_modules/@fontsource-variable/newsreader/files/newsreader-latin-standard-normal.woff2",
  weight: "200 800",
  variable: "--font-newsreader",
  display: "optional",
  adjustFontFallback: "Times New Roman",
});

export const metadata = {
  title: "Skating Club of San Francisco",
  description: "Supporting figure skaters of all levels in San Francisco. Join our community of skaters, coaches, and families.",
};

// Applies to every page in the app unless a page overrides it. Without this,
// pages that fetch Sanity data (which is most of them) get statically built
// once and frozen — Sanity edits then only show up after the next code
// deploy, not when you hit "Publish" in Studio. This makes Next.js re-fetch
// from Sanity in the background at most once every 60 seconds per page, so
// published changes go live within a minute without needing a deploy.
export const revalidate = 60;

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, preview] = await Promise.all([getSiteSettings(), isVisualPreview()]);
  const tagManagerId = settings.googleTagManagerId?.match(/^GTM-[A-Z0-9]+$/)?.[0];
  const analyticsId = settings.googleAnalyticsId?.match(/^G-[A-Z0-9]+$/)?.[0];

  return (
    <html lang="en">
      <body className={`${GeistSans.variable} ${newsreader.variable} antialiased`}>
        <SiteShell
          header={<Header />}
          footer={<Footer visualEditingAvailable={Boolean(previewReadToken)} />}
          editing={preview && <VisualEditingFrame />}
        >
          {children}
        </SiteShell>
        {preview && <SanityLive />}
        {!preview && tagManagerId && (
          <>
            <Script id="google-tag-manager-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; window.dataLayer.push({'gtm.start': Date.now(), event: 'gtm.js'});`}
            </Script>
            <Script src={`https://www.googletagmanager.com/gtm.js?id=${tagManagerId}`} strategy="afterInteractive" />
          </>
        )}
        {!preview && !tagManagerId && analyticsId && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${analyticsId}`} strategy="afterInteractive" />
            <Script id="google-analytics" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){window.dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', ${JSON.stringify(analyticsId)});`}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
