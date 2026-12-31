"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Menu, X, ChevronDown, ChevronRight, ArrowRight,
  Building2, FileCheck, Briefcase, ShoppingCart,
  Globe, MonitorSmartphone, Search, Share2, Palette, PenLine, MapPin,
  BarChart2, Package, Truck, Network, Phone, Mail,
} from "lucide-react";
import { useRouter } from "next/navigation";

const TICKER_UPDATES = [
  { label: "Company Registration (Pvt Ltd, LLP & OPC) — Fast Online Filing", href: "/documentation-compliance/company-registration-services", badge: "NEW" },
  { label: "GST Registration & Monthly Return Compliance Across India", href: "/gst-registration", badge: "NEW" },
  { label: "Trademark Filing — Protect Your Brand Name & Logo", href: "/trademark-registration", badge: "NEW" },
  { label: "FSSAI Food License & ISO Certification Consultancy", href: "/iso-certification", badge: "" },
  { label: "Custom Websites, Mobile Apps & Sales CRM Development", href: "/website-development", badge: "NEW" },
];

const Header = ({ onOpenModal }) => {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);

  const navigationItems = [
    { name: "Home", href: "/" },
    { name: "About Us", href: "/aboutus" },
    {
      name: "Startup Services",
      color: "from-orange-500 to-amber-500",
      light: "bg-orange-50",
      accent: "text-orange-600",
      dropdown: [
        { name: "Company Registration", href: "/documentation-compliance/company-registration-services", icon: <Building2 size={15} /> },
        { name: "Startup India Registration", href: "/startup-india-registration", icon: <FileCheck size={15} /> },
        { name: "Business Consulting", href: "/startup-consulting/business", icon: <Briefcase size={15} /> },
        { name: "Seller Onboarding", href: "/seller-onboarding", icon: <ShoppingCart size={15} /> },
      ],
    },
    {
      name: "Licenses & Compliance",
      color: "from-orange-500 to-amber-500",
      light: "bg-orange-50",
      accent: "text-orange-600",
      dropdown: [
        { name: "GST Registration & Filing", href: "/gst-registration", icon: <FileCheck size={15} /> },
        { name: "Trademark Registration", href: "/trademark-registration", icon: <FileCheck size={15} /> },
        { name: "FSSAI License", href: "/documentation-compliance/fssai-license", icon: <FileCheck size={15} /> },
        { name: "ISO Certification", href: "/iso-certification", icon: <FileCheck size={15} /> },
        { name: "Company Accounting", href: "/documentation-compliance/company-accounting", icon: <FileCheck size={15} /> },
        { name: "Tax & Compliance", href: "/documentation-compliance/tax-compliance", icon: <FileCheck size={15} /> },
      ],
    },
    {
      name: "Digital & Technology",
      color: "from-orange-500 to-amber-500",
      light: "bg-orange-50",
      accent: "text-orange-600",
      dropdown: [
        { name: "Website Development", href: "/website-development", icon: <Globe size={15} /> },
        { name: "CRM Development", href: "/crm-development", icon: <MonitorSmartphone size={15} /> },
        { name: "SEO Services", href: "/seo-services", icon: <Search size={15} /> },
        { name: "Social Media Marketing", href: "/social-media-marketing", icon: <Share2 size={15} /> },
        { name: "Logo & Graphic Design", href: "/logo-design", icon: <Palette size={15} /> },
        { name: "Content Writing", href: "/digital-marketing/content-writing", icon: <PenLine size={15} /> },
        { name: "Google My Business", href: "/digital-marketing/gmb", icon: <MapPin size={15} /> },
      ],
    },
    {
      name: "Business Growth",
      color: "from-orange-500 to-amber-500",
      light: "bg-orange-50",
      accent: "text-orange-600",
      dropdown: [
        { name: "Market Research", href: "/startup-consulting/market-analysis", icon: <BarChart2 size={15} /> },
        { name: "Product & Margin Valuation", href: "/startup-consulting/product-valuation", icon: <Package size={15} /> },
        { name: "Appoint Distributors", href: "/appoint-distributors", icon: <Truck size={15} /> },
        { name: "Franchise Consulting", href: "/startup-consulting/franchise-model", icon: <Network size={15} /> },
      ],
    },
    { name: "Contact Us", href: "/contactus" },
  ];

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "unset";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  const handleNavigate = (href) => {
    router.push(href);
    setIsOpen(false);
    setOpenDropdown(null);
  };

  const closeMobileMenu = () => {
    setIsOpen(false);
    setOpenDropdown(null);
  };

  const tickerItems = [...TICKER_UPDATES, ...TICKER_UPDATES];

  return (
    <>
      {/* ── TIER 1: Quiet Cool-Slate Utility Ticker Strip (zero Oreo clash) ── */}
      <div className="w-full bg-[#F1F5F9] border-b border-slate-200/80 text-[#334155] text-[11px] sm:text-[11.5px] relative z-40">
        <div className="max-w-7xl mx-auto flex items-center h-8 sm:h-9 px-3 sm:px-6 lg:px-8 gap-3">
          <span className="flex-shrink-0 inline-flex items-center gap-1.5 bg-[#0F2C59] text-white font-bold uppercase tracking-[0.08em] text-[9.5px] px-2.5 py-1 rounded-full leading-none">
            <span className="w-1.5 h-1.5 rounded-full bg-[#F97316] animate-pulse" aria-hidden="true" />
            Updates
          </span>

          <div className="flex-1 min-w-0 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_28px,black_calc(100%-28px),transparent)]">
            <div className="animate-koop-ticker flex items-center gap-10">
              {tickerItems.map((item, idx) => (
                <Link
                  key={`${item.href}-${idx}`}
                  href={item.href}
                  className="inline-flex items-center gap-2 text-[#0F2C59] hover:text-[#EA6A12] font-bold tracking-[0.005em] whitespace-nowrap transition-colors"
                >
                  {item.badge && (
                    <span className="bg-[#EA6A12] text-white text-[8.5px] font-extrabold px-1.5 py-[2px] rounded-full leading-none tracking-wider shadow-2xs">
                      {item.badge}
                    </span>
                  )}
                  <span>{item.label}</span>
                  <span className="text-[#EA6A12]/70 text-[10px] pl-4" aria-hidden="true">&bull;</span>
                </Link>
              ))}
            </div>
          </div>

          <Link
            href="/contactus"
            className="hidden sm:inline-flex items-center gap-1.5 text-[#334155] hover:text-[#EA6A12] font-semibold flex-shrink-0 pl-3 border-l border-slate-300/80 transition-colors"
          >
            <MapPin size={12} className="text-[#EA6A12]" aria-hidden="true" />
            <span>Contact</span>
          </Link>
        </div>
      </div>

      {/* ── TIER 2: Airy Pure-White Logo, Concierge Info & Primary CTA ── */}
      <header className="w-full bg-white sticky xl:static top-0 z-50 xl:z-40 border-b border-slate-200/70 xl:border-b-0 shadow-[0_2px_12px_rgba(11,34,66,0.05)] xl:shadow-none">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 py-2.5 sm:py-3">
          <Link href="/" className="flex-shrink-0 inline-block" aria-label="Koop India Home">
            <img
              src="/images/koopindia-logo-header.webp"
              alt="Koop India - Launch. Scale. Lead."
              width={520}
              height={185}
              decoding="async"
              className="w-[126px] sm:w-[154px] h-auto object-contain"
            />
          </Link>

          {/* Desktop Contact Details + Saffron Pill CTA */}
          <div className="hidden xl:flex items-center gap-6">
            <a
              href="tel:+919599826131"
              className="group flex items-center gap-2.5 px-3 py-1.5 rounded-xl hover:bg-slate-50 transition-colors"
            >
              <span className="w-9 h-9 rounded-xl bg-slate-100 group-hover:bg-[#FFF2E8] border border-slate-200/70 group-hover:border-orange-200/80 flex items-center justify-center text-[#0B2242] group-hover:text-[#EA6A12] transition-colors flex-shrink-0">
                <Phone size={15} strokeWidth={2.1} aria-hidden="true" />
              </span>
              <div>
                <p className="text-[10.5px] font-medium text-[#64748B] leading-none">
                  Call Our Team
                </p>
                <p className="text-[13.5px] font-bold text-[#0B2242] group-hover:text-[#EA6A12] transition-colors mt-1 leading-none">
                  +91 95998 26131
                </p>
              </div>
            </a>

            <div className="h-7 w-px bg-slate-200/80" aria-hidden="true" />

            <a
              href="mailto:koopindiadl@gmail.com"
              className="group flex items-center gap-2.5 px-3 py-1.5 rounded-xl hover:bg-slate-50 transition-colors"
            >
              <span className="w-9 h-9 rounded-xl bg-slate-100 group-hover:bg-[#FFF2E8] border border-slate-200/70 group-hover:border-orange-200/80 flex items-center justify-center text-[#0B2242] group-hover:text-[#EA6A12] transition-colors flex-shrink-0">
                <Mail size={15} strokeWidth={2.1} aria-hidden="true" />
              </span>
              <div>
                <p className="text-[10.5px] font-medium text-[#64748B] leading-none">
                  Email Us
                </p>
                <p className="text-[13.5px] font-bold text-[#0B2242] group-hover:text-[#EA6A12] transition-colors mt-1 leading-none">
                  koopindiadl@gmail.com
                </p>
              </div>
            </a>

            <button
              type="button"
              onClick={onOpenModal}
              className="ml-1 inline-flex items-center gap-2 bg-gradient-to-r from-[#EA6A12] to-[#F97316] hover:from-[#d85c08] hover:to-[#ea580c] text-white cursor-pointer px-5 py-2.5 rounded-full font-bold text-[13px] tracking-[0.01em] transition-all duration-200 whitespace-nowrap shadow-[0_6px_18px_rgba(234,106,18,0.28)] hover:shadow-[0_8px_22px_rgba(234,106,18,0.38)] hover:-translate-y-[1px]"
            >
              <span>Free Consultation</span>
              <ArrowRight size={14} strokeWidth={2.4} aria-hidden="true" />
            </button>
          </div>

          {/* Mobile Hamburger Trigger */}
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="xl:hidden p-2 rounded-lg text-[#0B2242] hover:bg-orange-50 hover:text-[#EA6A12] active:bg-orange-100 transition-colors"
            aria-label="Open menu"
          >
            <Menu size={25} />
          </button>
        </div>
      </header>

      {/* ── TIER 3: Rich Royal-Blue Sticky Navigation Bar (Desktop xl+) ── */}
      <nav
        aria-label="Main navigation"
        className="hidden xl:block sticky top-0 z-50 w-full bg-gradient-to-r from-[#0F2C59] via-[#17417D] to-[#0F2C59] text-white border-t border-white/10 shadow-[0_8px_24px_rgba(15,44,89,0.2)]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            {navigationItems.map((item) => {
              const isOpenItem = openDropdown === item.name;
              return (
                <div
                  key={item.name}
                  className="relative h-12 flex items-center"
                  onMouseEnter={() => item.dropdown && setOpenDropdown(item.name)}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  {item.dropdown ? (
                    <>
                      <button
                        type="button"
                        className={`relative flex items-center cursor-pointer gap-1.5 px-3.5 py-1.5 rounded-full text-[13.5px] font-bold tracking-[-0.01em] transition-all duration-200 whitespace-nowrap ${
                          isOpenItem
                            ? "bg-white text-[#0F2C59] shadow-md"
                            : "text-white/95 hover:bg-white/15 hover:text-white"
                        }`}
                      >
                        <span>{item.name}</span>
                        <ChevronDown
                          size={13.5}
                          strokeWidth={2.4}
                          className={`transition-transform duration-200 ${
                            isOpenItem ? "rotate-180 text-[#EA6A12]" : "text-blue-100/70"
                          }`}
                        />
                      </button>

                      <div
                        className={`absolute top-full left-0 pt-1.5 transition-all duration-200 ${
                          isOpenItem
                            ? "opacity-100 visible translate-y-0"
                            : "opacity-0 invisible -translate-y-2 pointer-events-none"
                        }`}
                        style={{ minWidth: "268px" }}
                      >
                        <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden">
                          <div className={`h-1 w-full bg-gradient-to-r ${item.color}`} />
                          <div className={`px-4 py-2.5 border-b border-gray-100 ${item.light}`}>
                            <span className={`text-[10.5px] font-extrabold tracking-widest uppercase ${item.accent}`}>
                              {item.name}
                            </span>
                          </div>
                          <div className="p-2">
                            {item.dropdown.map((sub) => (
                              <Link
                                key={sub.name}
                                href={sub.href}
                                onClick={() => setOpenDropdown(null)}
                                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] text-[#0B2242] font-semibold hover:${item.light} hover:${item.accent} transition-all group`}
                              >
                                <span className={`flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center bg-gradient-to-br ${item.color} text-white shadow-sm`}>
                                  {sub.icon}
                                </span>
                                <span className="leading-tight">{sub.name}</span>
                                <ChevronRight size={12} className="ml-auto text-gray-300 group-hover:text-orange-500 transition-colors" />
                              </Link>
                            ))}
                          </div>
                        </div>
                      </div>
                    </>
                  ) : (
                    <Link
                      href={item.href}
                      className="px-3.5 py-1.5 rounded-full text-[13.5px] font-bold tracking-[-0.01em] text-white/95 hover:bg-white/15 hover:text-white transition-all duration-200 whitespace-nowrap"
                    >
                      {item.name}
                    </Link>
                  )}
                </div>
              );
            })}
          </div>

          <span className="text-[11px] font-semibold text-[#FDBA74] tracking-wide whitespace-nowrap">
            Launch &bull; Comply &bull; Scale
          </span>
        </div>
      </nav>

      {/* ===== MOBILE OVERLAY ===== */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-[100] xl:hidden"
          onClick={closeMobileMenu}
        />
      )}

      {/* ===== MOBILE SIDEBAR ===== */}
      <aside
        className={`fixed top-0 left-0 h-full w-[85%] max-w-[360px] bg-white z-[110] xl:hidden
        shadow-2xl transform transition-transform duration-300 ease-out
        ${isOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex items-center justify-between px-5 py-3 border-b bg-gradient-to-r from-orange-50 to-white">
          <Link href="/" onClick={closeMobileMenu} className="inline-block" aria-label="Koop India Home">
            <img
              src="/images/koopindia-logo-header.webp"
              alt="Koop India - Launch. Scale. Lead."
              width={520}
              height={185}
              decoding="async"
              className="w-[138px] h-auto object-contain"
            />
          </Link>
          <button
            type="button"
            onClick={closeMobileMenu}
            className="p-2 rounded-full hover:bg-gray-100 active:bg-gray-200 transition-colors"
            aria-label="Close menu"
          >
            <X size={24} />
          </button>
        </div>

        <div className="flex flex-col h-[calc(100%-65px)]">
          <div className="flex-1 overflow-y-auto overscroll-contain">
            <ul className="py-2">
              {navigationItems.map((item) => (
                <li key={item.name} className="border-b border-gray-100 last:border-b-0">
                  {item.dropdown ? (
                    <>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenDropdown(openDropdown === item.name ? null : item.name);
                        }}
                        className="w-full flex justify-between items-center px-5 py-4 text-[#0B2242] font-bold active:bg-gray-50 transition-colors"
                      >
                        <span className="text-[15px]">{item.name}</span>
                        <ChevronDown
                          size={20}
                          className={`text-gray-500 transition-transform duration-200 ${openDropdown === item.name ? "rotate-180 text-[#EA6A12]" : ""}`}
                        />
                      </button>

                      <div
                        className={`overflow-hidden transition-all duration-300 ease-in-out ${
                          openDropdown === item.name ? "max-h-[600px] opacity-100" : "max-h-0 opacity-0"
                        }`}
                      >
                        <div className={`h-0.5 mx-4 bg-gradient-to-r ${item.color} rounded-full mb-1`} />
                        <div className="py-1 px-3">
                          {item.dropdown.map((sub) => (
                            <button
                              key={sub.name}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleNavigate(sub.href);
                              }}
                              className="flex items-center gap-3 w-full text-left px-3 py-3 my-0.5 text-[13.5px] text-gray-800 font-bold hover:bg-orange-50 hover:text-orange-600 rounded-xl transition-all active:scale-[0.98]"
                            >
                              <span className={`flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center bg-gradient-to-br ${item.color} text-white shadow-sm`}>
                                {sub.icon}
                              </span>
                              {sub.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleNavigate(item.href);
                      }}
                      className="w-full flex justify-between items-center px-5 py-4 font-bold active:bg-gray-50 transition-colors text-[#0B2242]"
                    >
                      <span className="text-[15px]">{item.name}</span>
                      <ChevronRight size={20} className="text-gray-400" />
                    </button>
                  )}
                </li>
              ))}
            </ul>

            <div className="mx-4 my-3 p-3.5 rounded-2xl bg-[#FFFCF7] border border-slate-200/80 space-y-2 text-xs">
              <a href="tel:+919599826131" className="flex items-center gap-2 font-bold text-[#0B2242]">
                <Phone size={14} className="text-[#EA6A12]" />
                <span>+91 95998 26131</span>
              </a>
              <a href="mailto:koopindiadl@gmail.com" className="flex items-center gap-2 font-semibold text-[#475569]">
                <Mail size={14} className="text-[#EA6A12]" />
                <span>koopindiadl@gmail.com</span>
              </a>
            </div>
          </div>

          <div className="px-5 py-4 border-t bg-white shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                closeMobileMenu();
                onOpenModal();
              }}
              className="w-full bg-gradient-to-r from-[#EA6A12] to-[#F97316] hover:from-[#d85c08] hover:to-[#ea580c] text-white font-bold py-3.5 rounded-full shadow-md transition-all active:scale-[0.98]"
            >
              Free Consultation
            </button>
            <p className="text-center text-xs text-gray-400 mt-3">&copy; 2026 Koop India</p>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Header;
