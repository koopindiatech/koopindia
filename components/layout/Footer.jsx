"use client";
import Link from "next/link";
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaYoutube } from "react-icons/fa";
import { Lightbulb, Mail, MapPin, Phone, ArrowRight } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { addEnquiry } from "@/lib/enquiryService";
import { CITIES_LIST } from "@/lib/companyRegistrationCities";
import { FSSAI_CITIES_LIST } from "@/lib/fssaiRegistrationCities";
import { GST_CITIES_LIST } from "@/lib/gstRegistrationCities";
import { TRADEMARK_CITIES_LIST } from "@/lib/trademarkRegistrationCities";
import { WEBSITE_CITIES_LIST } from "@/lib/websiteDevelopmentCities";
import { ISO_CITIES_LIST } from "@/lib/isoCertificationCities";

const XLogo = () => (
  <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const SOCIAL_LINKS = [
  { label: "Facebook", icon: <FaFacebookF size={13} />, href: "https://www.facebook.com/KoopIndiaa" },
  { label: "Instagram", icon: <FaInstagram size={14} />, href: "https://www.instagram.com/koop_india/?hl=en" },
  { label: "LinkedIn", icon: <FaLinkedinIn size={13} />, href: "https://www.linkedin.com/company/koop-india/" },
  { label: "YouTube", icon: <FaYoutube size={14} />, href: "https://www.youtube.com/@KoopIndia" },
  { label: "X (Twitter)", icon: <XLogo />, href: "https://twitter.com/koopindia" },
];

const ChevronLink = ({ href, children, prefetch }) => (
  <Link
    href={href}
    prefetch={prefetch}
    className="group inline-flex items-center gap-2 text-[#CBD5E1] hover:text-white transition-colors"
  >
    <span className="text-[#F97316] text-xs font-bold leading-none transition-transform group-hover:translate-x-0.5">
      &rsaquo;
    </span>
    <span className="group-hover:text-[#F97316] transition-colors">{children}</span>
  </Link>
);

const Footer = ({ onOpenModal }) => {
  const servicesRef = useRef(null);
  const scrollRef = useRef(0);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState("idle"); // idle | loading | success | error
  const [newsletterMsg, setNewsletterMsg] = useState("");

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = newsletterEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setNewsletterStatus("error");
      setNewsletterMsg("Please enter a valid email address.");
      return;
    }

    setNewsletterStatus("loading");
    setNewsletterMsg("");
    try {
      const pagePath = typeof window !== "undefined" ? window.location.pathname : "/";
      await Promise.all([
        addEnquiry({
          name: cleanEmail.split("@")[0] || "Subscriber",
          email: cleanEmail,
          company: "",
          phone: "",
          service: "Newsletter Subscription",
          category: "Newsletter",
          requirements: `Subscribed to Koop India Newsletter (${pagePath})`,
          source: "footer_newsletter",
          pagePath,
        }),
        addDoc(collection(db, "newsletter_subscribers"), {
          email: cleanEmail,
          source: "main_footer",
          pagePath,
          status: "Subscribed",
          createdAt: serverTimestamp(),
        }).catch(() => null),
      ]);

      setNewsletterStatus("success");
      setNewsletterMsg("Thank you for subscribing to Koop India updates!");
      setNewsletterEmail("");
    } catch (err) {
      console.error("Newsletter subscription error:", err);
      setNewsletterStatus("error");
      setNewsletterMsg("Could not subscribe right now. Please try again.");
    }
  };

  useEffect(() => {
    const el = servicesRef.current;
    if (!el) return;

    let animationFrameId;

    const smoothScroll = () => {
      scrollRef.current += 0.25;
      el.scrollTop = scrollRef.current;

      if (el.scrollTop + el.clientHeight >= el.scrollHeight) {
        scrollRef.current = 0;
      }

      animationFrameId = requestAnimationFrame(smoothScroll);
    };

    animationFrameId = requestAnimationFrame(smoothScroll);

    return () => cancelAnimationFrame(animationFrameId);
  }, []);

  return (
    <footer className="bg-[#04132b] text-[#CBD5E1] border-t border-white/10">
      {/* Newsletter Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-[#051530] via-[#0a234a] to-[#051530] px-4 sm:px-6 py-8 sm:py-9">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 left-1/2 -translate-x-1/2 w-[520px] h-[180px] rounded-full bg-[#F97316]/12 blur-3xl"
        />
        <div className="relative z-10 max-w-4xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-5 lg:gap-8">
          <div className="text-center lg:text-left lg:max-w-md">
            <h2 className="text-xl sm:text-[24px] font-extrabold text-white tracking-tight">
              Subscribe to Our <span className="text-[#F97316]">Newsletter</span>
            </h2>
            <p className="text-xs sm:text-[13.5px] text-blue-100/75 mt-1 font-normal">
              For Exclusive Updates, Latest Trends, and Exciting Business Opportunities!
            </p>
          </div>

          <div className="w-full max-w-md">
            <form
              onSubmit={handleNewsletterSubmit}
              className="bg-white/10 backdrop-blur-xs border border-white/15 focus-within:border-[#F97316]/70 rounded-full p-1.5 flex items-center gap-2 shadow-[0_8px_28px_rgba(0,0,0,0.28)] transition-colors"
            >
              <Mail
                className="w-4 h-4 text-[#F97316] ml-3 flex-shrink-0"
                strokeWidth={2}
                aria-hidden="true"
              />
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => {
                  setNewsletterEmail(e.target.value);
                  if (newsletterStatus !== "idle") {
                    setNewsletterStatus("idle");
                    setNewsletterMsg("");
                  }
                }}
                placeholder="Enter Your Email Address"
                aria-label="Enter Your Email Address"
                className="flex-1 min-w-0 bg-transparent px-1.5 py-2 text-xs sm:text-sm text-white placeholder:text-blue-100/55 outline-none"
              />
              <button
                type="submit"
                disabled={newsletterStatus === "loading"}
                className="rounded-full bg-[#F97316] hover:bg-[#ea580c] text-white font-bold text-xs sm:text-[13.5px] px-5 sm:px-6 py-2.5 transition-colors cursor-pointer flex-shrink-0 disabled:opacity-60 shadow-md shadow-orange-500/20"
              >
                {newsletterStatus === "loading" ? "Subscribing..." : "Subscribe"}
              </button>
            </form>

            {newsletterMsg && (
              <p
                className={`mt-2 text-center lg:text-left text-xs font-medium pl-2 ${
                  newsletterStatus === "success" ? "text-emerald-300" : "text-amber-300"
                }`}
                role="status"
              >
                {newsletterMsg}
              </p>
            )}
          </div>
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-[#F97316]/60 to-transparent"
        />
      </div>

      {/* Main Split Footer Body with Indian Monuments & City Skyline Backdrop */}
      <div className="relative overflow-hidden bg-[#04132b]">
        {/* Atmospheric India Gate, Taj Mahal, Qutub Minar, Lotus Temple & Gateway of India Skyline */}
        <img
          src="/images/main-footer-monuments.webp"
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-bottom opacity-90"
        />
        {/* Gentle dark midnight gradient masks so white text stays crisp while monuments glow softly below */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#04132b]/88 via-[#04132b]/45 to-[#030e22]/75"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#04132b]/72 via-[#04132b]/22 to-[#04132b]/58"
        />

        <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-10">
          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-start">
            {/* Diagonal Orange Accent Slash — anchored cleanly to the 3/9 grid seam across all widths */}
            <div
              aria-hidden="true"
              className="hidden lg:block pointer-events-none absolute -top-12 -bottom-10 left-[25%] w-[3px] bg-gradient-to-b from-[#fb923c] via-[#f97316] to-[#ea580c]/80 origin-center skew-x-[-10deg] shadow-[0_0_20px_rgba(249,115,22,0.5)] z-10"
            />
            {/* LEFT SPLIT: Original Koop India Logo, Tagline & Outlined Pill CTA */}
            <div className="lg:col-span-3 lg:pr-8 text-center lg:text-left">
              <Link href="/" className="inline-block group" aria-label="Koop India Home">
                <img
                  src="/images/koopindia-logo-dark.webp"
                  alt="Koop India - Launch. Scale. Lead."
                  width={480}
                  height={171}
                  loading="lazy"
                  decoding="async"
                  className="w-[190px] sm:w-[205px] h-auto object-contain mx-auto lg:mx-0 transition-transform duration-200 group-hover:scale-[1.02]"
                />
              </Link>

              <p className="text-[13.5px] text-blue-100/85 mt-4 leading-relaxed max-w-xs mx-auto lg:mx-0">
                Koop India is a business launchpad for startups and entrepreneurs,
                providing expert consultation and end-to-end support for
                registration, compliance, and growth.
              </p>

              <div className="mt-6 flex justify-center lg:justify-start">
                <Link
                  href="/brand-connect"
                  className="inline-flex items-center gap-2 rounded-full border border-[#F97316]/85 bg-[#04132b]/55 backdrop-blur-xs hover:bg-[#F97316] text-[#fb923c] hover:text-white font-bold text-[13px] px-5 py-2.5 transition-all shadow-[0_0_20px_rgba(249,115,22,0.18)]"
                >
                  <span>Explore Brand Connect</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* RIGHT SPLIT: 4 Crisp Columns with Hairline Vertical Dividers */}
            <div className="lg:col-span-9 lg:pl-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-5">
              {/* Product Column */}
              <div className="lg:col-span-2 text-center sm:text-left">
                <h3 className="font-bold text-[15px] mb-4 text-white tracking-tight">
                  Product
                </h3>
                <ul className="space-y-2.5 text-[13px]">
                  <li className="flex justify-center sm:justify-start">
                    <ChevronLink href="/brand-connect">For Products</ChevronLink>
                  </li>
                  <li className="flex justify-center sm:justify-start">
                    <ChevronLink href="/appoint-distributors">For Distributors</ChevronLink>
                  </li>
                  <li className="flex justify-center sm:justify-start">
                    <ChevronLink href="/seller-onboarding">Seller Onboarding</ChevronLink>
                  </li>
                  <li className="flex justify-center sm:justify-start">
                    <button
                      type="button"
                      onClick={onOpenModal}
                      className="group inline-flex items-center gap-2 text-[#CBD5E1] hover:text-white transition-colors cursor-pointer"
                    >
                      <span className="text-[#F97316] text-xs font-bold leading-none transition-transform group-hover:translate-x-0.5">
                        &rsaquo;
                      </span>
                      <span className="group-hover:text-[#F97316] transition-colors">
                        Get Started
                      </span>
                    </button>
                  </li>
                  <li className="flex justify-center sm:justify-start">
                    <ChevronLink href="/custom-website-development">
                      Custom Web Development
                    </ChevronLink>
                  </li>
                </ul>
              </div>

              {/* Company Column */}
              <div className="lg:col-span-2 lg:border-l lg:border-white/12 lg:pl-5 text-center sm:text-left">
                <h3 className="font-bold text-[15px] mb-4 text-white tracking-tight">
                  Company
                </h3>
                <ul className="space-y-2.5 text-[13px]">
                  <li className="flex justify-center sm:justify-start">
                    <ChevronLink href="/blog">Blog</ChevronLink>
                  </li>
                  <li className="flex justify-center sm:justify-start">
                    <ChevronLink href="/aboutus">About us</ChevronLink>
                  </li>
                  <li className="flex justify-center sm:justify-start">
                    <ChevronLink href="/services">Our Services</ChevronLink>
                  </li>
                  <li className="flex justify-center sm:justify-start">
                    <ChevronLink href="/privacy">Privacy Policy</ChevronLink>
                  </li>
                  <li className="flex justify-center sm:justify-start">
                    <ChevronLink href="/terms-and-conditions">
                      Terms &amp; Conditions
                    </ChevronLink>
                  </li>
                </ul>
              </div>

              {/* Our Services Column (Smooth Auto-Scroll Preserved) */}
              <div className="lg:col-span-4 lg:border-l lg:border-white/12 lg:pl-5 text-center sm:text-left">
                <h3 className="font-bold text-[15px] mb-4 text-white tracking-tight flex items-center gap-2 justify-center sm:justify-start">
                  <Lightbulb size={16} className="text-[#F97316]" />
                  <span>Our Services</span>
                </h3>

                <div
                  ref={servicesRef}
                  className="h-44 pr-2 overflow-y-scroll no-scrollbar"
                >
                  <ul className="space-y-2 text-[13px]">
                    <li className="flex justify-center sm:justify-start">
                      <ChevronLink href="/seller-onboarding">Seller Onboarding</ChevronLink>
                    </li>
                    <li className="flex justify-center sm:justify-start">
                      <ChevronLink href="/solutions/buyers">Startups / Buyers</ChevronLink>
                    </li>
                    <li className="flex justify-center sm:justify-start">
                      <ChevronLink href="/solutions/distributors">Buyers / Distributors</ChevronLink>
                    </li>
                    <li className="flex justify-center sm:justify-start">
                      <ChevronLink href="/website-development">Website Development</ChevronLink>
                    </li>
                    <li className="flex justify-center sm:justify-start">
                      <ChevronLink href="/crm-development">CRM Development</ChevronLink>
                    </li>
                    <li className="flex justify-center sm:justify-start">
                      <ChevronLink href="/seo-services">SEO Services</ChevronLink>
                    </li>
                    <li className="flex justify-center sm:justify-start">
                      <ChevronLink href="/startup-consulting/business">Business Consulting</ChevronLink>
                    </li>
                    <li className="flex justify-center sm:justify-start">
                      <ChevronLink href="/startup-consulting/market-analysis">Market Analysis</ChevronLink>
                    </li>
                    <li className="flex justify-center sm:justify-start">
                      <ChevronLink href="/startup-consulting/product-valuation">Product &amp; Margin Valuation</ChevronLink>
                    </li>
                    <li className="flex justify-center sm:justify-start">
                      <ChevronLink href="/appoint-distributors">Appoint Distributors</ChevronLink>
                    </li>
                    <li className="flex justify-center sm:justify-start">
                      <ChevronLink href="/startup-consulting/franchise-model">Franchise Module</ChevronLink>
                    </li>
                    <li className="flex justify-center sm:justify-start">
                      <ChevronLink href="/gst-registration">GST Registration</ChevronLink>
                    </li>
                    <li className="flex justify-center sm:justify-start">
                      <ChevronLink href="/documentation-compliance/company-registration-services">Company Registration</ChevronLink>
                    </li>
                    <li className="flex justify-center sm:justify-start">
                      <ChevronLink href="/trademark-registration">Trademark Registration</ChevronLink>
                    </li>
                    <li className="flex justify-center sm:justify-start">
                      <ChevronLink href="/documentation-compliance/fssai-license">FSSAI License</ChevronLink>
                    </li>
                    <li className="flex justify-center sm:justify-start">
                      <ChevronLink href="/iso-certification">ISO Certification</ChevronLink>
                    </li>
                    <li className="flex justify-center sm:justify-start">
                      <ChevronLink href="/startup-india-registration">Startup India Registration</ChevronLink>
                    </li>
                    <li className="flex justify-center sm:justify-start">
                      <ChevronLink href="/social-media-marketing">Social Media Marketing</ChevronLink>
                    </li>
                    <li className="flex justify-center sm:justify-start">
                      <ChevronLink href="/digital-marketing/gmb">Google My Business</ChevronLink>
                    </li>
                    <li className="flex justify-center sm:justify-start">
                      <ChevronLink href="/logo-design">Logo &amp; Graphic Design</ChevronLink>
                    </li>
                    <li className="flex justify-center sm:justify-start">
                      <ChevronLink href="/digital-marketing/content-writing">Content Writing</ChevronLink>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Contact Us & Social Icons Column */}
              <div className="lg:col-span-4 lg:border-l lg:border-white/12 lg:pl-5 text-center sm:text-left">
                <h3 className="font-bold text-[15px] mb-4 text-white tracking-tight">
                  Contact Us
                </h3>
                <ul className="space-y-3 text-[13px] text-blue-100/90">
                  <li className="flex items-center gap-2.5 justify-center sm:justify-start">
                    <Mail className="w-4 h-4 text-[#F97316] flex-shrink-0" />
                    <a
                      href="mailto:koopindiadl@gmail.com"
                      className="hover:text-[#F97316] transition-colors break-all"
                    >
                      koopindiadl@gmail.com
                    </a>
                  </li>
                  <li className="flex items-center gap-2.5 justify-center sm:justify-start">
                    <Phone className="w-4 h-4 text-[#F97316] flex-shrink-0" />
                    <a
                      href="tel:+919599826131"
                      className="font-semibold text-white hover:text-[#F97316] transition-colors"
                    >
                      +91 95998 26131
                    </a>
                  </li>
                  <li className="flex items-start gap-2.5 justify-center sm:justify-start">
                    <MapPin className="w-4 h-4 text-[#F97316] flex-shrink-0 mt-0.5" />
                    <div className="text-[12px] leading-relaxed text-blue-100/80 text-left">
                      <p>
                        <span className="text-white/95 font-semibold">Regd:</span>{" "}
                        D-455, Pul Prahladpur, New Delhi 110044
                      </p>
                      <p className="mt-1">
                        <span className="text-white/95 font-semibold">Corp:</span>{" "}
                        C-3, Third Floor, Sector 6, Noida, UP 201301
                      </p>
                    </div>
                  </li>
                </ul>

                {/* Circular Social Icon Badges */}
                <div className="mt-5 flex items-center gap-2.5 justify-center sm:justify-start">
                  {SOCIAL_LINKS.map(({ label, icon, href }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="w-8 h-8 rounded-full bg-white/12 border border-white/15 hover:bg-[#F97316] hover:border-[#F97316] flex items-center justify-center transition-colors text-white"
                    >
                      {icon}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Service Cities Across India (Clean Compact Inline Rows — All 60 SEO Links Preserved) */}
          <div className="mt-10 pt-5 border-t border-white/12 space-y-2.5 text-[11.5px]">
            {[
              {
                label: "Company Registration",
                prefix: "Company Registration in",
                delhiHref: "/documentation-compliance/company-registration-services",
                cities: CITIES_LIST,
                basePath: "/company-registration",
              },
              {
                label: "FSSAI Food License",
                prefix: "FSSAI Registration in",
                delhiHref: "/documentation-compliance/fssai-license",
                cities: FSSAI_CITIES_LIST,
                basePath: "/fssai-registration",
              },
              {
                label: "GST Registration",
                prefix: "GST Registration in",
                delhiHref: "/gst-registration",
                cities: GST_CITIES_LIST,
                basePath: "/gst-registration",
              },
              {
                label: "Trademark Registration",
                prefix: "Trademark Registration in",
                delhiHref: "/trademark-registration",
                cities: TRADEMARK_CITIES_LIST,
                basePath: "/trademark-registration",
              },
              {
                label: "Website Development",
                prefix: "Website Development in",
                delhiHref: "/website-development",
                cities: WEBSITE_CITIES_LIST,
                basePath: "/website-development",
              },
              {
                label: "ISO Certification",
                prefix: "ISO Certification in",
                delhiHref: "/iso-certification",
                cities: ISO_CITIES_LIST,
                basePath: "/iso-certification",
              },
            ].map((row) => (
              <div
                key={row.basePath}
                className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4"
              >
                <span className="font-semibold text-[#F97316] sm:min-w-[160px] flex-shrink-0">
                  {row.label}
                </span>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-blue-100/75">
                  <Link
                    href={row.delhiHref}
                    prefetch={false}
                    title={`${row.prefix} Delhi`}
                    aria-label={`${row.prefix} Delhi`}
                    className="hover:text-white transition-colors"
                  >
                    Delhi
                  </Link>
                  {row.cities.map((c) => (
                    <React.Fragment key={`${row.basePath}-${c.slug}`}>
                      <span aria-hidden="true" className="text-white/25 select-none">
                        &bull;
                      </span>
                      <Link
                        href={`${row.basePath}/${c.slug}`}
                        prefetch={false}
                        title={`${row.prefix} ${c.name}`}
                        aria-label={`${row.prefix} ${c.name}`}
                        className="hover:text-white transition-colors"
                      >
                        {c.name}
                      </Link>
                    </React.Fragment>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Copyright & Legal Bar */}
        <div className="relative z-20 border-t border-white/15 bg-[#030e22]/85">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-blue-100/80">
            <p>&copy; 2026 Koop India. All Rights Reserved.</p>
            <div className="flex items-center">
              <Link href="/privacy" className="hover:text-[#F97316] transition-colors">
                Privacy Policy
              </Link>
              <span className="text-white/30 mx-2.5">|</span>
              <Link href="/terms-and-conditions" className="hover:text-[#F97316] transition-colors">
                Terms &amp; Conditions
              </Link>
              <span className="text-white/30 mx-2.5">|</span>
              <Link href="/sitemap.xml" prefetch={false} className="hover:text-[#F97316] transition-colors">
                Sitemap
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
