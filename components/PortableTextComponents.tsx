import { PortableTextComponents } from "@portabletext/react";
import Link from "next/link";
import { urlFor } from "@/sanity/lib/image";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface SanityImageValue {
  asset?: {
    _ref?: string;
  };
  alt?: string;
  caption?: string;
  scale?: "natural" | "wide" | "full";
  aspectRatio?: "original" | "16:9" | "3:2" | "4:3" | "1:1" | "4:5";
}

/**
 * Extracts natural image dimensions from a Sanity asset reference string.
 * Example ref: "image-a1b2c3d4-1920x1080-jpg" -> { width: 1920, height: 1080, aspectRatio: 1.777 }
 */
function getImageDimensions(ref?: string): { width: number; height: number; aspectRatio: number } | null {
  if (!ref) return null;
  const match = ref.match(/-(\d+)x(\d+)-/);
  if (!match) return null;
  const width = parseInt(match[1], 10);
  const height = parseInt(match[2], 10);
  return {
    width,
    height,
    aspectRatio: width / height,
  };
}

export const portableTextComponents: PortableTextComponents = {
  block: {
    normal: ({ children }) => (
      <p className="mb-6 font-serif text-base leading-relaxed text-gray-800 md:text-xl">
        {children}
      </p>
    ),
    center: ({ children }) => (
      <p className="mb-6 font-serif text-base leading-relaxed text-gray-800 md:text-xl text-center">
        {children}
      </p>
    ),
    right: ({ children }) => (
      <p className="mb-6 font-serif text-base leading-relaxed text-gray-800 md:text-xl text-right">
        {children}
      </p>
    ),
    justify: ({ children }) => (
      <p className="mb-6 font-serif text-base leading-relaxed text-gray-800 md:text-xl text-justify">
        {children}
      </p>
    ),
    h2: ({ children }) => (
      <h2 className="mb-4 mt-12 font-sans text-3xl font-bold tracking-tight text-black">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="mb-4 mt-8 font-sans text-2xl font-bold tracking-tight text-black">
        {children}
      </h3>
    ),
    blockquote: ({ children }) => (
      <blockquote className="my-8 border-l-4 border-blue-600 pl-6 italic text-gray-900">
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => (
      <ul className="mb-8 ml-6 list-disc space-y-2 font-serif text-base text-gray-800 md:text-lg">
        {children}
      </ul>
    ),
    number: ({ children }) => (
      <ol className="mb-8 ml-6 list-decimal space-y-2 font-serif text-base text-gray-800 md:text-lg">
        {children}
      </ol>
    ),
  },
  marks: {
    link: ({ children, value }) => {
      const rel = !value.href.startsWith("/")
        ? "noreferrer noopener"
        : undefined;
      return (
        <Link
          href={value.href}
          rel={rel}
          className="font-medium text-blue-600 underline decoration-blue-300 underline-offset-2 transition-colors hover:text-blue-800 hover:decoration-blue-600"
        >
          {children}
        </Link>
      );
    },
  },
  types: {
    image: ({ value }: { value: SanityImageValue }) => {
      if (!value?.asset?._ref) {
        return null;
      }

      const dimensions = getImageDimensions(value.asset._ref);
      const scale = value.scale || "natural";
      const ratio = value.aspectRatio || "original";

      // Width presentation container:
      // - natural: sits cleanly within the 2xl reader column
      // - wide: breaks out by 3rem on each side on medium+ screens
      // - full: breaks out to full container / screen width
      const scaleClasses = {
        natural: "w-full my-10",
        wide: "w-full my-12 md:-mx-12 md:w-[calc(100%+6rem)] max-w-none",
        full: "w-full my-14 md:-mx-24 md:w-[calc(100%+12rem)] max-w-none",
      }[scale];

      const ratioClassMap: Record<string, string> = {
        "16:9": "aspect-[16/9]",
        "3:2": "aspect-[3/2]",
        "4:3": "aspect-[4/3]",
        "1:1": "aspect-square",
        "4:5": "aspect-[4/5]",
      };

      const hasFixedRatio = ratio !== "original" && ratioClassMap[ratio];

      return (
        <figure className={cn("clear-both", scaleClasses)}>
          {hasFixedRatio ? (
            <div className={cn("relative w-full overflow-hidden bg-gray-100", ratioClassMap[ratio])}>
              <Image
                src={urlFor(value).url()}
                alt={value.alt || "Article image"}
                fill
                className="object-cover"
                sizes={
                  scale === "full"
                    ? "100vw"
                    : scale === "wide"
                    ? "(max-width: 768px) 100vw, 900px"
                    : "(max-width: 768px) 100vw, 680px"
                }
              />
            </div>
          ) : (
            <div className="relative w-full overflow-hidden bg-gray-50 flex justify-center">
              <Image
                src={urlFor(value).url()}
                alt={value.alt || "Article image"}
                width={dimensions?.width || 1200}
                height={dimensions?.height || 800}
                className="h-auto w-full object-contain"
                sizes={
                  scale === "full"
                    ? "100vw"
                    : scale === "wide"
                    ? "(max-width: 768px) 100vw, 900px"
                    : "(max-width: 768px) 100vw, 680px"
                }
              />
            </div>
          )}
          {value.caption && (
            <figcaption className="mt-3 text-center font-sans text-xs text-gray-500">
              {value.caption}
            </figcaption>
          )}
        </figure>
      );
    },
  },
};
