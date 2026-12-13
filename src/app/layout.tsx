import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Footer } from "@/components/Footer";
import { SpotlightRoot } from "@/components/SpotlightRoot";
import { TopBar } from "@/components/TopBar";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shillboard.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "Shillboard: report cards for Solana Telegram callers", template: "%s · Shillboard" },
  description:
    "Every public Solana Telegram caller gets a grade from A to F, measured on CoinGecko on-chain prices at 1h, 24h and 7 days. Dead tokens included.",
  openGraph: { siteName: "Shillboard", type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#0A0A0A", colorScheme: "dark" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body id="top" className="flex min-h-full flex-col bg-bg font-sans text-fg">
        <TopBar />
        <main className="flex-1">{children}</main>
        <Footer />
        <SpotlightRoot />
      </body>
    </html>
  );
}
