import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ArticleCard } from "@/components/ArticleCard";
import { client } from "@/sanity/lib/client";
import { safeUrlFor } from "@/sanity/lib/image";

const CATEGORY_MAP: Record<string, string> = {
  art: "Art",
  "pop-culture": "Pop Culture",
  music: "Music",
};

interface CategoryPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = slug.toLowerCase();
  const categoryName = CATEGORY_MAP[category];

  if (!categoryName) {
    return { title: "Category Not Found" };
  }

  const title = `${categoryName} Articles`;
  const description = `Explore the latest stories, critiques, and features in ${categoryName} on Headroom Journal.`;

  return {
    title,
    description,
    alternates: {
      canonical: `/category/${category}`,
    },
    openGraph: {
      title: `${title} | Headroom Journal`,
      description,
      url: `https://headroomjournal.web.id/category/${category}`,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | Headroom Journal`,
      description,
    },
  };
}

// Interface for what we fetch from Sanity
type SanityImage = Parameters<typeof safeUrlFor>[0];

interface SanityArticle {
  title: string;
  category: string;
  date: string;
  excerpt: string;
  imageUrl?: SanityImage;
  slug: string;
}

async function getArticlesByCategory(
  category: string
): Promise<SanityArticle[]> {
  // Case insensitive match is a bit harder in basic GROQ without plugins,
  // but assuming standard capitalization in CMS "Culture", "Design" etc.
  // We can try to match based on the string value stored.
  // A safer bet is to fetch all and filter in JS if exact casing isn't guaranteed,
  // OR rely on the slug to match a lowercased category field if we had one.
  // For now, let's try to match the category field directly assuming the slug 'culture' maps to 'Culture'.
  // We'll capitalize the slug first.

  const cmsCategory = CATEGORY_MAP[category];

  const query = `*[_type == "article" && category == $cmsCategory && (date <= now() || !defined(date))] | order(date desc) {
    title,
    category,
    date,
    excerpt,
    imageUrl,
    "slug": slug.current
  }`;

  try {
    return await client.fetch(query, { cmsCategory });
  } catch (error) {
    console.error("Error fetching articles by category:", error);
    return [];
  }
}

export const revalidate = 60;

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const category = slug.toLowerCase();
  const categoryName = CATEGORY_MAP[category];

  if (!categoryName) {
    notFound();
  }

  const articles = await getArticlesByCategory(category);

  const withImageUrl = (article: SanityArticle) => ({
    ...article,
    imageUrl: safeUrlFor(article.imageUrl),
  });

  const formattedArticles = articles.map(withImageUrl);

  return (
    <main className="min-h-screen bg-white">
      <Header />

      <div className="container mx-auto px-4 pb-20 pt-8 md:px-6">
        <div className="mb-12 border-b border-black pb-6">
          <h1 className="font-sans text-5xl font-bold uppercase tracking-tighter text-black md:text-7xl">
            {categoryName}
          </h1>
        </div>

        {formattedArticles.length > 0 ? (
          <div className="grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
            {formattedArticles.map((article) => (
              <ArticleCard key={article.slug} {...article} variant="standard" />
            ))}
          </div>
        ) : (
          <div className="py-20 text-center">
            <p className="font-serif text-xl text-gray-500">
              No articles found in this category yet.
            </p>
          </div>
        )}
      </div>

      <Footer />
    </main>
  );
}
