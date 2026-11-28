"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <main className="min-h-screen bg-white">
      <Header />
      <div className="container mx-auto flex min-h-[60vh] flex-col items-center justify-center px-4 py-20 text-center">
        <h1 className="font-sans text-4xl font-bold uppercase tracking-tight text-black md:text-6xl">
          Terjadi Kesalahan
        </h1>
        <p className="mt-4 font-serif text-lg italic text-gray-600">
          Something went wrong while loading this page.
        </p>
        <div className="mt-8 flex gap-4">
          <button
            onClick={() => reset()}
            className="border border-black bg-black px-6 py-3 font-sans text-xs font-bold uppercase tracking-widest text-white transition-opacity hover:opacity-80"
          >
            Coba Lagi
          </button>
          <Link
            href="/"
            className="border border-black px-6 py-3 font-sans text-xs font-bold uppercase tracking-widest text-black transition-colors hover:bg-black hover:text-white"
          >
            Beranda
          </Link>
        </div>
      </div>
      <Footer />
    </main>
  );
}
