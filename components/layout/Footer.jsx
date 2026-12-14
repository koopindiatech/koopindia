"use client";
import Link from "next/link";
import { FaFacebook, FaInstagram, FaLinkedin, FaYoutube } from "react-icons/fa";
import { Lightbulb, Mail } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { addEnquiry } from "@/lib/enquiryService";
import { CITIES_LIST } from "@/lib/companyRegistrationCities";
import { FSSAI_CITIES_LIST } from "@/lib/fssaiRegistrationCities";
import { GST_CITIES_LIST } from "@/lib/gstRegistrationCities";
import { TRADEMARK_CITIES_LIST } from "@/lib/trademarkRegistrationCities";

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
    <footer className="bg-[#0F172A] text-[#CBD5E1] border-t border-white/10">
      {/* Newsletter Banner */}
      <div className="bg-[#32236b] border-b border-white/10 px-4 sm:px-6 py-9 sm:py-11">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-xl sm:text-[26px] font-extrabold text-white tracking-tight">
            Subscribe to Our Newsletter
          </h2>
          <p className="text-xs sm:text-[15px] text-white/90 mt-1.5 font-normal">
            For Exclusive Updates, Latest Trends, and Exciting Business Opportunities!
          </p>

          <form
            onSubmit={handleNewsletterSubmit}
            className="max-w-2xl mx-auto mt-6 bg-white rounded-2xl p-1.5 sm:p-2 flex items-center gap-2 shadow-lg"
          >
            <Mail
              className="w-5 h-5 text-slate-600 ml-2.5 sm:ml-4 flex-shrink-0"
              strokeWidth={1.75}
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
              className="flex-1 min-w-0 bg-transparent px-2 py-2.5 text-sm sm:text-[15px] text-slate-800 placeholder:text-slate-500 outline-none"
            />
            <button
              type="submit"
              disabled={newsletterStatus === "loading"}
              className="rounded-full bg-[#ef630b] hover:bg-[#d95606] text-white font-bold text-xs sm:text-[15px] px-5 sm:px-8 py-2.5 sm:py-3 transition-colors cursor-pointer flex-shrink-0 disabled:opacity-60"
            >
              {newsletterStatus === "loading" ? "Subscribing..." : "Subscribe"}
            </button>
          </form>

          {newsletterMsg && (
            <p
              className={`mt-3 text-xs sm:text-sm font-medium ${
                newsletterStatus === "success" ? "text-emerald-300" : "text-amber-300"
              }`}
              role="status"
            >
              {newsletterMsg}
            </p>
          )}
        </div>
      </div>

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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 border-t border-white/10 py-6">
        <p className="text-center text-xs font-semibold text-white/80 mb-4">
          Service Cities Across India (Company, FSSAI, GST &amp; Trademark)
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-[11px] text-[#94A3B8]">
          <div>
            <p className="font-semibold text-[#F97316] mb-1.5">Company Registration Cities</p>
            <div className="flex flex-wrap gap-x-3.5 gap-y-1">
              <Link
                href="/documentation-compliance/company-registration-services"
                prefetch={false}
                className="hover:text-white transition-colors"
              >
                Company Registration in Delhi
              </Link>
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
            <p className="font-semibold text-[#F97316] mb-1.5">FSSAI Food License Cities</p>
            <div className="flex flex-wrap gap-x-3.5 gap-y-1">
              <Link
                href="/documentation-compliance/fssai-license"
                prefetch={false}
                className="hover:text-white transition-colors"
              >
                FSSAI Registration in Delhi
              </Link>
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

          <div>
            <p className="font-semibold text-[#F97316] mb-1.5">GST Registration Cities</p>
            <div className="flex flex-wrap gap-x-3.5 gap-y-1">
              <Link
                href="/gst-registration"
                prefetch={false}
                className="hover:text-white transition-colors"
              >
                GST Registration in Delhi
              </Link>
              {GST_CITIES_LIST.map((c) => (
                <Link
                  key={`gst-${c.slug}`}
                  href={`/gst-registration/${c.slug}`}
                  prefetch={false}
                  className="hover:text-white transition-colors"
                >
                  GST Registration in {c.name}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <p className="font-semibold text-[#F97316] mb-1.5">Trademark Registration Cities</p>
            <div className="flex flex-wrap gap-x-3.5 gap-y-1">
              <Link
                href="/trademark-registration"
                prefetch={false}
                className="hover:text-white transition-colors"
              >
                Trademark Registration in Delhi
              </Link>
              {TRADEMARK_CITIES_LIST.map((c) => (
                <Link
                  key={`tm-${c.slug}`}
                  href={`/trademark-registration/${c.slug}`}
                  prefetch={false}
                  className="hover:text-white transition-colors"
                >
                  Trademark Registration in {c.name}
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
