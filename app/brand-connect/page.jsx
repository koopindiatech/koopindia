import { Suspense } from "react";
import KoopHomepage from "@/components/ui/KoopHomepage";

export const metadata = {
  title: "Koop Brand Connect — B2B Marketplace for Verified Distributors, Buyers & Sellers in India",
  description:
    "Discover verified manufacturers, MSME sellers, distributors and buyers across FMCG, Food, Pharma, Textiles, Industrial and 38+ categories on Koop Brand Connect — India's B2B marketplace. Register free today.",
  keywords: [
    "Koop Brand Connect",
    "brand connect India",
    "B2B marketplace India",
    "find distributors India",
    "buyer seller platform India",
    "manufacturers India",
    "distributors India",
    "MSME B2B India",
    "FMCG marketplace India",
    "wholesale buyer India",
    "online B2B platform India",
  ],
  alternates: {
    canonical: "https://www.koopindia.com/brand-connect",
  },
  openGraph: {
    title: "Koop Brand Connect — B2B Marketplace for Verified Distributors, Buyers & Sellers in India",
    description:
      "Discover verified manufacturers, MSME sellers, distributors and buyers across 38+ categories on Koop Brand Connect.",
    url: "https://www.koopindia.com/brand-connect",
    siteName: "Koop India",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "https://www.koopindia.com/marketplace-og.png",
        width: 1200,
        height: 630,
        alt: "Koop Brand Connect — B2B Marketplace India",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Koop Brand Connect — Connect Brands, Distributors & Buyers in India",
    description:
      "Connect verified manufacturers, distributors, and buyers across 38+ categories on Koop Brand Connect.",
    images: ["https://www.koopindia.com/marketplace-og.png"],
  },
};

export default function BrandConnectPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-gray-50"><div className="w-10 h-10 border-4 border-gray-200 border-t-orange-500 rounded-full animate-spin" /></div>}>
      <KoopHomepage />
    </Suspense>
  );
}
