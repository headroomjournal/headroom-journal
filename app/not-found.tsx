import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-white">
      <Header />
      <div className="container mx-auto flex min-h-[60vh] flex-col items-center justify-center px-4 py-20 text-center">
        <h1 className="font-sans text-7xl font-bold uppercase tracking-tighter text-black md:text-9xl">
          404
        </h1>
        <p className="mt-4 font-serif text-xl italic text-gray-600 md:text-2xl">
          Halaman tidak ditemukan.
        </p>
        <p className="mt-2 font-sans text-sm text-gray-500">
          The page you are looking for doesn&apos;t exist or has been moved.
        </p>
        <Link
          href="/"
          className="mt-8 border border-black px-6 py-3 font-sans text-xs font-bold uppercase tracking-widest text-black transition-colors hover:bg-black hover:text-white"
        >
          Kembali ke Beranda
        </Link>
      </div>
      <Footer />
    </main>
  );
}
