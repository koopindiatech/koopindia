"use client";

import Link from "next/link";
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaYoutube } from "react-icons/fa";

const XLogo = () => (
  <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const SOCIAL_LINKS = [
  { label: "Facebook", icon: <FaFacebookF size={14} />, href: "https://www.facebook.com/KoopIndiaa" },
  { label: "Instagram", icon: <FaInstagram size={15} />, href: "https://www.instagram.com/koop_india/?hl=en" },
  { label: "LinkedIn", icon: <FaLinkedinIn size={14} />, href: "https://www.linkedin.com/company/koop-india/" },
  { label: "YouTube", icon: <FaYoutube size={15} />, href: "https://www.youtube.com/@KoopIndia" },
  { label: "X (Twitter)", icon: <XLogo />, href: "https://twitter.com/koopindia" },
];

const FOOTER_COLUMNS = [
  {
    title: "For Sellers",
    links: [
      { label: "List Your Brand", href: "/seller-buyer-registration" },
      { label: "Seller Onboarding", href: "/seller-onboarding" },
      { label: "Find Buyers", href: "/buyers" },
      { label: "Success Stories", href: "/brand-connect#testimonials" },
    ],
  },
  {
    title: "For Buyers",
    links: [
      { label: "Find Sellers", href: "/sellers" },
      { label: "Featured Buyers", href: "/brand-connect#buyers-section" },
      { label: "Browse Categories", href: "/brand-connect#sellers-section" },
      { label: "Register as Buyer", href: "/seller-buyer-registration" },
    ],
  },
  {
    title: "Brand Connect",
    links: [
      { label: "Brand Connect Home", href: "/brand-connect" },
      { label: "How It Works", href: "/brand-connect#how-it-works" },
      { label: "Buyer Solutions", href: "/solutions/buyers" },
      { label: "Partner Login", href: "/adminpanel/login" },
    ],
  },
];

const MarketplaceFooter = () => {
  return (
    <footer className="relative overflow-hidden bg-[#041736] text-gray-200">
      {/* Deep Navy India Gate & Skyline Backdrop */}
      <img
        src="/images/marketplace-footer-bg.webp"
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-right-bottom opacity-95"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#041736]/90 via-[#041736]/45 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#041736]/55 via-transparent to-[#041736]/60"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-5">
        {/* Top Row: Brand Column + 3 Link Columns (Right side left open for India Gate visual) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-6 items-start">
          {/* Logo + Description + Social Icons */}
          <div className="md:col-span-12 lg:col-span-4">
            <Link
              href="/brand-connect"
              className="inline-flex items-center gap-3 mb-4 group"
            >
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#2f7ae5] to-[#1a4c9c] shadow-[0_6px_18px_rgba(37,99,235,0.35)] flex items-center justify-center flex-shrink-0">
                <span className="text-white font-black text-xl leading-none">K</span>
              </div>
              <div>
                <div className="font-black text-[19px] tracking-tight leading-none text-white">
                  KOOP <span className="text-[#f97316]">INDIA</span>
                </div>
                <div className="text-[9.5px] font-semibold text-blue-100/75 uppercase tracking-[0.14em] leading-none mt-1.5">
                  Grow Brands. Grow India
                </div>
              </div>
            </Link>

            <p className="text-[13.5px] text-blue-100/85 leading-relaxed max-w-[300px] mb-5">
              Building a stronger business ecosystem by connecting brands with buyers across India.
            </p>

            <div className="flex items-center gap-2.5">
              {SOCIAL_LINKS.map(({ label, icon, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-9 h-9 rounded-full bg-white/15 border border-white/15 hover:bg-[#f97316] hover:border-[#f97316] flex items-center justify-center transition-colors text-white"
                >
                  {icon}
                </a>
              ))}
            </div>
          </div>

          {/* 3 Link Columns */}
          {FOOTER_COLUMNS.map((col, idx) => (
            <div
              key={col.title}
              className={`md:col-span-4 lg:col-span-2 ${
                idx === 0
                  ? "lg:border-l lg:border-white/15 lg:pl-7"
                  : "md:border-l md:border-white/15 md:pl-7"
              }`}
            >
              <h4 className="text-white font-bold text-[15px] mb-4 tracking-tight">
                {col.title}
              </h4>
              <ul className="space-y-2.5 text-[13.5px] text-blue-100/85">
                {col.links.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="inline-flex items-center gap-2 hover:text-[#f97316] transition-colors"
                    >
                      <span className="text-blue-200/70 text-xs leading-none">›</span>
                      <span>{item.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Middle Trust Badge & Contact Details (Email, Offices, Phone) */}
        <div className="mt-8 pt-2 pb-5 flex flex-col lg:flex-row items-start lg:items-end justify-between gap-5">
          <div className="inline-flex items-center gap-2.5">
            <svg
              viewBox="0 0 24 24"
              className="w-6 h-6 flex-shrink-0 text-[#f97316]"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 2.5L4.5 5.8v5.7c0 4.9 3.2 9.1 7.5 10.5 4.3-1.4 7.5-5.6 7.5-10.5V5.8L12 2.5z" />
              <path d="M8.8 12.1l2.2 2.2 4.4-4.5" />
            </svg>
            <span className="text-[13.5px] sm:text-[14px] font-semibold text-white/95">
              Trusted by 10,000+ Buyers &amp; Distributors
            </span>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-2">
            <div className="flex flex-col items-start lg:items-end gap-1 text-[11.5px] text-blue-100/80 leading-relaxed drop-shadow-[0_1px_4px_rgba(2,10,28,0.9)]">
              <a
                href="mailto:koopindiadl@gmail.com"
                className="inline-flex items-center gap-1.5 text-white/95 font-medium hover:text-[#f97316] transition-colors"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-3.5 h-3.5 text-[#f97316] flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
                <span>koopindiadl@gmail.com</span>
              </a>
              <p className="inline-flex items-center gap-1.5">
                <span className="text-blue-200/60">Regd.</span>
                <span>D-455, Pul Prahladpur, New Delhi 110044</span>
              </p>
              <p className="inline-flex items-center gap-1.5">
                <span className="text-blue-200/60">Corp.</span>
                <span>C-3, Third Floor, Sector 6, Noida, UP 201301</span>
              </p>
            </div>

            <a
              href="tel:+919599826131"
              className="inline-flex items-center gap-2.5 rounded-full bg-[#092043]/85 backdrop-blur-xs border border-white/15 hover:border-[#f97316]/60 px-5 py-2 text-[13.5px] font-bold text-white transition-colors shadow-[0_6px_18px_rgba(0,0,0,0.25)]"
            >
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4 fill-current text-white flex-shrink-0"
                aria-hidden="true"
              >
                <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.24.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.2 2.2z" />
              </svg>
              <span>+91 95998 26131</span>
            </a>
          </div>
        </div>

        {/* Orange Divider Line */}
        <div className="h-[1.5px] w-full bg-gradient-to-r from-[#f97316] via-[#f97316]/85 to-[#f97316]/45" />

        {/* Bottom Copyright & Legal Links */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[12px] text-blue-100/80">
          <p>© 2026 Koop India. All Rights Reserved.</p>
          <div className="flex items-center">
            <Link href="/privacy" className="hover:text-[#f97316] transition-colors">
              Privacy Policy
            </Link>
            <span className="text-white/30 mx-2.5">|</span>
            <Link href="/terms-and-conditions" className="hover:text-[#f97316] transition-colors">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default MarketplaceFooter;
