import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ArticleCard } from "@/components/ArticleCard";
import { client } from "@/sanity/lib/client";
import { safeUrlFor } from "@/sanity/lib/image";

export const metadata: Metadata = {
  title: "Articles Archive",
  description:
    "Complete directory of articles, longform essays, reviews, and cultural dispatches from Headroom Journal.",
  alternates: {
    canonical: "/articles",
  },
  openGraph: {
    title: "Articles Archive | Headroom Journal",
    description:
      "Complete directory of articles, longform essays, reviews, and cultural dispatches from Headroom Journal.",
    url: "https://headroomjournal.web.id/articles",
    siteName: "Headroom Journal",
    locale: "id_ID",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Articles Archive | Headroom Journal",
    description:
      "Complete directory of articles, longform essays, reviews, and cultural dispatches from Headroom Journal.",
  },
};

type SanityImage = Parameters<typeof safeUrlFor>[0];

interface SanityArticle {
  title: string;
  category: string;
  date: string;
  readingTime?: number;
  excerpt: string;
  imageUrl?: SanityImage;
  slug: string;
  spotifyUrl?: string;
  views?: number;
}

const ARTICLES_ARCHIVE_QUERY = `*[_type == "article" && (date <= now() || !defined(date))] | order(date desc) {
  title,
  category,
  date,
  readingTime,
  excerpt,
  imageUrl,
  "slug": slug.current,
  spotifyUrl,
  views
}`;

async function getAllArticles(): Promise<SanityArticle[]> {
  try {
    return await client.fetch<SanityArticle[]>(ARTICLES_ARCHIVE_QUERY);
  } catch (err) {
    console.error("Error fetching articles archive:", err);
    return [];
  }
}

export const revalidate = 60; // Fresh fallback, ISR revalidated on CMS publish

interface ArticlesPageProps {
  searchParams: Promise<{
    category?: string;
    page?: string;
  }>;
}

const PAGE_SIZE = 12;

export default async function ArticlesPage({ searchParams }: ArticlesPageProps) {
  const { category: selectedCategory, page: pageParam } = await searchParams;
  const allArticles = await getAllArticles();

  // Normalize category filter
  const activeCategory = selectedCategory ? selectedCategory.toLowerCase() : "all";

  const filteredArticles = allArticles.filter((article) => {
    if (activeCategory === "all") return true;
    const catSlug = article.category?.toLowerCase().replace(/\s+/g, "-");
    return catSlug === activeCategory;
  });

  const currentPage = Math.max(1, parseInt(pageParam || "1", 10) || 1);
  const totalPages = Math.ceil(filteredArticles.length / PAGE_SIZE) || 1;
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const paginatedArticles = filteredArticles.slice(startIndex, startIndex + PAGE_SIZE);

  const categories = [
    { label: "All Stories", slug: "all" },
    { label: "Music", slug: "music" },
    { label: "Art", slug: "art" },
    { label: "Pop Culture", slug: "pop-culture" },
  ];

  return (
    <main className="min-h-screen bg-white">
      <Header />

      <div className="container mx-auto max-w-6xl px-4 py-12 md:py-16">
        {/* Page Header */}
        <div className="mb-10 border-b border-black pb-6">
          <span className="font-sans text-xs font-bold uppercase tracking-widest text-blue-600">
            Archive Directory
          </span>
          <h1 className="mt-2 font-sans text-4xl md:text-6xl font-bold uppercase tracking-tighter text-black">
            All Articles
          </h1>
          <p className="mt-3 font-serif text-lg text-gray-600 max-w-2xl">
            A comprehensive index of music critiques, visual art essays, and contemporary cultural commentary.
          </p>

          {/* Filter Bar */}
          <div className="mt-8 flex flex-wrap items-center gap-2">
            {categories.map((cat) => {
              const isActive = activeCategory === cat.slug;
              const href = cat.slug === "all" ? "/articles" : `/articles?category=${cat.slug}`;

              return (
                <Link
                  key={cat.slug}
                  href={href}
                  className={`px-4 py-1.5 font-sans text-xs font-bold uppercase tracking-wider transition-colors border ${
                    isActive
                      ? "bg-black text-white border-black"
                      : "bg-white text-gray-600 border-gray-300 hover:border-black hover:text-black"
                  }`}
                >
                  {cat.label}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Results Counter */}
        <div className="mb-8 flex items-center justify-between text-xs font-sans uppercase tracking-widest text-gray-400">
          <span>
            Showing {filteredArticles.length === 0 ? 0 : startIndex + 1} to{" "}
            {Math.min(startIndex + PAGE_SIZE, filteredArticles.length)} of {filteredArticles.length} stories
          </span>
          {totalPages > 1 && (
            <span>
              Page {currentPage} of {totalPages}
            </span>
          )}
        </div>

        {/* Articles Grid */}
        {paginatedArticles.length > 0 ? (
          <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {paginatedArticles.map((article) => (
              <ArticleCard
                key={article.slug}
                title={article.title}
                category={article.category}
                date={article.date}
                readingTime={article.readingTime}
                excerpt={article.excerpt}
                imageUrl={safeUrlFor(article.imageUrl)}
                slug={article.slug}
                variant="standard"
              />
            ))}
          </div>
        ) : (
          <div className="py-20 text-center border-t border-gray-200">
            <p className="font-serif text-lg text-gray-500">
              No articles found in this selection.
            </p>
            <Link
              href="/articles"
              className="mt-4 inline-block font-sans text-xs font-bold uppercase tracking-widest text-blue-600 hover:underline"
            >
              Reset Filters &rarr;
            </Link>
          </div>
        )}

        {/* Pagination Navigation */}
        {totalPages > 1 && (
          <div className="mt-16 flex items-center justify-between border-t border-black pt-6">
            <div>
              {currentPage > 1 ? (
                <Link
                  href={`/articles?${activeCategory !== "all" ? `category=${activeCategory}&` : ""}page=${currentPage - 1}`}
                  className="font-sans text-xs font-bold uppercase tracking-wider text-black border border-black px-4 py-2 hover:bg-black hover:text-white transition-colors"
                >
                  &larr; Previous Page
                </Link>
              ) : (
                <span className="font-sans text-xs font-bold uppercase tracking-wider text-gray-300 border border-gray-200 px-4 py-2 cursor-not-allowed">
                  &larr; Previous Page
                </span>
              )}
            </div>

            <div className="hidden sm:flex items-center gap-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => {
                const isCurrent = pageNum === currentPage;
                const pageHref = `/articles?${activeCategory !== "all" ? `category=${activeCategory}&` : ""}page=${pageNum}`;

                return (
                  <Link
                    key={pageNum}
                    href={pageHref}
                    className={`h-8 w-8 flex items-center justify-center font-sans text-xs font-bold transition-colors ${
                      isCurrent
                        ? "bg-black text-white"
                        : "text-gray-600 hover:text-black hover:bg-gray-100"
                    }`}
                  >
                    {pageNum}
                  </Link>
                );
              })}
            </div>

            <div>
              {currentPage < totalPages ? (
                <Link
                  href={`/articles?${activeCategory !== "all" ? `category=${activeCategory}&` : ""}page=${currentPage + 1}`}
                  className="font-sans text-xs font-bold uppercase tracking-wider text-black border border-black px-4 py-2 hover:bg-black hover:text-white transition-colors"
                >
                  Next Page &rarr;
                </Link>
              ) : (
                <span className="font-sans text-xs font-bold uppercase tracking-wider text-gray-300 border border-gray-200 px-4 py-2 cursor-not-allowed">
                  Next Page &rarr;
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      <Footer />
    </main>
  );
}
