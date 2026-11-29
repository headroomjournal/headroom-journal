import type { Metadata } from "next";
import Script from "next/script";

import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { AboutClient } from "./AboutClient";

export const metadata: Metadata = {
  title: "About",
  description:
    "About Headroom Journal. Independent publication documenting music, contemporary culture, spatial dynamics, and critical discourse.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "About Headroom Journal",
    description:
      "Independent publication documenting music, contemporary culture, spatial dynamics, and critical discourse.",
    url: "https://headroomjournal.web.id/about",
    siteName: "Headroom Journal",
    locale: "id_ID",
    type: "website",
  },
};

export default function AboutPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AboutPage",
        "@id": "https://headroomjournal.web.id/about#webpage",
        url: "https://headroomjournal.web.id/about",
        name: "About Headroom Journal",
        description:
          "About Headroom Journal. Independent publication documenting music, contemporary culture, spatial dynamics, and critical discourse.",
        isPartOf: {
          "@type": "WebSite",
          "@id": "https://headroomjournal.web.id/#website",
          url: "https://headroomjournal.web.id",
          name: "Headroom Journal",
        },
      },
      {
        "@type": "NewsMediaOrganization",
        "@id": "https://headroomjournal.web.id/#organization",
        name: "Headroom Journal",
        url: "https://headroomjournal.web.id",
        logo: "https://headroomjournal.web.id/logo.png",
        sameAs: ["https://instagram.com/headroomjournal"],
        publishingPrinciples: "https://headroomjournal.web.id/about",
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "editorial",
          email: "headroomjournal@gmail.com",
        },
      },
    ],
  };

  return (
    <main className="min-h-screen bg-white">
      <Script
        id="about-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Header />
      <AboutClient />
      <Footer />
    </main>
  );
}
