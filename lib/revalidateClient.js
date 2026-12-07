/**
 * Triggers on-demand Next.js / Vercel ISR cache revalidation for updated profiles
 * without blocking or throwing if offline or unauthenticated in non-admin contexts.
 */
export function triggerRevalidate(paths = []) {
  if (typeof window === "undefined" || !Array.isArray(paths)) return;
  const clean = Array.from(
    new Set(
      paths
        .filter((p) => typeof p === "string" && p.trim().startsWith("/"))
        .map((p) => p.trim())
    )
  ).slice(0, 50);

  if (clean.length === 0) return;

  fetch("/api/revalidate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ paths: clean }),
  }).catch(() => {});
}

/**
 * Returns public profile route paths affected when a buyer listing changes.
 */
export function buildBuyerRevalidatePaths(slug, oldSlug = "") {
  const paths = [];
  if (slug && typeof slug === "string") paths.push(`/buyers/${slug.trim()}`);
  if (oldSlug && typeof oldSlug === "string" && oldSlug.trim() !== String(slug || "").trim()) {
    paths.push(`/buyers/${oldSlug.trim()}`);
  }
  return paths;
}

/**
 * Returns public storefront route paths affected when a seller listing changes.
 */
export function buildSellerRevalidatePaths(slug, oldSlug = "") {
  const paths = [];
  const nextSlug = slug && typeof slug === "string" ? slug.trim() : "";
  const prevSlug = oldSlug && typeof oldSlug === "string" ? oldSlug.trim() : "";

  if (nextSlug) {
    paths.push(`/${nextSlug}`, `/sellers/${nextSlug}`);
  }
  if (prevSlug && prevSlug !== nextSlug) {
    paths.push(`/${prevSlug}`, `/sellers/${prevSlug}`);
  }
  return paths;
}
