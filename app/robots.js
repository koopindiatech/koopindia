export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/_next/image",
          "/adminpanel/",
          "/seller-portal/",
          "/buyer-portal/",
          "/seller-onboarding",
          "/*?fbclid=",
          "/*?gclid=",
          "/*?utm_",
          "/*?srsltid=",
        ],
      },
    ],
    sitemap: "https://www.koopindia.com/sitemap.xml",
  };
}
