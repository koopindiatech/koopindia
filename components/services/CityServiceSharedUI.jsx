"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  PhoneCall,
  Zap,
  Check,
  Send,
  X,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { HoneypotField, HumanMathCheck } from "@/components/forms/SpamShieldFields";

/** Reusable FAQ accordion section for city service landing pages. */
export function CityFaqSection({ badge = "Frequently Asked Questions", heading, subtitle, faqs }) {
  const [openFaq, setOpenFaq] = useState(null);

  return (
    <section className="py-20 bg-slate-50 border-t border-slate-200">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="text-center space-y-2 mb-12">
          <span className="text-xs font-extrabold text-orange-600 uppercase tracking-widest bg-orange-100/60 px-3 py-1 rounded-full">
            {badge}
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900">{heading}</h2>
          <p className="text-xs sm:text-sm text-slate-500">{subtitle}</p>
        </div>

        <div className="space-y-3">
          {faqs.map((f, i) => (
            <div
              key={i}
              className={`border rounded-2xl overflow-hidden transition-all ${
                openFaq === i
                  ? "border-orange-200 bg-orange-50/30"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full flex items-center justify-between gap-4 px-6 py-4 text-left cursor-pointer"
              >
                <span
                  className={`text-sm font-bold leading-snug ${
                    openFaq === i ? "text-orange-700" : "text-slate-800"
                  }`}
                >
                  {f.q}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 flex-shrink-0 transition-transform duration-200 ${
                    openFaq === i ? "rotate-180 text-orange-500" : ""
                  }`}
                />
              </button>
              <div
                className={
                  openFaq === i
                    ? "px-6 pb-5 pt-1 text-xs text-slate-600 leading-relaxed border-t border-orange-100/60"
                    : "hidden"
                }
              >
                {f.a}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Shared cross-city internal link grid pointing back to pillar hub and sibling cities. */
export function CityCrossLinkGrid({
  eyebrow,
  heading,
  pillarHref,
  pillarLabel,
  introPrefix,
  cities,
  basePath,
  itemPrefix,
}) {
  return (
    <section className="py-16 bg-white border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-8 space-y-2">
          <span className="text-xs font-extrabold text-slate-400 uppercase tracking-widest">
            {eyebrow}
          </span>
          <h3 className="text-lg font-bold text-slate-800">{heading}</h3>
          <p className="text-xs text-slate-500">
            {introPrefix}{" "}
            <Link href={pillarHref} className="text-orange-600 font-bold hover:underline">
              {pillarLabel} →
            </Link>
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-w-4xl mx-auto">
          {cities.map((oc) => (
            <Link
              key={oc.slug}
              href={`${basePath}/${oc.slug}`}
              prefetch={false}
              className="bg-slate-50 hover:bg-orange-50 hover:border-orange-300 border border-slate-200 rounded-xl p-3 text-center transition-all group shadow-2xs"
            >
              <div className="text-xs font-bold text-slate-700 group-hover:text-orange-600 transition-colors">
                {itemPrefix} {oc.name}
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">{oc.state}</div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Shared mid-page horizontal callback capture section (zero pricing text). */
export function CityMidCallbackSection({
  badge,
  title,
  description,
  primaryBenefit,
  secondaryBenefit,
  midSubmitted,
  enquiryId,
  confirmMessage,
  midForm,
  setMidForm,
  namePlaceholder,
  typeFieldKey,
  options,
  midSubmitting,
  onSubmit,
  shield,
}) {
  return (
    <section className="py-12 bg-gradient-to-r from-[#0F172A] via-[#1E293B] to-[#0A3366] text-white relative overflow-hidden">
      <div className="absolute right-0 top-0 w-80 h-80 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        <div className="bg-white/5 border border-white/10 rounded-3xl p-6 sm:p-10 backdrop-blur-md">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-orange-400 bg-orange-500/20 px-3 py-1 rounded-full border border-orange-400/30">
                <Zap className="w-3.5 h-3.5" />
                {badge}
              </span>
              <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">{title}</h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{description}</p>
              <div className="flex items-center gap-4 text-xs font-semibold text-slate-300 pt-1">
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" /> {primaryBenefit}
                </span>
                <span className="flex items-center gap-1.5 text-orange-400">
                  <Clock className="w-4 h-4" /> {secondaryBenefit}
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              {midSubmitted ? (
                <div className="bg-emerald-500/20 border border-emerald-400/40 rounded-2xl p-6 text-center space-y-2">
                  <div className="w-10 h-10 bg-emerald-500 text-white rounded-full flex items-center justify-center mx-auto font-black text-lg">
                    ✓
                  </div>
                  <h4 className="text-base font-bold text-white">Callback Request Confirmed!</h4>
                  <p className="text-xs text-emerald-200">
                    Reference ID: <strong>{enquiryId}</strong>. {confirmMessage}
                  </p>
                </div>
              ) : (
                <form onSubmit={onSubmit} className="space-y-3 relative">
                  <HoneypotField value={shield.hpValue} onChange={shield.setHpValue} />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={midForm.name}
                      onChange={(e) => setMidForm({ ...midForm, name: e.target.value })}
                      placeholder={namePlaceholder}
                      className="w-full text-xs px-3.5 py-3 bg-white/10 border border-white/20 rounded-xl outline-none focus:border-orange-400 focus:bg-white/15 text-white placeholder:text-slate-400 transition-all font-medium"
                    />
                    <input
                      type="tel"
                      required
                      value={midForm.phone}
                      onChange={(e) => setMidForm({ ...midForm, phone: e.target.value })}
                      placeholder="WhatsApp / Mobile Number *"
                      className="w-full text-xs px-3.5 py-3 bg-white/10 border border-white/20 rounded-xl outline-none focus:border-orange-400 focus:bg-white/15 text-white placeholder:text-slate-400 transition-all font-medium"
                    />
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <select
                      value={midForm[typeFieldKey]}
                      onChange={(e) => setMidForm({ ...midForm, [typeFieldKey]: e.target.value })}
                      className="w-full sm:w-2/3 text-xs px-3.5 py-3 bg-white/10 border border-white/20 rounded-xl outline-none focus:border-orange-400 text-white font-medium cursor-pointer"
                    >
                      {options.map((opt) => (
                        <option key={opt} className="text-slate-900" value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                    <button
                      type="submit"
                      disabled={midSubmitting}
                      className="w-full sm:w-1/3 bg-[#F97316] hover:bg-orange-600 disabled:opacity-60 text-white font-extrabold text-xs py-3 rounded-xl transition-all shadow-lg shadow-orange-500/30 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      {midSubmitting ? "Submitting..." : "Get Call Back ➔"}
                    </button>
                  </div>
                  <HumanMathCheck shield={shield} dark compact />
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Shared quick consultation modal + sticky mobile footer bar. */
export function CityLeadModalAndStickyBar({
  quickModalOpen,
  onCloseModal,
  onOpenModal,
  modalSubmitted,
  enquiryId,
  successText,
  modalBadge,
  modalTitle,
  modalSelectedValue,
  modalForm,
  setModalForm,
  nameLabel,
  namePlaceholder,
  emailPlaceholder,
  categoryLabel,
  typeFieldKey,
  options,
  modalSubmitting,
  onModalSubmit,
  shield,
  footerTrustNote,
  stickyCtaLabel,
  onStickyCta,
}) {
  return (
    <>
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-slate-200 px-3 py-2.5 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] flex items-center justify-between gap-2 md:hidden">
        <a
          href="tel:+919599826131"
          className="w-1/3 flex items-center justify-center gap-1.5 py-3 px-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-all"
        >
          <PhoneCall className="w-3.5 h-3.5 text-orange-500" />
          <span>Call Expert</span>
        </a>
        <button
          type="button"
          onClick={onStickyCta || onOpenModal}
          className="flex-1 flex items-center justify-center gap-1.5 py-3 px-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-black transition-all shadow-md shadow-orange-500/25 cursor-pointer"
        >
          <Zap className="w-3.5 h-3.5" />
          <span>{stickyCtaLabel}</span>
        </button>
      </div>

      {quickModalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4"
          onClick={onCloseModal}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-100 relative text-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={onCloseModal}
              aria-label="Close modal"
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {modalSubmitted ? (
              <div className="py-6 text-center space-y-3">
                <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <Check className="w-8 h-8 stroke-[3]" />
                </div>
                <h4 className="text-xl font-black text-slate-900">Enquiry Confirmed!</h4>
                <p className="text-xs text-slate-600">
                  Reference ID: <strong className="text-orange-600">{enquiryId}</strong>. {successText}
                </p>
                <button
                  type="button"
                  onClick={onCloseModal}
                  className="mt-2 bg-slate-900 text-white text-xs font-bold px-5 py-2.5 rounded-xl cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <>
                <div className="mb-4 pb-3 border-b border-slate-100">
                  <span className="text-[10px] font-black uppercase tracking-wider text-orange-600 bg-orange-50 px-2.5 py-1 rounded-full">
                    {modalBadge}
                  </span>
                  <h4 className="text-lg font-black text-slate-900 mt-2">{modalTitle}</h4>
                  <p className="text-xs text-slate-500">
                    Selected: <strong className="text-slate-700">{modalSelectedValue}</strong>
                  </p>
                </div>

                <form onSubmit={onModalSubmit} className="space-y-3 relative">
                  <HoneypotField value={shield.hpValue} onChange={shield.setHpValue} />
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {nameLabel} <span className="text-orange-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={modalForm.name}
                      onChange={(e) => setModalForm({ ...modalForm, name: e.target.value })}
                      placeholder={namePlaceholder}
                      className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-orange-500 focus:bg-white text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Mobile / WhatsApp Number <span className="text-orange-500">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      value={modalForm.phone}
                      onChange={(e) => setModalForm({ ...modalForm, phone: e.target.value })}
                      placeholder="+91 9876543210"
                      className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-orange-500 focus:bg-white text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Business Email (Optional)
                    </label>
                    <input
                      type="email"
                      value={modalForm.email}
                      onChange={(e) => setModalForm({ ...modalForm, email: e.target.value })}
                      placeholder={emailPlaceholder}
                      className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-orange-500 focus:bg-white text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {categoryLabel}
                    </label>
                    <select
                      value={modalForm[typeFieldKey]}
                      onChange={(e) => setModalForm({ ...modalForm, [typeFieldKey]: e.target.value })}
                      className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-orange-500 text-slate-800 font-semibold"
                    >
                      {options.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <HumanMathCheck shield={shield} compact />

                  <button
                    type="submit"
                    disabled={modalSubmitting}
                    className="w-full bg-[#F97316] hover:bg-orange-600 disabled:opacity-60 text-white font-extrabold text-sm py-3 rounded-xl transition-all shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2 cursor-pointer mt-2"
                  >
                    <Send className="w-4 h-4" />
                    <span>{modalSubmitting ? "Submitting..." : "Submit & Request Callback"}</span>
                  </button>
                  <p className="text-[10px] text-center text-slate-400">{footerTrustNote}</p>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
