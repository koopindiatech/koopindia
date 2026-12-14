import { notFound } from "next/navigation";
import {
  CITIES_LIST,
  getCityBySlug,
} from "@/lib/companyRegistrationCities";
import CompanyRegistrationCityClient from "./CompanyRegistrationCityClient";

export const dynamicParams = false;

export async function generateStaticParams() {
  return CITIES_LIST.map((c) => ({
    city: c.slug,
  }));
}

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const { city: citySlug } = resolvedParams || {};
  const city = getCityBySlug(citySlug);

  if (!city) {
    return {
      title: "Company Registration in India | Koop India",
      description: "Online Company Registration services across India by Koop India CA/CS experts.",
    };
  }

  const title = `Company Registration in ${city.name} – Consultant & Services | Koop India`;
  const description = `Trusted company registration consultant in ${city.name}, ${city.state}. Register Private Limited Company, OPC or LLP 100% online via MCA SPICe+ in ${city.timeline} with Koop India CA/CS experts.`;
  const canonicalUrl = `https://www.koopindia.com/company-registration/${city.slug}`;

  return {
    title,
    description,
    keywords: [
      `company registration in ${city.name}`,
      `pvt ltd company registration ${city.name}`,
      `register private limited company ${city.name}`,
      `online company registration ${city.name}`,
      `company registration fees in ${city.name}`,
      `OPC registration ${city.name}`,
      `LLP registration in ${city.name}`,
      `company registration consultant ${city.name}`,
      `CA in ${city.name} for company registration`,
      `ROC ${city.name}`,
      `startup registration ${city.name}`,
      `business registration in ${city.name} ${city.state}`,
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: "Koop India",
      locale: "en_IN",
      type: "website",
      images: [
        {
          url: "https://www.koopindia.com/og-image.png",
          width: 1200,
          height: 630,
          alt: `Company Registration in ${city.name} - Koop India`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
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

export default async function CompanyRegistrationCityPage({ params }) {
  const resolvedParams = await params;
  const { city: citySlug } = resolvedParams || {};
  const city = getCityBySlug(citySlug);

  if (!city) {
    notFound();
  }

  const pageUrl = `https://www.koopindia.com/company-registration/${city.slug}`;

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${pageUrl}#service`,
    name: `Company Registration in ${city.name}`,
    serviceType: "Company Registration & MCA Incorporation",
    url: pageUrl,
    provider: {
      "@type": "ProfessionalService",
      name: "Koop India",
      url: "https://www.koopindia.com",
      logo: "https://www.koopindia.com/koopindia-logo.png",
      telephone: "+91-9599826131",
      email: "koopindiadl@gmail.com",
      priceRange: "₹₹",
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
    description: `Online Company Registration (Private Limited, OPC, LLP) in ${city.name}, ${city.state} under ${city.roc.name}. ${city.stampDutyNote}`,
    offers: {
      "@type": "Offer",
      availability: "https://schema.org/InStock",
      url: pageUrl,
      priceCurrency: "INR",
    },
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
        name: "Company Registration Services",
        item: "https://www.koopindia.com/documentation-compliance/company-registration-services",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: `Company Registration in ${city.name}`,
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
      <CompanyRegistrationCityClient city={city} />
    </>
  );
}
