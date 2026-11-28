import type { Metadata } from "next";
import { Inter, Libre_Baskerville } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const libreBaskerville = Libre_Baskerville({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://headroomjournal.web.id"),
  title: {
    default: "Headroom Journal",
    template: "%s | Headroom Journal",
  },
  description: "A curated space for thoughts and ideas.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Headroom Journal",
    description: "A curated space for thoughts and ideas.",
    url: "https://headroomjournal.web.id",
    siteName: "Headroom Journal",
    images: [
      {
        url: "/logo.png",
        width: 1200,
        height: 630,
        alt: "Headroom Journal",
      },
    ],
    locale: "id_ID",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Headroom Journal",
    description: "A curated space for thoughts and ideas.",
    images: ["/logo.png"],
  },
  icons: {
    icon: [
      { url: "/assets/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/assets/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/assets/favicon.ico" },
    ],
    apple: [
      {
        url: "/assets/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
    other: [
      {
        rel: "mask-icon",
        url: "/assets/safari-pinned-tab.svg",
        color: "#5bbad5",
      },
    ],
  },
  manifest: "/assets/site.webmanifest",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="scroll-smooth">
      <body
        className={cn(
          "min-h-screen bg-white font-serif text-black antialiased",
          inter.variable,
          libreBaskerville.variable
        )}
      >
        {children}
      </body>
    </html>
  );
}
