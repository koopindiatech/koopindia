import { cache } from "react";
import { db } from "../../../lib/firebase";
import { collection, query, where, getDocs } from "firebase/firestore";
import BuyerClientPage from "./BuyerClientPage";

export const revalidate = 21600;

export function generateStaticParams() {
  return [];
}

const isHttpUrl = (u) => typeof u === "string" && /^https?:\/\//i.test(u);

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

function serialize(obj) {
  if (obj === null || obj === undefined) return obj;
  if (typeof obj === "string") {
    return obj.startsWith("data:") && obj.length > 50000 ? "" : obj;
  }
  if (typeof obj !== "object") return obj;
  if (typeof obj.toMillis === "function") return obj.toMillis();
  if (Array.isArray(obj)) return obj.map(serialize);
  return Object.fromEntries(
    Object.entries(obj).map(([k, v]) => [k, serialize(v)])
  );
}

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const { slug } = resolvedParams;
  
  const data = await getBuyerBySlug(slug);
  if (data) {
    const displayName = data.buyerName || data.companyName || "Buyer";
    const rawDesc = data.about || data.aboutCompany || `View ${displayName}'s buyer profile on Koop India. See their distribution network, sourcing requirements, and partner with them.`;
    const description = rawDesc
      .replace(/<[^>]*>/g, "")
      .replace(/&nbsp;|\u00A0/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 160);
    const images = [data.logoUrl, data.coverImageUrl || data.coverUrl].filter(isHttpUrl);
    return {
      title: `${displayName} | Koop India Buyer`,
      description: description,
      alternates: {
        canonical: `https://www.koopindia.com/buyers/${slug}`,
      },
      openGraph: {
        title: displayName,
        description: description,
        images: images.length > 0 ? images : [],
      },
      twitter: {
        card: "summary_large_image",
        title: displayName,
        description: description,
        images: images.length > 0 ? images : undefined,
      },
    };
  }
  
  return { title: 'Buyer Profile | Koop India' };
}

export default async function BuyerPage({ params }) {
  const resolvedParams = await params;
  const { slug } = resolvedParams;

  let initialBuyer = null;
  const data = await getBuyerBySlug(slug);

  if (data) {
    const cleanAbout = data.about ? data.about.replace(/&nbsp;|\u00A0/g, " ") : "";

    // Sanitize sensitive credentials and contact numbers so they are NEVER leaked in initial SSR HTML payload to unlisted visitors/crawlers
    const raw = {
      id: data.id,
      ...data,
      password: "", // Never expose password in public page data
      contactPhone: "", // Protected: dynamically unlocked client-side only for verified listed sellers
      phone: "",
      contactEmail: "",
      email: "",
      whatsapp: "",
      about: cleanAbout,
      logoUrl: data.logoUrl,
      // Support both old 'coverUrl' field and new 'coverImageUrl' field
      coverImageUrl: data.coverImageUrl || data.coverUrl,
      contactPhotoUrl: data.contactPhotoUrl,
      buyersWeWorkWith: (Array.isArray(data.buyersWeWorkWith) ? data.buyersWeWorkWith : []).map((b) => ({ ...b, logoUrl: b.logoUrl })),
    };

    initialBuyer = serialize(raw);
  }

  return <BuyerClientPage initialBuyer={initialBuyer} />;
}

