"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Menu, X, ChevronDown, ChevronRight,
  Building2, FileCheck, Briefcase, ShoppingCart,
  Globe, MonitorSmartphone, Search, Share2, Palette, PenLine, MapPin,
  TrendingUp, BarChart2, Package, Truck, Network,
} from "lucide-react";
import { useRouter } from "next/navigation";

const Header = ({ onOpenModal }) => {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);

  const navigationItems = [
    { name: "Home", href: "/" },
    { name: "About Us", href: "/aboutus" },
    {
      name: "Startup Services",
      color: "from-orange-500 to-orange-600",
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
      color: "from-orange-500 to-orange-600",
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
      color: "from-orange-500 to-orange-600",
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
      color: "from-orange-500 to-orange-600",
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
    return () => { document.body.style.overflow = "unset"; };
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

  return (
    <>
      <header className="fixed top-0 w-full z-50 bg-white border-b border-slate-200/70 shadow-[0_2px_16px_rgba(11,31,63,0.06)]">
        <div className="flex items-center justify-between gap-2 xl:gap-4 px-4 sm:px-6 lg:px-8 py-2.5">
                    <Link href="/" className="z-[80] flex-shrink-0 inline-block" aria-label="Koop India Home">
            <img
              src="/images/koopindia-logo-header.webp"
              alt="Koop India - Launch. Scale. Lead."
              width={520}
              height={185}
              decoding="async"
              className="w-[125px] sm:w-[148px] h-auto object-contain"
            />
          </Link>

                    <nav className="hidden xl:flex items-center gap-1 text-[14px] font-bold tracking-[-0.01em] text-[#0b1f3f]">
            {navigationItems.map((item) => (
              <div
                key={item.name}
                className="relative"
                onMouseEnter={() => item.dropdown && setOpenDropdown(item.name)}
                onMouseLeave={() => setOpenDropdown(null)}
              >
                {item.dropdown ? (
                  <>
                    <button className={`flex items-center cursor-pointer gap-1.5 px-3.5 py-2 rounded-full transition-all duration-200 whitespace-nowrap font-bold
                      ${openDropdown === item.name ? "bg-orange-50 text-[#F97316]" : "text-[#0b1f3f] hover:bg-orange-50/70 hover:text-[#F97316]"}`}>
                      {item.name}
                      <ChevronDown size={13.5} strokeWidth={2.25} className={`transition-transform duration-200 ${openDropdown === item.name ? "rotate-180 text-[#F97316]" : "text-[#0b1f3f]/45"}`} />
                    </button>

                                        <div className={`absolute top-full left-1/2 -translate-x-1/2 mt-1
                      bg-white rounded-2xl shadow-2xl border border-gray-100/80 transition-all duration-200 overflow-hidden
                      ${openDropdown === item.name ? "opacity-100 visible translate-y-0" : "opacity-0 invisible -translate-y-2"}`}
                      style={{ minWidth: "260px" }}
                    >
                                            <div className={`h-1 w-full bg-gradient-to-r ${item.color}`} />

                                            <div className={`px-4 py-2.5 border-b border-gray-100 ${item.light}`}>
                        <span className={`text-[11px] font-extrabold tracking-widest uppercase ${item.accent}`}>
                          {item.name}
                        </span>
                      </div>

                                            <div className="p-2">
                        {item.dropdown.map((sub) => (
                          <Link
                            key={sub.name}
                            href={sub.href}
                            onClick={() => setOpenDropdown(null)}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] text-[#0b1f3f] font-semibold hover:${item.light} hover:${item.accent} transition-all group`}
                          >
                            <span className={`flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center bg-gradient-to-br ${item.color} text-white shadow-sm`}>
                              {sub.icon}
                            </span>
                            <span className="leading-tight">{sub.name}</span>
                            <ChevronRight size={12} className="ml-auto text-gray-300 group-hover:text-orange-400 transition-colors" />
                          </Link>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <Link
                    href={item.href}
                    className="px-3.5 py-2 rounded-full text-[#0b1f3f] hover:bg-orange-50/70 hover:text-[#F97316] transition-all duration-200 whitespace-nowrap block font-bold"
                  >
                    {item.name}
                  </Link>
                )}
              </div>
            ))}
          </nav>

                    <div className="hidden xl:block flex-shrink-0">
            <button
              onClick={onOpenModal}
              className="bg-gradient-to-r from-[#F97316] to-[#ea580c] hover:from-[#ea580c] hover:to-[#c2410c] text-white cursor-pointer px-6 py-2.5 rounded-full font-bold text-[13.5px] tracking-[0.01em] transition-all duration-200 whitespace-nowrap shadow-[0_6px_18px_rgba(249,115,22,0.28)] hover:shadow-[0_8px_22px_rgba(249,115,22,0.38)] hover:-translate-y-[1px]"
            >
              Free Consultation
            </button>
          </div>

                    <button
            onClick={() => setIsOpen(true)}
            className="xl:hidden p-2 rounded-lg text-[#0b1f3f] hover:bg-orange-50 hover:text-[#F97316] active:bg-orange-100 transition-colors z-[80]"
            aria-label="Open menu"
          >
            <Menu size={26} />
          </button>
        </div>
      </header>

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
                        className="w-full flex justify-between items-center px-5 py-4 text-gray-900 font-bold active:bg-gray-50 transition-colors"
                      >
                        <span className="text-[15px]">{item.name}</span>
                        <ChevronDown
                          size={20}
                          className={`text-gray-500 transition-transform duration-200 ${openDropdown === item.name ? "rotate-180 text-orange-500" : ""}`}
                        />
                      </button>

                      <div className={`overflow-hidden transition-all duration-300 ease-in-out ${openDropdown === item.name ? "max-h-[600px] opacity-100" : "max-h-0 opacity-0"
                        }`}>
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
                      className="w-full flex justify-between items-center px-5 py-4 font-bold active:bg-gray-50 transition-colors text-gray-900"
                    >
                      <span className="text-[15px]">{item.name}</span>
                      <ChevronRight size={20} className="text-gray-400" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>

                    <div className="px-5 py-4 border-t bg-white shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                closeMobileMenu();
                onOpenModal();
              }}
              className="w-full bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-bold py-3.5 rounded-lg shadow-md transition-all active:scale-[0.98]"
            >
              Free Consultation
            </button>
            <p className="text-center text-xs text-gray-400 mt-3">© 2026 KoopIndia</p>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Header;
