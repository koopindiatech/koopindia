import { cache } from "react";
import { notFound } from "next/navigation";
import { db } from "../../lib/firebase";
import { collection, query, where, getDocs } from "firebase/firestore";
import {
  isJunkOrScannerSlug,
  sanitizeSsrValue,
  getStaticSlugsForCollection,
} from "../../lib/ssrUtils";
import SellerClientPage from "./SellerClientPage";

export const revalidate = 86400;

export async function generateStaticParams() {
  return getStaticSlugsForCollection("sellers", { max: 50, excludeReservedRoot: true });
}

const isHttpUrl = (u) => typeof u === "string" && /^https?:\/\//i.test(u);

const getSellerBySlug = cache(async (slug) => {
  if (isJunkOrScannerSlug(slug)) {
    return { seller: null, querySucceeded: true };
  }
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

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const { slug } = resolvedParams || {};

  if (isJunkOrScannerSlug(slug)) {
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

  if (isJunkOrScannerSlug(slug)) {
    notFound();
  }

  let initialSeller = null;
  const { seller: data, querySucceeded } = await getSellerBySlug(slug);

  if (data) {
    const directUrl = (u) => u;

    // Pick only public storefront fields (omits internal CRM/admin fields & shrinks SSR/RSC payload size)
    const raw = {
      id: data.id,
      slug: data.slug || slug,
      profileId: data.profileId || "",
      name: data.name || "",
      companyName: data.companyName || "",
      tagline: data.tagline || "",
      category: data.category || "",
      subcategory: data.subcategory || "",
      productCategories: Array.isArray(data.productCategories) ? data.productCategories : [],
      natureOfBusiness: data.natureOfBusiness || "",
      businessType: data.businessType || "",
      establishmentYear: data.establishmentYear || "",
      employees: data.employees || "",
      city: data.city || "",
      state: data.state || "",
      pincode: data.pincode || "",
      address: data.address || "",
      country: data.country || "",
      gstNumber: data.gstNumber || "",
      fssaiNumber: data.fssaiNumber || "",
      isoNumber: data.isoNumber || "",
      msmeNumber: data.msmeNumber || "",
      rating: data.rating || "",
      reviewCount: data.reviewCount || "",
      primaryColor: data.primaryColor || "",
      secondaryColor: data.secondaryColor || "",
      status: data.status || "",
      isFeatured: Boolean(data.isFeatured),
      aboutText: data.aboutText || "",
      description: data.description || "",
      aboutHtml: data.aboutHtml || "",
      contactName: data.contactName || data.contact || "",
      contactRole: data.contactRole || "",
      phone: data.phone || "",
      email: data.email || "",
      whatsapp: data.whatsapp || "",
      website: data.website || "",
      mapEmbedUrl: data.mapEmbedUrl || "",
      whyUs: Array.isArray(data.whyUs) ? data.whyUs : [],
      stats: Array.isArray(data.stats) ? data.stats : [],
      socialLinks: data.socialLinks || {},
      logoUrl: directUrl(data.logoUrl),
      heroBannerUrl: directUrl(data.heroBannerUrl),
      bannerUrl: directUrl(data.bannerUrl),
      homeBannerUrl: directUrl(data.homeBannerUrl),
      aboutImageUrl: directUrl(data.aboutImageUrl),
      contactBannerUrl: directUrl(data.contactBannerUrl),
      heroBanners: (Array.isArray(data.heroBanners) ? data.heroBanners : []).map((b) =>
        typeof b === "object" ? { ...b, url: directUrl(b.url || b.imageUrl) } : directUrl(b)
      ),
      products: (Array.isArray(data.products) ? data.products : []).map((p) => ({ ...p, imageUrl: directUrl(p.imageUrl) })),
      certifications: (Array.isArray(data.certifications) ? data.certifications : []).map((c) => ({ ...c, imageUrl: directUrl(c.imageUrl) })),
      infrastructure: (Array.isArray(data.infrastructure) ? data.infrastructure : []).map((i) => ({ ...i, imageUrl: directUrl(i.imageUrl) })),
      password: "",
    };

    initialSeller = sanitizeSsrValue(raw, 20000);
  }

  if (querySucceeded && !initialSeller) {
    notFound();
  }

  return <SellerClientPage initialSeller={initialSeller} />;
}
