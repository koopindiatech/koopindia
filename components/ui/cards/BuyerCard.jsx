"use client";

import Link from "next/link";
import Image from "next/image";
import { useIsLoggedIn } from "@/app/adminpanel/lib/auth";
import { maskBuyerName, maskTextWithBuyerName } from "@/lib/categoryAccess";

const safeStr = (v) => (typeof v === "string" ? v : v?.name || v?.label || "");

const stripHtml = (raw = "") =>
  String(raw || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;|\u00A0/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const getInvestmentDisplay = (b) => {
  const statInv = Array.isArray(b.stats)
    ? b.stats.find((s) => s?.value && (s.label?.toLowerCase().includes("investment") || s.icon === "💰"))?.value
    : "";
  const raw = b.investment || b.totalInvestmentCapacity || b.investmentCapacity || statInv || b.annualTurnover || "";
  const val = String(raw || "").trim();
  if (!val) return "Negotiable";
  if (/^\d/.test(val) && !val.includes("₹")) return `₹ ${val}`;
  return val;
};

const getExperienceDisplay = (b) => {
  const statExp = Array.isArray(b.stats)
    ? b.stats.find(
        (s) =>
          s?.value &&
          (s.label?.toLowerCase().includes("years") || s.label?.toLowerCase().includes("experience") || s.icon === "⏳")
      )?.value
    : "";
  const explicit = b.experience || b.yearsOfExperience || b.yearsInBusiness || statExp;
  if (explicit && String(explicit).trim()) return String(explicit).trim();

  if (b.estYear) {
    const yr = parseInt(String(b.estYear).trim(), 10);
    const currentYear = new Date().getFullYear();
    if (!Number.isNaN(yr) && yr >= 1900 && yr <= currentYear) {
      const diff = currentYear - yr;
      return diff > 0 ? `${diff} ${diff === 1 ? "year" : "years"}` : "Yes";
    }
  }
  return "Yes";
};

const getDescriptionSnippet = (b, isLoggedIn) => {
  const reqText = Array.isArray(b.requirements)
    ? b.requirements.map(safeStr).filter(Boolean).join(", ")
    : stripHtml(b.requirements || "");
  const catText = Array.isArray(b.productCategories)
    ? b.productCategories.map(safeStr).filter(Boolean).slice(0, 3).join(", ")
    : "";
  const rawAbout = stripHtml(b.about || b.aboutCompany || "");
  const tagline = stripHtml(b.tagline || "");

  let snippet = rawAbout || (typeof b.requirements === "string" ? reqText : "") || tagline;
  if (!snippet) {
    if (catText) {
      snippet = `We are interested in partnering with quality suppliers & manufacturers for ${catText}.`;
    } else if (reqText) {
      snippet = `Looking for reliable business partners & suppliers. Requirements: ${reqText}.`;
    } else {
      const role = b.businessType || "distributorship";
      snippet = `We are interested in ${role.toLowerCase()} opportunities of quality products across ${b.state || "India"}.`;
    }
  }

  return isLoggedIn ? snippet : maskTextWithBuyerName(snippet, b.buyerName || b.companyName || "");
};

export default function BuyerCard({ b }) {
  const isLoggedIn = useIsLoggedIn();
  const rawName = b.buyerName || b.companyName || "Buyer";
  const displayName = isLoggedIn ? rawName : maskBuyerName(rawName);
  const singleInitial = (rawName.trim().replace(/[^a-zA-Z0-9]/g, "").charAt(0) || "B").toUpperCase();
  const showLogo = isLoggedIn && b.logoUrl;
  const categoryLabel = safeStr(b.category) || b.businessType || "Buyer";
  const locationText = [b.city, b.state].filter(Boolean).join(", ") || "India";
  const investmentDisplay = getInvestmentDisplay(b);
  const experienceDisplay = getExperienceDisplay(b);
  const snippet = getDescriptionSnippet(b, isLoggedIn);
  const isVerified = Boolean(b.gstVerified || b.panVerified || b.companyVerified || b.isVerified !== false);

  return (
    <Link
      href={b.slug ? `/buyers/${b.slug}` : "/brand-connect"}
      prefetch={false}
      target="_blank"
      className="flex flex-col bg-white rounded-2xl border border-gray-200/90 p-4 sm:p-[18px] group transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:border-orange-200 h-full"
    >
      {/* Top Row: Circle Avatar + Category Pill & Masked Name + Verified Seal */}
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div
            className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden relative ${
              showLogo ? "bg-white border border-gray-200" : "bg-[#edf6f0] border border-[#dceee2]"
            }`}
          >
            {showLogo ? (
              <Image
                src={b.logoUrl}
                alt={displayName || "Logo"}
                fill
                className="object-contain p-1.5"
                sizes="48px"
                loading="lazy"
                decoding="async"
              />
            ) : (
              <span className="font-bold text-lg text-[#177e48] select-none">{singleInitial}</span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <span className="inline-block max-w-full truncate px-2.5 py-0.5 rounded-full bg-[#fcf2e8] text-[#b96b2b] text-[10px] font-semibold leading-snug mb-1">
              {categoryLabel}
            </span>
            <h3 className="font-extrabold text-gray-900 text-[15px] leading-tight truncate group-hover:text-orange-600 transition-colors">
              {displayName}
            </h3>
          </div>
        </div>

        {isVerified && (
          <span className="flex-shrink-0 mt-0.5" title="Verified Buyer">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M12 1.5l2.39 1.72 2.91-.37 1.24 2.66 2.66 1.24-.37 2.91L22.5 12l-1.72 2.39.37 2.91-2.66 1.24-1.24 2.66-2.91-.37L12 22.5l-2.39-1.72-2.91.37-1.24-2.66-2.66-1.24.37-2.91L1.5 12l1.72-2.39-.37-2.91 2.66-1.24 1.24-2.66 2.91.37L12 1.5z"
                fill="#229A24"
              />
              <path
                d="M8.5 12.2l2.3 2.3 4.8-4.8"
                stroke="#ffffff"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        )}
      </div>

      {/* Location */}
      <div className="mt-2.5 flex items-center gap-1.5 text-[12px] text-gray-700 font-medium">
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-gray-700 flex-shrink-0"
          aria-hidden="true"
        >
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
        <span className="truncate">{locationText}</span>
      </div>

      {/* Investment Capacity & Experience */}
      <div className="mt-3 space-y-1 text-[12px]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-gray-500 font-medium flex-shrink-0">Investment capacity</span>
          <span className="font-bold text-gray-900 text-right truncate">{investmentDisplay}</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-gray-500 font-medium flex-shrink-0">Experience</span>
          <span className="font-bold text-gray-900 text-right truncate">{experienceDisplay}</span>
        </div>
      </div>

      {/* Short Requirement / Description */}
      <p className="mt-3 mb-4 text-[12px] text-gray-500 leading-relaxed line-clamp-2 min-h-[38px]">
        {snippet}
      </p>

      {/* CTA Pill */}
      <div className="mt-auto">
        <span className="w-full py-2.5 px-4 rounded-full bg-[#f0640c] group-hover:bg-[#db5706] text-white font-semibold text-xs sm:text-[13px] flex items-center justify-center gap-1.5 transition-colors shadow-xs">
          <span>Send Proposal</span>
          <span aria-hidden="true">→</span>
        </span>
      </div>
    </Link>
  );
}
