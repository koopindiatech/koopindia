import HomeClient from "@/components/ui/HomeClient";

export const metadata = {
  title: "Koop India — Business Setup, Compliance & Digital Growth Solutions",
  description:
    "Complete business setup, compliance & digital growth solutions in India. Trademark Filing, GST Registration, Company Registration, FSSAI License, ISO Certification, Website Development, Mobile App & CRM-ERP Software, Business Consulting & Digital Marketing.",
  alternates: {
    canonical: "https://www.koopindia.com",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://www.koopindia.com",
    siteName: "Koop India",
    title: "Koop India — Business Setup, Compliance & Digital Growth Solutions",
    description:
      "Trademark Filing, GST Registration, Company Registration, FSSAI License, ISO Certification, Website & App Development, CRM-ERP Software, Business Consulting & Digital Marketing.",
    images: [
      {
        url: "https://www.koopindia.com/home-services-og.jpg",
        width: 1200,
        height: 630,
        alt: "Koop India — Complete Business Setup, Compliance & Digital Growth Solutions",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Koop India — Business Setup, Compliance & Digital Growth Solutions",
    description:
      "Trademark Filing, GST Registration, Company Registration, FSSAI License, ISO Certification, Website & App Development, CRM-ERP Software, Business Consulting & Digital Marketing.",
    images: ["https://www.koopindia.com/home-services-og.jpg"],
    creator: "@koopindia",
  },
};

export default function Home() {
  return <HomeClient />;
}
