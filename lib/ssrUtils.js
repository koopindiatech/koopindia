import { db } from "./firebase";
import { collection, getCountFromServer, getDocs, limit, orderBy, query } from "firebase/firestore";

export const ASSET_EXT_REGEX =
  /\.(png|jpe?g|gif|webp|svg|ico|css|js|map|json|xml|txt|php|html|env|woff2?|ttf|asp|aspx|jsp|cgi)$/i;

export const SCANNER_SLUGS = new Set([
  "wp-login",
  "wp-admin",
  "wp-content",
  "wp-includes",
  "wp-cron",
  "xmlrpc",
  "phpmyadmin",
  "pma",
  "cpanel",
  "webmail",
  "cgi-bin",
  "vendor",
  "actuator",
  "graphql",
  "console",
  "shell",
  "eval-stdin",
  "adminer",
  "config",
  "backup",
  "ads",
  "app-ads",
  "humans",
  "security",
  "apple-touch-icon",
  "apple-touch-icon-precomposed",
  "browserconfig",
]);

export const RESERVED_ROOT_SLUGS = new Set([
  "aboutus",
  "adminpanel",
  "api",
  "appoint-distributors",
  "blog",
  "brand-connect",
  "buyer-portal",
  "buyers",
  "company-registration",
  "contactus",
  "crm-development",
  "custom-website-development",
  "digital-marketing",
  "documentation-compliance",
  "feed.xml",
  "fssai-registration",
  "gst-registration",
  "iso-certification",
  "logo-design",
  "marketplace",
  "privacy",
  "robots.txt",
  "seller-buyer-registration",
  "seller-onboarding",
  "seller-portal",
  "sellers",
  "seo-services",
  "services",
  "sitemap.xml",
  "social-media-marketing",
  "solutions",
  "startup-consulting",
  "startup-india-registration",
  "tech-solutions",
  "term-services",
  "terms-and-conditions",
  "termsevices",
  "trademark-registration",
  "website-development",
]);

export function isJunkOrScannerSlug(slug = "") {
  if (!slug || typeof slug !== "string") return true;
  const lower = slug.trim().toLowerCase();
  if (!lower || lower.startsWith(".") || lower.startsWith("_")) return true;
  if (ASSET_EXT_REGEX.test(lower)) return true;
  if (SCANNER_SLUGS.has(lower) || lower.startsWith("wp-")) return true;
  return false;
}

/**
 * Recursively serializes Firestore objects to plain JSON-safe structures while stripping
 * oversized inline base64 `data:` blobs (> maxDataUrlLen) so SSR/RSC payloads stay tiny.
 */
export function sanitizeSsrValue(obj, maxDataUrlLen = 16000) {
  if (obj === null || obj === undefined) return obj;
  if (typeof obj === "string") {
    if (obj.startsWith("data:") && obj.length > maxDataUrlLen) return "";
    // Also strip huge inline base64 images inside rich HTML content during SSR
    if (obj.length > maxDataUrlLen && obj.includes("data:image/")) {
      return obj.replace(/data:image\/[^"'\s>)]+;base64,[A-Za-z0-9+/=]{8000,}/g, "");
    }
    return obj;
  }
  if (typeof obj !== "object") return obj;
  if (typeof obj.toMillis === "function") return obj.toMillis();
  if (typeof obj.toDate === "function") return obj.toDate().toISOString();
  if (Array.isArray(obj)) return obj.map((item) => sanitizeSsrValue(item, maxDataUrlLen));
  return Object.fromEntries(
    Object.entries(obj).map(([k, v]) => [k, sanitizeSsrValue(v, maxDataUrlLen)])
  );
}

/**
 * Fetches a bounded list of live slugs at build time so top profiles/blogs are served
 * as cached static HTML from CDN (zero Compute / Fast Origin Transfer).
 */
export async function getStaticSlugsForCollection(
  collectionName,
  { max = 50, excludeReservedRoot = false } = {}
) {
  try {
    const q = query(collection(db, collectionName), limit(max * 2));
    const snap = await Promise.race([
      getDocs(q),
      new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 2500)),
    ]);

    const seen = new Set();
    const params = [];

    for (const docSnap of snap.docs) {
      const data = docSnap.data();
      if (data?.status === "paused" || String(data?.status || "").toLowerCase() === "draft") {
        continue;
      }
      const rawSlug = data?.slug || (collectionName === "blogs" ? docSnap.id : "");
      if (!rawSlug || typeof rawSlug !== "string") continue;
      const slug = rawSlug.trim();
      if (!/^[a-z0-9-]+$/i.test(slug) || slug.length < 2 || slug.length > 120) continue;
      if (excludeReservedRoot && RESERVED_ROOT_SLUGS.has(slug.toLowerCase())) continue;
      if (seen.has(slug)) continue;

      seen.add(slug);
      params.push({ slug });
      if (params.length >= max) break;
    }

    return params;
  } catch {
    return [];
  }
}

/**
 * Fetches all live, crawlable slugs + timestamps from a Firestore collection for sitemap.xml.
 */
export async function getLiveSitemapEntries(
  collectionName = "sellers",
  { max = 2000, excludeReservedRoot = true } = {}
) {
  try {
    const q = query(collection(db, collectionName), limit(max));
    const snap = await Promise.race([
      getDocs(q),
      new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 4000)),
    ]);

    const seen = new Set();
    const entries = [];
    const fallbackDate = new Date("2026-12-01T00:00:00.000Z");

    const parseDate = (val) => {
      if (!val) return null;
      if (typeof val.toDate === "function") return val.toDate();
      const d = new Date(val);
      return Number.isNaN(d.getTime()) ? null : d;
    };

    for (const docSnap of snap.docs) {
      const data = docSnap.data();
      const statusNorm = String(data?.status || "").trim().toLowerCase();
      if (statusNorm === "paused" || statusNorm === "draft") continue;

      const rawSlug = data?.slug;
      if (!rawSlug || typeof rawSlug !== "string") continue;
      const slug = rawSlug.trim();
      if (!/^[a-z0-9-]+$/i.test(slug) || slug.length < 2 || slug.length > 120) continue;
      if (excludeReservedRoot && RESERVED_ROOT_SLUGS.has(slug.toLowerCase())) continue;
      if (seen.has(slug)) continue;

      seen.add(slug);
      entries.push({
        slug,
        lastModified: parseDate(data?.updatedAt) || parseDate(data?.createdAt) || fallbackDate,
      });
    }

    return entries;
  } catch {
    return [];
  }
}

/**
 * Fetches Page 1 of live seller cards for ISR SSR directory rendering so search engines
 * receive crawlable `<a href="/slug">` seller links in initial HTML.
 */
export async function getLiveSellerDirectoryPage({ pageSize = 100 } = {}) {
  try {
    const colRef = collection(db, "sellers");
    const fetchWithFallback = async () => {
      try {
        return await Promise.race([
          getDocs(query(colRef, orderBy("createdAt", "desc"), limit(pageSize * 2))),
          new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 3500)),
        ]);
      } catch {
        return await Promise.race([
          getDocs(query(colRef, limit(pageSize * 2))),
          new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 3500)),
        ]);
      }
    };

    const [snap, countSnap] = await Promise.all([
      fetchWithFallback(),
      getCountFromServer(colRef).catch(() => null),
    ]);

    const items = [];
    for (const d of snap.docs) {
      const data = d.data();
      const statusNorm = String(data?.status || "").trim().toLowerCase();
      if (statusNorm === "paused" || statusNorm === "draft") continue;
      const slug = typeof data?.slug === "string" ? data.slug.trim() : "";
      if (!slug || isJunkOrScannerSlug(slug)) continue;

      items.push(
        sanitizeSsrValue(
          {
            id: d.id,
            slug,
            name: data.name || data.companyName || "",
            companyName: data.companyName || data.name || "",
            primaryColor: data.primaryColor || "#1e3a5f",
            status: data.status || "live",
            isVerified: Boolean(data.isVerified),
            gstVerified: Boolean(data.gstVerified || data.gstNumber),
            establishmentYear: data.establishmentYear || data.estYear || "",
            certifications: Array.isArray(data.certifications) ? data.certifications.slice(0, 4) : [],
            certification: data.certification || "",
            natureOfBusiness: data.natureOfBusiness || "",
            businessType: data.businessType || "",
            city: data.city || "",
            district: data.district || "",
            state: data.state || "",
            category: data.category || "",
            subcategory: data.subcategory || "",
            productCategories: Array.isArray(data.productCategories) ? data.productCategories : [],
            productCategoryText: typeof data.productCategoryText === "string" ? data.productCategoryText : "",
            products: Array.isArray(data.products)
              ? data.products
                  .filter((p) => p && (p.name || p.title || p.category || p.subCategoryId))
                  .slice(0, 30)
                  .map((p) => ({
                    name: p.name || p.title || "",
                    category: p.category || "",
                    subCategoryId: p.subCategoryId || "",
                  }))
              : [],
            tagline: typeof data.tagline === "string" ? data.tagline.slice(0, 220) : "",
            about: typeof data.about === "string" ? data.about.replace(/<[^>]*>/g, " ").replace(/&nbsp;|\u00A0/g, " ").replace(/\s+/g, " ").trim().slice(0, 240) : "",
            description: typeof data.description === "string" ? data.description.replace(/<[^>]*>/g, " ").replace(/&nbsp;|\u00A0/g, " ").replace(/\s+/g, " ").trim().slice(0, 240) : "",
            logoUrl: data.logoUrl || "",
          },
          16000
        )
      );
      if (items.length >= pageSize) break;
    }

    return {
      items,
      totalCount: countSnap ? countSnap.data().count : null,
    };
  } catch {
    return { items: [], totalCount: null };
  }
}
