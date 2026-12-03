import { cache } from "react";
import { notFound } from "next/navigation";
import { db } from "../../lib/firebase";
import { collection, query, where, getDocs } from "firebase/firestore";
import SellerClientPage from "./SellerClientPage";

export const revalidate = 21600;

export function generateStaticParams() {
  return [];
}

const ASSET_EXT_REGEX = /\.(png|jpe?g|gif|webp|svg|ico|css|js|map|json|xml|txt|php|html|env|woff2?|ttf)$/i;
const isHttpUrl = (u) => typeof u === "string" && /^https?:\/\//i.test(u);

const getSellerBySlug = cache(async (slug) => {
  try {
    const q = query(collection(db, "sellers"), where("slug", "==", slug));
    const snap = await getDocs(q);
    if (snap.empty) {
      return { seller: null, querySucceeded: true };
    }
    const d = snap.docs[0];
    return { seller: { id: d.id, ...d.data() }, querySucceeded: true };
  } catch (error) {
    console.error("Error fetching seller:", error);
    return { seller: null, querySucceeded: false };
  }
});

function serialize(obj) {
  if (obj === null || obj === undefined) return obj;
  if (typeof obj === "string") {
    return obj.startsWith("data:") && obj.length > 50000 ? "" : obj;
  }
  if (typeof obj !== "object") return obj;
  // Firestore Timestamp has seconds + nanoseconds
  if (typeof obj.toMillis === "function") return obj.toMillis();
  if (Array.isArray(obj)) return obj.map(serialize);
  return Object.fromEntries(
    Object.entries(obj).map(([k, v]) => [k, serialize(v)])
  );
}

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const { slug } = resolvedParams || {};

  if (!slug || ASSET_EXT_REGEX.test(slug)) {
    return {
      title: "Page Not Found | Koop India",
      robots: { index: false, follow: false },
    };
  }

  const { seller: data } = await getSellerBySlug(slug);
  if (data) {
    const title = `${data.companyName || data.name || "Seller"} | Koop India B2B Marketplace`;
    const description =
      data.aboutText ||
      data.description ||
      `Check out ${data.companyName || data.name} on Koop India. Connect for B2B trade, distributorship, and wholesale inquiries.`;
    const images = [data.logoUrl, data.homeBannerUrl, data.aboutImageUrl].filter(isHttpUrl);

    return {
      title,
      description,
      alternates: {
        canonical: `https://www.koopindia.com/${slug}`,
      },
      openGraph: {
        title: data.companyName || data.name,
        description,
        images: images.length > 0 ? images : [],
      },
      twitter: {
        card: "summary_large_image",
        title: data.companyName || data.name,
        description,
        images: images.length > 0 ? images : undefined,
      },
    };
  }

  return {
    title: "Seller Profile | Koop India",
    robots: { index: false, follow: false },
  };
}

export default async function SellerPage({ params }) {
  const resolvedParams = await params;
  const { slug } = resolvedParams || {};

  if (!slug || ASSET_EXT_REGEX.test(slug)) {
    notFound();
  }

  let initialSeller = null;
  const { seller: data, querySucceeded } = await getSellerBySlug(slug);

  if (data) {
    const directUrl = (u) => u;

    const raw = {
      id: data.id,
      ...data,
      password: "",
      logoUrl: directUrl(data.logoUrl),
      heroBannerUrl: directUrl(data.heroBannerUrl),
      bannerUrl: directUrl(data.bannerUrl),
      aboutImageUrl: directUrl(data.aboutImageUrl),
      contactBannerUrl: directUrl(data.contactBannerUrl),
      heroBanners: (Array.isArray(data.heroBanners) ? data.heroBanners : []).map((b) =>
        typeof b === "object" ? { ...b, url: directUrl(b.url || b.imageUrl) } : directUrl(b)
      ),
      products: (Array.isArray(data.products) ? data.products : []).map((p) => ({ ...p, imageUrl: directUrl(p.imageUrl) })),
      certifications: (Array.isArray(data.certifications) ? data.certifications : []).map((c) => ({ ...c, imageUrl: directUrl(c.imageUrl) })),
      infrastructure: (Array.isArray(data.infrastructure) ? data.infrastructure : []).map((i) => ({ ...i, imageUrl: directUrl(i.imageUrl) })),
    };

    initialSeller = serialize(raw);
  }

  if (querySucceeded && !initialSeller) {
    notFound();
  }

  return <SellerClientPage initialSeller={initialSeller} />;
}
