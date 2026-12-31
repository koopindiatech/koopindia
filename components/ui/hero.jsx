"use client";
import React from "react";
import {
  Rocket,
  Target,
  Zap,
  CheckCircle,
  Star,
  Share2,
  Database,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Code2,
  Search,
  ShieldCheck,
  TrendingUp,
  Briefcase,
  FileCheck2,
  Compass,
  Play,
  Pause,
} from "lucide-react";
import Link from "next/link";
import Footer from "../layout/Footer";
import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import HomeMarketSection, { HomeLatestSellers, HomeLatestBuyers } from "./HomeMarketSection";

const HERO_SLIDES = [
  {
    id: "compliance",
    tabLabel: "Startup & Compliance",
    tabIcon: "shield",
    eyebrow: "Business Registration & Compliance",
    titleLine1: "Start your business.",
    titleLine2: "Stay compliant.",
    description:
      "Starting a company in India? Koop India helps you choose a business structure, prepare the paperwork and keep track of registrations and filings as you grow.",
    points: [
      {
        title: "Company & Startup India registration",
        desc: "Prepare incorporation documents and check eligibility for startup recognition.",
      },
      {
        title: "GST filing & FSSAI licensing",
        desc: "Get help with GST registration, returns and food business licences.",
      },
      {
        title: "Trademark & ISO support",
        desc: "File a trademark application and prepare for an ISO certification audit.",
      },
    ],
    image: "/images/home-compliance-hero.webp?v=2",
    imageAlt: "GST, Company Registration, FSSAI and Trademark compliance documents folder",
    imageWidth: 943,
    imageHeight: 724,
  },
  {
    id: "web-app-crm",
    tabLabel: "Websites, App & CRM",
    tabIcon: "code",
    eyebrow: "Website Design, App & CRM Development",
    titleLine1: "Connect your website",
    titleLine2: "to your sales team.",
    description:
      "When someone requests a quote on your website or mobile app, your CRM can assign the enquiry, remind the right person to follow up and track the deal through to a sale.",
    points: [
      {
        title: "Website & mobile app development",
        desc: "Showcase your services, launch Android/iOS apps or sell products online.",
      },
      {
        title: "Custom CRM development",
        desc: "Assign leads, automate reminders and track deals in one place.",
      },
      {
        title: "Graphic & logo design",
        desc: "Build a recognisable brand across your website, app, ads and sales material.",
      },
    ],
    image: "/images/home-web-app-crm-hero.webp?v=1",
    imageAlt: "CRM dashboard laptop, mobile app smartphone, APP badge, code icon and brand color swatches",
    imageWidth: 997,
    imageHeight: 647,
  },
  {
    id: "marketing-growth",
    tabLabel: "Marketing & Growth",
    tabIcon: "trending",
    eyebrow: "SEO, Social Media & Business Consulting",
    titleLine1: "Accelerate visibility.",
    titleLine2: "Drive qualified growth.",
    description:
      "Find out what your customers search for, build pages that answer their questions and use social campaigns to bring interested buyers back to your website.",
    points: [
      {
        title: "Search engine optimisation (SEO)",
        desc: "Make your service pages easier to find when customers search on Google.",
      },
      {
        title: "Social media marketing",
        desc: "Reach potential buyers with original posts and targeted Meta ads.",
      },
      {
        title: "Business consulting",
        desc: "Review pricing, margins and distribution options before entering a new market.",
      },
    ],
    image: "/images/home-marketing-growth-hero.webp?v=1",
    imageAlt: "Social media marketing smartphone post, Campaign Reach analytics, Search performance card, reel, heart, comment and share icons",
    imageWidth: 870,
    imageHeight: 738,
  },
];

const HeroSection = ({ onOpenModal }) => {
  const [showAllServices, setShowAllServices] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const carouselRef = useRef(null);

  useEffect(() => {
    if (!isPlaying || isHovered) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [isPlaying, isHovered]);

  const goPrevSlide = () =>
    setActiveSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  const goNextSlide = () =>
    setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);

  const scrollLeft = () => {
    carouselRef.current.scrollBy({ left: -300, behavior: "smooth" });
  };

  const scrollRight = () => {
    carouselRef.current.scrollBy({ left: 300, behavior: "smooth" });
  };

  const services = [
    {
      img: "/services/bussiness-consulting1.jpeg",
      link: "/startup-consulting/business",
      alt: "Business Consulting Services",
      isISI: true,
    },
    {
      img: "/services/company-registration.jpeg",
      link: "/documentation-compliance/company-registration-services",
      alt: "Company Registration Services",
    },
    {
      img: "/services/fssai-registration.jpeg",
      link: "/documentation-compliance/fssai-license",
      alt: "FSSAI License Services",
    },
    {
      img: "/services/gst-registration.jpeg",
      link: "/gst-registration",
      alt: "GST Registration Services",
    },
    {
      img: "/services/startupindia-registration.jpeg",
      link: "/startup-india-registration",
      alt: "Startup India Registration Services",
    },
    {
      img: "/services/trademark-registration.jpeg",
      link: "/trademark-registration",
      alt: "Trademark Registration Services",
    },
    {
      img: "/services/socialmedia-marketing.jpeg",
      link: "/social-media-marketing",
      alt: "Social Media Marketing Services",
    },
    {
      img: "/services/seo-optmization.jpeg",
      link: "/seo-services",
      alt: "SEO Optimization Services",
    },
    {
      img: "/services/crm-development.jpeg",
      link: "/crm-development",
      alt: "CRM Development Services",
    },
    {
      img: "/services/website-design.jpeg",
      link: "/website-development",
      alt: "Website Development Services",
    },
    {
      img: "/services/iso-certificate.jpeg",
      link: "/iso-certification",
      alt: "ISO Certification Services",
    },
    {
      img: "/services/graphics-design.jpeg",
      link: "/logo-design",

      alt: "Logo Design Services",
    },
  ];

  // const Services = showAllServices ? servicesData : servicesData.slice(0, 4);
  // const doubledServices = [...services, ...services];

  const reviews = [
    {
      name: "Tayyiba Naturals",
      role: "Founder",
      company: "Health & Wellness",
      content:
        "As a startup founder, working with Koop India was a great decision. They simplified registrations, GST, and compliance, allowing us to focus on growth. Clear communication and timely delivery.",
      rating: 5,
    },
    {
      name: "Rishikesh Herbs Natural",
      role: "Client",
      company: "Natural Products",
      content:
        "I connected with koop india through fb ads, koop india did all documents related work for my company. Best supporting team, on time delivery, anyone can trust on it.",
      rating: 5,
    },
    {
      name: "Gaurav ZRB",
      role: "Client",
      company: "Small Business",
      content:
        "Koop india bahut achha kaam karte hain. Maine GST Register karaya tha jo ki bahut jaldi kar diya. Paise bhi sahi liye. Mai koop india ko refer karta hoon.",
      rating: 5,
    },
    {
      name: "Umair Misbah",
      role: "Founder & CEO",
      company: "EZDoors India Pvt Ltd",
      content:
        "One stop solution for the Startup. From business registration to digital marketing, their approach saved us months of effort.",
      rating: 5,
    },
    {
      name: "Sarikha",
      role: "Founder & CEO",
      company: "Kiro Elvi Foods Pvt Ltd",
      content:
        "The strategic guidance and buyering solutions provided by Koop India accelerated our market entry significantly.",
      rating: 5,
    },
    {
      name: "Amir Quadri",
      role: "Founder & CEO",
      company: "Foodista Spices",
      content:
        "Excellent service and deep industry knowledge. Their team handled our compliance and marketing with utmost professionalism.",
      rating: 5,
    },
  ];

  const allReviews = [...reviews, ...reviews];

  return (
    <div className="bg-[#141d32] text-white">

      {/* <section
        className="pt-16 px-6 sm:px-6 md:px-10 lg:px-15 py-8 sm:py-10 grid grid-cols-1 md:grid-cols-2 items-center gap-8 sm:gap-8 md:gap-10 bg-cover bg-center"
        style={{
          backgroundImage: "url('/bg-image1.png')",
        }}
      >
        <div>
          <h1 className="text-3xl sm:text-3xl md:text-4xl lg:text-5xl font-bold leading-tight mb-6 sm:mb-6">
            Empowering Businesses to Start ,
            <span className="text-[#F97316] text-3xl sm:text-3xl md:text-4xl lg:text-5xl">
              Grow & Succeed
            </span>
          </h1>

          <p className="text-lg sm:text-lg mb-8 sm:mb-6">
            Koop India helps GST Registration, Trademark Registration, FSSAI
            License, Website Development & Complete Business Solutions — all in
            one place.
          </p>

          <div className="flex flex-col sm:flex-row flex-wrap gap-4 sm:gap-6 md:gap-10 mb-8 sm:mb-8">
            <button
              className="w-full sm:w-auto bg-[#F97316] text-white px-8 sm:px-6 py-4 sm:py-3 text-lg sm:text-base rounded-lg  font-semibold cursor-pointer"
              onClick={() => onOpenModal && onOpenModal()}
            >
              Talk To Experts →
            </button>

            <button
              className="w-full sm:w-auto border border-[#F97316] text-[#F97316] hover:bg-[#4e4037] px-8 sm:px-6 py-4 sm:py-3 text-lg sm:text-base rounded-lg  font-semibold cursor-pointer"
              onClick={() => onOpenModal && onOpenModal()}
            >
              Get Started →
            </button>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap gap-4 sm:gap-3 md:gap-4 mb-10 sm:mb-8 md:mb-10">
            <div className="flex items-center gap-3 sm:gap-2 bg-white text-[#141d32] px-6 sm:px-4 md:px-6 py-4 sm:py-2.5 md:py-3 rounded-xl shadow hover:bg-gray-100 border border-[#F97316]">
              <Rocket size={20} className="sm:w-5 sm:h-5" />

              <span className="font-semibold text-lg sm:text-base">Launch</span>
            </div>

            <div className="flex items-center gap-3 sm:gap-2 bg-white text-[#141d32] px-6 sm:px-4 md:px-6 py-4 sm:py-2.5 md:py-3 rounded-xl shadow hover:bg-gray-100 border border-[#F97316]">
              <Target size={20} className="sm:w-5 sm:h-5" />

              <span className="font-semibold text-lg sm:text-base">Grow</span>
            </div>

            <div className="flex items-center gap-3 sm:gap-2 bg-white text-[#141d32] px-6 sm:px-4 md:px-6 py-4 sm:py-2.5 md:py-3 rounded-xl shadow hover:bg-gray-100 border border-[#F97316]">
              <Zap size={20} className="sm:w-5 sm:h-5" />

              <span className="font-semibold text-lg sm:text-base">Scale</span>
            </div>
          </div>

          <div className="bg-white/5 p-6 sm:p-5 md:p-6 rounded-2xl sm:rounded-2xl shadow-lg border border-white/10">
            <h3 className="text-xl sm:text-xl font-semibold text-[#F97316] mb-6 sm:mb-4">
              Trusted by Innovators & Founders
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-4 md:gap-6 text-white/80 sm:text-white/70">
              <div className="p-4 sm:p-3 md:p-4 rounded-xl sm:rounded-xl bg-white/10 text-base sm:text-sm md:text-base text-center font-medium sm:font-normal">
                50+ Startups Guided
              </div>

              <div className="p-4 sm:p-3 md:p-4 rounded-xl sm:rounded-xl bg-white/10 text-base sm:text-sm md:text-base text-center font-medium sm:font-normal">
                99% Client Satisfaction
              </div>

              <div className="p-4 sm:p-3 md:p-4 rounded-xl sm:rounded-xl bg-white/10 text-base sm:text-sm md:text-base text-center font-medium sm:font-normal">
                24x7 Founder Support
              </div>
            </div>
          </div>
        </div>

        <div className="hidden md:block -mt-20">
          <img
            src="dash-image2.png"
            alt="Dashboard Preview"
            className=" w-full h-auto"
          />
        </div>
      </section> */}

      <section
        className="relative bg-[#FFFCF7] text-[#0B2242] overflow-hidden"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-0 w-[420px] h-[420px] rounded-full bg-[#F97316]/[0.05] blur-3xl"
        />

        {/* Sliding Track */}
        <div className="relative overflow-hidden">
          <div
            className="flex transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transform: `translateX(-${activeSlide * 100}%)` }}
          >
            {HERO_SLIDES.map((slide, idx) => {
              const HeadingTag = idx === 0 ? "h1" : "h2";
              return (
                <div key={slide.id} className="w-full flex-shrink-0">
                  <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 pt-8 sm:pt-10 lg:pt-12 pb-8 sm:pb-10 lg:min-h-[545px] flex items-center">
                    <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
                      {/* Left Copy Column */}
                      <div className="lg:col-span-5">
                        <div className="inline-flex items-center gap-3 mb-4">
                          <span
                            className="w-7 h-[1.5px] bg-[#C87433] flex-shrink-0"
                            aria-hidden="true"
                          />
                          <span className="text-[11px] sm:text-[11.5px] font-bold uppercase tracking-[0.14em] text-[#9E5B24]">
                            {slide.eyebrow}
                          </span>
                        </div>

                        <HeadingTag className="text-[32px] sm:text-[40px] lg:text-[42px] font-extrabold leading-[1.1] tracking-[-0.03em] text-[#0B2242]">
                          {slide.titleLine1}
                          <br />
                          <span className="text-[#EA6A12]">{slide.titleLine2}</span>
                        </HeadingTag>

                        <p className="mt-5 text-[15px] sm:text-[16px] leading-[1.6] text-[#475569] max-w-[490px]">
                          {slide.description}
                        </p>

                        <ul className="mt-7 space-y-4">
                          {slide.points.map((pt) => (
                            <li key={pt.title} className="flex items-start gap-3.5">
                              <span className="mt-0.5 w-5 h-5 rounded-full bg-[#FEF0E4] flex items-center justify-center flex-shrink-0">
                                <Check
                                  className="w-3 h-3 text-[#EA6A12]"
                                  strokeWidth={3}
                                  aria-hidden="true"
                                />
                              </span>
                              <div>
                                <p className="text-[14.5px] font-bold text-[#0B2242] leading-snug">
                                  {pt.title}
                                </p>
                                <p className="text-[13px] text-[#64748B] leading-snug mt-0.5">
                                  {pt.desc}
                                </p>
                              </div>
                            </li>
                          ))}
                        </ul>

                        <div className="mt-7 sm:mt-8 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5">
                          <button
                            type="button"
                            onClick={onOpenModal}
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-3 bg-[#EA6A12] hover:bg-[#d85c08] text-white font-bold text-[14.5px] px-7 py-3.5 rounded-lg shadow-[0_6px_18px_rgba(234,106,18,0.24)] hover:shadow-[0_8px_22px_rgba(234,106,18,0.34)] transition-all duration-200 cursor-pointer"
                          >
                            <span>Talk to an Expert</span>
                            <ArrowRight
                              className="w-4 h-4"
                              strokeWidth={2.4}
                              aria-hidden="true"
                            />
                          </button>

                          <Link
                            href="/services"
                            className="w-full sm:w-auto inline-flex items-center justify-center bg-white hover:bg-slate-50 border border-[#CBD5E1] hover:border-[#94A3B8] text-[#0B2242] font-bold text-[14.5px] px-7 py-3.5 rounded-lg transition-all duration-200"
                          >
                            Explore Services
                          </Link>
                        </div>
                      </div>

                      {/* Right Visual Column */}
                      <div className="lg:col-span-7 flex flex-col items-center lg:items-end">
                        <motion.div
                          className="w-full max-w-[600px] lg:h-[400px] flex items-end justify-center"
                          animate={activeSlide === idx ? { y: [0, -6, 0] } : { y: 0 }}
                          transition={
                            activeSlide === idx
                              ? { duration: 4.8, repeat: Infinity, ease: "easeInOut" }
                              : { duration: 0.3 }
                          }
                        >
                          <img
                            src={slide.image}
                            alt={slide.imageAlt}
                            width={slide.imageWidth}
                            height={slide.imageHeight}
                            fetchPriority={idx === 0 ? "high" : "auto"}
                            loading={idx === 0 ? "eager" : "lazy"}
                            decoding="async"
                            className="w-full h-auto lg:max-h-[400px] object-contain select-none mix-blend-multiply"
                          />
                        </motion.div>

                        {/* Floating Quick Services Strip */}
                        <div className="w-full max-w-[600px] mt-2 relative z-10 bg-white border border-slate-200/80 rounded-2xl shadow-[0_12px_32px_rgba(11,34,66,0.06)] grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/80 overflow-hidden">
                          <Link
                            href="/website-development"
                            className="group flex items-center gap-3 px-5 py-4 hover:bg-[#FFF9F4] transition-colors"
                          >
                            <span className="w-9 h-9 rounded-lg bg-[#FFF2E8] flex items-center justify-center flex-shrink-0 text-[#EA6A12]">
                              <Code2
                                className="w-[18px] h-[18px]"
                                strokeWidth={2}
                                aria-hidden="true"
                              />
                            </span>
                            <div className="min-w-0">
                              <p className="text-[13.5px] font-bold text-[#0B2242] group-hover:text-[#EA6A12] transition-colors leading-tight">
                                Website Development
                              </p>
                              <p className="text-[11.5px] text-[#64748B] leading-tight mt-0.5 truncate">
                                Business sites &amp; online stores
                              </p>
                            </div>
                            <ArrowUpRight
                              className="w-4 h-4 text-[#64748B] group-hover:text-[#EA6A12] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all flex-shrink-0 ml-auto"
                              aria-hidden="true"
                            />
                          </Link>

                          <Link
                            href="/seo-services"
                            className="group flex items-center gap-3 px-5 py-4 hover:bg-[#FFF9F4] transition-colors"
                          >
                            <span className="w-9 h-9 rounded-lg bg-[#FFF2E8] flex items-center justify-center flex-shrink-0 text-[#EA6A12]">
                              <Search
                                className="w-[18px] h-[18px]"
                                strokeWidth={2}
                                aria-hidden="true"
                              />
                            </span>
                            <div className="min-w-0">
                              <p className="text-[13.5px] font-bold text-[#0B2242] group-hover:text-[#EA6A12] transition-colors leading-tight">
                                SEO Services
                              </p>
                              <p className="text-[11.5px] text-[#64748B] leading-tight mt-0.5 truncate">
                                Search visibility &amp; organic traffic
                              </p>
                            </div>
                            <ArrowUpRight
                              className="w-4 h-4 text-[#64748B] group-hover:text-[#EA6A12] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all flex-shrink-0 ml-auto"
                              aria-hidden="true"
                            />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Midnight-Navy Slide Control Bar */}
        <div className="bg-[#0B2242] text-white border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 flex flex-col md:flex-row md:items-center md:justify-between md:gap-4">
            {/* Slide Selector Tabs */}
            <div className="flex items-stretch gap-5 sm:gap-9 overflow-x-auto no-scrollbar w-full md:w-auto">
              {HERO_SLIDES.map((slide, idx) => {
                const isActive = activeSlide === idx;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setActiveSlide(idx)}
                    aria-pressed={isActive}
                    className={`relative flex items-center gap-2.5 py-4 sm:py-5 pr-2 text-xs sm:text-[14px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      isActive ? "text-white font-bold" : "text-slate-300/75 hover:text-white"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute top-0 left-0 right-0 h-[3px] rounded-b-full transition-all duration-300 ${
                        isActive ? "bg-[#EA6A12] opacity-100" : "bg-transparent opacity-0"
                      }`}
                    />
                    {slide.tabIcon === "shield" ? (
                      <ShieldCheck
                        className={`w-4 h-4 flex-shrink-0 ${
                          isActive ? "text-[#EA6A12]" : "text-slate-400"
                        }`}
                        aria-hidden="true"
                      />
                    ) : slide.tabIcon === "code" ? (
                      <Code2
                        className={`w-4 h-4 flex-shrink-0 ${
                          isActive ? "text-[#EA6A12]" : "text-slate-400"
                        }`}
                        aria-hidden="true"
                      />
                    ) : (
                      <TrendingUp
                        className={`w-4 h-4 flex-shrink-0 ${
                          isActive ? "text-[#EA6A12]" : "text-slate-400"
                        }`}
                        aria-hidden="true"
                      />
                    )}
                    <span>{slide.tabLabel}</span>
                  </button>
                );
              })}
            </div>

            {/* Arrow & Play/Pause Controls */}
            <div className="flex items-center justify-between md:justify-end gap-2.5 py-2.5 md:py-0 border-t border-white/10 md:border-t-0 w-full md:w-auto flex-shrink-0">
              <span className="text-[11px] font-semibold text-slate-300/75 md:hidden">
                {activeSlide + 1} / {HERO_SLIDES.length}
              </span>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={goPrevSlide}
                  aria-label="Previous slide"
                  className="w-8 h-8 rounded-full border border-white/25 hover:border-white/60 hover:bg-white/10 flex items-center justify-center text-white transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  aria-label={isPlaying ? "Pause slideshow" : "Play slideshow"}
                  className="w-7 h-7 rounded-full hover:bg-white/10 flex items-center justify-center text-slate-200 hover:text-white transition-colors cursor-pointer"
                >
                  {isPlaying ? (
                    <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={goNextSlide}
                  aria-label="Next slide"
                  className="w-8 h-8 rounded-full border border-white/25 hover:border-white/60 hover:bg-white/10 flex items-center justify-center text-white transition-colors cursor-pointer"
                >
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="relative py-16 sm:py-20 lg:py-24 px-5 sm:px-8 lg:px-10 bg-white border-b border-slate-100 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-0 w-[460px] h-[360px] rounded-full bg-[#EA6A12]/[0.05] blur-3xl"
        />
        <div className="relative max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Editorial Column */}
            <motion.div
              className="lg:col-span-6"
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="inline-flex items-center gap-3 mb-4">
                <span className="w-7 h-[1.5px] bg-[#C87433] flex-shrink-0" aria-hidden="true" />
                <span className="text-[11px] sm:text-[11.5px] font-bold uppercase tracking-[0.14em] text-[#9E5B24]">
                  About Koop India
                </span>
              </div>

              <h2 className="text-[30px] sm:text-[36px] lg:text-[40px] font-extrabold leading-[1.12] tracking-[-0.025em] text-[#0B2242]">
                Your Complete{" "}
                <span className="text-[#EA6A12]">Business Growth</span> Partner
              </h2>

              <p className="mt-4 text-[15px] sm:text-[16px] text-[#475569] leading-[1.65] max-w-[540px]">
                Koop India is your one-stop solution to start, manage, and scale with
                confidence. From company registration and legal compliance to websites,
                apps, and digital marketing—whether you&apos;re a startup or an established
                brand, our experts help you move faster.
              </p>

              <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* What We Do Card */}
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                  className="bg-[#FFFCF7] border border-slate-200/80 hover:border-[#EA6A12]/40 rounded-2xl p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(11,34,66,0.06)]"
                >
                  <div className="flex items-center gap-2.5 mb-3.5">
                    <span className="w-8 h-8 rounded-lg bg-[#FFF2E8] flex items-center justify-center text-[#EA6A12] flex-shrink-0">
                      <Briefcase className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
                    </span>
                    <h3 className="text-[14.5px] font-bold text-[#0B2242]">What We Do</h3>
                  </div>
                  <ul className="space-y-2.5 text-[13px] text-[#475569]">
                    {[
                      "Business Registration (GST, Trademark, FSSAI)",
                      "Website, App & E-commerce Development",
                      "Branding & Digital Marketing",
                      "Growth Strategy & Consulting",
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2.5 leading-snug">
                        <span className="mt-0.5 w-4 h-4 rounded-full bg-[#FEF0E4] flex items-center justify-center flex-shrink-0">
                          <Check className="w-2.5 h-2.5 text-[#EA6A12]" strokeWidth={3} aria-hidden="true" />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>

                {/* Why Choose Us Card */}
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="bg-[#FFFCF7] border border-slate-200/80 hover:border-[#EA6A12]/40 rounded-2xl p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(11,34,66,0.06)]"
                >
                  <div className="flex items-center gap-2.5 mb-3.5">
                    <span className="w-8 h-8 rounded-lg bg-[#FFF2E8] flex items-center justify-center text-[#EA6A12] flex-shrink-0">
                      <Target className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
                    </span>
                    <h3 className="text-[14.5px] font-bold text-[#0B2242]">Why Choose Us?</h3>
                  </div>
                  <ul className="space-y-2.5 text-[13px] text-[#475569]">
                    {[
                      "End-to-End Solutions",
                      "Transparent Process & Pricing",
                      "Expert Guidance at Every Step",
                      "Fast & Hassle-Free Delivery",
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2.5 leading-snug">
                        <span className="mt-0.5 w-4 h-4 rounded-full bg-[#FEF0E4] flex items-center justify-center flex-shrink-0">
                          <Check className="w-2.5 h-2.5 text-[#EA6A12]" strokeWidth={3} aria-hidden="true" />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </div>
            </motion.div>

            {/* Right Harmonized Team Visual Card with Floating Badge & Navy Pillar Dock */}
            <motion.div
              className="lg:col-span-6"
              initial={{ opacity: 0, x: 24, scale: 0.98 }}
              whileInView={{ opacity: 1, x: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="relative bg-[#FFFCF7] border border-slate-200/80 rounded-3xl overflow-hidden shadow-[0_18px_50px_rgba(11,34,66,0.09)] group">
                {/* Team Image Frame */}
                <div className="relative bg-gradient-to-tr from-[#FFFCF7] via-[#FFFAF2] to-[#FFF4E8]">
                  <img
                    src="/images/home-about-team.webp?v=1"
                    alt="Koop India business setup, tech and growth advisory team"
                    width={899}
                    height={743}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-auto max-h-[370px] sm:max-h-[410px] object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                  />

                  {/* Subtle Floating Trust Pill */}
                  <motion.div
                    animate={{ y: [0, -5, 0] }}
                    transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute top-3 left-3 sm:top-4 sm:left-4 bg-white/95 backdrop-blur-sm border border-slate-200/80 rounded-full px-3 py-1.5 sm:px-3.5 sm:py-2 shadow-[0_8px_24px_rgba(11,34,66,0.1)] flex items-center gap-2"
                  >
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                    </span>
                    <span className="text-[10.5px] sm:text-[11.5px] font-bold text-[#0B2242] whitespace-nowrap">
                      Pan-India Advisory Team
                    </span>
                  </motion.div>

                  {/* Soft bottom transition into navy dock */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#0B2242]/55 to-transparent"
                  />
                </div>

                {/* Embedded Midnight-Navy Service Pillars + CTA Dock */}
                <div className="bg-[#0B2242] text-white px-4 sm:px-5 pt-4 pb-5 space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      {
                        label: "Business Setup",
                        href: "/documentation-compliance/company-registration-services",
                        Icon: FileCheck2,
                      },
                      {
                        label: "Web, App & CRM",
                        href: "/website-development",
                        Icon: Code2,
                      },
                      {
                        label: "Digital Marketing",
                        href: "/seo-services",
                        Icon: TrendingUp,
                      },
                      {
                        label: "Consulting",
                        href: "/startup-consulting/business",
                        Icon: Compass,
                      },
                    ].map(({ label, href, Icon }) => (
                      <Link
                        key={label}
                        href={href}
                        className="group/chip flex flex-col items-center text-center gap-1.5 rounded-xl bg-white/[0.06] hover:bg-[#EA6A12]/20 border border-white/10 hover:border-[#EA6A12]/50 px-2 py-2.5 transition-all duration-200"
                      >
                        <Icon
                          className="w-4 h-4 text-[#F97316] transition-transform duration-200 group-hover/chip:-translate-y-0.5"
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                        <span className="text-[10.5px] font-semibold text-blue-50/90 group-hover/chip:text-white leading-tight">
                          {label}
                        </span>
                      </Link>
                    ))}
                  </div>

                  <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-[13.5px] font-bold text-white leading-snug">
                        Let&apos;s build your success story.
                      </p>
                      <p className="text-[11.5px] text-slate-300/80 mt-0.5">
                        One team for compliance, tech &amp; growth.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onOpenModal}
                      className="inline-flex items-center justify-center gap-2 bg-[#EA6A12] hover:bg-[#d85c08] text-white font-bold text-[12.5px] px-5 py-2.5 rounded-lg transition-all duration-200 whitespace-nowrap flex-shrink-0 cursor-pointer hover:-translate-y-0.5 shadow-md shadow-orange-500/20"
                    >
                      <span>Get Started</span>
                      <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.4} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ------- Latest Sellers + Search Bar ------- */}
      {/* <HomeLatestSellers /> */}

      <section className="w-full py-22 px-4 md:px-8" style={{ background: "#0F1F3D" }}>
        <div className="max-w-6xl mx-auto">

          {/* Wrapper: cards + connector columns */}
          <div className="hidden lg:grid items-center" style={{ gridTemplateColumns: "1fr 48px 320px 48px 1fr" }}>

            {/* ── LEFT CARD ── */}
            <div className="bg-white rounded-2xl overflow-hidden shadow-2xl flex flex-col" style={{ minHeight: "380px" }}>
              <div className="bg-orange-500 px-5 pt-5 pb-6 flex flex-col gap-3">
                <div className="bg-white rounded-full flex items-center gap-2 px-3 py-2">
                  <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" strokeWidth="2" /><path d="M21 21l-4.35-4.35" strokeWidth="2" strokeLinecap="round" /></svg>
                  <span className="text-gray-400 text-sm">Search Services</span>
                </div>
                <div>
                  <h3 className="text-white font-extrabold text-xl leading-tight">Business Setup</h3>
                  <p className="text-orange-100 text-xs mt-1 leading-snug">All your essential business services<br />under one roof.</p>
                </div>
                <div className="grid grid-cols-4 gap-1 mt-1">
                  {[
                    { icon: "📄", label: "GST\nRegistration" },
                    { icon: "🏢", label: "Company\nRegistration" },
                    { icon: "®️", label: "Trademark\nRegistration" },
                    { icon: "📋", label: "FSSAI\nRegistration" },
                  ].map(({ icon, label }) => (
                    <div key={label} className="flex flex-col items-center text-center gap-1">
                      <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-lg">{icon}</div>
                      <span className="text-white text-[9px] leading-tight whitespace-pre-line">{label}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex-1 bg-white px-5 py-4 flex flex-col justify-between gap-3">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest">Quick Start</p>
                <div className="flex flex-col gap-2">
                  {[
                    { icon: "✅", text: "100% Online Process" },
                    { icon: "⚡", text: "Same Day Registration" },
                    { icon: "🔒", text: "Govt. Certified Experts" },
                  ].map(({ icon, text }) => (
                    <div key={text} className="flex items-center gap-2 bg-orange-50 rounded-lg px-3 py-1.5">
                      <span className="text-sm">{icon}</span>
                      <span className="text-xs font-bold text-gray-700">{text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ── CONNECTOR LEFT → CENTER ── */}
            <div className="flex items-center justify-center w-full h-full">
              <svg width="48" height="16" viewBox="0 0 48 16" preserveAspectRatio="none" className="w-full">
                <line x1="6" y1="8" x2="42" y2="8" stroke="#F97316" strokeWidth="2" strokeDasharray="5 4" />
                <circle cx="6" cy="8" r="5" fill="#F97316" />
                <circle cx="42" cy="8" r="5" fill="#F97316" />
              </svg>
            </div>

            {/* ── CENTER CARD (taller / elevated) ── */}
            <div className="bg-white rounded-2xl overflow-hidden shadow-2xl flex flex-col py-7 px-6" style={{ minHeight: "420px", marginTop: "-20px", marginBottom: "-20px" }}>
              <div className="flex flex-col items-start mb-3">
                <div className="flex items-center mb-1">
                  <span className="text-[26px] font-extrabold tracking-tight">
                    <span className="text-orange-500">koop</span>
                    <span className="text-[#1E3A5F]">india</span>
                    <span className="text-orange-500">.</span>
                  </span>
                </div>
                <p className="text-orange-500 font-bold text-sm tracking-wide">Launch. Scale. Lead.</p>
              </div>
              <div className="flex flex-col gap-1 mt-1">
                {[
                  { icon: "🏛️", color: "#1E3A5F", label: "Business Registration & Compliance" },
                  { icon: "📢", color: "#F97316", label: "Buyering & Digital Marketing" },
                  { icon: "💻", color: "#1E3A5F", label: "Website & Software Development" },
                  { icon: "🧑‍💼", color: "#F97316", label: "Startup & Business Consulting" },
                  { icon: "📈", color: "#1E3A5F", label: "End-to-End Growth Solutions" },
                ].map(({ icon, color, label }) => (
                  <div key={label} className="flex items-center gap-3 py-2.5 px-3 rounded-xl hover:bg-gray-50 transition-colors cursor-default">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 text-base" style={{ background: color }}>
                      {icon}
                    </div>
                    <span className="font-semibold text-[#1E3A5F] text-sm leading-snug">{label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* ── CONNECTOR CENTER → RIGHT ── */}
            <div className="flex items-center justify-center w-full h-full">
              <svg width="48" height="16" viewBox="0 0 48 16" preserveAspectRatio="none" className="w-full">
                <line x1="6" y1="8" x2="42" y2="8" stroke="#F97316" strokeWidth="2" strokeDasharray="5 4" />
                <circle cx="6" cy="8" r="5" fill="#F97316" />
                <circle cx="42" cy="8" r="5" fill="#F97316" />
              </svg>
            </div>

            {/* ── RIGHT CARD ── */}
            <div className="bg-white rounded-2xl overflow-hidden shadow-2xl flex flex-col" style={{ minHeight: "380px" }}>
              <div className="bg-orange-500 px-5 pt-5 pb-4 flex flex-col gap-3 relative overflow-hidden">
                <div className="absolute right-3 top-3 flex flex-col items-end gap-1 opacity-80">
                  <div className="flex gap-1.5">
                    <span className="text-white/70 text-lg">🎯</span>
                    <span className="text-white/70 text-lg">📊</span>
                  </div>
                  <span className="text-3xl">🚀</span>
                  <span className="text-white/60 text-sm">🌐</span>
                </div>
                <div className="bg-white rounded-full flex items-center gap-2 px-3 py-2 w-4/5">
                  <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" strokeWidth="2" /><path d="M21 21l-4.35-4.35" strokeWidth="2" strokeLinecap="round" /></svg>
                  <span className="text-gray-400 text-sm">Search Solutions</span>
                </div>
                <div>
                  <h3 className="text-white font-extrabold text-xl leading-tight">Digital Growth</h3>
                  <p className="text-orange-100 text-xs mt-1 leading-snug w-3/5">Powerful solutions to grow your business online.</p>
                </div>
                <div className="grid grid-cols-4 gap-1 mt-1">
                  {[
                    { icon: "🖥️", label: "Website\nDevelopment" },
                    { icon: "🔍", label: "SEO\nServices" },
                    { icon: "👍", label: "Social Media\nMarketing" },
                    { icon: "⚙️", label: "CRM\nSoftware" },
                  ].map(({ icon, label }) => (
                    <div key={label} className="flex flex-col items-center text-center gap-1">
                      <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-lg">{icon}</div>
                      <span className="text-white text-[9px] leading-tight whitespace-pre-line">{label}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex-1 bg-white px-5 py-4 flex flex-col justify-between gap-3">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest">Results We Deliver</p>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { value: "500+", label: "Websites Built" },
                    { value: "10x", label: "Avg. ROI" },
                    { value: "24/7", label: "Support" },
                  ].map(({ value, label }) => (
                    <div key={label} className="flex flex-col items-center bg-orange-50 rounded-xl py-2 px-1">
                      <span className="text-orange-500 font-extrabold text-base leading-tight">{value}</span>
                      <span className="text-[9px] text-gray-500 font-semibold text-center leading-tight mt-0.5">{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>

          <div className="flex lg:hidden flex-col gap-6">
            <div className="bg-white rounded-2xl overflow-hidden shadow-2xl">
              <div className="bg-orange-500 px-5 pt-5 pb-6 flex flex-col gap-3">
                <div className="bg-white rounded-full flex items-center gap-2 px-3 py-2">
                  <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" strokeWidth="2" /><path d="M21 21l-4.35-4.35" strokeWidth="2" strokeLinecap="round" /></svg>
                  <span className="text-gray-400 text-sm">Search Services</span>
                </div>
                <h3 className="text-white font-extrabold text-xl">Business Setup</h3>
                <p className="text-orange-100 text-xs">All your essential business services under one roof.</p>
                <div className="grid grid-cols-4 gap-1">
                  {[
                    { icon: "📄", label: "GST\nRegistration" },
                    { icon: "🏢", label: "Company\nRegistration" },
                    { icon: "®️", label: "Trademark\nRegistration" },
                    { icon: "📋", label: "FSSAI\nRegistration" },
                  ].map(({ icon, label }) => (
                    <div key={label} className="flex flex-col items-center text-center gap-1">
                      <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-lg">{icon}</div>
                      <span className="text-white text-[9px] leading-tight whitespace-pre-line">{label}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-white px-5 py-4 flex flex-col gap-2">
                <div className="h-2 bg-gray-100 rounded-full w-4/5" />
                <div className="h-2 bg-gray-100 rounded-full w-3/5" />
              </div>
            </div>
            <div className="bg-white rounded-2xl overflow-hidden shadow-2xl px-6 py-7">
              <div className="flex items-center gap-2 mb-1">
                <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
                  <text x="1" y="28" fontSize="27" fontWeight="900" fill="#1E3A5F">k</text>
                  <path d="M17 19 L27 7" stroke="#F97316" strokeWidth="2.5" strokeLinecap="round" />
                  <polygon points="27,7 21,9 26,14" fill="#F97316" />
                </svg>
                <span style={{ fontWeight: 900, fontSize: "20px", color: "#1E3A5F" }}>
                  koopindia<span style={{ color: "#F97316" }}>.</span>
                </span>
              </div>
              <p className="text-orange-500 font-bold text-sm mb-4">Launch. Scale. Lead.</p>
              <div className="flex flex-col gap-1">
                {[
                  { icon: "🏛️", color: "#1E3A5F", label: "Business Registration & Compliance" },
                  { icon: "📢", color: "#F97316", label: "Buyering & Digital Marketing" },
                  { icon: "💻", color: "#1E3A5F", label: "Website & Software Development" },
                  { icon: "🧑‍💼", color: "#F97316", label: "Startup & Business Consulting" },
                  { icon: "📈", color: "#1E3A5F", label: "End-to-End Growth Solutions" },
                ].map(({ icon, color, label }) => (
                  <div key={label} className="flex items-center gap-3 py-2 px-2 rounded-xl">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: color }}>{icon}</div>
                    <span className="font-semibold text-[#1E3A5F] text-sm">{label}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-2xl overflow-hidden shadow-2xl">
              <div className="bg-orange-500 px-5 pt-5 pb-4 flex flex-col gap-3 relative overflow-hidden">
                <div className="absolute right-3 top-3 opacity-70">
                  <span className="text-3xl">🚀</span>
                </div>
                <div className="bg-white rounded-full flex items-center gap-2 px-3 py-2 w-4/5">
                  <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" strokeWidth="2" /><path d="M21 21l-4.35-4.35" strokeWidth="2" strokeLinecap="round" /></svg>
                  <span className="text-gray-400 text-sm">Search Solutions</span>
                </div>
                <h3 className="text-white font-extrabold text-xl">Digital Growth</h3>
                <p className="text-orange-100 text-xs">Powerful solutions to grow your business online.</p>
                <div className="grid grid-cols-4 gap-1">
                  {[
                    { icon: "🖥️", label: "Website\nDevelopment" },
                    { icon: "🔍", label: "SEO\nServices" },
                    { icon: "👍", label: "Social Media\nMarketing" },
                    { icon: "⚙️", label: "CRM\nSoftware" },
                  ].map(({ icon, label }) => (
                    <div key={label} className="flex flex-col items-center text-center gap-1">
                      <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-lg">{icon}</div>
                      <span className="text-white text-[9px] leading-tight whitespace-pre-line">{label}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-white px-5 py-4 flex flex-col gap-2">
                <div className="h-2 bg-gray-100 rounded-full w-4/5" />
                <div className="h-2 bg-gray-100 rounded-full w-3/5" />
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* <HomeLatestBuyers /> */}

      <section id="solution" className="py-16 px-4 md:px-8 scroll-mt-24" style={{ background: "#F8F9FF" }}>
        <div className="max-w-6xl mx-auto">

          <div className="text-center mb-12">
            <span className="inline-block bg-orange-500/10 text-orange-500 font-bold text-xs tracking-widest uppercase px-4 py-1.5 rounded-full border border-orange-500/20 mb-4">
              What We Offer
            </span>
            <h2 className="text-2xl md:text-3xl font-extrabold text-[#141d32] tracking-tight">
              Our Core <span className="text-orange-500">Solutions</span>
            </h2>
            <p className="text-gray-500 mt-3 max-w-xl mx-auto text-sm">
              Everything your business needs to launch, grow and scale — under one roof.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">

            {/* Card 1 — Strategic Business */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-orange-500 rounded-l-2xl" />
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-xl bg-orange-500 flex items-center justify-center text-2xl shadow-md shadow-orange-200 flex-shrink-0">
                  ♟️
                </div>
                <h3 className="text-lg font-bold text-[#141d32] leading-snug">Strategic Business Solutions</h3>
              </div>
              <p className="text-gray-500 text-sm mb-4 leading-relaxed">
                Market insights & strategies designed for sustainable business growth.
              </p>
              <ul className="space-y-2">
                {["Business Consulting", "Market Research & Analysis", "Product & Margin Valuation", "Distribution & Franchise Consultancy"].map(item => (
                  <li key={item} className="flex items-center gap-2 text-sm text-[#141d32]">
                    <span className="w-1.5 h-1.5 rounded-full bg-orange-500 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Card 2 — Creative & Buyering */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-[#141d32] rounded-l-2xl" />
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-xl bg-[#141d32] flex items-center justify-center text-2xl shadow-md shadow-slate-200 flex-shrink-0">
                  💡
                </div>
                <h3 className="text-lg font-bold text-[#141d32] leading-snug">Creative & Buyering Solutions</h3>
              </div>
              <p className="text-gray-500 text-sm mb-4 leading-relaxed">
                Build a strong buyer identity with compelling designs & creative assets.
              </p>
              <ul className="space-y-2">
                {["Logo & Buyer Identity Design", "Product Packaging Design", "Marketing Collaterals", "Social Media Creative Designs"].map(item => (
                  <li key={item} className="flex items-center gap-2 text-sm text-[#141d32]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#141d32] flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Card 3 — Digital Growth */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-[#141d32] rounded-l-2xl" />
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-xl bg-[#141d32] flex items-center justify-center text-2xl shadow-md shadow-slate-200 flex-shrink-0">
                  📈
                </div>
                <h3 className="text-lg font-bold text-[#141d32] leading-snug">Digital Growth Solutions</h3>
              </div>
              <p className="text-gray-500 text-sm mb-4 leading-relaxed">
                Drive performance & generate quality leads with digital marketing.
              </p>
              <ul className="space-y-2">
                {["Social Media Marketing", "Search Engine Optimization (SEO)", "Google & Meta Ads Management", "Website Design & Development"].map(item => (
                  <li key={item} className="flex items-center gap-2 text-sm text-[#141d32]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#141d32] flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Card 4 — Tech & Automation */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-orange-500 rounded-l-2xl" />
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-xl bg-orange-500 flex items-center justify-center text-2xl shadow-md shadow-orange-200 flex-shrink-0">
                  ⚙️
                </div>
                <h3 className="text-lg font-bold text-[#141d32] leading-snug">Tech & Automation Solutions</h3>
              </div>
              <p className="text-gray-500 text-sm mb-4 leading-relaxed">
                Automate workflows & improve efficiency with smart tech solutions.
              </p>
              <ul className="space-y-2">
                {["CRM Software Development", "ERP for Business Automation", "E-commerce Store Setup", "Data Analytics & Reporting Tools"].map(item => (
                  <li key={item} className="flex items-center gap-2 text-sm text-[#141d32]">
                    <span className="w-1.5 h-1.5 rounded-full bg-orange-500 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

          </div>
        </div>
      </section>


      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-6 py-16">
          <h2 className="text-2xl md:text-3xl font-extrabold text-center text-black mb-8">
            OUR SERVICES
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6">
            {services.map((service, index) => (
              <Link
                key={index}
                href={service.link}
                className="
                group
                relative
                rounded-2xl
                bg-white
                overflow-hidden
                transition-all
                duration-300
                hover:-translate-y-1
               shadow-[4px_4px_0px_rgba(255,140,0,0.25)]
               hover:shadow-[8px_8px_0px_rgba(255,140,0,0.35)]"
              >
                <div className="relative w-full h-[160px] sm:h-[170px] md:h-[190px]">
                  <Image
                    src={service.img}
                    alt={service.alt}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 180px"
                    className="object-contain p-4"
                  />
                </div>

                <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition">
                  <span className="bg-[#F97316] text-white text-sm font-semibold px-4 py-2 rounded-md shadow">
                    View Details
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-[#0a1128] overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 mb-12 text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
            What Our Clients Say
          </h2>
          <p className="text-orange-400">
            Success stories from entrepreneurs who built their buyer with us
          </p>
        </div>

        <div className="flex">
          <div className="animate-scroll flex gap-8">
            {allReviews.map((testimonial, index) => (
              <div
                key={index}
                className="w-[350px] bg-white text-gray-800 p-8 rounded-2xl relative pt-16 shadow-2xl flex-shrink-0"
              >
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-white p-2 rounded-full shadow-lg border border-gray-100">
                  <img
                    src="google-image.png"
                    alt="Google"
                    className="w-16 h-16"
                  />
                </div>

                <p className="text-gray-600 mb-8 text-md italic leading-relaxed min-h-[100px]">
                  "{testimonial.content}"
                </p>

                <div className="border-t border-gray-100 pt-6">
                  <div className="flex justify-between items-start">
                    <div className="max-w-[180px]">
                      <div className="font-black text-lg uppercase leading-tight">
                        {testimonial.name}
                      </div>
                      <div className="text-[#F97316] text-xs font-bold uppercase mt-1">
                        {testimonial.role}
                      </div>
                      <div className="text-gray-400 text-[10px] font-semibold mt-1 uppercase">
                        {testimonial.company}
                      </div>
                    </div>

                    <div className="flex space-x-0.5">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star
                          key={i}
                          className="w-4 h-4 text-[#F97316] fill-current"
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div>
        <section className="py-16 px-6 lg:px-8 bg-gradient-to-r from-[#F97316] to-[#e5650d] text-white">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-2xl md:text-3xl font-bold mb-3">
              Ready to Transform Your Business?
            </h2>
            <p className="text-base md:text-lg text-white/90 mb-6">
              Join 100+ successful entrepreneurs who chose Koop India as their
              growth partner. Get started with a free consultation today.
            </p>

            <div className=" sm:flex-row gap-4 justify-center items-center">
              <button
                className="bg-white text-[#F97316] px-8 py-4 rounded-lg font-semibold hover:bg-gray-50 transition-colors cursor-pointer"
                onClick={() => onOpenModal && onOpenModal()}
              >
                Schedule Free Consultation
              </button>
            </div>

            <div className="mt-12 flex justify-center items-center space-x-8 text-sm text-white/80">
              <div className="flex items-center">
                <CheckCircle className="w-4 h-4 mr-2" />
                Free Consultation
              </div>
              <div className="flex items-center">
                <CheckCircle className="w-4 h-4 mr-2" />
                No Hidden Charges
              </div>
              <div className="flex items-center">
                <CheckCircle className="w-4 h-4 mr-2" />
                24/7 Support
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default HeroSection;
