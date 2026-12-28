import { notFound } from "next/navigation";
import { WEBSITE_CITIES_LIST, getWebsiteCityBySlug } from "@/lib/websiteDevelopmentCities";
import WebsiteDevelopmentCityClient from "./WebsiteDevelopmentCityClient";

export const dynamicParams = false;

export async function generateStaticParams() {
  return WEBSITE_CITIES_LIST.map((c) => ({
    city: c.slug,
  }));
}

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const { city: citySlug } = resolvedParams || {};
  const city = getWebsiteCityBySlug(citySlug);

  if (!city) {
    return {
      title: "Website Development in India | Koop India",
      description: "Custom Next.js website development, e-commerce storefronts & B2B portals across India by Koop India.",
    };
  }

  const canonicalUrl = `https://www.koopindia.com/website-development/${city.slug}`;

  return {
    title: city.seoTitle,
    description: city.seoDescription,
    keywords: city.keywords,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: city.seoTitle,
      description: city.seoDescription,
      url: canonicalUrl,
      siteName: "Koop India",
      locale: "en_IN",
      type: "website",
      images: [
        {
          url: "https://www.koopindia.com/og-image.png",
          width: 1200,
          height: 630,
          alt: `Website Development Company in ${city.name} - Koop India`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: city.seoTitle,
      description: city.seoDescription,
      images: ["https://www.koopindia.com/og-image.png"],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-snippet": -1,
        "max-image-preview": "large",
        "max-video-preview": -1,
      },
    },
  };
}

export default async function WebsiteDevelopmentCityPage({ params }) {
  const resolvedParams = await params;
  const { city: citySlug } = resolvedParams || {};
  const city = getWebsiteCityBySlug(citySlug);

  if (!city) {
    notFound();
  }

  const pageUrl = `https://www.koopindia.com/website-development/${city.slug}`;

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${pageUrl}#service`,
    name: `Website Development Company in ${city.name}`,
    serviceType: "Custom Website Development, Next.js Web Design & E-Commerce Development",
    url: pageUrl,
    provider: {
      "@type": "ProfessionalService",
      name: "Koop India",
      url: "https://www.koopindia.com",
      logo: "https://www.koopindia.com/koopindia-logo.png",
      telephone: "+91-9599826131",
      email: "koopindiadl@gmail.com",
      address: {
        "@type": "PostalAddress",
        streetAddress: city.slug === "noida" ? "C-3, Third Floor, Sector 6" : "D-455, Pul Prahladpur",
        addressLocality: city.slug === "noida" ? "Noida" : "New Delhi",
        addressRegion: city.slug === "noida" ? "Uttar Pradesh" : "Delhi",
        postalCode: city.slug === "noida" ? "201301" : "110044",
        addressCountry: "IN",
      },
      areaServed: {
        "@type": "City",
        name: city.name,
        containedInPlace: {
          "@type": "State",
          name: city.state,
        },
      },
    },
    areaServed: {
      "@type": "City",
      name: city.name,
      containedInPlace: {
        "@type": "State",
        name: city.state,
      },
    },
    description: city.seoDescription,
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: city.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.a,
      },
    })),
  };

  const breadcrumbSchema = {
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
        name: "Website Development",
        item: "https://www.koopindia.com/website-development",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: `Website Development in ${city.name}`,
        item: pageUrl,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <WebsiteDevelopmentCityClient city={city} />
    </>
  );
}
