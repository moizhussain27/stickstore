import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Montserrat } from "next/font/google";
import { MotionProvider } from "@/components/ui/motion-provider";
import { siteConfig } from "@/config/site";
import "./globals.css";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
  variable: "--font-montserrat",
  display: "swap",
});
const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});
const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-jetbrains",
  display: "swap",
  // Small labels and prices only: let the headline fonts and first picture arrive before it.
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} — Posters, Keychains & Stickers in Pakistan`,
    template: `%s · ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  icons: {
    icon: [
      { url: "/brand/05_favicons/favicon.ico" },
      { url: "/brand/05_favicons/favicon_16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/brand/05_favicons/favicon_32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/brand/05_favicons/favicon_64x64.png", sizes: "64x64", type: "image/png" },
      { url: "/brand/05_favicons/favicon_192x192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/brand/05_favicons/favicon_192x192.png", sizes: "192x192", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: `${siteConfig.name} — Posters, Keychains & Stickers in Pakistan`,
    description: siteConfig.description,
    images: [{ url: "/images/real/og-wall.jpg", width: 1200, height: 750, alt: "A big wall covered in STICKSTORE posters" }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#f6f5f0",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${montserrat.variable} ${inter.variable} ${mono.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
