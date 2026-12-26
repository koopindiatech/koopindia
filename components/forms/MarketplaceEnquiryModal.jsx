"use client";

import { useEffect, useState } from "react";
import {
  User,
  Phone,
  Mail,
  Building2,
  AlignLeft,
  Target,
  ChevronDown,
  Send,
  Headphones,
  X,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { addEnquiry } from "@/lib/enquiryService";
import { useSpamShield, HoneypotField } from "@/components/forms/SpamShieldFields";

const USER_ROLE_OPTIONS = [
  "Manufacturer",
  "Brand Owner",
  "Distributor",
  "Whole seller",
  "Trader",
  "Super Stockiest",
  "Retailer / Buyer",
  "Startup / Entrepreneur",
];

const REQUIREMENT_OPTIONS = [
  "Find Distributors",
  "Connect with Buyers",
  "Connect with Sellers / Suppliers",
  "Appoint Channel Partners / Stockists",
  "Bulk / Wholesale Procurement",
  "Expand My Market on Koop India",
];

const INITIAL_FORM = {
  name: "",
  phone: "",
  email: "",
  company: "",
  userRole: "",
  requirement: "",
};

const HIGHLIGHTS = [
  {
    id: "distributors",
    label: "Find\nDistributors",
    icon: (
      <svg viewBox="0 0 36 36" className="w-5 h-5" fill="none" aria-hidden="true">
        <circle cx="11" cy="14" r="3" fill="#0a3366" />
        <path d="M5.5 23.5c0-2.8 2.4-4.8 5.5-4.8s5.5 2 5.5 4.8" fill="#0a3366" />
        <circle cx="25" cy="14" r="3" fill="#0a3366" />
        <path d="M19.5 23.5c0-2.8 2.4-4.8 5.5-4.8s5.5 2 5.5 4.8" fill="#0a3366" />
        <circle cx="18" cy="12" r="3.6" fill="#f97316" />
        <path d="M11.5 25c0-3.3 2.9-5.6 6.5-5.6s6.5 2.3 6.5 5.6H11.5z" fill="#f97316" stroke="#ffffff" strokeWidth="1" />
      </svg>
    ),
  },
  {
    id: "buyers",
    label: "Connect\nwith Buyers",
    icon: (
      <svg viewBox="0 0 36 36" className="w-5 h-5" fill="none" aria-hidden="true">
        <path d="M7 10h3.5l2.6 11.2h12.6l2.4-8.2H11.8" stroke="#0a3366" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M12.3 13h15.2l-2 6.8H13.6L12.3 13z" fill="#f97316" />
        <circle cx="15" cy="25.5" r="2.1" fill="#0a3366" />
        <circle cx="24" cy="25.5" r="2.1" fill="#0a3366" />
      </svg>
    ),
  },
  {
    id: "expand",
    label: "Expand\nYour Market",
    icon: (
      <svg viewBox="0 0 36 36" className="w-5 h-5" fill="none" aria-hidden="true">
        <path d="M5 17l5.2-4.6 5.3 3.2-3.8 5.4L5 17z" fill="#f97316" />
        <path d="M31 17l-5.2-4.6-5.3 3.2 3.8 5.4L31 17z" fill="#0a3366" />
        <path d="M13.5 15.8l4.2-2.7c1-.6 2.3-.5 3.1.3l3.6 3.5c.8.8.8 2 0 2.8l-3.9 3.8c-1.1 1.1-2.8 1.1-4 0l-3.2-3.1" fill="#0a3366" />
        <path d="M11.6 18.8l3.9-3.7c1-.9 2.5-.9 3.4 0l2.1 2c.7.7.7 1.8 0 2.5l-3.6 3.5c-1 .9-2.5.9-3.5 0l-2.3-2.2c-.6-.6-.6-1.5 0-2.1z" fill="#f97316" />
      </svg>
    ),
  },
];

function getLeadSourceFromPath(path) {
  if (!path) return "marketplace_popup";
  if (path === "/sellers" || path.startsWith("/sellers/")) return "sellers_listing_popup";
  if (path === "/buyers" || path.startsWith("/buyers/")) return "buyers_listing_popup";
  if (path === "/brand-connect" || path.startsWith("/brand-connect/")) return "brand_connect_popup";
  if (path === "/marketplace" || path.startsWith("/marketplace/")) return "marketplace_popup";
  return "seller_profile_popup";
}

function HighlightBadge({ item, horizontal = false }) {
  return (
    <div className={`flex flex-col items-center text-center ${horizontal ? "gap-1" : "gap-1"}`}>
      <div
        className={`${
          horizontal ? "w-9 h-9" : "w-10 h-10"
        } rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center shrink-0`}
      >
        {item.icon}
      </div>
      <span
        className={`${
          horizontal ? "text-[9.5px]" : "text-[10.5px]"
        } font-bold text-[#0f172a] leading-[1.15] whitespace-pre-line`}
      >
        {item.label}
      </span>
    </div>
  );
}

function InputFieldShell({ icon: Icon, showPlaceholder, placeholderText, required = true, hasChevron = false, children }) {
  return (
    <div className="relative h-[36px] w-full rounded-[9px] border border-slate-300 bg-white focus-within:border-[#0a3366] focus-within:ring-2 focus-within:ring-[#0a3366]/15 transition-all">
      <Icon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-[15px] h-[15px] text-[#0f172a]/80" />
      {showPlaceholder && (
        <span
          className={`pointer-events-none absolute left-9 top-1/2 -translate-y-1/2 text-[12px] text-slate-600 select-none truncate ${
            hasChevron ? "right-8" : "right-2.5"
          }`}
        >
          {placeholderText} {required && <span className="text-red-500 font-semibold">*</span>}
        </span>
      )}
      {children}
    </div>
  );
}

/**
 * Marketplace & Listings Lead Capture Popup Modal.
 * Saves structured B2B enquiries to both Firestore `enquiries` and `leads` collections.
 */
export default function MarketplaceEnquiryModal({ isOpen, onClose, onSubmitted, pagePath }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const shield = useSpamShield({ requireMath: false });

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errorMsg) setErrorMsg("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = form.name.trim();
    const trimmedEmail = form.email.trim();
    const trimmedCompany = form.company.trim();

    if (!trimmedName || !form.phone.trim() || !trimmedCompany || !form.userRole || !form.requirement) {
      setErrorMsg("Please fill in all required fields marked with *.");
      return;
    }

    const spamCheck = shield.verifyBeforeSubmit(
      {
        name: trimmedName,
        phone: form.phone,
        email: trimmedEmail,
        company: trimmedCompany,
      },
      { minDelayMs: 1200 }
    );
    if (!spamCheck.ok) {
      if (spamCheck.silentDrop) {
        setIsSuccess(true);
        setForm(INITIAL_FORM);
        shield.resetShield();
        setTimeout(() => {
          setIsSuccess(false);
          onClose?.({ submitted: true });
        }, 2200);
        return;
      }
      setErrorMsg(spamCheck.reason);
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");

    try {
      const normalizedPhone = spamCheck.cleanedPhone || form.phone.trim();
      const source = getLeadSourceFromPath(pagePath);
      const targetPath = pagePath || "/brand-connect";

      const enquiryId = await addEnquiry(
        shield.attachMeta({
          name: trimmedName,
          phone: normalizedPhone,
          mobile: normalizedPhone,
          email: spamCheck.cleanedEmail || trimmedEmail,
          company: trimmedCompany,
          natureOfBusiness: form.userRole,
          userRole: form.userRole,
          service: form.requirement,
          category: form.requirement,
          requirements: `${form.userRole} - ${form.requirement} (Page: ${targetPath})`,
          source,
          pagePath: targetPath,
        })
      );

      await addDoc(collection(db, "leads"), {
        enquiryId,
        name: trimmedName,
        displayName: trimmedName,
        phone: normalizedPhone,
        mobile: normalizedPhone,
        displayPhone: normalizedPhone,
        email: trimmedEmail,
        displayEmail: trimmedEmail,
        company: trimmedCompany,
        displayCompany: trimmedCompany,
        natureOfBusiness: form.userRole,
        userRole: form.userRole,
        requirements: form.requirement,
        service: form.requirement,
        category: form.requirement,
        subject: `${form.userRole} - ${form.requirement}`,
        type: "Marketplace Popup",
        source,
        pagePath: targetPath,
        status: "New",
        assignedTo: null,
        createdAt: serverTimestamp(),
        history: [
          {
            action: "Marketplace Popup Lead Submitted",
            byName: trimmedName,
            remark: `Enquiry ID: ${enquiryId} | Role: ${form.userRole} | Requirement: ${form.requirement} | Page: ${targetPath}`,
            timestamp: new Date().toISOString(),
          },
        ],
      });

      if (typeof window !== "undefined" && typeof window.fbq === "function") {
        window.fbq("track", "Lead");
      }

      setIsSuccess(true);
      setForm(INITIAL_FORM);
      shield.resetShield();
      onSubmitted?.();

      setTimeout(() => {
        setIsSuccess(false);
        onClose?.({ submitted: true });
      }, 2200);
    } catch (err) {
      if (shield.isBlockedError(err)) {
        if (err.silentDrop) {
          setIsSuccess(true);
          setForm(INITIAL_FORM);
          shield.resetShield();
          setTimeout(() => {
            setIsSuccess(false);
            onClose?.({ submitted: true });
          }, 2200);
        } else {
          setErrorMsg(err.userMessage);
        }
      } else {
        console.error("Marketplace popup submit error:", err);
        setErrorMsg("Could not submit enquiry right now. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-transparent"
      onClick={() => onClose?.()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="marketplace-popup-heading"
    >
      <div
        className="relative w-full max-w-[560px] max-h-[92vh] overflow-y-auto rounded-[24px] bg-gradient-to-br from-[#e7eef8] via-[#f5f8fd] to-[#fff4ec] shadow-[0_20px_60px_rgba(10,51,102,0.28)] ring-1 ring-slate-300/80"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Decorative background ribbons matching Koop India frame */}
        <svg
          viewBox="0 0 600 180"
          className="pointer-events-none absolute top-0 right-0 w-40 sm:w-48 h-auto text-[#0a3366] z-0"
          fill="currentColor"
          aria-hidden="true"
        >
          <polygon points="180,0 600,0 600,180" />
        </svg>
        <svg
          viewBox="0 0 280 120"
          className="pointer-events-none absolute bottom-0 left-0 w-40 sm:w-48 h-auto z-0"
          aria-hidden="true"
        >
          <path d="M0 0 Q105 80 280 120 L0 120 Z" fill="#0a3366" />
          <path d="M0 0 Q95 62 230 98 Q95 72 0 26 Z" fill="#f97316" />
        </svg>
        <svg
          viewBox="0 0 260 110"
          className="pointer-events-none absolute bottom-0 right-0 w-36 sm:w-44 h-auto z-0"
          aria-hidden="true"
        >
          <path d="M260 0 Q145 78 0 110 L260 110 Z" fill="#f97316" />
        </svg>

        {/* Close / Cancel Button */}
        <button
          type="button"
          onClick={() => onClose?.()}
          aria-label="Close popup"
          className="absolute top-2.5 right-2.5 z-30 w-7 h-7 rounded-full bg-white/95 hover:bg-white text-[#0a3366] hover:text-[#f97316] shadow-md border border-slate-200 flex items-center justify-center cursor-pointer transition-all hover:scale-105"
        >
          <X className="w-4 h-4 stroke-[2.5]" />
        </button>

        {/* Brand Header */}
        <div className="relative z-20 pt-2.5 pb-1.5 px-4 text-center">
          <div className="inline-flex items-start justify-center tracking-tight leading-none">
            <span className="text-[22px] sm:text-[26px] font-black text-[#0a3366] relative">
              <span className="relative inline-block">
                K
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-0.5 bottom-0.5 w-[16px] sm:w-[19px] h-[3px] bg-[#f97316] -rotate-[40deg] rounded-full"
                />
              </span>
              OOP{" "}
              <span className="text-[#ea580c]">INDIA</span>
            </span>
            <span className="text-[10px] font-bold text-[#0f172a] ml-0.5 mt-0.5">&reg;</span>
          </div>
          <div className="mt-0.5 flex items-center justify-center gap-2 text-[#0a3366]">
            <span className="h-[1px] w-6 sm:w-9 bg-[#0a3366]/60" />
            <span className="text-[9.5px] sm:text-[10px] font-semibold tracking-wide">
              Business | Compliance | Growth
            </span>
            <span className="h-[1px] w-6 sm:w-9 bg-[#0a3366]/60" />
          </div>
        </div>

        {/* Sculpted Card + Protruding Left Sidebar */}
        <div className="relative z-20 px-3 sm:px-4 pb-3.5 sm:pb-4">
          <div className="sm:flex sm:items-end sm:justify-center">
            {/* Protruding Left Value-Prop Column (Desktop/Tablet) */}
            <aside
              aria-label="Marketplace highlights"
              className="hidden sm:flex flex-col items-center justify-between w-[106px] shrink-0 bg-white rounded-l-[22px] py-3.5 px-2 shadow-[-10px_8px_24px_rgba(10,51,102,0.10)] h-[282px] mb-2 relative z-10 -mr-4 pr-6"
            >
              {HIGHLIGHTS.map((item) => (
                <HighlightBadge key={item.id} item={item} />
              ))}
            </aside>

            {/* Main White Form Card */}
            <div className="flex-1 bg-white rounded-[22px] shadow-[0_14px_38px_rgba(10,51,102,0.14)] border border-slate-100/80 px-4 sm:px-5 pt-3.5 pb-3 relative z-20">
              {isSuccess ? (
                <div className="py-10 px-4 text-center flex flex-col items-center justify-center">
                  <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-3">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-extrabold text-[#0a3366]">Thank You!</h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1.5 max-w-xs">
                    Your marketplace enquiry has been submitted. Our team will connect with you shortly.
                  </p>
                </div>
              ) : (
                <>
                  {/* Heading & Subtitle */}
                  <div className="text-center">
                    <h2
                      id="marketplace-popup-heading"
                      className="text-[20px] sm:text-[24px] font-black tracking-tight leading-[1.15] text-[#0a3366]"
                    >
                      Let&apos;s Grow{" "}
                      <span className="relative inline-block text-[#f97316]">
                        Together!
                        <svg
                          viewBox="0 0 24 24"
                          className="pointer-events-none absolute -top-2 -right-4 w-4 h-4 text-[#f97316]"
                          fill="none"
                          aria-hidden="true"
                        >
                          <path d="M5 12L9 4M11 14L19 9M12 19L21 18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                        </svg>
                      </span>
                    </h2>
                    <p className="mt-1 text-[11px] sm:text-[12px] text-slate-800 leading-snug max-w-sm mx-auto">
                      Connect with buyers, sellers and distributors through{" "}
                      <strong className="font-bold text-[#0a3366]">KOOP INDIA Brand Connect.</strong>
                    </p>
                  </div>

                  {/* Mobile 3-Highlight Strip */}
                  <div className="sm:hidden grid grid-cols-3 gap-2 mt-2.5 py-1.5 px-2 rounded-xl bg-slate-50 border border-slate-100">
                    {HIGHLIGHTS.map((item) => (
                      <HighlightBadge key={item.id} item={item} horizontal />
                    ))}
                  </div>

                  {/* Enquiry Form */}
                  <form onSubmit={handleSubmit} noValidate className="relative mt-2.5 space-y-2">
                    <HoneypotField value={shield.hpValue} onChange={shield.setHpValue} />
                    <InputFieldShell
                      icon={User}
                      showPlaceholder={!form.name}
                      placeholderText="Your Name"
                    >
                      <input
                        type="text"
                        name="name"
                        value={form.name}
                        onChange={(e) => updateField("name", e.target.value)}
                        aria-label="Your Name"
                        required
                        className="w-full h-full bg-transparent pl-9 pr-3 text-[12.5px] text-slate-900 outline-none"
                      />
                    </InputFieldShell>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <InputFieldShell
                        icon={Phone}
                        showPlaceholder={!form.phone}
                        placeholderText="Mobile Number"
                      >
                        <input
                          type="tel"
                          name="phone"
                          inputMode="numeric"
                          value={form.phone}
                          onChange={(e) => updateField("phone", e.target.value)}
                          aria-label="Mobile Number"
                          required
                          className="w-full h-full bg-transparent pl-9 pr-2.5 text-[12.5px] text-slate-900 outline-none"
                        />
                      </InputFieldShell>

                      <InputFieldShell
                        icon={Mail}
                        showPlaceholder={!form.email}
                        placeholderText="Email (Optional)"
                        required={false}
                      >
                        <input
                          type="email"
                          name="email"
                          value={form.email}
                          onChange={(e) => updateField("email", e.target.value)}
                          aria-label="Email Address"
                          className="w-full h-full bg-transparent pl-9 pr-2.5 text-[12.5px] text-slate-900 outline-none"
                        />
                      </InputFieldShell>
                    </div>

                    <InputFieldShell
                      icon={Building2}
                      showPlaceholder={!form.company}
                      placeholderText="Company / Brand Name"
                    >
                      <input
                        type="text"
                        name="company"
                        value={form.company}
                        onChange={(e) => updateField("company", e.target.value)}
                        aria-label="Company / Brand Name"
                        required
                        className="w-full h-full bg-transparent pl-9 pr-3 text-[12.5px] text-slate-900 outline-none"
                      />
                    </InputFieldShell>

                    <InputFieldShell
                      icon={AlignLeft}
                      showPlaceholder={!form.userRole}
                      placeholderText="You are a"
                      hasChevron
                    >
                      <select
                        name="userRole"
                        value={form.userRole}
                        onChange={(e) => updateField("userRole", e.target.value)}
                        aria-label="You are a"
                        required
                        className={`w-full h-full appearance-none bg-transparent pl-9 pr-9 text-[12.5px] outline-none cursor-pointer ${
                          form.userRole ? "text-slate-900" : "text-transparent"
                        }`}
                      >
                        <option value="" disabled>
                          You are a *
                        </option>
                        {USER_ROLE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt} className="text-slate-900">
                            {opt}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-700" />
                    </InputFieldShell>

                    <InputFieldShell
                      icon={Target}
                      showPlaceholder={!form.requirement}
                      placeholderText="Your Requirement"
                      hasChevron
                    >
                      <select
                        name="requirement"
                        value={form.requirement}
                        onChange={(e) => updateField("requirement", e.target.value)}
                        aria-label="Your Requirement"
                        required
                        className={`w-full h-full appearance-none bg-transparent pl-9 pr-9 text-[12.5px] outline-none cursor-pointer ${
                          form.requirement ? "text-slate-900" : "text-transparent"
                        }`}
                      >
                        <option value="" disabled>
                          Your Requirement *
                        </option>
                        {REQUIREMENT_OPTIONS.map((opt) => (
                          <option key={opt} value={opt} className="text-slate-900">
                            {opt}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-700" />
                    </InputFieldShell>

                    {errorMsg && (
                      <p role="alert" className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-1">
                        {errorMsg}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full h-[38px] mt-1 rounded-full bg-gradient-to-r from-[#fb7110] via-[#f97316] to-[#ea580c] hover:from-[#f97316] hover:to-[#d94a05] text-white font-bold text-[14px] shadow-[0_6px_18px_rgba(249,115,22,0.4)] flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.99] disabled:opacity-65"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Submitting...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4 -rotate-12 fill-current" />
                          <span>Submit Enquiry</span>
                        </>
                      )}
                    </button>
                  </form>

                  {/* Footer Trust Text */}
                  <div className="mt-2 flex items-center justify-center gap-2 text-[11.5px] sm:text-[12px] font-medium text-[#0f172a]">
                    <Headphones className="w-3.5 h-3.5 text-[#0a3366] shrink-0" />
                    <span>Our team will contact you shortly.</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
