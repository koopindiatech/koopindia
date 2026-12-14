"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Building2,
  ShieldCheck,
  Clock,
  FileText,
  Award,
  PhoneCall,
  MapPin,
  Check,
  Send,
  Scale,
  Search,
  Zap,
  Shield,
} from "lucide-react";
import { TRADEMARK_CITIES_LIST } from "@/lib/trademarkRegistrationCities";
import { submitCityServiceLead } from "@/lib/cityLeadSubmit";
import { useSpamShield, HoneypotField, HumanMathCheck } from "@/components/forms/SpamShieldFields";
import {
  CityFaqSection,
  CityCrossLinkGrid,
  CityMidCallbackSection,
  CityLeadModalAndStickyBar,
} from "@/components/services/CityServiceSharedUI";

const TM_TYPES = [
  "Word Mark (Brand Name)",
  "Device Mark (Logo Design)",
  "Composite (Name + Logo)",
  "Objection Reply / Renewal",
];

export default function TrademarkRegistrationCityClient({ city }) {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    tmType: TM_TYPES[0],
    city: city.name,
    message: "",
  });
  const [midForm, setMidForm] = useState({
    name: "",
    phone: "",
    tmType: TM_TYPES[0],
  });
  const [modalForm, setModalForm] = useState({
    name: "",
    phone: "",
    email: "",
    tmType: TM_TYPES[0],
  });

  const [submitting, setSubmitting] = useState(false);
  const [midSubmitting, setMidSubmitting] = useState(false);
  const [modalSubmitting, setModalSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [midSubmitted, setMidSubmitted] = useState(false);
  const [modalSubmitted, setModalSubmitted] = useState(false);
  const [quickModalOpen, setQuickModalOpen] = useState(false);
  const [enquiryId, setEnquiryId] = useState("");
  const [activeTab, setActiveTab] = useState("individual");

  const heroShield = useSpamShield({ requireMath: true });
  const midShield = useSpamShield({ requireMath: true });
  const modalShield = useSpamShield({ requireMath: true });

  const sendLead = (payload, shield, selectedType) =>
    submitCityServiceLead({
      payload,
      shield,
      city,
      serviceName: "Trademark Registration",
      categoryName: "Trademark Registration",
      selectedType,
      sourcePrefix: "trademark_registration",
      companyLabel: `${payload.name} (${selectedType})`,
      defaultNote: "Quick Trademark Search Lead",
    });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) {
      alert("Please provide your name and mobile number.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await sendLead(formData, heroShield, formData.tmType);
      if (!res) return;
      setEnquiryId(res.id);
      setSubmitted(true);
      heroShield.resetShield();
    } catch (err) {
      console.error("Error submitting Trademark lead:", err);
      alert(err?.userMessage || "Something went wrong. Please call or WhatsApp us directly.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleMidSubmit = async (e) => {
    e.preventDefault();
    if (!midForm.name || !midForm.phone) {
      alert("Please provide your name and mobile number.");
      return;
    }
    setMidSubmitting(true);
    try {
      const res = await sendLead(
        { ...midForm, city: city.name, email: "", message: "Mid-page quick TM search callback" },
        midShield,
        midForm.tmType
      );
      if (!res) return;
      setEnquiryId(res.id);
      setMidSubmitted(true);
      midShield.resetShield();
    } catch (err) {
      console.error("Error submitting mid Trademark lead:", err);
      alert(err?.userMessage || "Something went wrong. Please call or WhatsApp us directly.");
    } finally {
      setMidSubmitting(false);
    }
  };

  const openLeadModal = (selectedType = TM_TYPES[0]) => {
    setModalForm((prev) => ({ ...prev, tmType: selectedType }));
    setFormData((prev) => ({ ...prev, tmType: selectedType }));
    setModalSubmitted(false);
    modalShield.resetShield();
    setQuickModalOpen(true);
  };

  const handleModalSubmit = async (e) => {
    e.preventDefault();
    if (!modalForm.name || !modalForm.phone) {
      alert("Please provide your name and mobile number.");
      return;
    }
    setModalSubmitting(true);
    try {
      const res = await sendLead(
        { ...modalForm, city: city.name, message: `Modal TM CTA (${modalForm.tmType})` },
        modalShield,
        modalForm.tmType
      );
      if (!res) return;
      setEnquiryId(res.id);
      setModalSubmitted(true);
      modalShield.resetShield();
    } catch (err) {
      console.error("Error submitting modal Trademark lead:", err);
      alert(err?.userMessage || "Something went wrong. Please call us directly.");
    } finally {
      setModalSubmitting(false);
    }
  };

  const otherCities = TRADEMARK_CITIES_LIST.filter((c) => c.slug !== city.slug);

  return (
    <div className="bg-white text-slate-800 antialiased font-sans pb-20 md:pb-0">
      {/* ── HERO SECTION ── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0A3366] text-white pt-24 pb-16 md:pt-28 md:pb-24">
        <div className="absolute top-0 right-0 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
            <Link href="/" className="hover:text-orange-400 transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link href="/trademark-registration" className="hover:text-orange-400 transition-colors">
              Trademark Registration India
            </Link>
            <span>/</span>
            <span className="text-orange-300 font-semibold">
              Trademark Registration in {city.name}
            </span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 bg-orange-500/20 border border-orange-400/30 text-orange-300 text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-full">
                <MapPin className="w-3.5 h-3.5 text-orange-400" />
                <span>
                  {city.name}, {city.state} &bull; {city.registry.name}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight leading-[1.15] text-white">
                Online Trademark Registration in{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-amber-300">
                  {city.name}
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
                {city.heroLead}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs font-semibold text-slate-200">
                  <Search className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>Free Brand Search</span>
                </div>
                <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs font-semibold text-slate-200">
                  <Clock className="w-4 h-4 text-orange-400 flex-shrink-0" />
                  <span>Use ™ Same Day</span>
                </div>
                <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs font-semibold text-slate-200 col-span-2 sm:col-span-1">
                  <Award className="w-4 h-4 text-amber-400 flex-shrink-0" />
                  <span>All 45 NICE Classes</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => openLeadModal(TM_TYPES[0])}
                  className="inline-flex items-center gap-2.5 bg-[#F97316] hover:bg-orange-600 text-white font-extrabold text-sm px-6 py-3 rounded-xl transition-all shadow-lg shadow-orange-500/30 hover:scale-105 cursor-pointer"
                >
                  <Zap className="w-4 h-4" />
                  <span>Start Free Brand Search ➔</span>
                </button>
                <a
                  href="tel:+919599826131"
                  className="inline-flex items-center gap-2.5 bg-white/10 hover:bg-white/20 text-white font-bold text-sm px-5 py-3 rounded-xl border border-white/20 transition-all hover:scale-105"
                >
                  <PhoneCall className="w-4 h-4 text-orange-400" />
                  <span>Call +91-9599826131</span>
                </a>
              </div>
            </div>

            {/* Embedded Lead Capture Card */}
            <div className="lg:col-span-5" id="hero-lead-form">
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-100 text-slate-900 relative">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                  <div>
                    <p className="text-lg font-black text-[#0F172A] tracking-tight">
                      Protect Your Brand in {city.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      Complimentary IP India Conflict Check &bull; 24-Hr Filing
                    </p>
                  </div>
                  <span className="bg-emerald-50 text-emerald-700 text-[10px] font-black uppercase px-2.5 py-1 rounded-full border border-emerald-200 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                    Online
                  </span>
                </div>

                {submitted ? (
                  <div className="py-10 text-center space-y-4">
                    <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                      <Check className="w-8 h-8 stroke-[3]" />
                    </div>
                    <h4 className="text-xl font-black text-slate-900">Enquiry Received!</h4>
                    <p className="text-xs text-slate-600 max-w-xs mx-auto">
                      Thank you! Reference ID: <strong className="text-orange-600">{enquiryId}</strong>. Our trademark attorney for {city.name} will call you shortly.
                    </p>
                    <a
                      href="tel:+919599826131"
                      className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md transition-all"
                    >
                      <PhoneCall className="w-4 h-4 text-orange-400" />
                      <span>Urgent Search? Call +91-9599826131</span>
                    </a>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-3.5 relative">
                    <HoneypotField value={heroShield.hpValue} onChange={heroShield.setHpValue} />
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Your Name / Brand Name <span className="text-orange-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Enter name or brand to protect"
                        className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-orange-500 focus:bg-white transition-all text-slate-800 placeholder:text-slate-400"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Mobile / WhatsApp <span className="text-orange-500">*</span>
                        </label>
                        <input
                          type="tel"
                          required
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          placeholder="+91 9876543210"
                          className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-orange-500 focus:bg-white transition-all text-slate-800 placeholder:text-slate-400"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Business Email
                        </label>
                        <input
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="founder@brand.com"
                          className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-orange-500 focus:bg-white transition-all text-slate-800 placeholder:text-slate-400"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Select Trademark Filing Type
                      </label>
                      <div className="grid grid-cols-2 gap-1.5">
                        {TM_TYPES.map((t) => (
                          <button
                            type="button"
                            key={t}
                            onClick={() => setFormData({ ...formData, tmType: t })}
                            className={`text-[11px] font-bold py-2 px-2 rounded-xl border text-center transition-all cursor-pointer ${
                              formData.tmType === t
                                ? "bg-orange-50 border-orange-500 text-orange-700 font-extrabold shadow-2xs"
                                : "bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300"
                            }`}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        City / Location
                      </label>
                      <input
                        type="text"
                        value={formData.city}
                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                        className="w-full text-xs px-3.5 py-2 bg-slate-100 border border-slate-200 rounded-xl outline-none text-slate-800 font-semibold"
                      />
                    </div>

                    <HumanMathCheck shield={heroShield} compact />

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full bg-[#F97316] hover:bg-orange-600 disabled:opacity-60 text-white font-extrabold text-sm py-3 rounded-xl transition-all shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>{submitting ? "Submitting Request..." : "Check Brand Availability Free"}</span>
                    </button>

                    <p className="text-[10px] text-center text-slate-400 pt-1">
                      🔒 100% Confidential &bull; Complimentary Class &amp; Similarity Audit
                    </p>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── LOCAL IP REGISTRY & BRAND ECOSYSTEM ── */}
      <section className="py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-7 space-y-4">
              <span className="text-xs font-extrabold text-orange-600 uppercase tracking-widest bg-orange-100/60 px-3 py-1 rounded-full">
                IP India Registry &bull; {city.name}
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Trademark Registration Consultant in {city.name}, {city.state}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{city.overview}</p>
              <p className="text-sm text-slate-600 leading-relaxed">{city.legalFramework.localInsight}</p>
              <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-2">
                <div className="text-xs font-bold text-slate-800 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-orange-500" />
                  <span>Jurisdiction: {city.registry.name}</span>
                </div>
                <p className="text-xs text-slate-500 pl-6">
                  {city.registry.officeLocation} &bull; Covers {city.registry.jurisdictionStates} &bull; PIN Codes:{" "}
                  {city.pincodes}
                </p>
              </div>
            </div>

            <div className="md:col-span-5 space-y-4">
              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
                <h3 className="text-xs font-black uppercase text-slate-400 tracking-wider mb-3">
                  Major Brand &amp; Startup Hubs in {city.name}
                </h3>
                <ul className="space-y-2 text-xs font-semibold text-slate-700">
                  {city.keyHubs.map((hub, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                      <span>{hub}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
                <h3 className="text-xs font-black uppercase text-slate-400 tracking-wider mb-3">
                  Top Filed NICE Trademark Classes in {city.name}
                </h3>
                <ul className="space-y-1.5 text-[11px] font-medium text-slate-700">
                  {city.priorityClasses.map((cls, i) => (
                    <li key={i} className="bg-slate-100 px-2.5 py-1.5 rounded-lg">
                      {cls}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── LEGAL PROSECUTION & CONFLICT CLEARANCE RULES ── */}
      <section className="py-16 bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-3xl mx-auto text-center mb-10 space-y-2">
            <span className="text-xs font-extrabold text-orange-600 uppercase tracking-widest bg-orange-100/60 px-3 py-1 rounded-full">
              IP India Strategy
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Search Clearance, User Affidavits &amp; Examination Defense in {city.name}
            </h2>
            <p className="text-sm text-slate-600">
              How Koop India attorneys minimize Section 9/11 trademark objections and accelerate journal publication.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-2">
              <div className="flex items-center gap-2 text-orange-600 font-black text-sm">
                <Search className="w-4 h-4" />
                <h3>Pre-Filing Similarity Audit</h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{city.legalFramework.searchRule}</p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-2">
              <div className="flex items-center gap-2 text-orange-600 font-black text-sm">
                <FileText className="w-4 h-4" />
                <h3>Prior-Use User Affidavit</h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{city.legalFramework.affidavitRule}</p>
            </div>

            <div className="bg-orange-50/70 border border-orange-200 rounded-2xl p-5 space-y-2">
              <div className="flex items-center gap-2 text-orange-600 font-black text-sm">
                <Scale className="w-4 h-4" />
                <h3>Registry Examination Support</h3>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">{city.legalFramework.prosecutionRule}</p>
              <div className="pt-2 flex flex-wrap gap-2 text-[11px] font-bold border-t border-orange-200/70">
                <Link href={`/company-registration/${city.slug}`} prefetch={false} className="text-orange-600 hover:underline">
                  Company Reg in {city.name} →
                </Link>
                <span className="text-slate-300">|</span>
                <Link href={`/gst-registration/${city.slug}`} prefetch={false} className="text-orange-600 hover:underline">
                  GST in {city.name} →
                </Link>
                <span className="text-slate-300">|</span>
                <Link href={`/fssai-registration/${city.slug}`} prefetch={false} className="text-orange-600 hover:underline">
                  FSSAI in {city.name} →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CITY BRAND PLAYBOOK & EXAMINER SCRUTINY CHECKLIST ── */}
      <section className="py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
          <div>
            <div className="max-w-3xl mb-8 space-y-2">
              <span className="text-xs font-extrabold text-orange-600 uppercase tracking-widest bg-orange-100/60 px-3 py-1 rounded-full">
                {city.name} Brand Protection Guide
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Recommended Trademark Filings by Sector in {city.name}
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {city.localPlaybook.map((item, idx) => (
                <div key={idx} className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between shadow-xs">
                  <div className="space-y-2">
                    <span className="inline-block text-[11px] font-bold text-orange-700 bg-orange-50 px-2.5 py-0.5 rounded-full border border-orange-200">
                      {item.recommendation}
                    </span>
                    <h3 className="text-sm font-black text-slate-900">{item.sector}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{item.rationale}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openLeadModal(TM_TYPES[idx] || TM_TYPES[0])}
                    className="mt-4 text-left text-xs font-bold text-orange-600 hover:text-orange-700 cursor-pointer"
                  >
                    Check {city.name} Availability →
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
            <h3 className="text-base font-black text-slate-900">
              {city.registry.name}: Key Examination &amp; Filing Guidelines
            </h3>
            <ul className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {city.scrutinyNotes.map((note, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-xs text-slate-600 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-100"
                >
                  <ShieldCheck className="w-4 h-4 text-orange-500 flex-shrink-0 mt-0.5" />
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ── COMPLETE TRADEMARK SERVICE SCOPE (ZERO PRICING) ── */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
            <span className="text-xs font-extrabold text-orange-600 uppercase tracking-widest bg-orange-100/60 px-3 py-1 rounded-full">
              Complete IP Lifecycle
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Trademark &amp; Brand Protection Services in {city.name}
            </h2>
            <p className="text-sm text-slate-600">
              Attorney-handled trademark search, digital Form TM-A filing, legal objection defense, and 10-year renewal monitoring.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7 max-w-6xl mx-auto">
            <div className="bg-slate-50 rounded-3xl p-6 sm:p-8 border border-slate-200 flex flex-col shadow-xs">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">
                Word Mark Protection
              </span>
              <h3 className="text-xl font-black text-slate-900 mb-2">Brand Name &amp; Slogan Filing</h3>
              <p className="text-xs text-slate-500 mb-5 leading-relaxed">
                Safeguards your spoken and written brand title across all font styles, digital domains, and marketing taglines nationwide.
              </p>
              <ul className="space-y-2.5 text-xs text-slate-600 mb-7 flex-1">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>Full Phonetic &amp; Visual Conflict Report</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>Right NICE Class Specification (1–45)</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>24-Hr Form TM-A Filing &amp; ™ Rights</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>Prior-Use User Affidavit Drafting</span>
                </li>
              </ul>
              <button
                type="button"
                onClick={() => openLeadModal(TM_TYPES[0])}
                className="w-full text-center bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-3 rounded-xl transition-all cursor-pointer"
              >
                Register Word Mark
              </button>
            </div>

            <div className="bg-[#0F172A] text-white rounded-3xl p-6 sm:p-8 border-2 border-orange-500 flex flex-col shadow-2xl relative md:-translate-y-2">
              <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-orange-500 text-white text-[10px] font-black uppercase px-4 py-1 rounded-full shadow-md">
                Best for Startups &amp; D2C
              </span>
              <span className="text-xs font-bold text-orange-400 uppercase tracking-widest mb-2 mt-2">
                Full Visual &amp; Name IP
              </span>
              <h3 className="text-2xl font-black text-white mb-2">Logo &amp; Multi-Class Protection</h3>
              <p className="text-xs text-slate-300 mb-5 leading-relaxed">
                Complete brand defense for {city.name} consumer products, apps, and franchise businesses scaling across retail and marketplaces.
              </p>
              <ul className="space-y-2.5 text-xs text-slate-200 mb-7 flex-1">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-orange-400 flex-shrink-0" />
                  <span>Word Mark + stylized Device Mark Strategy</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-orange-400 flex-shrink-0" />
                  <span>MSME / DPIIT Startup Status Integration</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-orange-400 flex-shrink-0" />
                  <span>Marketplace Brand Registry Support</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-orange-400 flex-shrink-0" />
                  <span>Live Journal Watch &amp; Alert Monitoring</span>
                </li>
              </ul>
              <button
                type="button"
                onClick={() => openLeadModal(TM_TYPES[2])}
                className="w-full text-center bg-orange-500 hover:bg-orange-600 text-white font-black text-sm py-3.5 rounded-xl transition-all shadow-lg shadow-orange-500/30 cursor-pointer"
              >
                Start Brand Search &amp; Filing ➔
              </button>
            </div>

            <div className="bg-slate-50 rounded-3xl p-6 sm:p-8 border border-slate-200 flex flex-col shadow-xs">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">
                Prosecution &amp; Renewal
              </span>
              <h3 className="text-xl font-black text-slate-900 mb-2">Objections, Hearings &amp; TM-R</h3>
              <p className="text-xs text-slate-500 mb-5 leading-relaxed">
                Clear Examiner Show-Cause notices, defend competitor oppositions, assign IP ownership, or renew expiring registrations.
              </p>
              <ul className="space-y-2.5 text-xs text-slate-600 mb-7 flex-1">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>Section 9 &amp; Section 11 Reply Drafting</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>Virtual Registry Hearing Representation</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>TM-O Opposition &amp; Counter-Statements</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>Form TM-R 10-Year Renewal &amp; Assignment</span>
                </li>
              </ul>
              <button
                type="button"
                onClick={() => openLeadModal(TM_TYPES[3])}
                className="w-full text-center bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-3 rounded-xl transition-all cursor-pointer"
              >
                Resolve Objection / Renew
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── 4-STEP IP INDIA WORKFLOW ── */}
      <section className="py-16 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-3xl mx-auto mb-12 space-y-2">
            <span className="text-xs font-extrabold text-orange-600 uppercase tracking-widest bg-orange-100/60 px-3 py-1 rounded-full">
              100% Digital Filing
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              How Trademark Registration Works in {city.name}
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                step: "01",
                title: "Public Search & Class Check",
                desc: `We run deep identical & phonetic clearance on IP India databases across classes active in ${city.name}.`,
              },
              {
                step: "02",
                title: "TM-48 & Affidavit Drafting",
                desc: "We prepare Form TM-48 authorization and User Affidavit (if prior usage applies) cleanly online.",
              },
              {
                step: "03",
                title: "Form TM-A Filing (Use ™)",
                desc: `Filed into ${city.registry.name} within 24 hours—unlocking instant ™ legal rights.`,
              },
              {
                step: "04",
                title: "Journal & ® Certificate",
                desc: "We monitor examination, handle legal replies, track Journal publication, and deliver ® approval.",
              },
            ].map((s, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-2xl font-black text-orange-500">{s.step}</span>
                  <Shield className="w-5 h-5 text-slate-300" />
                </div>
                <h3 className="text-sm font-black text-slate-900 mb-1.5">{s.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CityMidCallbackSection
        badge={`Same-Day ™ Application in ${city.name}`}
        title={`Want a Free Trademark Conflict Search Before Filing in ${city.name}?`}
        description={`Applying with an infringing wordmark invites Section 11 objections and wasted rebranding. Speak with our trademark attorneys serving ${city.name} before launching your brand.`}
        primaryBenefit="Free Similarity Search Report"
        secondaryBenefit="24-Hr Form TM-A Filing"
        midSubmitted={midSubmitted}
        enquiryId={enquiryId}
        confirmMessage={`Our IP counsel for ${city.name} will call you shortly with your search assessment.`}
        midForm={midForm}
        setMidForm={setMidForm}
        namePlaceholder="Your Name / Brand Name *"
        typeFieldKey="tmType"
        options={TM_TYPES}
        midSubmitting={midSubmitting}
        onSubmit={handleMidSubmit}
        shield={midShield}
      />

      {/* ── DOCUMENTS REQUIRED CHECKLIST ── */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-4xl mx-auto bg-gradient-to-br from-slate-900 to-[#10233e] text-white rounded-3xl p-8 sm:p-12 shadow-2xl">
            <div className="text-center space-y-2 mb-8">
              <span className="text-xs font-bold uppercase tracking-wider text-orange-400">
                IP India Checklist
              </span>
              <h2 className="text-2xl sm:text-3xl font-black">
                Documents Required for Trademark Registration in {city.name}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300">
                Minimal digital documentation—zero physical visits to IP offices required.
              </p>
            </div>

            <div className="flex justify-center gap-2 mb-8">
              <button
                type="button"
                onClick={() => setActiveTab("individual")}
                className={`text-xs font-bold px-5 py-2.5 rounded-xl transition-all cursor-pointer ${
                  activeTab === "individual"
                    ? "bg-orange-500 text-white shadow-md"
                    : "bg-white/10 text-slate-300 hover:bg-white/20"
                }`}
              >
                Individual / Proprietor / MSME
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("corporate")}
                className={`text-xs font-bold px-5 py-2.5 rounded-xl transition-all cursor-pointer ${
                  activeTab === "corporate"
                    ? "bg-orange-500 text-white shadow-md"
                    : "bg-white/10 text-slate-300 hover:bg-white/20"
                }`}
              >
                Pvt Ltd / LLP &amp; Prior-Use Filings
              </button>
            </div>

            <div className={activeTab === "individual" ? "grid grid-cols-1 sm:grid-cols-2 gap-4" : "hidden"}>
              {[
                { title: "Applicant PAN & Aadhaar", desc: "Identity & address KYC of the individual or sole proprietor" },
                { title: "Brand Name & Logo Artwork", desc: "Exact word mark text and clean JPEG/PNG logo file (if Device Mark)" },
                { title: "Signed Form TM-48 Authorization", desc: "Prepared digitally by Koop India authorizing Form TM-A filing" },
                { title: "Udyam MSME Certificate (If Applicable)", desc: "Establishes small-enterprise applicant classification on IP India" },
              ].map((doc, i) => (
                <div key={i} className="flex items-start gap-3 bg-white/5 border border-white/10 p-3.5 rounded-2xl">
                  <CheckCircle2 className="w-5 h-5 text-orange-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-white">{doc.title}</h4>
                    <p className="text-[11px] text-slate-300">{doc.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className={activeTab === "corporate" ? "grid grid-cols-1 sm:grid-cols-2 gap-4" : "hidden"}>
              {[
                { title: "COI / LLP Agreement / Partnership Deed", desc: "Entity incorporation document + Company PAN card" },
                { title: "DPIIT Startup / MSME Udyam Certificate", desc: "Supports Startup / Small Enterprise recognition on Form TM-A" },
                { title: "Signed Board Authorization & TM-48", desc: "Director / Designated Partner KYC + digital signature authorization" },
                { title: "Prior Usage Proof (If Already Launched)", desc: "Signed User Affidavit + dated GST bills, packaging, or domain records" },
              ].map((doc, i) => (
                <div key={i} className="flex items-start gap-3 bg-white/5 border border-white/10 p-3.5 rounded-2xl">
                  <CheckCircle2 className="w-5 h-5 text-orange-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-white">{doc.title}</h4>
                    <p className="text-[11px] text-slate-300">{doc.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <CityFaqSection
        heading={`Questions About Trademark Registration in ${city.name}`}
        subtitle={`Clear answers to brand filing, NICE class, and ${city.registry.name} queries in ${city.name}.`}
        faqs={city.faqs}
      />

      <CityCrossLinkGrid
        eyebrow="Pan-India Brand Protection"
        heading="Trademark Registration Services in Other Major Cities"
        introPrefix="Securing brand IP across multiple Indian hubs? Explore our city guides or"
        pillarHref="/trademark-registration"
        pillarLabel="Delhi / National Trademark Hub"
        cities={otherCities}
        basePath="/trademark-registration"
        itemPrefix="Trademark in"
      />

      {/* ── BOTTOM CTA BANNER ── */}
      <section className="py-12 bg-gradient-to-r from-orange-500 to-amber-500 text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-4">
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
            Lock Your Brand Name &amp; Logo Rights in {city.name} Today!
          </h2>
          <p className="text-sm text-orange-100 max-w-2xl mx-auto">
            Do not wait until copycats register your brand first. Start with a free trademark conflict search and same-day Form TM-A filing online.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => openLeadModal(TM_TYPES[0])}
              className="inline-flex items-center gap-2 bg-[#0F172A] hover:bg-black text-white font-extrabold text-sm px-7 py-3.5 rounded-xl transition-all shadow-lg hover:scale-105 cursor-pointer"
            >
              <Zap className="w-4 h-4 text-orange-400" />
              <span>Book Free Brand Search Now ➔</span>
            </button>
            <a
              href="tel:+919599826131"
              className="inline-flex items-center gap-2 bg-white text-slate-900 hover:bg-slate-100 font-extrabold text-sm px-6 py-3 rounded-xl transition-all shadow-lg hover:scale-105"
            >
              <PhoneCall className="w-4 h-4 text-orange-500" />
              <span>Call +91-9599826131</span>
            </a>
          </div>
        </div>
      </section>

      <CityLeadModalAndStickyBar
        quickModalOpen={quickModalOpen}
        onCloseModal={() => setQuickModalOpen(false)}
        onOpenModal={() => openLeadModal(TM_TYPES[0])}
        modalSubmitted={modalSubmitted}
        enquiryId={enquiryId}
        successText={`Our trademark attorney for ${city.name} will call you within 15 minutes with class guidance.`}
        modalBadge={`${city.name} • IP India Filing`}
        modalTitle="Book Free Trademark Search & Consult"
        modalSelectedValue={modalForm.tmType}
        modalForm={modalForm}
        setModalForm={setModalForm}
        nameLabel="Your Name / Brand Name"
        namePlaceholder="Enter your name or brand title"
        emailPlaceholder="founder@brand.com"
        categoryLabel="Trademark Application Type"
        typeFieldKey="tmType"
        options={TM_TYPES}
        modalSubmitting={modalSubmitting}
        onModalSubmit={handleModalSubmit}
        shield={modalShield}
        footerTrustNote="🔒 Complimentary Trademark Conflict Search • 24-Hr Filing • Zero Spam"
        stickyCtaLabel="Free Brand Search ➔"
      />
    </div>
  );
}
