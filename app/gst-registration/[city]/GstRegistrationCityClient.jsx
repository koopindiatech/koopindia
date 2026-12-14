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
  Briefcase,
  Zap,
  Globe,
} from "lucide-react";
import { GST_CITIES_LIST } from "@/lib/gstRegistrationCities";
import { submitCityServiceLead } from "@/lib/cityLeadSubmit";
import { useSpamShield, HoneypotField, HumanMathCheck } from "@/components/forms/SpamShieldFields";
import {
  CityFaqSection,
  CityCrossLinkGrid,
  CityMidCallbackSection,
  CityLeadModalAndStickyBar,
} from "@/components/services/CityServiceSharedUI";

const GST_TYPES = [
  "Regular GSTIN (B2B / Traders)",
  "E-Commerce Seller GSTIN",
  "Export LUT + GST Setup",
  "GST Amendment / Query Reply",
];

export default function GstRegistrationCityClient({ city }) {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    gstType: GST_TYPES[0],
    city: city.name,
    message: "",
  });
  const [midForm, setMidForm] = useState({
    name: "",
    phone: "",
    gstType: GST_TYPES[0],
  });
  const [modalForm, setModalForm] = useState({
    name: "",
    phone: "",
    email: "",
    gstType: GST_TYPES[0],
  });

  const [submitting, setSubmitting] = useState(false);
  const [midSubmitting, setMidSubmitting] = useState(false);
  const [modalSubmitting, setModalSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [midSubmitted, setMidSubmitted] = useState(false);
  const [modalSubmitted, setModalSubmitted] = useState(false);
  const [quickModalOpen, setQuickModalOpen] = useState(false);
  const [enquiryId, setEnquiryId] = useState("");
  const [activeTab, setActiveTab] = useState("proprietor");

  const heroShield = useSpamShield({ requireMath: true });
  const midShield = useSpamShield({ requireMath: true });
  const modalShield = useSpamShield({ requireMath: true });

  const sendLead = (payload, shield, selectedType) =>
    submitCityServiceLead({
      payload,
      shield,
      city,
      serviceName: "GST Registration & Filing",
      categoryName: "GST Registration",
      selectedType,
      sourcePrefix: "gst_registration",
      companyLabel: `${payload.name} (${selectedType})`,
      defaultNote: "Quick GST Callback Lead",
    });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) {
      alert("Please provide your name and mobile number.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await sendLead(formData, heroShield, formData.gstType);
      if (!res) return;
      setEnquiryId(res.id);
      setSubmitted(true);
      heroShield.resetShield();
    } catch (err) {
      console.error("Error submitting GST lead:", err);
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
        { ...midForm, city: city.name, email: "", message: "Mid-page quick GST callback" },
        midShield,
        midForm.gstType
      );
      if (!res) return;
      setEnquiryId(res.id);
      setMidSubmitted(true);
      midShield.resetShield();
    } catch (err) {
      console.error("Error submitting mid GST lead:", err);
      alert(err?.userMessage || "Something went wrong. Please call or WhatsApp us directly.");
    } finally {
      setMidSubmitting(false);
    }
  };

  const openLeadModal = (selectedType = GST_TYPES[0]) => {
    setModalForm((prev) => ({ ...prev, gstType: selectedType }));
    setFormData((prev) => ({ ...prev, gstType: selectedType }));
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
        { ...modalForm, city: city.name, message: `Modal GST CTA (${modalForm.gstType})` },
        modalShield,
        modalForm.gstType
      );
      if (!res) return;
      setEnquiryId(res.id);
      setModalSubmitted(true);
      modalShield.resetShield();
    } catch (err) {
      console.error("Error submitting modal GST lead:", err);
      alert(err?.userMessage || "Something went wrong. Please call us directly.");
    } finally {
      setModalSubmitting(false);
    }
  };

  const otherCities = GST_CITIES_LIST.filter((c) => c.slug !== city.slug);

  return (
    <div className="bg-white text-slate-800 antialiased font-sans pb-20 md:pb-0">
      {/* ── HERO SECTION ── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0A3366] text-white pt-24 pb-16 md:pt-28 md:pb-24">
        <div className="absolute top-0 right-0 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
            <Link href="/" className="hover:text-orange-400 transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link href="/gst-registration" className="hover:text-orange-400 transition-colors">
              GST Registration India
            </Link>
            <span>/</span>
            <span className="text-orange-300 font-semibold">GST Registration in {city.name}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 bg-orange-500/20 border border-orange-400/30 text-orange-300 text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-full">
                <MapPin className="w-3.5 h-3.5 text-orange-400" />
                <span>
                  {city.name}, {city.state} &bull; GST State Code {city.gstStateCode}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight leading-[1.15] text-white">
                Online GST Registration in{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-amber-300">
                  {city.name}
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
                {city.heroLead}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs font-semibold text-slate-200">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>CA-Supervised Filing</span>
                </div>
                <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs font-semibold text-slate-200">
                  <Clock className="w-4 h-4 text-orange-400 flex-shrink-0" />
                  <span>GSTIN in {city.timeline}</span>
                </div>
                <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs font-semibold text-slate-200 col-span-2 sm:col-span-1">
                  <Award className="w-4 h-4 text-amber-400 flex-shrink-0" />
                  <span>REG-03 Query Support</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => openLeadModal(GST_TYPES[0])}
                  className="inline-flex items-center gap-2.5 bg-[#F97316] hover:bg-orange-600 text-white font-extrabold text-sm px-6 py-3 rounded-xl transition-all shadow-lg shadow-orange-500/30 hover:scale-105 cursor-pointer"
                >
                  <Zap className="w-4 h-4" />
                  <span>Get Free GST Consultation ➔</span>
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
                      Apply for GST in {city.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      State Code {city.gstStateCode} Filing Advisory &bull; 15-Min Callback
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
                      Thank you! Reference ID: <strong className="text-orange-600">{enquiryId}</strong>. Our GST advisor for {city.name} will call you shortly.
                    </p>
                    <a
                      href="tel:+919599826131"
                      className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md transition-all"
                    >
                      <PhoneCall className="w-4 h-4 text-orange-400" />
                      <span>Urgent Query? Call +91-9599826131</span>
                    </a>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-3.5 relative">
                    <HoneypotField value={heroShield.hpValue} onChange={heroShield.setHpValue} />
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Full Name / Business Name <span className="text-orange-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Enter your name or company name"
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
                          placeholder="accounts@company.com"
                          className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-orange-500 focus:bg-white transition-all text-slate-800 placeholder:text-slate-400"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Select GST Requirement
                      </label>
                      <div className="grid grid-cols-2 gap-1.5">
                        {GST_TYPES.map((t) => (
                          <button
                            type="button"
                            key={t}
                            onClick={() => setFormData({ ...formData, gstType: t })}
                            className={`text-[11px] font-bold py-2 px-2 rounded-xl border text-center transition-all cursor-pointer ${
                              formData.gstType === t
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
                        City / Locality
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
                      <span>{submitting ? "Submitting Request..." : "Book Free GST Consultation"}</span>
                    </button>

                    <p className="text-[10px] text-center text-slate-400 pt-1">
                      🔒 100% Confidential &bull; Complimentary CA Eligibility Review Included
                    </p>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── LOCAL GST ECOSYSTEM IN CITY ── */}
      <section className="py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-7 space-y-4">
              <span className="text-xs font-extrabold text-orange-600 uppercase tracking-widest bg-orange-100/60 px-3 py-1 rounded-full">
                State Tax Jurisdiction &bull; {city.name}
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                GST Registration Consultant in {city.name}, {city.state}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{city.overview}</p>
              <p className="text-sm text-slate-600 leading-relaxed">{city.complianceRules.localInsight}</p>
              <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-2">
                <div className="text-xs font-bold text-slate-800 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-orange-500" />
                  <span>{city.authority.name}</span>
                </div>
                <p className="text-xs text-slate-500 pl-6">
                  {city.authority.portal} &bull; {city.authority.officeAddress} &bull; PIN Codes: {city.pincodes}
                </p>
              </div>
            </div>

            <div className="md:col-span-5 space-y-4">
              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
                <h3 className="text-xs font-black uppercase text-slate-400 tracking-wider mb-3">
                  Key Business &amp; Trade Zones in {city.name}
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
                  High-Demand GST Business Categories
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {city.topSectors.map((sector, i) => (
                    <span
                      key={i}
                      className="bg-slate-100 text-slate-700 text-[11px] font-medium px-2.5 py-1 rounded-lg"
                    >
                      {sector}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── STATE JURISDICTION & LOCAL COMPLIANCE RULES ── */}
      <section className="py-16 bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-3xl mx-auto text-center mb-10 space-y-2">
            <span className="text-xs font-extrabold text-orange-600 uppercase tracking-widest bg-orange-100/60 px-3 py-1 rounded-full">
              Code {city.gstStateCode} Compliance Framework
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Verification, Address Proof &amp; Trade Rules in {city.name}
            </h2>
            <p className="text-sm text-slate-600">
              Practical CGST &amp; {city.state} State Tax compliance guidelines required for fast Form REG-06 GSTIN approval.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-2">
              <div className="flex items-center gap-2 text-orange-600 font-black text-sm">
                <Scale className="w-4 h-4" />
                <h3>Department Verification &amp; KYC</h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{city.complianceRules.verificationRule}</p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-2">
              <div className="flex items-center gap-2 text-orange-600 font-black text-sm">
                <FileText className="w-4 h-4" />
                <h3>Premises &amp; Utility Documentation</h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{city.complianceRules.addressRule}</p>
            </div>

            <div className="bg-orange-50/70 border border-orange-200 rounded-2xl p-5 space-y-2">
              <div className="flex items-center gap-2 text-orange-600 font-black text-sm">
                <Globe className="w-4 h-4" />
                <h3>Inter-State Trade &amp; Export LUT</h3>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">{city.complianceRules.tradeRule}</p>
              <div className="pt-2 flex flex-wrap gap-2 text-[11px] font-bold border-t border-orange-200/70">
                <Link href={`/company-registration/${city.slug}`} prefetch={false} className="text-orange-600 hover:underline">
                  Company Reg in {city.name} →
                </Link>
                <span className="text-slate-300">|</span>
                <Link href={`/trademark-registration/${city.slug}`} prefetch={false} className="text-orange-600 hover:underline">
                  Trademark in {city.name} →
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

      {/* ── LOCAL PLAYBOOK & OFFICER SCRUTINY NOTES ── */}
      <section className="py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
          <div>
            <div className="max-w-3xl mb-8 space-y-2">
              <span className="text-xs font-extrabold text-orange-600 uppercase tracking-widest bg-orange-100/60 px-3 py-1 rounded-full">
                {city.name} Industry Playbook
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Recommended GST Structure for {city.name} Businesses
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {city.localPlaybook.map((item, idx) => (
                <div key={idx} className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between shadow-xs">
                  <div className="space-y-2">
                    <span className="inline-block text-[11px] font-bold text-orange-700 bg-orange-50 px-2.5 py-0.5 rounded-full border border-orange-200">
                      {item.workflow}
                    </span>
                    <h3 className="text-sm font-black text-slate-900">{item.sector}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{item.rationale}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openLeadModal(GST_TYPES[idx] || GST_TYPES[0])}
                    className="mt-4 text-left text-xs font-bold text-orange-600 hover:text-orange-700 cursor-pointer"
                  >
                    Consult {city.name} GST Expert →
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
            <h3 className="text-base font-black text-slate-900">
              Key ARN Approval &amp; Officer Scrutiny Checks in {city.name}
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

      {/* ── COMPLETE GST SERVICE SCOPE (ZERO PRICING) ── */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
            <span className="text-xs font-extrabold text-orange-600 uppercase tracking-widest bg-orange-100/60 px-3 py-1 rounded-full">
              Complete Filing Scope
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
              GST Registration &amp; Compliance Services in {city.name}
            </h2>
            <p className="text-sm text-slate-600">
              Dedicated CA-assisted digital execution from HSN/SAC mapping to Form REG-06 GSTIN delivery and post-registration compliance.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7 max-w-6xl mx-auto">
            <div className="bg-slate-50 rounded-3xl p-6 sm:p-8 border border-slate-200 flex flex-col shadow-xs">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">
                New Business Setup
              </span>
              <h3 className="text-xl font-black text-slate-900 mb-2">Regular &amp; Startup GSTIN</h3>
              <p className="text-xs text-slate-500 mb-5 leading-relaxed">
                Complete new State Code {city.gstStateCode} registration for Proprietorships, Partnerships, LLPs &amp; Private Limited companies in {city.name}.
              </p>
              <ul className="space-y-2.5 text-xs text-slate-600 mb-7 flex-1">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>Circle &amp; Jurisdiction Ward Accuracy</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>Part A &amp; Part B Form GST REG-01 Filing</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>HSN / SAC Activity Code Mapping</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>Aadhaar OTP Authentication Guidance</span>
                </li>
              </ul>
              <button
                type="button"
                onClick={() => openLeadModal(GST_TYPES[0])}
                className="w-full text-center bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-3 rounded-xl transition-all cursor-pointer"
              >
                Start Regular GST Filing
              </button>
            </div>

            <div className="bg-[#0F172A] text-white rounded-3xl p-6 sm:p-8 border-2 border-orange-500 flex flex-col shadow-2xl relative md:-translate-y-2">
              <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-orange-500 text-white text-[10px] font-black uppercase px-4 py-1 rounded-full shadow-md">
                High-Growth Choice
              </span>
              <span className="text-xs font-bold text-orange-400 uppercase tracking-widest mb-2 mt-2">
                Scale &amp; Exports
              </span>
              <h3 className="text-2xl font-black text-white mb-2">E-Commerce &amp; Export LUT</h3>
              <p className="text-xs text-slate-300 mb-5 leading-relaxed">
                Designed for {city.name} marketplace sellers, SaaS agencies, and B2B exporters needing multi-warehouse APOB and zero-rated LUT compliance.
              </p>
              <ul className="space-y-2.5 text-xs text-slate-200 mb-7 flex-1">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-orange-400 flex-shrink-0" />
                  <span>Marketplace Onboarding Ready GSTIN</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-orange-400 flex-shrink-0" />
                  <span>Letter of Undertaking (LUT Form RFD-11)</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-orange-400 flex-shrink-0" />
                  <span>Multiple Godown / APOB Additions</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-orange-400 flex-shrink-0" />
                  <span>E-Way Bill Portal Activation Support</span>
                </li>
              </ul>
              <button
                type="button"
                onClick={() => openLeadModal(GST_TYPES[1])}
                className="w-full text-center bg-orange-500 hover:bg-orange-600 text-white font-black text-sm py-3.5 rounded-xl transition-all shadow-lg shadow-orange-500/30 cursor-pointer"
              >
                Request Growth GST Setup ➔
              </button>
            </div>

            <div className="bg-slate-50 rounded-3xl p-6 sm:p-8 border border-slate-200 flex flex-col shadow-xs">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">
                Amendments &amp; Defense
              </span>
              <h3 className="text-xl font-black text-slate-900 mb-2">REG-03 Replies &amp; Modifications</h3>
              <p className="text-xs text-slate-500 mb-5 leading-relaxed">
                Resolve GST officer verification notices, relocate registered offices across {city.name}, or restore suspended registrations cleanly.
              </p>
              <ul className="space-y-2.5 text-xs text-slate-600 mb-7 flex-1">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>Form REG-04 Officer Query Submissions</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>Core &amp; Non-Core Address Amendments</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>GST Cancellation Revocation Support</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>Monthly GSTR-1 &amp; GSTR-3B Advisory</span>
                </li>
              </ul>
              <button
                type="button"
                onClick={() => openLeadModal(GST_TYPES[3])}
                className="w-full text-center bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-3 rounded-xl transition-all cursor-pointer"
              >
                Resolve GST Query / Modify
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── 4-STEP ONLINE WORKFLOW ── */}
      <section className="py-16 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-3xl mx-auto mb-12 space-y-2">
            <span className="text-xs font-extrabold text-orange-600 uppercase tracking-widest bg-orange-100/60 px-3 py-1 rounded-full">
              100% Online Process
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              4-Step GSTIN Approval Process in {city.name}
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                step: "01",
                title: "Document Audit & Ward Check",
                desc: `Our CA team audits your ${city.name} premises proof, utility bill, and right HSN/SAC selection before portal entry.`,
              },
              {
                step: "02",
                title: "TRN Generation & REG-01",
                desc: "We execute OTP verification, build Part A & Part B of Form GST REG-01, and attach compliant PDFs.",
              },
              {
                step: "03",
                title: "Aadhaar Authentication",
                desc: "Authorized signatory completes quick Aadhaar OTP verification (or GSK biometric slot if flagged).",
              },
              {
                step: "04",
                title: "REG-06 GSTIN Delivery",
                desc: `ARN tracks cleanly under State Code ${city.gstStateCode}; Form REG-06 GST Certificate delivered in ${city.timeline}.`,
              },
            ].map((s, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-2xl font-black text-orange-500">{s.step}</span>
                  <Briefcase className="w-5 h-5 text-slate-300" />
                </div>
                <h3 className="text-sm font-black text-slate-900 mb-1.5">{s.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CityMidCallbackSection
        badge={`Fast-Track Code ${city.gstStateCode} Filing in ${city.name}`}
        title={`Need Clarity on GST Eligibility or Documents in ${city.name}?`}
        description={`Incorrect jurisdiction selection or utility bill mismatches trigger GST REG-03 rejection in ${city.name}. Speak directly with our CA compliance team before submitting on gst.gov.in.`}
        primaryBenefit="Complimentary Document Audit"
        secondaryBenefit="15-Minute Expert Callback"
        midSubmitted={midSubmitted}
        enquiryId={enquiryId}
        confirmMessage={`Our senior GST advisor for ${city.name} will call you shortly.`}
        midForm={midForm}
        setMidForm={setMidForm}
        namePlaceholder="Your Name / Business Name *"
        typeFieldKey="gstType"
        options={GST_TYPES}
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
                GST Document Checklist
              </span>
              <h2 className="text-2xl sm:text-3xl font-black">
                Documents Required for GST Registration in {city.name}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300">
                100% digital verification over WhatsApp or Email—no notarized hard copies required.
              </p>
            </div>

            <div className="flex justify-center gap-2 mb-8">
              <button
                type="button"
                onClick={() => setActiveTab("proprietor")}
                className={`text-xs font-bold px-5 py-2.5 rounded-xl transition-all cursor-pointer ${
                  activeTab === "proprietor"
                    ? "bg-orange-500 text-white shadow-md"
                    : "bg-white/10 text-slate-300 hover:bg-white/20"
                }`}
              >
                Proprietor / Freelancer
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("company")}
                className={`text-xs font-bold px-5 py-2.5 rounded-xl transition-all cursor-pointer ${
                  activeTab === "company"
                    ? "bg-orange-500 text-white shadow-md"
                    : "bg-white/10 text-slate-300 hover:bg-white/20"
                }`}
              >
                Pvt Ltd / LLP / Commercial Office
              </button>
            </div>

            <div className={activeTab === "proprietor" ? "grid grid-cols-1 sm:grid-cols-2 gap-4" : "hidden"}>
              {[
                { title: "PAN & Aadhaar Card", desc: "Proprietor KYC linked to active Aadhaar mobile OTP" },
                { title: "Passport Size Photo", desc: "Clear digital photograph in JPEG format" },
                { title: "Premises Electricity Bill", desc: `Recent ${city.state} power bill (< 2 months old) showing meter/address` },
                { title: "Rent Agreement / Owner NOC", desc: `Valid ${city.name} rent deed, coworking agreement, or property owner NOC` },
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

            <div className={activeTab === "company" ? "grid grid-cols-1 sm:grid-cols-2 gap-4" : "hidden"}>
              {[
                { title: "COI / LLP Agreement & Company PAN", desc: "Certificate of Incorporation, Partnership Deed & Entity PAN" },
                { title: "Board Resolution / Authorization", desc: "Signed authorization appointing the Primary Authorized Signatory" },
                { title: "Directors / Partners KYC", desc: "PAN, Aadhaar & photograph of all directors / designated partners" },
                { title: "Registered Commercial Lease & Utility", desc: `${city.name} commercial lease/allotment proof, lessor NOC & utility receipt` },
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
        heading={`Questions About GST Registration in ${city.name}`}
        subtitle={`Clear answers to the most common State Code ${city.gstStateCode} GST compliance queries in ${city.name}.`}
        faqs={city.faqs}
      />

      <CityCrossLinkGrid
        eyebrow="Pan-India GST Locations"
        heading="GST Registration Services in Other Major Cities"
        introPrefix="Need multi-state GST compliance across India? Explore our city pages or"
        pillarHref="/gst-registration"
        pillarLabel="Delhi / National GST Hub"
        cities={otherCities}
        basePath="/gst-registration"
        itemPrefix="GST in"
      />

      {/* ── BOTTOM CTA BANNER ── */}
      <section className="py-12 bg-gradient-to-r from-orange-500 to-amber-500 text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-4">
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
            Ready to Activate Your GSTIN in {city.name}?
          </h2>
          <p className="text-sm text-orange-100 max-w-2xl mx-auto">
            Get CA-supervised Form GST REG-01 filing, REG-03 query protection, and LUT setup in {city.name} with zero government-office visits.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => openLeadModal(GST_TYPES[0])}
              className="inline-flex items-center gap-2 bg-[#0F172A] hover:bg-black text-white font-extrabold text-sm px-7 py-3.5 rounded-xl transition-all shadow-lg hover:scale-105 cursor-pointer"
            >
              <Zap className="w-4 h-4 text-orange-400" />
              <span>Book Free GST Consultation Now ➔</span>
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
        onOpenModal={() => openLeadModal(GST_TYPES[0])}
        modalSubmitted={modalSubmitted}
        enquiryId={enquiryId}
        successText={`Our GST compliance advisor for ${city.name} will call you within 15 minutes.`}
        modalBadge={`${city.name} • Code ${city.gstStateCode} GST`}
        modalTitle="Book Free GST Consultation"
        modalSelectedValue={modalForm.gstType}
        modalForm={modalForm}
        setModalForm={setModalForm}
        nameLabel="Full Name / Business Name"
        namePlaceholder="Enter your name or firm name"
        emailPlaceholder="accounts@company.com"
        categoryLabel="GST Filing Category"
        typeFieldKey="gstType"
        options={GST_TYPES}
        modalSubmitting={modalSubmitting}
        onModalSubmit={handleModalSubmit}
        shield={modalShield}
        footerTrustNote="🔒 Complimentary CA Document Check • Zero Spam • Direct CRM Queue"
        stickyCtaLabel="Free GST Consult ➔"
      />
    </div>
  );
}
