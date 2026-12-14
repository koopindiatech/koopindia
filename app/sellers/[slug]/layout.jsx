import { cache } from "react";
import { db } from "../../../lib/firebase";
import { collection, query, where, getDocs } from "firebase/firestore";
import { getStaticSlugsForCollection } from "../../../lib/ssrUtils";

export const revalidate = 86400;

export async function generateStaticParams() {
  return getStaticSlugsForCollection("sellers", { max: 50 });
}

const getSellerMetaBySlug = cache(async (slug) => {
  if (!slug) return null;
  try {
    const q = query(collection(db, "sellers"), where("slug", "==", slug));
    const snap = await getDocs(q);
    if (!snap.empty) {
      return snap.docs[0].data();
    }
  } catch (error) {
    console.error("Error fetching metadata for seller:", error);
  }
  return null;
});

const isHttpUrl = (u) => typeof u === "string" && /^https?:\/\//i.test(u);

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const { slug } = resolvedParams || {};

  const seller = await getSellerMetaBySlug(slug);
  if (seller) {
    const title = `${seller.name || seller.companyName} | Koop India`;
    let desc = seller.aboutText || seller.description || "";
    if (desc.length > 150) desc = desc.substring(0, 147) + "...";
    if (!desc) {
      desc = `${seller.name || seller.companyName} is a verified seller on Koop India. View their product catalog, certifications, and contact details.`;
    }

    const images = [seller.logoUrl, seller.homeBannerUrl, seller.aboutImageUrl].filter(isHttpUrl);
    const canonicalUrl = `https://www.koopindia.com/${slug}`;

    return {
      title,
      description: desc,
      alternates: {
        canonical: canonicalUrl,
      },
      openGraph: {
        title,
        description: desc,
        images: images.length > 0 ? images : undefined,
      },
      twitter: {
        card: "summary_large_image",
        title,
        description: desc,
        images: images.length > 0 ? images : undefined,
      },
    };
  }

  return {
    title: "Seller Profile | Koop India",
    description: "View verified sellers and manufacturers on Koop India.",
  };
}

export default function SellerLayout({ children }) {
  return <>{children}</>;
}
