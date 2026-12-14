import HomeClient from "@/components/ui/HomeClient";

export const metadata = {
  title: "Koop India — B2B Marketplace & Business Services India",
  description:
    "Koop India is India's B2B marketplace connecting manufacturers, suppliers, buyers & distributors. GST Registration, Company Registration, FSSAI License, Trademark, SEO & Distributor Appointment services.",
  alternates: {
    canonical: "https://www.koopindia.com",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://www.koopindia.com",
    siteName: "Koop India",
    title: "Koop India — B2B Marketplace & Business Services India",
    description:
      "India's B2B marketplace connecting manufacturers, suppliers, buyers & distributors. Company Registration, FSSAI, GST, Trademark & Distributor Appointment.",
    images: [
      {
        url: "https://www.koopindia.com/home-og.png",
        width: 1200,
        height: 630,
        alt: "Koop India — B2B Marketplace & Business Services India",
      },
    ],
  },
};

export default function Home() {
  return <HomeClient />;
}
