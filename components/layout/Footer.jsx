"use client";
import Link from "next/link";
import { FaFacebook, FaInstagram, FaLinkedin, FaYoutube } from "react-icons/fa";
import { Lightbulb } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { CITIES_LIST } from "@/lib/companyRegistrationCities";
import { FSSAI_CITIES_LIST } from "@/lib/fssaiRegistrationCities";

const Footer = ({ onOpenModal }) => {
  const servicesRef = useRef(null);
  const scrollRef = useRef(0);
  const [showCities, setShowCities] = useState(false);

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
    <footer className="bg-[#0F172A] text-[#CBD5E1] border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-5 gap-8">
                <div className="text-center md:text-left">
          <Link href="/">
            <div className="text-3xl font-extrabold">
              <span className="text-[#F97316]">koop</span>
              <span className="text-white">india</span>
              <span className="text-[#F97316]">.</span>
            </div>
          </Link>
          <p className="text-[#94A3B8] mt-3">
            Koop India is a business launchpad for startups and entrepreneurs,
            providing expert consultation and end-to-end support for
            registration, compliance, and growth.
          </p>
        </div>

                <div className="text-center md:text-left">
          <h3 className="font-bold text-lg mb-4 text-[#F97316]">PRODUCT</h3>
          <ul className="space-y-2">
            <li>
              <Link href="/marketplace" className="hover:text-[#F97316]">
                For Products
              </Link>
            </li>
            <li>
              <Link href="/appoint-distributors" className="hover:text-[#F97316]">
                For Distributors
              </Link>
            </li>
            <li>
              <Link href="/seller-onboarding" className="hover:text-[#F97316]">
                Seller Onboarding
              </Link>
            </li>
            <li>
              <button
                onClick={onOpenModal}
                className="hover:text-[#F97316] cursor-pointer"
              >
                Get Started
              </button>
            </li>
            <li>
              <Link href="/custom-website-development" className="hover:text-[#F97316]">
                Custom Web Development
              </Link>
            </li>
          </ul>
        </div>

                <div className="text-center md:text-left">
          <h3 className="font-bold text-lg mb-4 text-[#F97316]">COMPANY</h3>
          <ul className="space-y-2">
            <li>
              <Link href="/blog" className="hover:text-[#F97316]">
                Blog
              </Link>
            </li>
            <li>
              <Link href="/aboutus" className="hover:text-[#F97316]">
                About us
              </Link>
            </li>
             <li>
              <Link href="/services" className="hover:text-[#F97316]">
                Our Services
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="hover:text-[#F97316]">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms-and-conditions" className="hover:text-[#F97316]">
                Terms & Conditions
              </Link>
            </li>
          </ul>
        </div>

        {/* SERVICES – SMOOTH AUTO SCROLL */}
        <div className="text-center md:text-left">
          <h3 className="font-bold text-lg mb-4 text-[#F97316] flex items-center gap-2 justify-center md:justify-start">
            <Lightbulb size={18} /> OUR SERVICES
          </h3>

          <div
            ref={servicesRef}
            className="h-40 pr-2 overflow-y-scroll no-scrollbar"
          >
            <ul className="space-y-2">
              <li>
                <Link href="/seller-onboarding" className="hover:text-[#F97316]">
                  Seller Onboarding
                </Link>
              </li>
              <li>
                <Link href="/solutions/buyers" className="hover:text-[#F97316]">
                  Startups / Buyers
                </Link>
              </li>
              <li>
                <Link
                  href="/solutions/distributors"
                  className="hover:text-[#F97316]"
                >
                  Buyers / Distributors
                </Link>
              </li>
              <li>
                <Link
                  href="/website-development"
                  className="hover:text-[#F97316]"
                >
                  Website Development
                </Link>
              </li>
              <li>
                <Link
                  href="/crm-development"
                  className="hover:text-[#F97316]"
                >
                  CRM Development
                </Link>
              </li>
              <li>
                <Link
                  href="/seo-services"
                  className="hover:text-[#F97316]"
                >
                  SEO Services
                </Link>
              </li>
              <li>
                <Link
                  href="/startup-consulting/business"
                  className="hover:text-[#F97316]"
                >
                  Business Consulting
                </Link>
              </li>
              <li>
                <Link
                  href="/startup-consulting/market-analysis"
                  className="hover:text-[#F97316]"
                >
                  Market Analysis
                </Link>
              </li>
              <li>
                <Link
                  href="/startup-consulting/product-valuation"
                  className="hover:text-[#F97316]"
                >
                  Product & Margin Valuation
                </Link>
              </li>
              <li>
                <Link
                  href="/appoint-distributors"
                  className="hover:text-[#F97316]"
                >
                  Appoint Distributors
                </Link>
              </li>
              <li>
                <Link
                  href="/startup-consulting/franchise-model"
                  className="hover:text-[#F97316]"
                >
                  Franchise Module
                </Link>
              </li>
              <li>
                <Link
                  href="/gst-registration"
                  className="hover:text-[#F97316]"
                >
                  GST Registration
                </Link>
              </li>
              <li>
                <Link
                  href="/documentation-compliance/company-registration-services"
                  className="hover:text-[#F97316]"
                >
                  Company Registration
                </Link>
              </li>
              <li>
                <Link
                  href="/trademark-registration"
                  className="hover:text-[#F97316]"
                >
                  Trademark Registration
                </Link>
              </li>
              <li>
                <Link
                  href="/documentation-compliance/fssai-license"
                  className="hover:text-[#F97316]"
                >
                  FSSAI License
                </Link>
              </li>
              <li>
                <Link
                  href="/iso-certification"
                  className="hover:text-[#F97316]"
                >
                  ISO Certification
                </Link>
              </li>
              <li>
                <Link
                  href="/startup-india-registration"
                  className="hover:text-[#F97316]"
                >
                  Startup India Registration
                </Link>
              </li>
              <li>
                <Link
                  href="/social-media-marketing"
                  className="hover:text-[#F97316]"
                >
                  Social Media Marketing
                </Link>
              </li>
              <li>
                <Link
                  href="/digital-marketing/gmb"
                  className="hover:text-[#F97316]"
                >
                  Google My Business
                </Link>
              </li>
              <li>
                <Link
                  href="/logo-design"
                  className="hover:text-[#F97316]"
                >
                  Logo & Graphic Design
                </Link>
              </li>
              <li>
                <Link
                  href="/digital-marketing/content-writing"
                  className="hover:text-[#F97316]"
                >
                  Content Writing
                </Link>
              </li>
            </ul>
          </div>
        </div>

                <div className="text-center md:text-left">
          <h3 className="font-bold text-lg mb-4 text-[#F97316]">FOLLOW US ON</h3>
          <ul className="space-y-2">
            <li className="flex items-center gap-2 justify-center md:justify-start hover:text-[#F97316]">
              <FaFacebook />{" "}
              <Link href="https://www.facebook.com/KoopIndiaa">Facebook</Link>
            </li>
            <li className="flex items-center gap-2 justify-center md:justify-start hover:text-[#F97316]">
              <FaInstagram />{" "}
              <Link href="https://www.instagram.com/koop_india/?hl=en">
                Instagram
              </Link>
            </li>
            <li className="flex items-center gap-2 justify-center md:justify-start hover:text-[#F97316]">
              <FaLinkedin />{" "}
              <Link href="https://www.linkedin.com/company/koop-india/">
                LinkedIn
              </Link>
            </li>
            <li className="flex items-center gap-2 justify-center md:justify-start hover:text-[#F97316]">
              <FaYoutube />
              <Link href="https://www.youtube.com/@KoopIndia">YouTube</Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 border-t border-white/10 py-3">
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setShowCities((prev) => !prev)}
            aria-expanded={showCities}
            className="text-xs text-[#94A3B8] hover:text-[#F97316] transition-colors cursor-pointer py-1"
          >
            Service Cities Across India (Company Registration &amp; FSSAI)
          </button>
        </div>

        <div className={showCities ? "pt-4 pb-3 grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-[#94A3B8]" : "hidden"}>
          <div>
            <p className="font-semibold text-[#F97316] mb-2">Company Registration Cities</p>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5">
              {CITIES_LIST.map((c) => (
                <Link
                  key={`cr-${c.slug}`}
                  href={`/company-registration/${c.slug}`}
                  prefetch={false}
                  className="hover:text-white transition-colors"
                >
                  Company Registration in {c.name}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <p className="font-semibold text-[#F97316] mb-2">FSSAI Food License Cities</p>
            <div className="flex flex-wrap gap-x-4 gap-y-1.5">
              {FSSAI_CITIES_LIST.map((c) => (
                <Link
                  key={`fssai-${c.slug}`}
                  href={`/fssai-registration/${c.slug}`}
                  prefetch={false}
                  className="hover:text-white transition-colors"
                >
                  FSSAI Registration in {c.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

            <div className="text-[#94A3B8] text-center py-4 px-4 border-t border-white/10">
        <p className="text-sm">© 2026 Koop India. All rights reserved.</p>
        <p className="text-xs mt-2">
          <Link href="/privacy" className="hover:text-[#F97316]">
            Privacy Policy
          </Link>{" "}
          |{" "}
          <Link href="/terms-and-conditions" className="hover:text-[#F97316]">
            Terms & Conditions
          </Link>
        </p>
      </div>
    </footer>
  );
};

export default Footer;
