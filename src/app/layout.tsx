import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Footer, Navbar } from "@/src/components/common/Shell";
import { getSiteUrl } from "@/src/lib/site";
import { Providers } from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "Allmark | Verified Local Discovery",
    template: "%s | Allmark",
  },
  description:
    "Discover trusted local businesses, compare verified listings, and capture merchant leads with an SEO-friendly local directory.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    siteName: "Allmark",
    title: "Allmark | Verified Local Discovery",
    description:
      "Discover trusted local businesses, compare verified listings, and connect with merchants across India.",
    url: "/",
    images: [
      {
        url: "/brand/allmark-logo.png",
        width: 1200,
        height: 630,
        alt: "Allmark",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Allmark | Verified Local Discovery",
    description:
      "Discover trusted local businesses, compare verified listings, and connect with merchants across India.",
    images: ["/brand/allmark-logo.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ecf8fd",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <Providers>
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  );
}
