"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Code2,
  ShieldCheck,
  Clock,
  Globe,
  Gauge,
  PhoneCall,
  MapPin,
  Check,
  Send,
  Layout,
  ShoppingBag,
  Rocket,
  Zap,
  Smartphone,
  Layers,
  Database,
  Lock,
} from "lucide-react";
import { WEBSITE_CITIES_LIST } from "@/lib/websiteDevelopmentCities";
import { submitCityServiceLead } from "@/lib/cityLeadSubmit";
import { useSpamShield, HoneypotField, HumanMathCheck } from "@/components/forms/SpamShieldFields";
import {
  CityFaqSection,
  CityCrossLinkGrid,
  CityMidCallbackSection,
  CityLeadModalAndStickyBar,
} from "@/components/services/CityServiceSharedUI";

const PROJECT_TYPES = [
  "Business / Corporate Website",
  "E-Commerce Storefront",
  "B2B Catalog / RFQ Portal",
  "Landing Page / Web App",
];

export default function WebsiteDevelopmentCityClient({ city }) {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    projectType: PROJECT_TYPES[0],
    city: city.name,
    message: "",
  });
  const [midForm, setMidForm] = useState({
    name: "",
    phone: "",
    projectType: PROJECT_TYPES[0],
  });
  const [modalForm, setModalForm] = useState({
    name: "",
    phone: "",
    email: "",
    projectType: PROJECT_TYPES[0],
  });

  const [submitting, setSubmitting] = useState(false);
  const [midSubmitting, setMidSubmitting] = useState(false);
  const [modalSubmitting, setModalSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [midSubmitted, setMidSubmitted] = useState(false);
  const [modalSubmitted, setModalSubmitted] = useState(false);
  const [quickModalOpen, setQuickModalOpen] = useState(false);
  const [enquiryId, setEnquiryId] = useState("");
  const [activeTab, setActiveTab] = useState("launch");

  const heroShield = useSpamShield({ requireMath: true });
  const midShield = useSpamShield({ requireMath: true });
  const modalShield = useSpamShield({ requireMath: true });

  const sendLead = (payload, shield, selectedType) =>
    submitCityServiceLead({
      payload,
      shield,
      city,
      serviceName: "Website Development",
      categoryName: "Website Development",
      selectedType,
      sourcePrefix: "website_development",
      companyLabel: `${payload.name} (${selectedType})`,
      defaultNote: "Quick Website Consultation Lead",
    });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) {
      alert("Please provide your name and mobile number.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await sendLead(formData, heroShield, formData.projectType);
      if (!res) return;
      setEnquiryId(res.id);
      setSubmitted(true);
      heroShield.resetShield();
    } catch (err) {
      console.error("Error submitting website lead:", err);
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
        { ...midForm, city: city.name, email: "", message: "Mid-page website callback" },
        midShield,
        midForm.projectType
      );
      if (!res) return;
      setEnquiryId(res.id);
      setMidSubmitted(true);
      midShield.resetShield();
    } catch (err) {
      console.error("Error submitting mid website lead:", err);
      alert(err?.userMessage || "Something went wrong. Please call or WhatsApp us directly.");
    } finally {
      setMidSubmitting(false);
    }
  };

  const openLeadModal = (selectedType = PROJECT_TYPES[0]) => {
    setModalForm((prev) => ({ ...prev, projectType: selectedType }));
    setFormData((prev) => ({ ...prev, projectType: selectedType }));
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
        { ...modalForm, city: city.name, message: `Modal Website CTA (${modalForm.projectType})` },
        modalShield,
        modalForm.projectType
      );
      if (!res) return;
      setEnquiryId(res.id);
      setModalSubmitted(true);
      modalShield.resetShield();
    } catch (err) {
      console.error("Error submitting modal website lead:", err);
      alert(err?.userMessage || "Something went wrong. Please call us directly.");
    } finally {
      setModalSubmitting(false);
    }
  };

  const otherCities = WEBSITE_CITIES_LIST.filter((c) => c.slug !== city.slug);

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
            <Link href="/website-development" className="hover:text-orange-400 transition-colors">
              Website Development
            </Link>
            <span>/</span>
            <span className="text-orange-300 font-semibold">Website Development in {city.name}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 bg-orange-500/20 border border-orange-400/30 text-orange-300 text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-full">
                <MapPin className="w-3.5 h-3.5 text-orange-400" />
                <span>
                  {city.name}, {city.state} &bull; {city.region}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight leading-[1.15] text-white">
                Website Development Company in{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-amber-300">
                  {city.name}
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
                {city.heroLead}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs font-semibold text-slate-200">
                  <Gauge className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>Fast Core Web Vitals</span>
                </div>
                <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs font-semibold text-slate-200">
                  <Clock className="w-4 h-4 text-orange-400 flex-shrink-0" />
                  <span>Launch in {city.turnaround}</span>
                </div>
                <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs font-semibold text-slate-200 col-span-2 sm:col-span-1">
                  <ShieldCheck className="w-4 h-4 text-amber-400 flex-shrink-0" />
                  <span>100% Code Ownership</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => openLeadModal(PROJECT_TYPES[0])}
                  className="inline-flex items-center gap-2.5 bg-[#F97316] hover:bg-orange-600 text-white font-extrabold text-sm px-6 py-3 rounded-xl transition-all shadow-lg shadow-orange-500/30 hover:scale-105 cursor-pointer"
                >
                  <Zap className="w-4 h-4" />
                  <span>Plan My Website Project &rarr;</span>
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
                      Start Your Website in {city.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      Technical Architecture Call &bull; 15-Min Callback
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
                      Thank you! Reference ID: <strong className="text-orange-600">{enquiryId}</strong>. Our technical advisor for {city.name} will reach out shortly.
                    </p>
                    <a
                      href="tel:+919599826131"
                      className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md transition-all"
                    >
                      <PhoneCall className="w-4 h-4 text-orange-400" />
                      <span>Urgent Brief? Call +91-9599826131</span>
                    </a>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-3.5 relative">
                    <HoneypotField value={heroShield.hpValue} onChange={heroShield.setHpValue} />
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Full Name / Company Name <span className="text-orange-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Enter your name or brand name"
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
                          placeholder="team@company.com"
                          className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-orange-500 focus:bg-white transition-all text-slate-800 placeholder:text-slate-400"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Website Type
                      </label>
                      <div className="grid grid-cols-2 gap-1.5">
                        {PROJECT_TYPES.map((t) => (
                          <button
                            type="button"
                            key={t}
                            onClick={() => setFormData({ ...formData, projectType: t })}
                            className={`text-[11px] font-bold py-2 px-2 rounded-xl border text-center transition-all cursor-pointer ${
                              formData.projectType === t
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
                        City / Business Area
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
                      <span>{submitting ? "Submitting Request..." : "Request Technical Consultation"}</span>
                    </button>

                    <p className="text-[10px] text-center text-slate-400 pt-1">
                      &#128274; 100% Confidential &bull; Complimentary Sitemap &amp; SEO Roadmap
                    </p>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── LOCAL DIGITAL ECOSYSTEM ── */}
      <section className="py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-7 space-y-4">
              <span className="text-xs font-extrabold text-orange-600 uppercase tracking-widest bg-orange-100/60 px-3 py-1 rounded-full">
                Digital Market &bull; {city.name}
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Custom Web Design &amp; Development in {city.name}, {city.state}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{city.overview}</p>
              <p className="text-sm text-slate-600 leading-relaxed">{city.localDigitalContext.localInsight}</p>
              <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-2">
                <div className="text-xs font-bold text-slate-800 flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-orange-500" />
                  <span>Core Stack &amp; Delivery Focus</span>
                </div>
                <p className="text-xs text-slate-500 pl-6">
                  {city.techFocus} &bull; Serving PIN Codes: {city.pincodes}
                </p>
              </div>
            </div>

            <div className="md:col-span-5 space-y-4">
              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
                <h3 className="text-xs font-black uppercase text-slate-400 tracking-wider mb-3">
                  Key Business &amp; Tech Hubs in {city.name}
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
                  Sectors We Build For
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

      {/* ── ARCHITECTURE & CONVERSION PILLARS ── */}
      <section className="py-16 bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-3xl mx-auto text-center mb-10 space-y-2">
            <span className="text-xs font-extrabold text-orange-600 uppercase tracking-widest bg-orange-100/60 px-3 py-1 rounded-full">
              SEO &amp; Conversion Engineering
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Built for Search Visibility &amp; Lead Capture in {city.name}
            </h2>
            <p className="text-sm text-slate-600">
              Every website combines modern Next.js engineering with structured search signals tailored for {city.name} buyers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-2">
              <div className="flex items-center gap-2 text-orange-600 font-black text-sm">
                <Smartphone className="w-4 h-4" />
                <h3>Local Buyer Behavior</h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{city.localDigitalContext.buyerBehavior}</p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-2">
              <div className="flex items-center gap-2 text-orange-600 font-black text-sm">
                <Layers className="w-4 h-4" />
                <h3>Modern Technical Architecture</h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{city.localDigitalContext.architectureFocus}</p>
            </div>

            <div className="bg-orange-50/70 border border-orange-200 rounded-2xl p-5 space-y-2">
              <div className="flex items-center gap-2 text-orange-600 font-black text-sm">
                <Globe className="w-4 h-4" />
                <h3>Conversion &amp; Analytics</h3>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">{city.localDigitalContext.conversionSetup}</p>
              <div className="pt-2 flex flex-wrap gap-2 text-[11px] font-bold border-t border-orange-200/70">
                <Link href={`/company-registration/${city.slug}`} prefetch={false} className="text-orange-600 hover:underline">
                  Company Reg in {city.name} &rarr;
                </Link>
                <span className="text-slate-300">|</span>
                <Link href={`/iso-certification/${city.slug}`} prefetch={false} className="text-orange-600 hover:underline">
                  ISO in {city.name} &rarr;
                </Link>
                <span className="text-slate-300">|</span>
                <Link href={`/gst-registration/${city.slug}`} prefetch={false} className="text-orange-600 hover:underline">
                  GST in {city.name} &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── LOCAL PLAYBOOK & PERFORMANCE STANDARDS ── */}
      <section className="py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
          <div>
            <div className="max-w-3xl mb-8 space-y-2">
              <span className="text-xs font-extrabold text-orange-600 uppercase tracking-widest bg-orange-100/60 px-3 py-1 rounded-full">
                {city.name} Industry Playbook
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Website Architecture Tailored for {city.name} Sectors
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
                    onClick={() => openLeadModal(PROJECT_TYPES[idx] || PROJECT_TYPES[0])}
                    className="mt-4 text-left text-xs font-bold text-orange-600 hover:text-orange-700 cursor-pointer"
                  >
                    Discuss {city.name} Scope &rarr;
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
            <h3 className="text-base font-black text-slate-900">
              Engineering &amp; SEO Quality Benchmarks for {city.name} Builds
            </h3>
            <ul className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {city.performanceStandards.map((note, idx) => (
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

      {/* ── COMPLETE WEBSITE SERVICE SCOPE (ZERO PRICING) ── */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
            <span className="text-xs font-extrabold text-orange-600 uppercase tracking-widest bg-orange-100/60 px-3 py-1 rounded-full">
              Complete Delivery Scope
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Website Solutions We Deliver in {city.name}
            </h2>
            <p className="text-sm text-slate-600">
              End-to-end UX design, full-stack Next.js/Shopify build, SEO configuration, and clean Git handover—zero proprietary lock-ins.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7 max-w-6xl mx-auto">
            <div className="bg-slate-50 rounded-3xl p-6 sm:p-8 border border-slate-200 flex flex-col shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                  Corporate &amp; Service
                </span>
                <Layout className="w-5 h-5 text-orange-500" />
              </div>
              <h3 className="text-xl font-black text-slate-900 mb-2">Business &amp; Lead Websites</h3>
              <p className="text-xs text-slate-500 mb-5 leading-relaxed">
                Authority-building multi-page websites for consultancies, clinics, schools, and fast-growing firms in {city.name}.
              </p>
              <ul className="space-y-2.5 text-xs text-slate-600 mb-7 flex-1">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>Custom Responsive UI / UX Design</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>Mobile-First Speed &amp; Clean Semantics</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>On-Page SEO &amp; JSON-LD Schema Setup</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>WhatsApp &amp; Lead Form Routing</span>
                </li>
              </ul>
              <button
                type="button"
                onClick={() => openLeadModal(PROJECT_TYPES[0])}
                className="w-full text-center bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-3 rounded-xl transition-all cursor-pointer"
              >
                Request Corporate Site Plan
              </button>
            </div>

            <div className="bg-[#0F172A] text-white rounded-3xl p-6 sm:p-8 border-2 border-orange-500 flex flex-col shadow-2xl relative md:-translate-y-2">
              <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-orange-500 text-white text-[10px] font-black uppercase px-4 py-1 rounded-full shadow-md">
                High-Growth Choice
              </span>
              <div className="flex items-center justify-between mb-3 mt-2">
                <span className="text-xs font-bold text-orange-400 uppercase tracking-widest">
                  D2C &amp; Retail Scale
                </span>
                <ShoppingBag className="w-5 h-5 text-orange-400" />
              </div>
              <h3 className="text-2xl font-black text-white mb-2">E-Commerce Storefronts</h3>
              <p className="text-xs text-slate-300 mb-5 leading-relaxed">
                High-converting Next.js and Shopify stores built for {city.name} D2C brands, retailers, and pan-India product catalogs.
              </p>
              <ul className="space-y-2.5 text-xs text-slate-200 mb-7 flex-1">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-orange-400 flex-shrink-0" />
                  <span>Category Filters &amp; Search UX</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-orange-400 flex-shrink-0" />
                  <span>UPI / Card Gateway Integration</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-orange-400 flex-shrink-0" />
                  <span>Admin Catalog &amp; Order Alerts</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-orange-400 flex-shrink-0" />
                  <span>GA4 &amp; Conversion Pixel Tagging</span>
                </li>
              </ul>
              <button
                type="button"
                onClick={() => openLeadModal(PROJECT_TYPES[1])}
                className="w-full text-center bg-orange-500 hover:bg-orange-600 text-white font-black text-sm py-3.5 rounded-xl transition-all shadow-lg shadow-orange-500/30 cursor-pointer"
              >
                Plan E-Commerce Build &rarr;
              </button>
            </div>

            <div className="bg-slate-50 rounded-3xl p-6 sm:p-8 border border-slate-200 flex flex-col shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                  B2B &amp; Custom
                </span>
                <Database className="w-5 h-5 text-orange-500" />
              </div>
              <h3 className="text-xl font-black text-slate-900 mb-2">B2B Portals &amp; Web Apps</h3>
              <p className="text-xs text-slate-500 mb-5 leading-relaxed">
                Structured manufacturer catalogs, RFQ engines, dealer logins, and CRM-connected platforms engineered for scale.
              </p>
              <ul className="space-y-2.5 text-xs text-slate-600 mb-7 flex-1">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>Searchable Product &amp; Spec Catalogs</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>Bulk RFQ &amp; Distributor Capture</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>Bi-Directional CRM API Webhooks</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>Full Git &amp; IP Source Code Handover</span>
                </li>
              </ul>
              <button
                type="button"
                onClick={() => openLeadModal(PROJECT_TYPES[2])}
                className="w-full text-center bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-3 rounded-xl transition-all cursor-pointer"
              >
                Discuss Custom Web App
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── 4-STEP DELIVERY WORKFLOW ── */}
      <section className="py-16 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-3xl mx-auto mb-12 space-y-2">
            <span className="text-xs font-extrabold text-orange-600 uppercase tracking-widest bg-orange-100/60 px-3 py-1 rounded-full">
              Structured Sprint Process
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              4-Step Website Launch Process for {city.name}
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                step: "01",
                title: "Discovery & SEO Sitemap",
                desc: `Map target keywords, buyer journeys, and page architecture tailored to your ${city.name} market.`,
              },
              {
                step: "02",
                title: "Mobile-First UI Design",
                desc: "Craft clean layouts, conversion sections, and brand-aligned visual prototypes for quick approval.",
              },
              {
                step: "03",
                title: "Next.js Build & Integrations",
                desc: "Develop lightweight code, wire CMS editing, WhatsApp alerts, CRM webhooks, and structured schemas.",
              },
              {
                step: "04",
                title: "QA, Speed Audit & Go-Live",
                desc: `Verify responsiveness, Core Web Vitals, SSL, and Search Console readiness—live in ${city.turnaround}.`,
              },
            ].map((s, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-2xl font-black text-orange-500">{s.step}</span>
                  <Rocket className="w-5 h-5 text-slate-300" />
                </div>
                <h3 className="text-sm font-black text-slate-900 mb-1.5">{s.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CityMidCallbackSection
        badge={`Fast-Track Web Build in ${city.name}`}
        title={`Planning a New Website or Redesign in ${city.name}?`}
        description={`Speak directly with our lead web architect to map your sitemap, technical stack, SEO redirects, and launch timeline before investing development effort.`}
        primaryBenefit="Free Sitemap & SEO Audit"
        secondaryBenefit="15-Minute Expert Callback"
        midSubmitted={midSubmitted}
        enquiryId={enquiryId}
        confirmMessage={`Our web architect for ${city.name} will call you shortly.`}
        midForm={midForm}
        setMidForm={setMidForm}
        namePlaceholder="Your Name / Brand Name *"
        typeFieldKey="projectType"
        options={PROJECT_TYPES}
        midSubmitting={midSubmitting}
        onSubmit={handleMidSubmit}
        shield={midShield}
      />

      {/* ── LAUNCH READINESS CHECKLIST ── */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-4xl mx-auto bg-gradient-to-br from-slate-900 to-[#10233e] text-white rounded-3xl p-8 sm:p-12 shadow-2xl">
            <div className="text-center space-y-2 mb-8">
              <span className="text-xs font-bold uppercase tracking-wider text-orange-400">
                Project Kickoff Checklist
              </span>
              <h2 className="text-2xl sm:text-3xl font-black">
                What Helps Launch Your {city.name} Website Faster
              </h2>
              <p className="text-xs sm:text-sm text-slate-300">
                Simple inputs our team aligns during kickoff—even if you are starting from scratch.
              </p>
            </div>

            <div className="flex justify-center gap-2 mb-8">
              <button
                type="button"
                onClick={() => setActiveTab("launch")}
                className={`text-xs font-bold px-5 py-2.5 rounded-xl transition-all cursor-pointer ${
                  activeTab === "launch"
                    ? "bg-orange-500 text-white shadow-md"
                    : "bg-white/10 text-slate-300 hover:bg-white/20"
                }`}
              >
                New Business Website
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("redesign")}
                className={`text-xs font-bold px-5 py-2.5 rounded-xl transition-all cursor-pointer ${
                  activeTab === "redesign"
                    ? "bg-orange-500 text-white shadow-md"
                    : "bg-white/10 text-slate-300 hover:bg-white/20"
                }`}
              >
                Redesign / Migration
              </button>
            </div>

            <div className={activeTab === "launch" ? "grid grid-cols-1 sm:grid-cols-2 gap-4" : "hidden"}>
              {[
                { title: "Brand Assets & Contact Details", desc: "Logo, preferred colors, business phone, email, and office address" },
                { title: "Core Services / Product List", desc: "Brief overview of offerings, target buyers, and priority pages" },
                { title: "Reference Websites", desc: "Any 2–3 visual styles or competitor benchmarks you admire" },
                { title: "Domain & Analytics Access", desc: "Custom domain DNS details and Google/Meta accounts if active" },
              ].map((doc, i) => (
                <div key={i} className="flex items-start gap-3 bg-white/5 border border-white/10 p-3.5 rounded-2xl">
                  <Lock className="w-5 h-5 text-orange-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-white">{doc.title}</h4>
                    <p className="text-[11px] text-slate-300">{doc.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className={activeTab === "redesign" ? "grid grid-cols-1 sm:grid-cols-2 gap-4" : "hidden"}>
              {[
                { title: "Current Live URL Inventory", desc: "Existing pages and Search Console top performers to preserve" },
                { title: "301 Redirect Mapping", desc: "Clean permanent redirects for any updated or consolidated slugs" },
                { title: "CRM & Third-Party Webhooks", desc: "Active lead forms, chat widgets, pixels, and payment integrations" },
                { title: "CMS & Hosting Preferences", desc: "Target Git repo, cloud deployment, and editor workflow needs" },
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
        heading={`Questions About Website Development in ${city.name}`}
        subtitle={`Practical answers about timelines, tech stack, SEO, and code ownership for ${city.name} businesses.`}
        faqs={city.faqs}
      />

      <CityCrossLinkGrid
        eyebrow="Pan-India Web Development"
        heading="Website Development Services in Other Major Cities"
        introPrefix="Expanding across multiple Indian hubs? Explore our dedicated city guides or visit our"
        pillarHref="/website-development"
        pillarLabel="Delhi NCR / National Web Hub"
        cities={otherCities}
        basePath="/website-development"
        itemPrefix="Web Design in"
      />

      {/* ── BOTTOM CTA BANNER ── */}
      <section className="py-12 bg-gradient-to-r from-orange-500 to-amber-500 text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-4">
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
            Ready to Launch a Faster Website in {city.name}?
          </h2>
          <p className="text-sm text-orange-100 max-w-2xl mx-auto">
            Get modern Next.js engineering, built-in technical SEO, CRM/WhatsApp routing, and 100% source code ownership tailored for {city.name}.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => openLeadModal(PROJECT_TYPES[0])}
              className="inline-flex items-center gap-2 bg-[#0F172A] hover:bg-black text-white font-extrabold text-sm px-7 py-3.5 rounded-xl transition-all shadow-lg hover:scale-105 cursor-pointer"
            >
              <Zap className="w-4 h-4 text-orange-400" />
              <span>Book Free Technical Call &rarr;</span>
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
        onOpenModal={() => openLeadModal(PROJECT_TYPES[0])}
        modalSubmitted={modalSubmitted}
        enquiryId={enquiryId}
        successText={`Our web architect for ${city.name} will call you within 15 minutes.`}
        modalBadge={`${city.name} • Website Development`}
        modalTitle="Request Website Consultation"
        modalSelectedValue={modalForm.projectType}
        modalForm={modalForm}
        setModalForm={setModalForm}
        nameLabel="Full Name / Brand Name"
        namePlaceholder="Enter your name or company name"
        emailPlaceholder="team@company.com"
        categoryLabel="Website Category"
        typeFieldKey="projectType"
        options={PROJECT_TYPES}
        modalSubmitting={modalSubmitting}
        onModalSubmit={handleModalSubmit}
        shield={modalShield}
        footerTrustNote="🔒 Free Sitemap & SEO Guidance • Zero Spam • Direct Tech Queue"
        stickyCtaLabel="Free Web Consult →"
      />
    </div>
  );
}
