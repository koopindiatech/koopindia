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
    const statusNorm = String(data.status || "").trim().toLowerCase();
    if (statusNorm === "paused" || statusNorm === "draft") {
      return {
        title: "Seller Profile | Koop India",
        robots: { index: false, follow: false },
      };
    }

    const sellerName = data.companyName || data.name || "Seller";
    const bizType = data.businessType || data.natureOfBusiness || data.category || "Manufacturer & Supplier";
    const location = [data.city, data.state].filter(Boolean).join(", ");
    const productSample = (Array.isArray(data.products) ? data.products : [])
      .map((p) => p?.name)
      .filter(Boolean)
      .slice(0, 4)
      .join(", ");

    const title = location
      ? `${sellerName} (${location}) — ${bizType} | Koop India`
      : `${sellerName} — ${bizType} | Koop India B2B Marketplace`;

    const rawDesc = (data.aboutText || data.about || data.description || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
    const description =
      rawDesc.length >= 60
        ? rawDesc.slice(0, 158)
        : `${sellerName} is a verified ${bizType}${location ? ` in ${location}` : " in India"}${data.category ? ` dealing in ${data.category}` : ""}${productSample ? ` including ${productSample}` : ""}. Connect directly on Koop India B2B Marketplace.`;

    const images = [data.logoUrl, data.homeBannerUrl, data.aboutImageUrl].filter(isHttpUrl);

    return {
      title,
      description,
      alternates: {
        canonical: `https://www.koopindia.com/${slug}`,
      },
      robots: {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          "max-snippet": -1,
          "max-image-preview": "large",
        },
      },
      openGraph: {
        title: sellerName,
        description,
        url: `https://www.koopindia.com/${slug}`,
        type: "website",
        images: images.length > 0 ? images : [],
      },
      twitter: {
        card: "summary_large_image",
        title: sellerName,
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
      about: data.about || "",
      homeAbout: data.homeAbout || "",
      aboutText: data.aboutText || "",
      description: data.description || "",
      aboutHtml: data.aboutHtml || "",
      mission: data.mission || "",
      missionTitle: data.missionTitle || "",
      vision: data.vision || "",
      visionTitle: data.visionTitle || "",
      values: data.values || "",
      valuesTitle: data.valuesTitle || "",
      commitment: data.commitment || "",
      commitmentTitle: data.commitmentTitle || "",
      preferredStates: Array.isArray(data.preferredStates)
        ? data.preferredStates
        : typeof data.preferredStates === "string"
        ? data.preferredStates
        : [],
      licenses: Array.isArray(data.licenses) ? data.licenses : [],
      fssaiLicense: data.fssaiLicense || "",
      whyCards: Array.isArray(data.whyCards) ? data.whyCards : [],
      whyTitle: data.whyTitle || "",
      whySubtitle: data.whySubtitle || "",
      whyBgColor: data.whyBgColor || "",
      whyLabelColor: data.whyLabelColor || "",
      whyHeadingColor: data.whyHeadingColor || "",
      whyCardBgColor: data.whyCardBgColor || "",
      whyNumberColor: data.whyNumberColor || "",
      whyCardTitleColor: data.whyCardTitleColor || "",
      whyCardDescColor: data.whyCardDescColor || "",
      homeBgColor: data.homeBgColor || "",
      aboutBgColor: data.aboutBgColor || "",
      productsBgColor: data.productsBgColor || "",
      contactBgColor: data.contactBgColor || "",
      homeProductsBgColor: data.homeProductsBgColor || "",
      homeCertBgColor: data.homeCertBgColor || "",
      homeContactBgColor: data.homeContactBgColor || "",
      homeContactDesc: data.homeContactDesc || "",
      showContactOnHome: data.showContactOnHome,
      aboutMissionBgColor: data.aboutMissionBgColor || "",
      aboutStatsBgColor: data.aboutStatsBgColor || "",
      aboutCompanyBgColor: data.aboutCompanyBgColor || "",
      aboutCompanyTextColor: data.aboutCompanyTextColor || "",
      aboutInfraBgColor: data.aboutInfraBgColor || "",
      aboutCertBgColor: data.aboutCertBgColor || "",
      aboutTextColor: data.aboutTextColor || "",
      statsBgColor: data.statsBgColor || "",
      statsTextColor: data.statsTextColor || "",
      statsValueColor: data.statsValueColor || "",
      headerBgColor: data.headerBgColor || "",
      headerTextColor: data.headerTextColor || "",
      navAlignment: data.navAlignment || "",
      navHomeLabel: data.navHomeLabel || "",
      navAboutLabel: data.navAboutLabel || "",
      navProductsLabel: data.navProductsLabel || "",
      navContactLabel: data.navContactLabel || "",
      navCtaLabel: data.navCtaLabel || "",
      heroBgColor: data.heroBgColor || "",
      heroBtn1Text: data.heroBtn1Text || "",
      heroBtn2Text: data.heroBtn2Text || "",
      footerBgColor: data.footerBgColor || "",
      footerTextColor: data.footerTextColor || "",
      footerText: data.footerText || "",
      footerAbout: data.footerAbout || "",
      footerBadges: Array.isArray(data.footerBadges) ? data.footerBadges : [],
      infrastructureTitle: data.infrastructureTitle || "",
      infrastructureDesc: data.infrastructureDesc || "",
      contactName: data.contactName || data.contact || "",
      contactRole: data.contactRole || "",
      phone: data.phone || "",
      email: data.email || "",
      whatsapp: data.whatsapp || "",
      website: data.website || "",
      mapEmbedUrl: data.mapEmbedUrl || "",
      mapUrl: data.mapUrl || "",
      whyUs: Array.isArray(data.whyUs) ? data.whyUs : [],
      stats: Array.isArray(data.stats) ? data.stats : [],
      social: data.social || {},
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

  const isSellerLive =
    initialSeller &&
    !["paused", "draft"].includes(String(initialSeller.status || "").trim().toLowerCase());

  const sellerName = initialSeller?.companyName || initialSeller?.name || "Verified Supplier";
  const pageUrl = `https://www.koopindia.com/${initialSeller?.slug || slug}`;

  const orgSchema = isSellerLive
    ? {
        "@context": "https://schema.org",
        "@type": "Organization",
        name: sellerName,
        url: pageUrl,
        ...(isHttpUrl(initialSeller.logoUrl) ? { logo: initialSeller.logoUrl } : {}),
        ...(initialSeller.aboutText || initialSeller.about || initialSeller.description
          ? {
              description: String(initialSeller.aboutText || initialSeller.about || initialSeller.description)
                .replace(/<[^>]*>/g, " ")
                .replace(/\s+/g, " ")
                .trim()
                .slice(0, 300),
            }
          : {}),
        ...(initialSeller.city || initialSeller.state
          ? {
              address: {
                "@type": "PostalAddress",
                ...(initialSeller.city ? { addressLocality: initialSeller.city } : {}),
                ...(initialSeller.state ? { addressRegion: initialSeller.state } : {}),
                addressCountry: initialSeller.country || "IN",
              },
            }
          : {}),
        ...(Array.isArray(initialSeller.products) && initialSeller.products.length > 0
          ? {
              hasOfferCatalog: {
                "@type": "OfferCatalog",
                name: `${sellerName} B2B Supply & Product Catalogue`,
                itemListElement: initialSeller.products
                  .filter((p) => p?.name)
                  .slice(0, 10)
                  .map((p) => ({
                    "@type": "Offer",
                    url: pageUrl,
                    itemOffered: {
                      "@type": "Service",
                      name: p.name,
                      serviceType: "Wholesale & Bulk B2B Supply",
                      ...(p.description
                        ? {
                            description: String(p.description)
                              .replace(/<[^>]*>/g, " ")
                              .replace(/\s+/g, " ")
                              .trim()
                              .slice(0, 200),
                          }
                        : {}),
                    },
                  })),
              },
            }
          : {}),
      }
    : null;

  const breadcrumbSchema = isSellerLive
    ? {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: "https://www.koopindia.com/",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Sellers Directory",
            item: "https://www.koopindia.com/sellers",
          },
          {
            "@type": "ListItem",
            position: 3,
            name: sellerName,
            item: pageUrl,
          },
        ],
      }
    : null;

  return (
    <>
      {orgSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
        />
      )}
      {breadcrumbSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
        />
      )}
      <SellerClientPage initialSeller={initialSeller} />
    </>
  );
}
