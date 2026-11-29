"use client";

import { useState } from "react";
import Link from "next/link";

type Language = "id" | "en";

interface ContentLocale {
  badge: string;
  title: string;
  standfirst: string;
  langSwitchAria: string;
  manifestoSectionTitle: string;
  manifestoP1: string;
  manifestoP2: string;
  manifestoP3: string;
  pillarsSectionTitle: string;
  pillars: {
    title: string;
    description: string;
  }[];
  mastheadSectionTitle: string;
  mastheadRoles: {
    role: string;
    name: string;
    desc: string;
  }[];
  submissionsSectionTitle: string;
  submissionsP1: string;
  submissionGuidelines: {
    title: string;
    description: string;
  }[];
  contactHeading: string;
  contactNote: string;
}

const CONTENT: Record<Language, ContentLocale> = {
  en: {
    badge: "About The Publication",
    title: "Headroom Journal",
    standfirst:
      "An independent journal focused on sounds, subcultures, and artistic movements that exist outside mainstream commercial priorities.",
    langSwitchAria: "Select content language",
    manifestoSectionTitle: "01 / Editorial Manifesto",
    manifestoP1:
      "Headroom Journal was founded to document the intersections of music, space, and human narrative. We operate as an independent journal focused on sounds, subcultures, and artistic movements that exist outside mainstream commercial priorities.",
    manifestoP2:
      "Our work functions as an ongoing archive. We prioritize depth over urgency, context over click-driven news cycles, and thoughtful cultural commentary over superficial trends. Through criticism, longform interviews, and historical essays, we record cultural moments as they unfold.",
    manifestoP3:
      "We believe in editorial standards, journalistic independence, and a serious commitment to fair cultural documentation.",
    pillarsSectionTitle: "02 / Coverage Pillars",
    pillars: [
      {
        title: "Music",
        description:
          "Exploration of independent discographies, underground scenes, sound design, and critical essays.",
      },
      {
        title: "Art",
        description:
          "Visual culture, exhibition reviews, multidisciplinary experiments, and artist conversations.",
      },
      {
        title: "Pop Culture",
        description:
          "Societal reflections, digital folklore, subcultures, and contemporary phenomena examined through critical observation.",
      },
    ],
    mastheadSectionTitle: "03 / Masthead",
    mastheadRoles: [
      {
        role: "Editorial Direction",
        name: "Redaksi Headroom",
        desc: "Editorial direction, policy, and longform curation.",
      },
      {
        role: "Managing Editorial",
        name: "Editorial Desk",
        desc: "Day to day operations, editorial calendar, and production.",
      },
      {
        role: "Contributors",
        name: "Writers & Photographers",
        desc: "Independent roster of cultural correspondents and photographers.",
      },
    ],
    submissionsSectionTitle: "04 / Submissions & Press",
    submissionsP1:
      "We accept pitches from writers, critics, researchers, and photographers.",
    submissionGuidelines: [
      {
        title: "Essays & Reviews",
        description:
          "Summarize your angle in 200 words, outline the narrative arc, and provide links to previous work.",
      },
      {
        title: "Music & Press Releases",
        description:
          "For music and cultural releases, send streaming links, context notes, and press materials. Avoid sending uncompressed audio files as email attachments.",
      },
      {
        title: "Response Window",
        description:
          "Clear expectation management: our review cycle takes up to 14 business days.",
      },
    ],
    contactHeading: "Submission Address",
    contactNote:
      "Send all pitches, releases, and correspondence directly to:",
  },
  id: {
    badge: "Tentang Publikasi",
    title: "Headroom Journal",
    standfirst:
      "Jurnal independen yang berfokus pada bunyi, subkultur, dan pergerakan artistik di luar prioritas komersial arus utama.",
    langSwitchAria: "Pilih bahasa konten",
    manifestoSectionTitle: "01 / Manifesto Redaksi",
    manifestoP1:
      "Headroom Journal didirikan untuk mendokumentasikan persilangan antara musik, ruang, dan narasi manusia. Kami beroperasi sebagai jurnal independen yang berfokus pada bunyi, subkultur, dan pergerakan artistik di luar prioritas komersial arus utama.",
    manifestoP2:
      "Kerja kami berfungsi sebagai arsip yang terus bertumbuh. Kami mengutamakan kedalaman daripada ketergesaan, konteks daripada siklus berita berbasis klik, dan ulasan budaya yang matang daripada tren musiman. Melalui kritik, wawancara panjang, dan esai historis, kami merekam momen kebudayaan saat terjadi.",
    manifestoP3:
      "Kami berpegang teguh pada standar editorial, independensi jurnalistik, dan komitmen penuh terhadap dokumentasi kebudayaan yang adil.",
    pillarsSectionTitle: "02 / Fokus Liputan",
    pillars: [
      {
        title: "Music",
        description:
          "Eksplorasi diskografi independen, skena bawah tanah, tata bunyi, dan esai kritis.",
      },
      {
        title: "Art",
        description:
          "Budaya visual, ulasan pameran, eksperimen lintas disiplin, dan percakapan bersama seniman.",
      },
      {
        title: "Pop Culture",
        description:
          "Refleksi sosial, cerita rakyat digital, subkultur, dan fenomena kontemporer lewat pengamatan kritis.",
      },
    ],
    mastheadSectionTitle: "03 / Dewan Redaksi",
    mastheadRoles: [
      {
        role: "Arah Redaksional",
        name: "Redaksi Headroom",
        desc: "Arah kebijakan editorial, kurasi naskah panjang, dan standar publikasi.",
      },
      {
        role: "Pengelolaan Redaksi",
        name: "Meja Redaksi",
        desc: "Operasional harian, kalender editorial, dan tata kelola produksi.",
      },
      {
        role: "Kontributor",
        name: "Penulis & Fotografer",
        desc: "Daftar mandiri koresponden budaya dan fotografer dokumenter.",
      },
    ],
    submissionsSectionTitle: "04 / Pengiriman Naskah & Pres",
    submissionsP1:
      "Kami menerima proposal pitch dari penulis, kritikus, peneliti, dan fotografer.",
    submissionGuidelines: [
      {
        title: "Esai & Ulasan",
        description:
          "Rangkum sudut pandang tulisan dalam 200 kata, jelaskan alur narasi, dan sertakan tautan ke contoh karya sebelumnya.",
      },
      {
        title: "Musik & Siaran Pers",
        description:
          "Untuk musik dan rilisan budaya, kirim tautan dengar, catatan konteks, dan materi pres. Hindari melampirkan berkas audio besar secara langsung.",
      },
      {
        title: "Waktu Evaluasi",
        description:
          "Pengelolaan ekspektasi: siklus tinjauan naskah kami berlangsung hingga 14 hari kerja.",
      },
    ],
    contactHeading: "Alamat Pengiriman",
    contactNote:
      "Kirimkan seluruh proposal pitch, materi pres, dan korespondensi langsung ke:",
  },
};

export function AboutClient() {
  const [lang, setLang] = useState<Language>("id");
  const copy = CONTENT[lang];

  return (
    <div className="container mx-auto max-w-4xl px-4 py-12 md:py-20 font-serif">
      {/* Top Bar: Eyebrow + ID/EN Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-black pb-4 mb-8">
        <span className="font-sans text-xs font-bold uppercase tracking-widest text-blue-600">
          {copy.badge}
        </span>
        <div
          className="inline-flex items-center gap-1 border border-gray-300 p-1"
          role="group"
          aria-label={copy.langSwitchAria}
        >
          <button
            type="button"
            onClick={() => setLang("id")}
            aria-pressed={lang === "id"}
            className={`px-3 py-1 font-sans text-xs font-bold uppercase tracking-wider transition-colors ${
              lang === "id"
                ? "bg-black text-white"
                : "bg-transparent text-gray-500 hover:text-black"
            }`}
          >
            ID
          </button>
          <span className="text-gray-300 font-sans text-xs">/</span>
          <button
            type="button"
            onClick={() => setLang("en")}
            aria-pressed={lang === "en"}
            className={`px-3 py-1 font-sans text-xs font-bold uppercase tracking-wider transition-colors ${
              lang === "en"
                ? "bg-black text-white"
                : "bg-transparent text-gray-500 hover:text-black"
            }`}
          >
            EN
          </button>
        </div>
      </div>

      {/* Main Title & Standfirst */}
      <div className="mb-16">
        <h1 className="font-sans text-4xl md:text-6xl font-bold uppercase tracking-tighter text-black mb-6">
          {copy.title}
        </h1>
        <p className="font-serif text-xl md:text-2xl text-gray-800 leading-snug">
          {copy.standfirst}
        </p>
      </div>

      {/* Section 1: Manifesto */}
      <section className="mb-16 pt-8 border-t border-gray-200">
        <h2 className="font-sans text-xs font-bold uppercase tracking-widest text-gray-400 mb-6">
          {copy.manifestoSectionTitle}
        </h2>
        <div className="space-y-6 text-base md:text-lg text-gray-800 leading-relaxed">
          <p>{copy.manifestoP1}</p>
          <p>{copy.manifestoP2}</p>
          <p>{copy.manifestoP3}</p>
        </div>
      </section>

      {/* Section 2: Coverage Pillars */}
      <section className="mb-16 pt-8 border-t border-gray-200">
        <h2 className="font-sans text-xs font-bold uppercase tracking-widest text-gray-400 mb-8">
          {copy.pillarsSectionTitle}
        </h2>
        <div className="grid gap-8 md:grid-cols-3">
          {copy.pillars.map((pillar) => (
            <div
              key={pillar.title}
              className="border-t border-black pt-4 flex flex-col justify-between"
            >
              <div>
                <h3 className="font-sans text-lg font-bold uppercase tracking-tight text-black mb-3">
                  {pillar.title}
                </h3>
                <p className="font-serif text-sm text-gray-600 leading-relaxed">
                  {pillar.description}
                </p>
              </div>
              <div className="mt-6">
                <Link
                  href={`/category/${pillar.title.toLowerCase().replace(/\s+/g, "-")}`}
                  className="font-sans text-xs font-bold uppercase tracking-wider text-blue-600 hover:underline"
                >
                  Explore {pillar.title} &rarr;
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 3: Masthead */}
      <section className="mb-16 pt-8 border-t border-gray-200">
        <h2 className="font-sans text-xs font-bold uppercase tracking-widest text-gray-400 mb-8">
          {copy.mastheadSectionTitle}
        </h2>
        <div className="grid gap-6 md:grid-cols-3">
          {copy.mastheadRoles.map((item) => (
            <div
              key={item.role}
              className="border-l-2 border-black pl-4 py-1"
            >
              <span className="block font-sans text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">
                {item.role}
              </span>
              <p className="font-sans text-base font-bold text-black mb-1">
                {item.name}
              </p>
              <p className="font-serif text-xs text-gray-600 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 4: Submissions and Press */}
      <section className="mb-16 pt-8 border-t border-gray-200">
        <h2 className="font-sans text-xs font-bold uppercase tracking-widest text-gray-400 mb-6">
          {copy.submissionsSectionTitle}
        </h2>
        <p className="font-serif text-base text-gray-800 leading-relaxed mb-8">
          {copy.submissionsP1}
        </p>

        <div className="grid gap-6 md:grid-cols-3 mb-10">
          {copy.submissionGuidelines.map((guideline) => (
            <div
              key={guideline.title}
              className="bg-gray-50 p-6 border border-gray-200"
            >
              <h3 className="font-sans text-sm font-bold uppercase tracking-wide text-black mb-3">
                {guideline.title}
              </h3>
              <p className="font-serif text-xs text-gray-600 leading-relaxed">
                {guideline.description}
              </p>
            </div>
          ))}
        </div>

        <div className="border border-black p-6 md:p-8">
          <h3 className="font-sans text-sm font-bold uppercase tracking-wider text-black mb-2">
            {copy.contactHeading}
          </h3>
          <p className="font-serif text-sm text-gray-600 mb-4">
            {copy.contactNote}
          </p>
          <a
            href="mailto:headroomjournal@gmail.com"
            className="font-sans text-lg md:text-xl font-bold text-blue-600 hover:underline tracking-tight"
          >
            headroomjournal@gmail.com
          </a>
        </div>
      </section>
    </div>
  );
}
