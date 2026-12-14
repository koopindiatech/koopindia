import { cache } from "react";
import { db } from "../../../lib/firebase";
import { collection, query, where, getDocs } from "firebase/firestore";
import { maskBuyerName, getBuyerInitials, maskTextWithBuyerName } from "../../../lib/categoryAccess";
import { sanitizeSsrValue, getStaticSlugsForCollection } from "../../../lib/ssrUtils";
import BuyerClientPage from "./BuyerClientPage";

export const revalidate = 86400;

export async function generateStaticParams() {
  return getStaticSlugsForCollection("buyers", { max: 50 });
}

const getBuyerBySlug = cache(async (slug) => {
  if (!slug) return null;
  try {
    const q = query(collection(db, "buyers"), where("slug", "==", slug));
    const snap = await getDocs(q);
    if (!snap.empty) {
      const d = snap.docs[0];
      return { id: d.id, ...d.data() };
    }
  } catch (error) {
    console.error("Error fetching buyer:", error);
  }
  return null;
});

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const { slug } = resolvedParams;
  
  const data = await getBuyerBySlug(slug);
  if (data) {
    const statusNorm = String(data.status || "").trim().toLowerCase();
    const isHidden = statusNorm === "paused" || statusNorm === "draft";
    const rawName = data.buyerName || data.companyName || "Buyer";
    const maskedName = maskBuyerName(rawName);
    const locationText = [data.city, data.state].filter(Boolean).join(", ") || "India";
    const description = `Connect with verified ${data.businessType || "B2B"} buyer (${maskedName}) in ${locationText} on Koop India. Login to view complete buyer identity, sourcing requirements, and contact details.`;
    return {
      title: `${maskedName} — ${data.businessType || "Buyer"} in ${locationText} | Koop India Buyer`,
      description: description,
      robots: isHidden ? { index: false, follow: false } : { index: true, follow: true },
      alternates: {
        canonical: `https://www.koopindia.com/buyers/${slug}`,
      },
      openGraph: {
        title: `${maskedName} | Koop India Buyer`,
        description: description,
      },
      twitter: {
        card: "summary_large_image",
        title: `${maskedName} | Koop India Buyer`,
        description: description,
      },
    };
  }

  return {
    title: "Buyer Profile | Koop India",
    robots: { index: false, follow: false },
  };
}

export default async function BuyerPage({ params }) {
  const resolvedParams = await params;
  const { slug } = resolvedParams;

  let initialBuyer = null;
  const data = await getBuyerBySlug(slug);

  if (data) {
    const rawAbout = data.about ? data.about.replace(/&nbsp;|\u00A0/g, " ") : "";
    const rawName = data.buyerName || data.companyName || "Buyer";
    const cleanAbout = maskTextWithBuyerName(rawAbout, rawName);
    const maskedName = maskBuyerName(rawName);
    const buyerInitials = getBuyerInitials(rawName);

    // Sanitize & pick only public buyer metadata so complete name, contact info, and admin fields are NEVER leaked or bloated in SSR HTML
    const raw = {
      id: data.id,
      slug: data.slug || slug,
      buyerName: maskedName,
      companyName: maskedName,
      buyerInitials,
      tagline: data.tagline || "",
      businessType: data.businessType || data.buyerType || "",
      category: data.category || "",
      subcategory: data.subcategory || "",
      productCategories: Array.isArray(data.productCategories) ? data.productCategories : [],
      requirements: data.requirements || [],
      whyUs: Array.isArray(data.whyUs) ? data.whyUs : [],
      preferredStates: data.preferredStates || [],
      city: data.city || "",
      state: data.state || "",
      deliveryArea: data.deliveryArea || "",
      estYear: data.estYear || "",
      numberOfOutlets: data.numberOfOutlets || "",
      presence: data.presence || "",
      investment: data.investment || "",
      totalInvestmentCapacity: data.totalInvestmentCapacity || "",
      annualTurnover: data.annualTurnover || "",
      buyingFrequency: data.buyingFrequency || "",
      paymentTerms: data.paymentTerms || "",
      experience: data.experience || "",
      rating: data.rating || "",
      reviewCount: data.reviewCount || "",
      stats: Array.isArray(data.stats) ? data.stats : [],
      primaryColor: data.primaryColor || "",
      status: data.status || "",
      isFeatured: Boolean(data.isFeatured),
      isVerified: Boolean(data.isVerified),
      gstVerified: Boolean(data.gstVerified),
      panVerified: Boolean(data.panVerified),
      companyVerified: Boolean(data.companyVerified),
      assignedSellerIds: Array.isArray(data.assignedSellerIds) ? data.assignedSellerIds : [],
      assignedSellerSlugs: Array.isArray(data.assignedSellerSlugs) ? data.assignedSellerSlugs : [],
      ownerUid: data.ownerUid || "",
      about: cleanAbout,
      contactRole: data.contactRole || data.designation || "",
      name: "",
      contactName: "",
      contactPerson: "",
      gstNumber: "",
      panNumber: "",
      address: "",
      mapEmbedUrl: "",
      password: "",
      contactPhone: "",
      phone: "",
      contactEmail: "",
      email: "",
      whatsapp: "",
      ownerEmail: "",
      logoUrl: "",
      coverImageUrl: "",
      coverUrl: "",
      contactPhotoUrl: "",
      buyersWeWorkWith: [],
    };

    initialBuyer = sanitizeSsrValue(raw, 20000);
  }

  return <BuyerClientPage initialBuyer={initialBuyer} />;
}

