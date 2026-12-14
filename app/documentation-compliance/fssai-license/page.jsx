import FssaiContent from "./FssaiContent";

const fssaiServiceSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "FSSAI Registration Consultant in Delhi & India",
  description:
    "Online FSSAI Food License Registration consultant in Delhi NCR and across India for Basic Registration, State Food License, and Central FSSAI License via FoSCoS.",
  url: "https://www.koopindia.com/documentation-compliance/fssai-license",
  serviceType: "FSSAI License Registration & Food Safety Compliance",
  provider: {
    "@type": "ProfessionalService",
    name: "Koop India",
    url: "https://www.koopindia.com",
    logo: "https://www.koopindia.com/koopindia-logo.png",
    telephone: "+91-9599826131",
    address: {
      "@type": "PostalAddress",
      streetAddress: "D-455, Pul Prahladpur",
      addressLocality: "New Delhi",
      addressRegion: "Delhi",
      postalCode: "110044",
      addressCountry: "IN",
    },
  },
  areaServed: [
    { "@type": "City", name: "Delhi" },
    { "@type": "Country", name: "India" },
  ],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "FSSAI Food License Services",
    itemListElement: [
      {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "FSSAI Basic Registration (Form A)",
        },
      },
      {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "FSSAI State Food License (Form B)",
        },
      },
      {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "FSSAI Central Food License",
        },
      },
    ],
  },
};

const fssaiBreadcrumbSchema = {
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
      name: "Services",
      item: "https://www.koopindia.com/services",
    },
    {
      "@type": "ListItem",
      position: 3,
      name: "FSSAI Registration Consultant in Delhi",
      item: "https://www.koopindia.com/documentation-compliance/fssai-license",
    },
  ],
};

const fssaiFaqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Is FSSAI registration mandatory for all food businesses in Delhi?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes, every Food Business Operator (FBO) in Delhi involved in manufacturing, processing, storage, distribution, or sale of food must obtain FSSAI registration or license before commencing operations. This applies to restaurants, home bakers, cloud kitchens, retailers, and manufacturers alike.",
      },
    },
    {
      "@type": "Question",
      name: "How do I find the best FSSAI registration consultant in Delhi?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Look for consultants with a proven track record, high approval rates, expertise on the FoSCoS portal, and end-to-end documentation support. Koop India is a trusted FSSAI registration consultant in Delhi with 5000+ licenses processed and a 98% approval rate.",
      },
    },
    {
      "@type": "Question",
      name: "What is the difference between FSSAI registration and license in Delhi?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "FSSAI Basic Registration is for very small businesses (turnover up to ₹12 lakh). State & Central Licenses are for medium and large-scale businesses. The type depends on your turnover, scale of operations, and nature of business.",
      },
    },
    {
      "@type": "Question",
      name: "How long does FSSAI registration take in Delhi?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Basic Registration typically takes 3–7 working days. State License takes 7–30 days and Central License may take 30–60 days depending on government processing and inspection schedules.",
      },
    },
    {
      "@type": "Question",
      name: "Can I sell food online without FSSAI license?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "No. Any food business selling online (via Swiggy, Zomato, Amazon, your own website) must hold a valid FSSAI license. eCommerce food sellers typically require a Central License.",
      },
    },
    {
      "@type": "Question",
      name: "What is the validity of an FSSAI license?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "FSSAI licenses can be obtained for 1 to 5 years. You can choose the validity at the time of application. Renewal should be done before expiry to avoid penalties.",
      },
    },
    {
      "@type": "Question",
      name: "What are the penalties for operating without FSSAI license?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Operating without FSSAI registration can attract penalties up to ₹5 lakh and imprisonment up to 6 months under the Food Safety and Standards Act, 2006.",
      },
    },
    {
      "@type": "Question",
      name: "Do I need a separate FSSAI license for each state?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "If you manufacture or process food in multiple states, you may need a Central License. However, storage and distribution from a common warehouse in one state can be covered under a State License for that state.",
      },
    },
    {
      "@type": "Question",
      name: "Can I modify my FSSAI license after it is issued?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. You can apply for modification to update business name, address, food products, or other details. Koop India provides full post-license modification support.",
      },
    },
    {
      "@type": "Question",
      name: "Where can I get FSSAI food license registration near me in Delhi?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Koop India offers 100% online FSSAI food license registration across Delhi NCR including Connaught Place, Karol Bagh, Lajpat Nagar, Dwarka, Rohini, Saket, Noida, and Gurugram.",
      },
    },
  ],
};

export const metadata = {
  title: "FSSAI Registration Consultant in Delhi | Food License Expert | Koop India",
  description:
    "Looking for a trusted FSSAI Registration Consultant in Delhi & India? Koop India provides fast online FoSCoS Food License Registration (Basic, State & Central) with expert compliance support.",
  keywords: [
    "fssai registration consultant",
    "fssai registration consultant in delhi",
    "food license registration consultant",
    "food license expert in delhi",
    "fssai license consultant in delhi",
    "fssai license consultant in india",
    "food safety license consultant delhi",
    "online fssai registration delhi",
    "foscos food license consultant",
  ],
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
  alternates: {
    canonical: "https://www.koopindia.com/documentation-compliance/fssai-license",
  },
  openGraph: {
    title: "FSSAI Registration Consultant in Delhi | Koop India",
    description:
      "Get online FSSAI Registration & Food License in Delhi and across India with Koop India. Basic, State & Central FoSCoS license experts.",
    url: "https://www.koopindia.com/documentation-compliance/fssai-license",
    siteName: "Koop India",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "https://www.koopindia.com/koopindia-logo.png",
        width: 800,
        height: 600,
        alt: "Koop India FSSAI Registration Consultant",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "FSSAI Registration Consultant in Delhi | Koop India",
    description:
      "Fast 100% online FSSAI Basic, State & Central Food License Registration via FoSCoS.",
    images: ["https://www.koopindia.com/koopindia-logo.png"],
  },
};

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(fssaiServiceSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(fssaiFaqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(fssaiBreadcrumbSchema) }}
      />
      <FssaiContent />
    </>
  );
}
