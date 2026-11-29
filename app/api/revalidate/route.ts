import { createHash, timingSafeEqual } from "node:crypto";

import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

import { slugify } from "@/lib/utils";

const MAX_BODY_BYTES = 32 * 1024;
const MAX_SLUG_LENGTH = 200;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/i;

/**
 * Compare the webhook secret without leaking its length or contents through
 * timing differences. Fails closed when either side is missing.
 */
function isValidSecret(provided: string | null, expected: string): boolean {
  if (!provided) {
    return false;
  }

  const providedHash = createHash("sha256").update(provided).digest();
  const expectedHash = createHash("sha256").update(expected).digest();

  return timingSafeEqual(providedHash, expectedHash);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseSlug(value: unknown): string | null {
  if (typeof value === "string") {
    return value;
  }

  if (isRecord(value) && typeof value.current === "string") {
    return value.current;
  }

  return null;
}

function isValidSlug(slug: string): boolean {
  return slug.length <= MAX_SLUG_LENGTH && SLUG_PATTERN.test(slug);
}

/**
 * API Route to handle On-Demand Revalidation from Sanity CMS.
 * This route is triggered by a Sanity Webhook whenever content is updated.
 */
export async function POST(req: NextRequest) {
  const expectedSecret = process.env.SANITY_REVALIDATE_SECRET;

  if (!expectedSecret) {
    console.error("[Revalidate] SANITY_REVALIDATE_SECRET is not configured");
    return NextResponse.json(
      { message: "Revalidation is not configured" },
      { status: 500 },
    );
  }

  // Authenticate before reading or parsing the request body.
  if (!isValidSecret(req.headers.get("x-revalidate-secret"), expectedSecret)) {
    console.warn("[Revalidate] Invalid or missing secret");
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  let body: Record<string, unknown>;

  try {
    const rawBody = await req.text();

    if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) {
      return NextResponse.json({ message: "Payload too large" }, { status: 413 });
    }

    const parsed: unknown = JSON.parse(rawBody);

    if (!isRecord(parsed)) {
      return NextResponse.json({ message: "Invalid payload" }, { status: 400 });
    }

    body = parsed;
  } catch {
    return NextResponse.json({ message: "Invalid JSON payload" }, { status: 400 });
  }

  const type = typeof body._type === "string" ? body._type : null;
  const slug = parseSlug(body.slug);
  const category = typeof body.category === "string" ? body.category : null;

  if (!type) {
    return NextResponse.json(
      { message: "Missing document type" },
      { status: 400 },
    );
  }

  if (slug !== null && !isValidSlug(slug)) {
    return NextResponse.json({ message: "Invalid slug" }, { status: 400 });
  }

  console.log(`[Revalidate] Triggered for type: ${type}, slug: ${slug ?? "none"}`);

  if (type === "article") {
    revalidatePath("/");
    revalidatePath("/articles");

    if (slug) {
      revalidatePath(`/article/${slug}`);
    } else {
      // Deletions may not include a slug in the webhook projection.
      // Invalidate every article page under this segment.
      revalidatePath("/article", "layout");
    }

    if (category) {
      const categorySlug = slugify(category);

      if (categorySlug && isValidSlug(categorySlug)) {
        revalidatePath(`/category/${categorySlug}`);
      }
    }

    return NextResponse.json({
      revalidated: true,
      message: `Revalidated homepage and article paths. Slug: ${slug ?? "none (deletion)"}`,
    });
  }

  // Fallback: always revalidate the homepage for other document types.
  revalidatePath("/");

  return NextResponse.json({
    revalidated: true,
    message: "Revalidated homepage fallback",
  });
}
