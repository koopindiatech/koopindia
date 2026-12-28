import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    root: __dirname,
  },
  images: {
    // Bypass Vercel /_next/image optimization to eliminate Cache Writes/Reads limits;
    // static assets in public/ and remote Firebase URLs are served pre-compressed directly from CDN.
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "firebasestorage.googleapis.com",
      },
      {
        protocol: "https",
        hostname: "**.firebasestorage.app",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*\\.(png|jpg|jpeg|webp|svg|ico)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=2592000, stale-while-revalidate=86400",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/documentation-compliance/company-registration",
        destination: "/documentation-compliance/company-registration-services",
        permanent: true,
      },
      {
        source: "/documentation-compliance/gst-registration",
        destination: "/gst-registration",
        permanent: true,
      },
      {
        source: "/documentation-compliance/trademark-registration",
        destination: "/trademark-registration",
        permanent: true,
      },
      {
        source: "/digital-marketing/social-media",
        destination: "/social-media-marketing",
        permanent: true,
      },
      {
        source: "/tech-solutions/website-development",
        destination: "/website-development",
        permanent: true,
      },
      {
        source: "/documentation-compliance/iso-certification",
        destination: "/iso-certification",
        permanent: true,
      },
      {
        source: "/documentation-compliance/startup-india-registration",
        destination: "/startup-india-registration",
        permanent: true,
      },
      {
        source: "/tech-solutions/crm-development",
        destination: "/crm-development",
        permanent: true,
      },
      {
        source: "/tech-solutions/seo",
        destination: "/seo-services",
        permanent: true,
      },
      {
        source: "/digital-marketing/social-media-marketing",
        destination: "/social-media-marketing",
        permanent: true,
      },
      {
        source: "/digital-marketing/logo-design",
        destination: "/logo-design",
        permanent: true,
      },
      {
        source: "/contact",
        destination: "/contactus",
        permanent: true,
      },
      {
        source: "/company-accounting-services",
        destination: "/documentation-compliance/company-accounting",
        permanent: true,
      },
      {
        source: "/content-writing-services",
        destination: "/digital-marketing/content-writing",
        permanent: true,
      },
      {
        source: "/google-my-business-services",
        destination: "/digital-marketing/gmb",
        permanent: true,
      },
      {
        source: "/logo-graphic-design",
        destination: "/logo-design",
        permanent: true,
      },
      {
        source: "/startup-consulting/distribution-model",
        destination: "/appoint-distributors",
        permanent: true,
      },
      {
        source: "/distribution-module",
        destination: "/appoint-distributors",
        permanent: true,
      },
      {
        source: "/company-registration/bangalore",
        destination: "/company-registration/bengaluru",
        permanent: true,
      },
      {
        source: "/company-registration/delhi",
        destination: "/documentation-compliance/company-registration-services",
        permanent: true,
      },
      {
        source: "/company-registration",
        destination: "/documentation-compliance/company-registration-services",
        permanent: true,
      },
      {
        source: "/company-registration-in-delhi",
        destination: "/documentation-compliance/company-registration-services",
        permanent: true,
      },
      {
        source: "/company-registration-in-bangalore",
        destination: "/company-registration/bengaluru",
        permanent: true,
      },
      {
        source: "/company-registration-in-:city",
        destination: "/company-registration/:city",
        permanent: true,
      },
      {
        source: "/fssai-registration/bangalore",
        destination: "/fssai-registration/bengaluru",
        permanent: true,
      },
      {
        source: "/fssai-registration/delhi",
        destination: "/documentation-compliance/fssai-license",
        permanent: true,
      },
      {
        source: "/fssai-registration",
        destination: "/documentation-compliance/fssai-license",
        permanent: true,
      },
      {
        source: "/fssai-registration-in-delhi",
        destination: "/documentation-compliance/fssai-license",
        permanent: true,
      },
      {
        source: "/fssai-registration-in-bangalore",
        destination: "/fssai-registration/bengaluru",
        permanent: true,
      },
      {
        source: "/fssai-registration-in-:city",
        destination: "/fssai-registration/:city",
        permanent: true,
      },
      {
        source: "/gst-registration/bangalore",
        destination: "/gst-registration/bengaluru",
        permanent: true,
      },
      {
        source: "/gst-registration/gurgaon",
        destination: "/gst-registration/gurugram",
        permanent: true,
      },
      {
        source: "/gst-registration/delhi",
        destination: "/gst-registration",
        permanent: true,
      },
      {
        source: "/gst-registration-in-delhi",
        destination: "/gst-registration",
        permanent: true,
      },
      {
        source: "/gst-registration-in-bangalore",
        destination: "/gst-registration/bengaluru",
        permanent: true,
      },
      {
        source: "/gst-registration-in-gurgaon",
        destination: "/gst-registration/gurugram",
        permanent: true,
      },
      {
        source: "/gst-registration-in-:city",
        destination: "/gst-registration/:city",
        permanent: true,
      },
      {
        source: "/trademark-registration/bangalore",
        destination: "/trademark-registration/bengaluru",
        permanent: true,
      },
      {
        source: "/trademark-registration/gurgaon",
        destination: "/trademark-registration/gurugram",
        permanent: true,
      },
      {
        source: "/trademark-registration/delhi",
        destination: "/trademark-registration",
        permanent: true,
      },
      {
        source: "/trademark-registration-in-delhi",
        destination: "/trademark-registration",
        permanent: true,
      },
      {
        source: "/trademark-registration-in-bangalore",
        destination: "/trademark-registration/bengaluru",
        permanent: true,
      },
      {
        source: "/trademark-registration-in-gurgaon",
        destination: "/trademark-registration/gurugram",
        permanent: true,
      },
      {
        source: "/trademark-registration-in-:city",
        destination: "/trademark-registration/:city",
        permanent: true,
      },
      {
        source: "/website-development/bangalore",
        destination: "/website-development/bengaluru",
        permanent: true,
      },
      {
        source: "/website-development/gurgaon",
        destination: "/website-development/gurugram",
        permanent: true,
      },
      {
        source: "/website-development/delhi",
        destination: "/website-development",
        permanent: true,
      },
      {
        source: "/website-development-in-delhi",
        destination: "/website-development",
        permanent: true,
      },
      {
        source: "/website-development-in-bangalore",
        destination: "/website-development/bengaluru",
        permanent: true,
      },
      {
        source: "/website-development-in-gurgaon",
        destination: "/website-development/gurugram",
        permanent: true,
      },
      {
        source: "/website-development-in-:city",
        destination: "/website-development/:city",
        permanent: true,
      },
      {
        source: "/iso-certification/bangalore",
        destination: "/iso-certification/bengaluru",
        permanent: true,
      },
      {
        source: "/iso-certification/gurgaon",
        destination: "/iso-certification/gurugram",
        permanent: true,
      },
      {
        source: "/iso-certification/delhi",
        destination: "/iso-certification",
        permanent: true,
      },
      {
        source: "/iso-certification-in-delhi",
        destination: "/iso-certification",
        permanent: true,
      },
      {
        source: "/iso-certification-in-bangalore",
        destination: "/iso-certification/bengaluru",
        permanent: true,
      },
      {
        source: "/iso-certification-in-gurgaon",
        destination: "/iso-certification/gurugram",
        permanent: true,
      },
      {
        source: "/iso-certification-in-:city",
        destination: "/iso-certification/:city",
        permanent: true,
      },
      {
        source: "/sellers/:slug",
        destination: "/:slug",
        permanent: true,
      },
      {
        source: "/marketplace",
        destination: "/brand-connect",
        permanent: true,
      },
      {
        source: "/marketplace/:path*",
        destination: "/brand-connect/:path*",
        permanent: true,
      },
      {
        source: "/apple-touch-icon.png",
        destination: "/favican.png",
        permanent: true,
      },
      {
        source: "/apple-touch-icon-precomposed.png",
        destination: "/favican.png",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/rss.xml",
        destination: "/feed.xml",
      },
      {
        source: "/blog/feed.xml",
        destination: "/feed.xml",
      },
      {
        source: "/blog/rss.xml",
        destination: "/feed.xml",
      },
    ];
  },
};

export default nextConfig;
