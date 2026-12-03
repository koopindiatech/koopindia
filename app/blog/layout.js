import Script from "next/script";

export const metadata = {
  title: "Koop India Insights | Blog",
  description:
    "Expert advice, industry trends, compliance guides, and actionable strategies to help your business thrive.",
  alternates: {
    canonical: "https://www.koopindia.com/blog",
    types: {
      "application/rss+xml": [
        {
          url: "https://www.koopindia.com/feed.xml",
          title: "Koop India Insights RSS Feed",
        },
      ],
    },
  },
};

export default function BlogLayout({ children }) {
  return (
    <>
      <Script
        src="https://news.google.com/swg/js/v1/swg-basic.js"
        strategy="afterInteractive"
      />
      <Script id="swg-basic-init" strategy="afterInteractive">
        {`
          (self.SWG_BASIC = self.SWG_BASIC || []).push(function (basicSubscriptions) {
            basicSubscriptions.init({
              type: "NewsArticle",
              isPartOfType: ["Product"],
              isPartOfProductId: "CAowsrrIDA:openaccess",
              clientOptions: { theme: "light", lang: "en" },
            });
          });
        `}
      </Script>
      {children}
    </>
  );
}
