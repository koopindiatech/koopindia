"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { db } from "../../lib/firebase";
import { collection, query, where, getDocs, getDoc, updateDoc, doc, increment, addDoc, serverTimestamp } from "firebase/firestore";
import { getCurrentUser } from "../adminpanel/lib/auth";
import { checkBuyerToSellerAccess, KOOP_SUPPORT_PHONE } from "../../lib/categoryAccess";
import { isJunkOrScannerSlug } from "../../lib/ssrUtils";
import { validateLeadSubmission, recordSuccessfulSubmission } from "../../lib/spamGuard";

const ini = (n = "") => n.split(" ").slice(0, 2).map((w) => w[0] || "").join("").toUpperCase();
const SOCIAL_ICONS = {
  facebook: "M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z",
  instagram: ["M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z", "M17.5 6.5h.01", "M7.5 2h9a5.5 5.5 0 0 1 5.5 5.5v9a5.5 5.5 0 0 1-5.5 5.5h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2z"],
  linkedin: ["M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z", "M2 9h4v12H2z", "M4 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"],
  youtube: ["M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.95C5.12 20 12 20 12 20s6.88 0 8.59-.47a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z", "M9.75 15.02 15.5 12 9.75 8.98v6.04z"],
};
const NAV = ["home", "about", "products", "contact"];
const NL = { home: "Home", about: "About Us", products: "Products", contact: "Contact Us" };

const formatRichHtml = (html = "") => {
  if (!html) return "";
  return String(html)
    .replace(/&nbsp;/g, " ")
    .replace(/\u00A0/g, " ");
};

const isSellerPaused = (s) => !s || String(s.status || "").trim().toLowerCase() === "paused";

export default function SellerClientPage({ initialSeller }) {
  const { slug } = useParams();
  const [seller, setSeller] = useState(initialSeller);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState("home");
  const [mob, setMob] = useState(false);
  const [selProd, setSelProd] = useState(null);
  const [selPack, setSelPack] = useState(null);
  const [selCat, setSelCat] = useState("all");
  const [currentUser, setCurrentUser] = useState(null);
  const [userListing, setUserListing] = useState(null);

  useEffect(() => {
    const u = getCurrentUser();
    setCurrentUser(u);
    if (!u) return;

    if (u.role === "buyer") {
      const fetchBuyerListing = async () => {
        try {
          let buyerDoc = null;
          if (u.linkedId) {
            try {
              const b = await getDoc(doc(db, "buyers", u.linkedId));
              if (b.exists()) buyerDoc = { id: b.id, ...b.data() };
            } catch (_) {}
          }
          if (!buyerDoc && u.linkedSlug) {
            try {
              const q = query(collection(db, "buyers"), where("slug", "==", u.linkedSlug));
              const snap = await getDocs(q);
              if (!snap.empty) buyerDoc = { id: snap.docs[0].id, ...snap.docs[0].data() };
            } catch (_) {}
          }
          if (!buyerDoc && u.email) {
            try {
              const q = query(collection(db, "buyers"), where("email", "==", u.email.toLowerCase()));
              const snap = await getDocs(q);
              if (!snap.empty) buyerDoc = { id: snap.docs[0].id, ...snap.docs[0].data() };
            } catch (_) {}
          }
          setUserListing(buyerDoc);
        } catch (err) {
          console.error("Error fetching buyer listing for category access:", err);
        }
      };
      fetchBuyerListing();
    }
  }, []);
  const [prodTab, setProdTab] = useState("description");
  const [contactForm, setContactForm] = useState({ name: "", phone: "", email: "", subject: "", message: "" });
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactSuccess, setContactSuccess] = useState(false);
  const [enquiryForm, setEnquiryForm] = useState({ name: "", phone: "", email: "", message: "" });
  const [enquirySubmitting, setEnquirySubmitting] = useState(false);
  const [enquirySuccess, setEnquirySuccess] = useState(false);
  const [showInquiryPopup, setShowInquiryPopup] = useState(false);
  const [inquiryProd, setInquiryProd] = useState(null);
  const [inquiryForm, setInquiryForm] = useState({ name: "", phone: "", email: "", message: "" });
  const [inquirySubmitting, setInquirySubmitting] = useState(false);
  const [inquirySuccess, setInquirySuccess] = useState(false);
  const [wsSubmitting, setWsSubmitting] = useState(false);
  const [wsSuccess, setWsSuccess] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [prodDropOpen, setProdDropOpen] = useState(false);
  const prodDropRef = useRef(null);

  useEffect(() => {
    if (!isSellerPaused(initialSeller)) return;
    if (!initialSeller?.id && (!slug || isJunkOrScannerSlug(String(slug)))) return;

    let isCancelled = false;
    setLoading(true);

    const checkLiveSeller = async () => {
      try {
        let docId = "";
        let rawData = null;

        if (initialSeller?.id) {
          const snap = await getDoc(doc(db, "sellers", initialSeller.id));
          if (snap.exists()) {
            docId = snap.id;
            rawData = snap.data();
          }
        } else {
          const q = query(collection(db, "sellers"), where("slug", "==", slug));
          const snap = await getDocs(q);
          if (!snap.empty) {
            docId = snap.docs[0].id;
            rawData = snap.docs[0].data();
          }
        }

        if (!isCancelled && rawData) {
          const freshStatus = String(rawData.status || "").trim().toLowerCase();
          if (freshStatus !== "paused") {
            setSeller({ id: docId, ...rawData });
          }
        }
      } catch (err) {
        console.error("Error refreshing seller visibility:", err);
      } finally {
        if (!isCancelled) {
          setLoading(false);
        }
      }
    };

    checkLiveSeller();
    return () => {
      isCancelled = true;
    };
  }, [initialSeller, slug]);

  useEffect(() => {
    if (seller && seller.id) {
      updateDoc(doc(db, "sellers", seller.id), { views: increment(1) }).catch(console.error);
    }
  }, [seller?.id]);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => {
    const handleClick = (e) => {
      if (prodDropRef.current && !prodDropRef.current.contains(e.target)) setProdDropOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  let banners = seller?.heroBanners?.filter(b => b.url).map(b => b.url) || [];
  if (banners.length === 0 && (seller?.heroBannerUrl || seller?.bannerUrl)) {
    banners = [seller?.heroBannerUrl || seller?.bannerUrl];
  }

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [tab]);

  useEffect(() => {
    if (selProd) {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [selProd]);

  useEffect(() => {
    if (tab !== "home" || banners.length <= 1) return;
    const int = setInterval(() => setCurrentSlide(s => (s + 1) % banners.length), 5000);
    return () => clearInterval(int);
  }, [tab, banners.length]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="w-14 h-14 border-4 border-gray-200 border-t-green-600 rounded-full animate-spin mx-auto mb-3" />
        <p className="text-gray-600 text-sm">Loading...</p>
      </div>
    </div>
  );

  if (isSellerPaused(seller)) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center space-y-3">
        <div className="text-5xl">🏪</div>
        <h1 className="text-xl font-black text-gray-800">Page Not Found</h1>
        <Link href="/" className="inline-block bg-green-700 text-white font-bold px-6 py-2.5 rounded-xl text-sm">Back to Koop India</Link>
      </div>
    </div>
  );

  const pc = seller.primaryColor || "#2d5a27";
  const sc = seller.secondaryColor || "#f5a623";
  const homeBg = seller.homeBgColor || "#ffffff";
  const aboutBg = seller.aboutBgColor || "#ffffff";
  const productsBg = seller.productsBgColor || "#ffffff";
  const contactBg = seller.contactBgColor || "#ffffff";
  const homeProductsBg = seller.homeProductsBgColor || homeBg;
  const homeCertBg = seller.homeCertBgColor || homeBg;
  const homeContactBg = seller.homeContactBgColor || homeBg;
  const aboutMissionBg = seller.aboutMissionBgColor || "transparent";
  const aboutStatsBg = seller.aboutStatsBgColor || (pc + "12");
  const aboutCompanyBg = seller.aboutCompanyBgColor || "transparent";
  const aboutCompanyText = seller.aboutCompanyTextColor || "#111827";
  const aboutInfraBg = seller.aboutInfraBgColor || "transparent";
  const aboutCertBg = seller.aboutCertBgColor || "transparent";
  const navAlign = seller.navAlignment || "right";
  const hBg = seller.headerBgColor || "#ffffff";
  const hText = seller.headerTextColor || "#4b5563";
  const fBg = seller.footerBgColor || pc;
  const fText = seller.footerTextColor || "#ffffff";
  const fCopy = seller.footerText || "Managed by Koop India";
  const heroBannerBg = seller.heroBgColor || pc;
  const products = (seller.products || []).filter(p => p.name);
  const homeProd = products.filter(p => p.showOnHome);
  const stats = seller.stats || [];
  const certs = seller.certifications || [];
  const fBadges = seller.footerBadges || [];
  const cats = seller.productCategories || [];
  const social = seller.social || {};
  const infra = seller.infrastructure || [];
  const filtProd = selCat === "all" ? products : products.filter(p => p.categoryId === selCat);
  const btn1 = seller.heroBtn1Text || "View Our Products";
  const btn2 = seller.heroBtn2Text || "Distributors / Buyers Inquiry";
  const accessCheck = checkBuyerToSellerAccess({ currentUser, userListing, seller });
  const hasDirectContactAccess = accessCheck.hasAccess;
  const koopPhone = KOOP_SUPPORT_PHONE;
  const displayPhone = hasDirectContactAccess ? (seller.phone || koopPhone) : koopPhone;
  const displayEmail = hasDirectContactAccess ? (seller.email || "") : "";
  const navHomeLabel = seller.navHomeLabel || "Home";
  const navAboutLabel = seller.navAboutLabel || "About Us";
  const navProductsLabel = seller.navProductsLabel || "Products";
  const navContactLabel = seller.navContactLabel || "Contact Us";
  const navCtaLabel = seller.navCtaLabel || btn2;
  const navLabels = { home: navHomeLabel, about: navAboutLabel, products: navProductsLabel, contact: navContactLabel };
  const statsBgColor = seller.statsBgColor || "";
  const statsValueColor = seller.statsValueColor || "";
  const statsTextColor = seller.statsTextColor || "";
  const aboutTextColor = seller.aboutTextColor || "#374151";
  const whyCards = (seller.whyCards || []).filter(c => c.title);
  const whyBgColor = seller.whyBgColor || "#f5f0e8";
  const whyTitle = seller.whyTitle || "";
  const whySubtitle = seller.whySubtitle || "";
  const whyLabelColor = seller.whyLabelColor || "";
  const whyHeadingColor = seller.whyHeadingColor || "";
  const whyCardBgColor = seller.whyCardBgColor || "";
  const whyNumberColor = seller.whyNumberColor || "";
  const whyCardTitleColor = seller.whyCardTitleColor || "";
  const whyCardDescColor = seller.whyCardDescColor || "";

  const licenseRows = (Array.isArray(seller.licenses) && seller.licenses.length > 0)
    ? seller.licenses
        .filter(l => l && (l.name || l.value))
        .map(l => ({ label: l.name || "License / Registration", value: l.value }))
    : (seller.fssaiLicense ? [{ label: "FSSAI License", value: seller.fssaiLicense }] : []);

  const preferredStates = Array.isArray(seller?.preferredStates)
    ? seller.preferredStates.filter(Boolean)
    : (typeof seller?.preferredStates === "string" && seller.preferredStates.trim())
      ? seller.preferredStates.split(",").map(s => s.trim()).filter(Boolean)
      : [];

  const compRows = [
    { label: "Company Name", value: seller.companyName || seller.name },
    { label: "Nature of Business", value: seller.natureOfBusiness },
    { label: "Establishment Year", value: seller.establishmentYear },
    { label: "No. of Employees", value: seller.employees },
    { label: "GST Number", value: seller.gstNumber },
    ...licenseRows,
    { label: "Address", value: [seller.address, seller.city, seller.state, seller.pincode].filter(Boolean).join(", ") },
  ].filter(r => r.value);

  /* ── Save contact form lead to Firestore ── */
  const onSubmit = async (e) => {
    e.preventDefault();
    const check = validateLeadSubmission(contactForm, { minDelayMs: 1200 });
    if (!check.ok) {
      if (check.silentDrop) {
        setContactSuccess(true);
        setContactForm({ name: "", phone: "", email: "", subject: "", message: "" });
        return;
      }
      alert(check.reason);
      return;
    }

    setContactSubmitting(true);
    try {
      await addDoc(collection(db, "leads"), {
        ...contactForm,
        phone: check.cleanedPhone || contactForm.phone,
        email: check.cleanedEmail || contactForm.email,
        sellerSlug: slug,
        sellerName: seller.name,
        source: "contact_page",
        type: contactForm.subject || "General Inquiry",
        status: "New",
        createdAt: serverTimestamp(),
      });
      recordSuccessfulSubmission(check.cleanedPhone, check.cleanedEmail);
      setContactSuccess(true);
      setContactForm({ name: "", phone: "", email: "", subject: "", message: "" });
    } catch (err) {
      console.error("Lead save error:", err);
      alert("Failed to send message. Please try again.");
    } finally {
      setContactSubmitting(false);
    }
  };

  /* ── Open inquiry popup ── */
  const openInquiry = (prod = null) => {
    setInquiryProd(prod);
    setInquiryForm({ name: "", phone: "", email: "", message: "" });
    setInquirySuccess(false);
    setShowInquiryPopup(true);
  };

  /* ── Save popup inquiry lead to Firestore ── */
  const onInquirySubmit = async (e) => {
    e.preventDefault();
    const check = validateLeadSubmission(inquiryForm, { minDelayMs: 1200 });
    if (!check.ok) {
      if (check.silentDrop) {
        setInquirySuccess(true);
        setInquiryForm({ name: "", phone: "", email: "", message: "" });
        return;
      }
      alert(check.reason);
      return;
    }

    setInquirySubmitting(true);
    try {
      await addDoc(collection(db, "leads"), {
        ...inquiryForm,
        phone: check.cleanedPhone || inquiryForm.phone,
        email: check.cleanedEmail || inquiryForm.email,
        sellerSlug: slug,
        sellerName: seller.name,
        productName: inquiryProd?.name || "",
        source: inquiryProd ? "product_enquiry" : "general_enquiry",
        subject: inquiryProd ? `Product Inquiry: ${inquiryProd.name}` : "General Inquiry",
        type: inquiryProd ? "Product Inquiry" : "General Inquiry",
        status: "New",
        createdAt: serverTimestamp(),
      });
      recordSuccessfulSubmission(check.cleanedPhone, check.cleanedEmail);
      setInquirySuccess(true);
      setInquiryForm({ name: "", phone: "", email: "", message: "" });
    } catch (err) {
      console.error("Inquiry save error:", err);
      alert("Failed to send inquiry. Please try again.");
    } finally {
      setInquirySubmitting(false);
    }
  };

  /* ── Save wholesale popup inquiry lead to Firestore ── */
  const onWholesaleSubmit = async (e, selProdLocal) => {
    e.preventDefault();
    const data = new FormData(e.target);
    const payload = {
      name: data.get("name"),
      phone: data.get("phone"),
      email: data.get("email"),
      message: data.get("message"),
    };
    const check = validateLeadSubmission(payload, { minDelayMs: 1200 });
    if (!check.ok) {
      if (check.silentDrop) {
        setWsSuccess(true);
        e.target.reset();
        return;
      }
      alert(check.reason);
      return;
    }

    setWsSubmitting(true);
    try {
      await addDoc(collection(db, "leads"), {
        ...payload,
        phone: check.cleanedPhone || payload.phone,
        email: check.cleanedEmail || payload.email,
        sellerSlug: slug,
        sellerName: seller.name,
        productName: selProdLocal?.name || "",
        source: "product_enquiry",
        subject: `Product Inquiry: ${selProdLocal?.name}`,
        type: "Product Inquiry",
        status: "New",
        createdAt: serverTimestamp(),
      });
      recordSuccessfulSubmission(check.cleanedPhone, check.cleanedEmail);
      setWsSuccess(true);
      e.target.reset();
    } catch (err) {
      console.error("Wholesale Inquiry save error:", err);
      alert("Failed to send inquiry. Please try again.");
    } finally {
      setWsSubmitting(false);
    }
  };

  const Logo = () => seller.logoUrl
    ? <img src={seller.logoUrl} alt={seller.name} className="h-10 w-auto max-w-[140px] object-contain" fetchPriority="high" />
    : <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-black text-sm" style={{ backgroundColor: pc }}>{ini(seller.name)}</div>;

  /* ── Product Card — shows only name + size/weight ── */
  const ProdCard = ({ p }) => (
    <div onClick={() => { setSelProd(p); setEnquirySuccess(false); setEnquiryForm({ name: "", phone: "", email: "", message: "" }); window.scrollTo({ top: 0, behavior: "instant" }); }}
      className="bg-white rounded-3xl border border-gray-200 shadow-sm hover:shadow-xl transition-all hover:-translate-y-1.5 cursor-pointer group overflow-hidden flex flex-col w-full sm:w-[280px]">
      <div className="bg-slate-50 flex items-center justify-center p-6 relative" style={{ height: '200px' }}>
        {p.imageUrl
          ? <img src={p.imageUrl} alt={p.name} className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300" loading="lazy" decoding="async" />
          : <span className="text-6xl">{p.emoji || "📦"}</span>}
        {p.badge && <span className="absolute top-3 left-3 text-[11px] font-black px-3 py-1.5 rounded-full text-gray-900 shadow-md border border-gray-200" style={{ backgroundColor: sc || '#ffffff' }}>{p.badge}</span>}
      </div>
      <div className="p-5 flex flex-col items-center text-center flex-1">
        <p className="font-black text-gray-900 text-lg leading-tight mb-2 line-clamp-2">{p.name}</p>
        {(p.netWeight || p.availableVariants) && (
          <p className="text-gray-500 text-sm mb-3 font-semibold">{p.netWeight || p.availableVariants?.split(',')[0]?.trim()}</p>
        )}
        <div className="mt-auto w-full pt-3">
          <button className="w-full text-sm font-black py-3 rounded-xl text-white hover:opacity-90 transition shadow-md cursor-pointer" style={{ backgroundColor: pc }}>View Details</button>
        </div>
      </div>
    </div>
  );

  const ProdGrid = ({ list }) => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 justify-items-center">
      {list.map((p, i) => (
        <ProdCard key={i} p={p} />
      ))}
    </div>
  );

  /* ── Certification Cards — compact size ── */
  const CertCards = ({ list }) => (
    <div className="flex flex-wrap gap-4 justify-center">
      {list.filter(c => c.name && c.checked !== false).map((cert, i) => (
        <div key={i} className="flex flex-col items-center bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5" style={{ width: '120px' }}>
          <div className="w-full flex items-center justify-center p-3 border-b border-gray-100" style={{ height: '80px' }}>
            {cert.imageUrl
              ? <img src={cert.imageUrl} alt={cert.name} className="h-full w-full object-contain" loading="lazy" decoding="async" />
              : <div className="h-full w-full bg-gray-50 rounded-lg flex items-center justify-center text-2xl">🏆</div>}
          </div>
          <div className="p-2 text-center w-full">
            <p className="font-bold text-gray-900 text-[10px] leading-tight">{cert.name}</p>
          </div>
        </div>
      ))}
    </div>
  );

  const NavItems = () => {
    const activeTab = selProd ? "products" : tab;
    return (
      <>
        {NAV.map(t => {
          if (t === "products") {
            return (
              <div key="products" className="relative" ref={prodDropRef}
                onMouseEnter={() => products.length > 0 && setProdDropOpen(true)}
                onMouseLeave={() => setProdDropOpen(false)}>
                <button
                  onClick={() => { setSelProd(null); setTab("products"); }}
                  className={`px-5 py-2 rounded-xl font-bold text-sm transition-all flex items-center gap-1 ${activeTab === "products" ? "shadow-md" : ""}`}
                  style={{ backgroundColor: activeTab === "products" ? pc : "transparent", color: activeTab === "products" ? "#ffffff" : hText }}>
                  {navLabels["products"]}
                  {products.length > 0 && (
                    <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3}><path d="m6 9 6 6 6-6" /></svg>
                  )}
                </button>
                {prodDropOpen && products.length > 0 && (
                  <div className="absolute top-full left-1/2 -translate-x-1/2 pt-1 z-50">
                    <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden" style={{ width: "260px" }}>
                      <div className="p-2 max-h-[360px] overflow-y-auto">
                        {products.slice(0, 8).map((p, i) => (
                          <button key={i} onClick={() => { setSelProd(p); setProdDropOpen(false); setEnquirySuccess(false); setEnquiryForm({ name: "", phone: "", email: "", message: "" }); window.scrollTo({ top: 0, behavior: "instant" }); }}
                            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 transition text-left cursor-pointer">
                          <div className="w-10 h-10 rounded-xl bg-gray-100 flex-shrink-0 overflow-hidden flex items-center justify-center">
                            {p.imageUrl ? <img src={p.imageUrl} alt={p.name} className="w-full h-full object-contain" loading="lazy" decoding="async" /> : <span className="text-xl">{p.emoji || "📦"}</span>}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-gray-900 truncate">{p.name}</p>
                            {p.price && <p className="text-xs font-black" style={{ color: pc }}>{p.price}</p>}
                          </div>
                        </button>
                      ))}
                    </div>
                    <div className="border-t border-gray-100">
                      <button onClick={() => { setTab("products"); setProdDropOpen(false); }}
                        className="w-full text-xs font-black py-3 text-center hover:bg-gray-50 transition cursor-pointer"
                        style={{ color: pc }}>View All Products →</button>
                    </div>
                    </div>
                  </div>
                )}
              </div>
            );
          }
          return (
            <button key={t} onClick={() => { setSelProd(null); setTab(t); }}
              className={`px-5 py-2 rounded-xl font-bold text-sm transition-all ${activeTab === t ? "shadow-md" : ""}`}
              style={{ backgroundColor: activeTab === t ? pc : "transparent", color: activeTab === t ? "#ffffff" : hText }}>
              {navLabels[t]}
            </button>
          );
        })}
      </>
    );
  };

  return (
    <div className="min-h-screen bg-white" style={{ fontFamily: "'Inter','Segoe UI',sans-serif" }}>

            <header className={`sticky top-0 z-50 transition-shadow duration-300 ${scrolled ? "shadow-md" : "shadow-sm border-b border-gray-100"}`} style={{ backgroundColor: hBg }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16 gap-4">
            <button onClick={() => setTab("home")} className="flex-shrink-0 cursor-pointer"><Logo /></button>
            {navAlign === "left" && (
              <nav className="hidden md:flex items-center gap-1 flex-1 justify-start ml-6">
                <NavItems />
              </nav>
            )}
            <div className="flex items-center gap-2 ml-auto">
              {navAlign !== "left" && (
                <nav className="hidden md:flex items-center gap-1 mr-3">
                  <NavItems />
                </nav>
              )}
              <button onClick={() => openInquiry()}
                className="hidden sm:flex text-white font-black text-xs px-4 py-2.5 rounded-xl hover:opacity-90 shadow-md transition whitespace-nowrap cursor-pointer"
                style={{ backgroundColor: pc }}>
                {navCtaLabel}
              </button>
              <button className="md:hidden p-2 rounded-xl hover:opacity-100 cursor-pointer" style={{ color: hText }} onClick={() => setMob(m => !m)}>
                <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  {mob ? <><path d="M18 6 6 18" /><path d="M6 6l12 12" /></> : <><path d="M3 12h18" /><path d="M3 6h18" /><path d="M3 18h18" /></>}
                </svg>
              </button>
            </div>
          </div>
        </div>
        {mob && (
          <div className="md:hidden border-t border-gray-100 py-3 px-4 space-y-1 shadow-lg" style={{ backgroundColor: hBg }}>
            {NAV.map(t => (
              <button key={t} onClick={() => { setTab(t); setMob(false); }}
                className="w-full text-left px-4 py-3 rounded-xl font-semibold text-sm cursor-pointer"
                style={{ backgroundColor: tab === t ? pc : "transparent", color: tab === t ? "#ffffff" : hText }}>
                {navLabels[t]}
              </button>
            ))}
            <button onClick={() => { openInquiry(); setMob(false); }}
              className="w-full text-white font-black text-sm px-4 py-3 rounded-xl cursor-pointer"
              style={{ backgroundColor: pc }}>
              {navCtaLabel}
            </button>
          </div>
        )}
      </header>

      {/* ══ HOME ══ */}
      {tab === "home" && !selProd && (
        <div>
          <div className="relative overflow-hidden group flex flex-col" style={{ backgroundColor: heroBannerBg }}>
            <div className="relative w-full flex items-center justify-center">
              {banners.map((url, idx) => (
                <img key={idx} src={url} alt={`Banner ${idx}`}
                  className={`w-full h-auto object-contain transition-opacity duration-1000 ${currentSlide === idx ? "opacity-100 relative z-10" : "opacity-0 absolute top-0 left-0 z-0"}`}
                  loading={idx === 0 ? "eager" : "lazy"}
                  decoding={idx === 0 ? "sync" : "async"}
                  fetchPriority={idx === 0 ? "high" : "auto"}
                />
              ))}
              
              {banners.length > 1 && (
                <>
                  <button onClick={() => setCurrentSlide(s => (s - 1 + banners.length) % banners.length)}
                    className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all z-20 cursor-pointer shadow-md">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m15 18-6-6 6-6" /></svg>
                  </button>
                  <button onClick={() => setCurrentSlide(s => (s + 1) % banners.length)}
                    className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all z-20 cursor-pointer shadow-md">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m9 18 6-6-6-6" /></svg>
                  </button>
                  <div className="absolute bottom-2 sm:bottom-4 left-0 right-0 flex justify-center gap-2 z-20">
                    {banners.map((_, idx) => (
                      <button key={idx} onClick={() => setCurrentSlide(idx)}
                        className={`h-2 rounded-full transition-all shadow-sm cursor-pointer border border-black/10 ${currentSlide === idx ? "bg-white w-6" : "bg-white/60 w-2 hover:bg-white"}`} />
                    ))}
                  </div>
                </>
              )}
              
              {/* Desktop Floating Banner Buttons */}
              <div className="hidden sm:flex absolute sm:bottom-10 lg:bottom-14 left-0 right-0 z-20 max-w-7xl mx-auto px-6 sm:px-10 justify-start pointer-events-none">
                <div className="flex flex-row gap-3 pointer-events-auto">
                  <button onClick={() => setTab("products")}
                    className="text-white font-bold px-6 py-3 rounded-xl text-sm shadow-lg hover:opacity-95 transition cursor-pointer"
                    style={{ backgroundColor: pc }}>{btn1}</button>
                  <button onClick={() => openInquiry()}
                    className="font-bold px-6 py-3 rounded-xl text-sm border border-gray-200 bg-white hover:bg-gray-50 transition shadow-lg cursor-pointer"
                    style={{ color: pc }}>{btn2}</button>
                </div>
              </div>
            </div>

            {/* Mobile Action Bar (clean 2-column layout, unblocks hero banner) */}
            <div className="sm:hidden px-3.5 py-3 bg-white border-b border-gray-100 shadow-xs">
              <div className="grid grid-cols-2 gap-2.5">
                <button onClick={() => setTab("products")}
                  className="w-full text-white font-bold py-2.5 px-3 rounded-xl text-xs shadow-sm hover:opacity-95 active:scale-95 transition cursor-pointer text-center truncate"
                  style={{ backgroundColor: pc }}>
                  {btn1}
                </button>
                <button onClick={() => openInquiry()}
                  className="w-full font-bold py-2.5 px-3 rounded-xl text-xs border-2 hover:bg-gray-50 active:scale-95 transition cursor-pointer text-center truncate bg-white shadow-xs"
                  style={{ borderColor: pc, color: pc }}>
                  {btn2}
                </button>
              </div>
            </div>
          </div>

          {stats.filter(s => s.value).length > 0 && (
            <div className="shadow-sm" style={{ backgroundColor: statsBgColor || homeBg }}>
              <div className={`max-w-7xl mx-auto px-5 py-8 grid gap-0 ${stats.filter(s => s.value).length >= 4 ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5' : stats.filter(s => s.value).length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
                {stats.filter(s => s.value).map((s, i) => (
                  <div key={i} className="flex flex-col items-center gap-1 px-4 py-3 text-center border-r border-gray-200/30 last:border-r-0">
                    <p
                      className="font-black text-xl sm:text-2xl lg:text-3xl leading-tight"
                      style={{
                        color: statsValueColor || "#f5c842",
                        fontFamily: "Georgia, serif"
                      }}
                    >{s.value}</p>
                    <p
                      className="text-[10px] sm:text-xs font-bold uppercase tracking-widest mt-1"
                      style={{ color: statsTextColor || (statsBgColor ? "#ffffff" : "#4b5563") }}
                    >{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(seller.homeAbout || seller.about || seller.description) && (
            <div className="py-12 px-5" style={{ backgroundColor: homeBg }}>
              <div className="max-w-7xl mx-auto text-center">
                <p className="text-xs font-black uppercase tracking-widest mb-2" style={{ color: pc }}>About Us</p>
                <h2 className="text-2xl sm:text-3xl font-black text-gray-900 mb-5">{seller.name}</h2>
                {/<[a-z][\s\S]*>/i.test(seller.homeAbout || seller.about || seller.description || "") ? (
                  <div
                    className="prose max-w-7xl mx-auto text-base leading-relaxed text-gray-700 break-words [&>p]:mb-3 [&>p:last-child]:mb-0"
                    dangerouslySetInnerHTML={{ __html: formatRichHtml(seller.homeAbout || seller.about || seller.description) }}
                  />
                ) : (
                  <p className="text-gray-700 leading-relaxed text-base max-w-7xl mx-auto break-words">{formatRichHtml(seller.homeAbout || seller.about || seller.description)}</p>
                )}
              </div>
            </div>
          )}

          {whyCards.length > 0 && (
            <div className="py-16 px-5" style={{ backgroundColor: whyBgColor }}>
              <div className="max-w-7xl mx-auto">
                {whyTitle && <p className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: whyLabelColor || sc }}>{whyTitle}</p>}
                {whySubtitle && (
                  <h2 className="text-3xl sm:text-4xl font-black mb-10 leading-tight" style={{ color: whyHeadingColor || "#111827" }}>
                    {whySubtitle}
                  </h2>
                )}
                <div className={`grid gap-6 ${whyCards.length >= 4 ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4' : whyCards.length === 3 ? 'grid-cols-1 sm:grid-cols-3' : whyCards.length === 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 max-w-sm mx-auto'}`}>
                  {whyCards.map((card, idx) => (
                    <div key={idx} className="rounded-3xl p-8 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 min-h-[300px] flex flex-col" style={{ backgroundColor: whyCardBgColor || "#ffffff" }}>
                      <p className="font-black text-2xl mb-5" style={{ color: whyNumberColor || sc, fontFamily: "Georgia, serif" }}>{card.number || String(idx + 1).padStart(2, '0')}</p>
                      <h3 className="font-black text-lg mb-3 leading-tight" style={{ color: whyCardTitleColor || "#111827" }}>{card.title}</h3>
                      <p className="text-sm leading-relaxed" style={{ color: whyCardDescColor || "#6b7280" }}>{card.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {homeProd.length > 0 && (
            <div className="py-14 px-5 sm:px-10" style={{ backgroundColor: homeProductsBg }}>
              <div className="max-w-7xl mx-auto">
                <div className="text-center mb-10">
                  <h2 className="text-2xl sm:text-3xl font-black text-gray-900">Featured <span style={{ color: pc }}>Products</span></h2>
                </div>
                <ProdGrid list={homeProd} />
                <div className="text-center mt-8">
                  <button onClick={() => setTab("products")}
                    className="inline-flex items-center gap-2 font-bold text-sm px-6 py-3 rounded-xl border-2 transition cursor-pointer"
                    style={{ borderColor: pc, color: pc }}
                    onMouseEnter={e => { e.currentTarget.style.backgroundColor = pc; e.currentTarget.style.color = "#fff"; }}
                    onMouseLeave={e => { e.currentTarget.style.backgroundColor = "transparent"; e.currentTarget.style.color = pc; }}>
                    View All Products →
                  </button>
                </div>
              </div>
            </div>
          )}

          {certs.filter(c => c.name && c.checked !== false).length > 0 && (
            <div className="py-12 px-5" style={{ backgroundColor: homeCertBg }}>
              <div className="max-w-7xl mx-auto">
                <h3 className="text-center text-xl font-black text-gray-800 mb-8">Our Certifications</h3>
                <CertCards list={certs} />
              </div>
            </div>
          )}

          {seller.showContactOnHome !== false && (
            <div className="py-10 px-4 sm:py-12 sm:px-5" style={{ backgroundColor: homeContactBg }}>
              <div className="max-w-5xl mx-auto rounded-[2rem] sm:rounded-[2.5rem] shadow-2xl px-6 py-10 sm:px-10 sm:py-14 flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden" style={{ backgroundColor: pc }}>
                <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-black opacity-10 rounded-full blur-2xl translate-y-1/3 -translate-x-1/4"></div>
                
                <div className="flex-1 relative z-10 text-center md:text-left">
                  <p className="text-xs font-black uppercase tracking-[0.25em] mb-3" style={{ color: sc }}>Let&apos;s Talk</p>
                  <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-white mb-4 leading-[1.15]" style={{ fontFamily: "Georgia, serif" }}>
                    Looking for a reliable<br/>
                    <span className="opacity-70">partner?</span>
                  </h2>
                  <p className="text-white/80 text-sm sm:text-base md:text-lg leading-relaxed max-w-xl font-medium">
                    {seller.homeContactDesc || `For retail, distribution, hotel, catering and bulk requirements, connect with ${seller.name}.`}
                  </p>
                </div>
                <div className="flex-shrink-0 relative z-10 w-full md:w-auto">
                  <button onClick={() => openInquiry()}
                    className="w-full md:w-auto px-8 py-4 rounded-full font-bold text-base transition-transform hover:scale-105 shadow-xl flex items-center justify-center gap-3 cursor-pointer"
                    style={{ backgroundColor: sc, color: pc }}>
                    Send an Enquiry <span className="text-xl">&rarr;</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ══ ABOUT ══ */}
      {tab === "about" && !selProd && (
        <div style={{ backgroundColor: aboutBg }}>
          {/* About banner top-right + text left layout */}
          {(seller.about || seller.description) && (
            <div className="py-16" style={{ backgroundColor: aboutBg }}>
              <div className="max-w-7xl mx-auto px-5 sm:px-8">
                <p className="text-xs font-black uppercase tracking-widest mb-2" style={{ color: pc }}>About Us</p>
                <h2 className="text-3xl sm:text-4xl font-black text-gray-900 mb-5 leading-tight">About {seller.name}</h2>
                {/* Responsive About Layout: image and full flowing text without clipping */}
                <div className="flow-root">
                  {seller.aboutImageUrl && (
                    <div style={{ float: 'right', maxWidth: '480px', width: '45%', marginLeft: '32px', marginBottom: '24px' }}
                      className="hidden lg:block rounded-2xl overflow-hidden shadow-xl flex-shrink-0">
                      <img src={seller.aboutImageUrl} alt={seller.name}
                        className="w-full object-cover rounded-2xl"
                        style={{ maxHeight: '420px' }}
                        loading="lazy"
                        decoding="async" />
                    </div>
                  )}
                  {seller.aboutImageUrl && (
                    <div className="block lg:hidden mb-6 rounded-2xl overflow-hidden shadow-xl">
                      <img src={seller.aboutImageUrl} alt={seller.name}
                        className="w-full object-cover rounded-2xl max-h-[300px]"
                        loading="lazy"
                        decoding="async" />
                    </div>
                  )}
                  {/<[a-z][\s\S]*>/i.test(seller.about || seller.description || "") ? (
                    <div
                      className="prose max-w-none text-base leading-relaxed break-words [&>p]:mb-4 [&>p:last-child]:mb-0 [&>ul]:list-disc [&>ul]:pl-5 [&>ol]:list-decimal [&>ol]:pl-5 [&>h1]:text-2xl [&>h2]:text-xl [&>h3]:text-lg [&>h1]:font-black [&>h2]:font-black [&>h3]:font-black"
                      style={{ color: aboutTextColor }}
                      dangerouslySetInnerHTML={{ __html: formatRichHtml(seller.about || seller.description || "") }}
                    />
                  ) : (
                    formatRichHtml(seller.about || seller.description || "").split(/\n\n+/).filter(p => p.trim()).map((para, pi) => (
                      <p key={pi} className="leading-relaxed text-base mb-4 last:mb-0 break-words" style={{ color: aboutTextColor }}>{para.trim()}</p>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Expansion Locations (About tab only) */}
          {preferredStates.length > 0 && (() => {
            const rawStates = preferredStates;

            const ZONES = [
              {
                id: "east",
                name: "East",
                states: ["Bihar", "Sikkim", "Arunachal Pradesh", "Nagaland", "Manipur", "Mizoram", "Tripura", "Meghalaya", "Assam", "West Bengal", "Jharkhand", "Odisha", "Chhattisgarh"]
              },
              {
                id: "west",
                name: "WEST",
                states: ["Rajasthan", "Madhya Pradesh", "Gujarat", "Daman & Diu", "Dadra & Nagar Haveli", "Maharashtra", "Goa"]
              },
              {
                id: "south",
                name: "SOUTH",
                states: ["Andhra Pradesh", "Karnataka", "Lakshadweep", "Kerala", "Tamil Nadu", "Telangana", "Puducherry", "Andaman & Nicobar"]
              },
              {
                id: "north",
                name: "NORTH",
                states: ["Jammu & Kashmir", "Himachal Pradesh", "Punjab", "Chandigarh", "Uttarakhand", "Haryana", "Delhi", "Uttar Pradesh"]
              }
            ];

            const isPanIndia = rawStates.some(s => s.toLowerCase().includes("all") || s.toLowerCase().includes("pan india"));

            const activeZones = ZONES.map(z => {
              if (isPanIndia) return { ...z, matchedStates: z.states };
              const matched = z.states.filter(zs => rawStates.some(rs => rs.toLowerCase().trim() === zs.toLowerCase().trim()));
              return { ...z, matchedStates: matched };
            }).filter(z => z.matchedStates.length > 0);

            const displayZones = activeZones.length > 0 ? activeZones : ZONES.map(z => ({ ...z, matchedStates: rawStates }));

            return (
              <div className="py-14" style={{ backgroundColor: aboutBg }}>
                <div className="max-w-7xl mx-auto px-5 sm:px-8">
                  <div className="border-b border-gray-200 pb-3 mb-6">
                    <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-wider uppercase">
                      EXPANSION LOCATIONS
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                    {displayZones.map((zone) => (
                      <div key={zone.id} className="bg-white rounded-lg border-2 border-slate-700/80 p-5 sm:p-6 shadow-xs hover:shadow-sm transition-shadow">
                        <div className="inline-block border-b-2 border-slate-900 pb-1 mb-3">
                          <h3 className="text-base sm:text-lg font-black text-gray-900 tracking-wide uppercase">
                            {zone.name}
                          </h3>
                        </div>
                        <p className="text-sm text-gray-600 font-medium leading-relaxed">
                          {zone.matchedStates.join(", ")}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Company Details Table — darker border, wider max-width */}
          {compRows.length > 0 && (
            <div className="py-16" style={{ backgroundColor: aboutCompanyBg }}>
              <div className="max-w-7xl mx-auto px-5 sm:px-8">
                <h2 className="text-3xl font-black text-center mb-2" style={{ color: aboutCompanyText }}>Company Details</h2>
                <div className="w-20 h-1 rounded-full mx-auto mb-10" style={{ backgroundColor: pc }} />
                <div className="w-full bg-white rounded-2xl overflow-hidden shadow-2xl border-2 border-gray-300">
                  <table className="w-full border-collapse">
                    <tbody>
                      {compRows.map((row, i) => (
                        <tr key={i} className={`border-b-2 border-gray-200 hover:bg-gray-50/80 transition-colors ${i === compRows.length - 1 ? 'border-b-0' : ''}`}>
                          <th className="w-1/3 sm:w-1/4 px-6 sm:px-8 py-5 font-black text-sm align-middle border-r-2 border-gray-200 text-left bg-gray-50" style={{ color: aboutCompanyText }}>{row.label}</th>
                          <td className="w-2/3 sm:w-3/4 px-6 sm:px-8 py-5 text-sm font-semibold align-middle text-left" style={{ color: aboutCompanyText }}>{row.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {(seller.mission || seller.vision || seller.values || seller.commitment) && (
            <div className="py-16" style={{ backgroundColor: aboutMissionBg || aboutBg }}>
              <div className="max-w-7xl mx-auto px-5 sm:px-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {[
                    { icon: "🎯", title: seller.missionTitle || "Our Mission", body: seller.mission },
                    { icon: "👁️", title: seller.visionTitle || "Our Vision", body: seller.vision },
                    { icon: "💎", title: seller.valuesTitle || "Our Values", body: seller.values },
                    { icon: "🤝", title: seller.commitmentTitle || "Our Commitment", body: seller.commitment },
                  ].filter(c => c.body).map((card, i) => (
                    <div key={i} className="bg-white rounded-2xl p-6 hover:-translate-y-1 shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 flex flex-col justify-center">
                      <div className="w-12 h-12 rounded-xl bg-gray-50 flex items-center justify-center text-2xl mb-4 border border-gray-100 shadow-sm">{card.icon}</div>
                      <h3 className="font-black text-lg mb-2" style={{ color: pc }}>{card.title}</h3>
                      <p className="text-sm leading-relaxed font-medium" style={{ color: aboutTextColor }}>{card.body}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {infra.filter(i => i.title).length > 0 && (
            <div className="py-16" style={{ backgroundColor: aboutInfraBg || aboutBg }}>
              <div className="max-w-7xl mx-auto px-5 sm:px-8">
                <h2 className="text-2xl font-black text-gray-900 text-center mb-1">{seller.infrastructureTitle || "Our Infrastructure"}</h2>
                <div className="w-16 h-1 rounded-full mx-auto mb-8" style={{ backgroundColor: pc }} />
                {seller.infrastructureDesc && <p className="text-gray-600 text-center mb-8 max-w-2xl mx-auto">{seller.infrastructureDesc}</p>}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {infra.filter(i => i.title).map((item, i) => (
                    <div key={i} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition">
                      {item.imageUrl && <img src={item.imageUrl} alt={item.title} className="w-full h-48 object-cover" loading="lazy" decoding="async" />}
                      <div className="p-4">
                        <h4 className="font-bold text-gray-900 text-sm mb-1">{item.title}</h4>
                        {item.description && <p className="text-gray-500 text-xs">{item.description}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {certs.filter(c => c.name && c.checked !== false).length > 0 && (
            <div className="py-16" style={{ backgroundColor: aboutCertBg || aboutBg }}>
              <div className="max-w-7xl mx-auto px-5 sm:px-8">
                <h2 className="text-2xl font-black text-gray-900 text-center mb-1">Our Certifications</h2>
                <div className="w-16 h-1 rounded-full mx-auto mb-8" style={{ backgroundColor: pc }} />
                <CertCards list={certs} />
              </div>
            </div>
          )}

          {products.length > 0 && (
            <div className="py-16" style={{ backgroundColor: aboutBg }}>
              <div className="max-w-7xl mx-auto px-5 sm:px-8">
                <div className="text-center mb-8">
                  <p className="text-xs font-black uppercase tracking-widest mb-2" style={{ color: pc }}>Our Products</p>
                  <h2 className="text-2xl sm:text-3xl font-black text-gray-900">What We Offer</h2>
                </div>
                <ProdGrid list={products.slice(0, 6)} />
                {products.length > 6 && (
                  <div className="text-center mt-6">
                    <button onClick={() => setTab("products")}
                      className="inline-flex items-center gap-2 font-bold text-sm px-6 py-3 rounded-xl border-2 transition cursor-pointer"
                      style={{ borderColor: pc, color: pc }}
                      onMouseEnter={e => { e.currentTarget.style.backgroundColor = pc; e.currentTarget.style.color = "#fff"; }}
                      onMouseLeave={e => { e.currentTarget.style.backgroundColor = "transparent"; e.currentTarget.style.color = pc; }}>
                      View All Products →
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ══ PRODUCTS ══ */}
      {tab === "products" && !selProd && (
        <div className="py-20 px-5 sm:px-8" style={{ backgroundColor: productsBg }}>
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-10">
              <p className="text-xs font-black uppercase tracking-widest mb-1.5" style={{ color: pc }}>Our Products</p>
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900">A wide range of pure and authentic products</h2>
            </div>
            {cats.length > 1 && (
              <div className="flex flex-wrap gap-2 mb-8 justify-center">
                <button onClick={() => setSelCat("all")} className="text-xs font-black px-5 py-2.5 rounded-xl transition cursor-pointer" style={selCat === "all" ? { backgroundColor: pc, color: "#fff" } : { backgroundColor: "#fff", color: "#374151", border: "1px solid #e5e7eb" }}>All Products</button>
                {cats.filter(c => c.id !== "all").map(cat => (
                  <button key={cat.id} onClick={() => setSelCat(cat.id)} className="text-xs font-black px-5 py-2.5 rounded-xl transition cursor-pointer" style={selCat === cat.id ? { backgroundColor: pc, color: "#fff" } : { backgroundColor: "#fff", color: "#374151", border: "1px solid #e5e7eb" }}>{cat.name}</button>
                ))}
              </div>
            )}
            {filtProd.length > 0
              ? <ProdGrid list={filtProd} />
              : <div className="text-center py-16 text-gray-500"><p className="text-4xl mb-3">📦</p><p className="font-semibold">No products found</p></div>
            }
          </div>
        </div>
      )}

      {/* ══ CONTACT ══ */}
      {tab === "contact" && !selProd && (
        <div>
          {/* Contact Banner — taller, bold visual */}
          {seller.contactBannerUrl && (
            <div className="w-full overflow-hidden shadow-lg">
              <img src={seller.contactBannerUrl} alt="Contact Banner" className="w-full object-cover" style={{ maxHeight: "320px", objectPosition: "center" }} loading="lazy" decoding="async" />
            </div>
          )}
          <div className="min-h-screen" style={{ backgroundColor: contactBg }}>
            <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16">
              <div className="text-center mb-14">
                <p className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: pc }}>Get In Touch</p>
                <h2 className="text-3xl sm:text-4xl font-black text-gray-900 mb-3">We&apos;d love to hear from you</h2>
                <p className="text-gray-500 text-base max-w-xl mx-auto">Reach out to us for any inquiries, partnerships, or distributor opportunities.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-5 gap-0 rounded-3xl overflow-hidden shadow-2xl border border-gray-200">
                <div className="lg:col-span-2 p-6 sm:p-10 flex flex-col justify-between" style={{ backgroundColor: pc }}>
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                      <h3 className="text-white font-black text-2xl">Contact Information</h3>
                      {hasDirectContactAccess && (
                        <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 whitespace-nowrap">
                          {accessCheck.reason === "category_match" ? "✓ Category Matched (Unlocked)" : "✓ Verified Access"}
                        </span>
                      )}
                    </div>
                    <p className="text-white/70 text-sm mb-6">Reach us directly or connect through Koop India Verified Network.</p>

                    {!hasDirectContactAccess && (
                      <div className="p-4 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-sm space-y-2.5 mb-6 text-xs text-white/90">
                        <div className="flex items-center gap-1.5 font-black text-amber-300">
                          <span>🔒</span>
                          <span className="uppercase tracking-wider text-[11px]">Direct Contact Protected</span>
                        </div>
                        <p className="leading-relaxed opacity-90 text-[11px]">
                          {accessCheck.message || "Direct phone and email are unlocked for verified buyers registered in the matching category."}
                        </p>
                        {currentUser?.role !== "buyer" && (
                          <a
                            href={`/adminpanel/login?redirect=/${slug}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white text-gray-900 font-bold text-xs hover:bg-orange-50 transition shadow"
                          >
                            <span>Buyer Login to Unlock Contact</span>
                            <span>→</span>
                          </a>
                        )}
                      </div>
                    )}

                    <div className="space-y-6">
                      {[seller.address, seller.city, seller.state, seller.pincode].filter(Boolean).length > 0 && (
                        <div className="flex items-start gap-4">
                          <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center text-xl flex-shrink-0">📍</div>
                          <div>
                            <p className="text-white/60 text-xs font-bold uppercase tracking-widest mb-0.5">Address</p>
                            <p className="text-white font-semibold text-sm leading-relaxed">{[seller.address, seller.city, seller.state, seller.pincode].filter(Boolean).join(", ")}</p>
                          </div>
                        </div>
                      )}
                      {displayPhone && (
                        <a href={`tel:${displayPhone}`} className="flex items-center gap-4 group cursor-pointer">
                          <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center text-xl flex-shrink-0 group-hover:bg-white/25 transition">📞</div>
                          <div>
                            <p className="text-white/60 text-xs font-bold uppercase tracking-widest mb-0.5">
                              {hasDirectContactAccess ? "Direct Phone" : "Koop India Desk"}
                            </p>
                            <p className="text-white font-bold text-sm group-hover:underline">{displayPhone}</p>
                          </div>
                        </a>
                      )}
                      {displayEmail && (
                        <a href={`mailto:${displayEmail}`} className="flex items-center gap-4 group cursor-pointer">
                          <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center text-xl flex-shrink-0 group-hover:bg-white/25 transition">✉️</div>
                          <div>
                            <p className="text-white/60 text-xs font-bold uppercase tracking-widest mb-0.5">Direct Email</p>
                            <p className="text-white font-bold text-sm group-hover:underline break-all">{displayEmail}</p>
                          </div>
                        </a>
                      )}
                      {hasDirectContactAccess && (seller.whatsapp || seller.phone) ? (
                        <a
                          href={`https://wa.me/${(seller.whatsapp || seller.phone).replace(/\D/g, "")}?text=Hi, I am reaching out from Koop India regarding your products on ${seller.name}.`}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-4 group cursor-pointer"
                        >
                          <div className="w-11 h-11 rounded-2xl bg-emerald-500/30 border border-emerald-400/40 flex items-center justify-center text-xl flex-shrink-0">💬</div>
                          <div>
                            <p className="text-emerald-300 text-xs font-bold uppercase tracking-widest mb-0.5">WhatsApp Direct</p>
                            <p className="text-white font-bold text-sm group-hover:underline">Chat with Supplier</p>
                          </div>
                        </a>
                      ) : (
                        <a
                          href={`https://wa.me/919599826131?text=Hi Koop India, I am interested in connecting with supplier: ${seller.name} (${slug})`}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-4 group cursor-pointer"
                        >
                          <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center text-xl flex-shrink-0 group-hover:bg-white/25 transition">💬</div>
                          <div>
                            <p className="text-white/60 text-xs font-bold uppercase tracking-widest mb-0.5">Koop India Desk</p>
                            <p className="text-white font-bold text-sm group-hover:underline">Connect on WhatsApp</p>
                          </div>
                        </a>
                      )}
                      {(() => {
                        let finalUrl = seller.mapUrl;
                        if (finalUrl && finalUrl.includes("<iframe") && finalUrl.includes("src=")) {
                          const match = finalUrl.match(/src="([^"]+)"/);
                          if (match) finalUrl = match[1];
                        }
                        
                        if (!finalUrl || (!finalUrl.includes("embed") && finalUrl.includes("google.com/maps"))) {
                          const addressParts = [seller.address, seller.city, seller.state, seller.pincode].filter(Boolean);
                          if (addressParts.length > 0) {
                            finalUrl = `https://maps.google.com/maps?q=${encodeURIComponent(addressParts.join(", "))}&t=&z=13&ie=UTF8&iwloc=&output=embed`;
                          } else {
                            finalUrl = null;
                          }
                        }

                        return finalUrl ? (
                          <div className="w-full mt-8 rounded-2xl overflow-hidden border-2 border-white/10 opacity-90 hover:opacity-100 transition-opacity bg-white/5" style={{ height: "220px" }}>
                            <iframe 
                              src={finalUrl}
                              width="100%" 
                              height="100%" 
                              style={{ border: 0 }} 
                              allowFullScreen="" 
                              loading="lazy" 
                              referrerPolicy="no-referrer-when-downgrade"
                            />
                          </div>
                        ) : null;
                      })()}
                    </div>
                  </div>
                  {Object.values(social).some(Boolean) && (
                    <div className="mt-10 pt-8 border-t border-white/20">
                      <p className="text-white/60 text-xs font-black uppercase tracking-widest mb-4">Follow Us</p>
                      <div className="flex gap-3">
                        {Object.entries(social).filter(([, v]) => v).map(([key, url]) => {
                          const paths = SOCIAL_ICONS[key]; if (!paths) return null;
                          return (
                            <a key={key} href={url} target="_blank" rel="noreferrer"
                              className="w-10 h-10 rounded-xl flex items-center justify-center bg-white/15 hover:bg-white/30 text-white shadow transition-all hover:scale-110 cursor-pointer">
                              <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                                {Array.isArray(paths) ? paths.map((p, i) => <path key={i} d={p} />) : <path d={paths} />}
                              </svg>
                            </a>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-3 bg-white p-6 sm:p-10">
                  <h3 className="font-black text-gray-900 text-2xl mb-1">Send Us a Message</h3>
                  <p className="text-gray-400 text-sm mb-8">We&apos;ll get back to you within 24 hours.</p>

                  {contactSuccess ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                      <div className="text-5xl mb-4">✅</div>
                      <h4 className="text-xl font-black text-gray-900 mb-2">Message Sent!</h4>
                      <p className="text-gray-500 text-sm mb-6">Thank you for reaching out. We&apos;ll get back to you soon.</p>
                      <button onClick={() => setContactSuccess(false)} className="px-6 py-2.5 rounded-xl font-bold text-sm text-white cursor-pointer" style={{ backgroundColor: pc }}>Send Another</button>
                    </div>
                  ) : (
                    <form onSubmit={onSubmit} className="space-y-5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-gray-600 mb-1.5 uppercase tracking-wider">Your Name *</label>
                          <input type="text" required placeholder="Enter your name" value={contactForm.name} onChange={e => setContactForm(p => ({ ...p, name: e.target.value }))}
                            className="w-full px-4 py-3.5 rounded-xl border-2 border-gray-100 text-sm outline-none transition bg-gray-50 placeholder:text-gray-400 font-medium"
                            onFocus={e => e.target.style.borderColor = pc} onBlur={e => e.target.style.borderColor = '#f3f4f6'} />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-gray-600 mb-1.5 uppercase tracking-wider">Phone *</label>
                          <input type="tel" required placeholder="Enter your phone number" value={contactForm.phone} onChange={e => setContactForm(p => ({ ...p, phone: e.target.value }))}
                            className="w-full px-4 py-3.5 rounded-xl border-2 border-gray-100 text-sm outline-none transition bg-gray-50 placeholder:text-gray-400 font-medium"
                            onFocus={e => e.target.style.borderColor = pc} onBlur={e => e.target.style.borderColor = '#f3f4f6'} />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1.5 uppercase tracking-wider">Email Address</label>
                        <input type="email" placeholder="you@example.com" value={contactForm.email} onChange={e => setContactForm(p => ({ ...p, email: e.target.value }))}
                          className="w-full px-4 py-3.5 rounded-xl border-2 border-gray-100 text-sm outline-none transition bg-gray-50 placeholder:text-gray-400 font-medium"
                          onFocus={e => e.target.style.borderColor = pc} onBlur={e => e.target.style.borderColor = '#f3f4f6'} />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1.5 uppercase tracking-wider">Inquiry Type *</label>
                        <select required value={contactForm.subject} onChange={e => setContactForm(p => ({ ...p, subject: e.target.value }))}
                          className="w-full px-4 py-3.5 rounded-xl border-2 border-gray-100 text-sm outline-none transition text-gray-700 bg-gray-50 cursor-pointer font-medium"
                          onFocus={e => e.target.style.borderColor = pc} onBlur={e => e.target.style.borderColor = '#f3f4f6'}>
                          <option value="" disabled>Select inquiry type...</option>
                          <option value="General Inquiry">General Inquiry</option>
                          <option value="Product Inquiry">Product Inquiry</option>
                          <option value="Apply for Distributor / Buyer">Apply for Distributor / Buyer</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1.5 uppercase tracking-wider">Your Message *</label>
                        <textarea rows={5} required placeholder="Write your message here..." value={contactForm.message} onChange={e => setContactForm(p => ({ ...p, message: e.target.value }))}
                          className="w-full px-4 py-3.5 rounded-xl border-2 border-gray-100 text-sm outline-none resize-none transition bg-gray-50 placeholder:text-gray-400 font-medium"
                          onFocus={e => e.target.style.borderColor = pc} onBlur={e => e.target.style.borderColor = '#f3f4f6'} />
                      </div>
                      <button type="submit" disabled={contactSubmitting}
                        className="w-full text-white font-black py-4 rounded-xl shadow-lg hover:opacity-90 hover:-translate-y-0.5 transition-all text-sm cursor-pointer tracking-wide disabled:opacity-60"
                        style={{ backgroundColor: pc }}>
                        {contactSubmitting ? "Sending..." : "Send Message →"}
                      </button>
                    </form>
                  )}
                </div>
              </div>

              {seller.mapEmbedUrl && (
                <div className="mt-10 rounded-2xl overflow-hidden shadow-md border border-gray-200" style={{ height: "350px" }}>
                  <iframe src={seller.mapEmbedUrl} width="100%" height="100%" style={{ border: 0 }} allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ══ PRODUCT DETAIL PAGE ══ */}
      {selProd && (() => {
        const allProdTabs = [
          { id: "description", label: "Description", show: !!(selProd.about || selProd.keyHighlights || selProd.benefits || selProd.whyChoose || selProd.suitableFor || selProd.features) },
          { id: "specifications", label: "Specifications", show: !!(selProd.netWeight || selProd.shelfLife || selProd.storageInstructions || selProd.packagingType || selProd.productType || selProd.specifications || selProd.fssaiNumber) },
          { id: "ingredients", label: "Ingredients", show: !!(selProd.ingredientsList || selProd.ingredients) },
          { id: "applications", label: "Applications", show: !!(selProd.industriesApplications || selProd.usageInstructions) },
          { id: "bulk", label: "Bulk & Export", show: !!(selProd.availablePackaging || selProd.availableVariants || selProd.packaging) },
          { id: "nutrition", label: "Nutrition", show: !!(selProd.nutritionEnergy || selProd.nutritionProtein || selProd.nutritionCarbs) },
        ].filter(t => t.show);
        const curTab = allProdTabs.find(t => t.id === prodTab) ? prodTab : (allProdTabs[0]?.id || "description");
        return (
          <div className="min-h-[80vh]" style={{ backgroundColor: productsBg || "#f8fafc" }}>
                        <div className="border-b border-gray-200 bg-white px-4 sm:px-8 py-3 flex items-center gap-4">
              <button onClick={() => setSelProd(null)}
                className="flex items-center gap-2 text-sm font-black px-4 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 transition cursor-pointer shadow-sm"
                style={{ color: pc }}>
                <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}><path d="m15 18-6-6 6-6" /></svg>
                Back
              </button>
              <nav className="text-xs text-gray-400 font-semibold flex items-center gap-1">
                <button onClick={() => { setSelProd(null); setTab("products"); }} className="hover:text-gray-700 cursor-pointer transition">Products</button>
                <span>/</span>
                <span className="text-gray-700">{selProd.name}</span>
              </nav>
            </div>

            <div className="max-w-6xl mx-auto px-4 sm:px-8 py-12">
              {/* Top: Image + Info grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
                                <div className="lg:sticky lg:top-24">
                  <div className="bg-white rounded-3xl border border-gray-200 shadow-lg overflow-hidden relative">
                    {selProd.badge && (
                      <div className="absolute top-0 left-0 z-10 overflow-hidden w-28 h-28 pointer-events-none">
                        <div className="absolute top-6 -left-8 w-40 text-center transform -rotate-45 font-black text-[10px] py-1.5 text-white shadow-lg tracking-wider" style={{ backgroundColor: sc || "#cc0000" }}>
                          {selProd.badge.toUpperCase()}
                        </div>
                      </div>
                    )}
                    <div className="aspect-square flex items-center justify-center p-8" style={{ backgroundColor: productsBg === "#ffffff" ? "#f4ede4" : (productsBg || "#f4ede4") }}>
                      {selProd.imageUrl
                        ? <img src={selProd.imageUrl} alt={selProd.name} className="w-full h-full object-contain drop-shadow-xl" />
                        : <span className="text-8xl">{selProd.emoji || "📦"}</span>}
                    </div>
                  </div>
                </div>

                                <div className="space-y-6">
                  <div>
                    <h1 className="text-3xl sm:text-4xl font-black text-gray-900 leading-tight mb-3" style={{ fontFamily: "Georgia, serif" }}>{selProd.name}</h1>
                    {selProd.tagline && <p className="text-base text-gray-600 font-medium mb-4">{selProd.tagline}</p>}
                    {selProd.price && (
                      <div className="mb-4">
                        <span className="text-2xl font-black" style={{ color: pc }}>{selProd.price}</span>
                      </div>
                    )}
                    {selProd.description && <p className="text-gray-600 leading-relaxed text-sm mb-4">{selProd.description}</p>}
                  </div>

                                    <div className="grid grid-cols-2 gap-y-3 gap-x-6 border-b border-gray-200 pb-5">
                    <div><p className="text-xs font-bold text-gray-400 mb-0.5">Brand</p><p className="text-sm font-semibold text-gray-800">{seller.name}</p></div>
                    {selProd.netWeight && <div><p className="text-xs font-bold text-gray-400 mb-0.5">Net Weight</p><p className="text-sm font-semibold text-gray-800">{selProd.netWeight}</p></div>}
                    {selProd.productType && <div><p className="text-xs font-bold text-gray-400 mb-0.5">Product Type</p><p className="text-sm font-semibold text-gray-800">{selProd.productType}</p></div>}
                    {(selProd.countryOfOrigin || selProd.origin) && <div><p className="text-xs font-bold text-gray-400 mb-0.5">Origin</p><p className="text-sm font-semibold text-gray-800">{selProd.countryOfOrigin || selProd.origin}</p></div>}
                    {selProd.skuCode && <div><p className="text-xs font-bold text-gray-400 mb-0.5">SKU</p><p className="text-sm font-semibold text-gray-800">{selProd.skuCode}</p></div>}
                    {selProd.shelfLife && <div><p className="text-xs font-bold text-gray-400 mb-0.5">Shelf Life</p><p className="text-sm font-semibold text-gray-800">{selProd.shelfLife}</p></div>}
                  </div>

                                    {(selProd.availablePackaging || selProd.availableVariants) && (
                    <div>
                      <p className="text-sm font-black text-gray-900 mb-3">Available Pack Sizes</p>
                      <div className="flex flex-wrap gap-2">
                        {(selProd.availablePackaging || selProd.availableVariants).split(",").map((v, i) => {
                          const val = v.trim();
                          const isActive = selPack === val || (!selPack && i === 0);
                          return (
                            <button key={i} onClick={() => setSelPack(val)}
                              className={`px-4 py-2 rounded-lg text-sm font-bold border-2 transition-all cursor-pointer ${isActive ? "text-white" : "text-gray-700 bg-white hover:bg-gray-50"}`}
                              style={{ backgroundColor: isActive ? pc : "white", borderColor: isActive ? pc : "#e5e7eb" }}>
                              {val}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* CTA buttons (no emoji) */}
                  <div className="space-y-3 pt-2">
                    <button
                      onClick={() => openInquiry(selProd)}
                      className="w-full font-black text-sm py-4 rounded-2xl text-white shadow-lg hover:opacity-90 transition-all cursor-pointer tracking-wide"
                      style={{ backgroundColor: pc }}>Send Inquiry</button>
                    {displayPhone && (
                      <a href={`tel:${displayPhone}`}
                        className="w-full flex items-center justify-center font-bold text-sm py-3.5 rounded-2xl border-2 transition cursor-pointer"
                        style={{ borderColor: pc, color: pc }}>Call to Order</a>
                    )}
                  </div>
                </div>
              </div>

              {/* ── TABS SECTION ── */}
              {allProdTabs.length > 0 && (
                <div className="mt-12 bg-white rounded-3xl border border-gray-200 shadow-sm p-6 sm:p-10">
                                    <div className="border-b border-gray-200 overflow-x-auto scrollbar-none mb-10">
                    <div className="flex min-w-max gap-2">
                      {allProdTabs.map(t => (
                        <button key={t.id} onClick={() => setProdTab(t.id)}
                          className={`px-6 py-4 text-sm font-black uppercase tracking-wider whitespace-nowrap cursor-pointer transition-all ${
                            curTab === t.id ? "border-t-4" : "border-t-4 border-transparent text-gray-800 hover:text-gray-500"
                          }`}
                          style={curTab === t.id ? { color: pc, borderColor: pc } : {}}>
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
                                        <div className="lg:col-span-3">
                                            {curTab === "description" && (
                        <div className="space-y-8">
                          {selProd.about && (
                            <div>
                              <h3 className="text-2xl font-bold text-gray-900 mb-4" style={{ fontFamily: "Georgia, serif" }}>About {selProd.name}</h3>
                              <p className="text-gray-600 leading-relaxed">{selProd.about}</p>
                            </div>
                          )}
                          {selProd.whyChoose && (
                            <div>
                              <h3 className="text-2xl font-bold text-gray-900 mb-4" style={{ fontFamily: "Georgia, serif" }}>Why You&apos;ll Love It</h3>
                              <p className="text-gray-600 leading-relaxed mb-4">{selProd.whyChoose}</p>
                            </div>
                          )}
                          {selProd.keyHighlights && (
                            <div>
                              <h3 className="text-xl font-bold text-gray-900 mb-3">Key Highlights</h3>
                              <ul className="space-y-2">
                                {selProd.keyHighlights.split(/[\n,]/).filter(h => h.trim()).map((h, i) => (
                                  <li key={i} className="flex items-start gap-2.5 text-gray-600">
                                    <span className="w-1.5 h-1.5 rounded-full mt-2 flex-shrink-0 bg-gray-400" />
                                    {h.trim()}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {selProd.benefits && (
                            <div>
                              <h3 className="text-xl font-bold text-gray-900 mb-3">Benefits</h3>
                              <ul className="space-y-2">
                                {selProd.benefits.split(/[\n,]/).filter(b => b.trim()).map((b, i) => (
                                  <li key={i} className="flex items-start gap-2.5 text-gray-600">
                                    <span className="w-1.5 h-1.5 rounded-full mt-2 flex-shrink-0 bg-gray-400" />
                                    {b.trim()}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {selProd.suitableFor && (
                            <div>
                              <h3 className="text-xl font-bold text-gray-900 mb-2">Suitable For</h3>
                              <p className="text-gray-600 leading-relaxed">{selProd.suitableFor}</p>
                            </div>
                          )}
                          {selProd.features && (
                            <div>
                              <h3 className="text-xl font-bold text-gray-900 mb-2">Features</h3>
                              <p className="text-gray-600 leading-relaxed">{selProd.features}</p>
                            </div>
                          )}
                        </div>
                      )}

                                            {curTab === "specifications" && (
                        <div>
                          <table className="w-full">
                            <tbody>
                              {[
                                { label: "Product Type", value: selProd.productType },
                                { label: "Net Weight", value: selProd.netWeight },
                                { label: "Shelf Life", value: selProd.shelfLife },
                                { label: "Storage Instructions", value: selProd.storageInstructions },
                                { label: "Packaging Type", value: selProd.packagingType },
                                { label: "Country of Origin", value: selProd.countryOfOrigin },
                                { label: "FSSAI Number", value: selProd.fssaiNumber },
                                { label: "SKU Code", value: selProd.skuCode },
                              ].filter(r => r.value).map((row, i) => (
                                <tr key={i} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                                  <th className="py-4 pr-6 text-left text-sm font-bold text-gray-800 w-2/5 align-top">{row.label}</th>
                                  <td className="py-4 text-gray-600">{row.value}</td>
                                </tr>
                              ))}
                              {selProd.specifications && selProd.specifications.split(/[\n,]/).filter(s => s.includes(":")).map((s, i) => {
                                const [k, ...v] = s.split(":");
                                return (
                                  <tr key={`s-${i}`} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                                    <th className="py-4 pr-6 text-left text-sm font-bold text-gray-800 w-2/5">{k.trim()}</th>
                                    <td className="py-4 text-gray-600">{v.join(":").trim()}</td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                          {(selProd.isISOCertified || selProd.isFSSAIApproved || selProd.isGMPCertified || selProd.isLabTested || selProd.isQualityChecked || selProd.isNatural || selProd.isOrganic || selProd.isPreservativeFree || selProd.isVegetarian) && (
                            <div className="mt-8 pt-6 border-t border-gray-100">
                              <p className="text-sm font-bold text-gray-800 mb-4 uppercase tracking-wider">Quality & Certifications</p>
                              <div className="flex flex-wrap gap-2">
                                {selProd.isISOCertified && <span className="px-3 py-1.5 rounded-md text-xs font-bold bg-green-50 text-green-700 border border-green-200">ISO Certified</span>}
                                {selProd.isFSSAIApproved && <span className="px-3 py-1.5 rounded-md text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">FSSAI Approved</span>}
                                {selProd.isGMPCertified && <span className="px-3 py-1.5 rounded-md text-xs font-bold bg-purple-50 text-purple-700 border border-purple-200">GMP Certified</span>}
                                {selProd.isLabTested && <span className="px-3 py-1.5 rounded-md text-xs font-bold bg-yellow-50 text-yellow-700 border border-yellow-200">Lab Tested</span>}
                                {selProd.isQualityChecked && <span className="px-3 py-1.5 rounded-md text-xs font-bold bg-orange-50 text-orange-700 border border-orange-200">Quality Checked</span>}
                                {selProd.isNatural && <span className="px-3 py-1.5 rounded-md text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">100% Natural</span>}
                                {selProd.isOrganic && <span className="px-3 py-1.5 rounded-md text-xs font-bold bg-lime-50 text-lime-700 border border-lime-200">Organic</span>}
                                {selProd.isPreservativeFree && <span className="px-3 py-1.5 rounded-md text-xs font-bold bg-teal-50 text-teal-700 border border-teal-200">Preservative Free</span>}
                                {selProd.isVegetarian && <span className="px-3 py-1.5 rounded-md text-xs font-bold bg-green-50 text-green-800 border border-green-300">Vegetarian</span>}
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                                            {curTab === "ingredients" && (
                        <div>
                          <p className="text-gray-600 leading-relaxed text-lg">{selProd.ingredientsList || selProd.ingredients}</p>
                        </div>
                      )}

                                            {curTab === "applications" && (
                        <div className="space-y-6">
                          {selProd.industriesApplications && (
                            <div>
                              <h3 className="text-xl font-bold text-gray-900 mb-4">Industries & Applications</h3>
                              <ul className="space-y-2">
                                {selProd.industriesApplications.split(/[\n,]/).filter(a => a.trim()).map((a, i) => (
                                  <li key={i} className="flex items-start gap-2.5 text-gray-600">
                                    <span className="w-1.5 h-1.5 rounded-full mt-2 flex-shrink-0 bg-gray-400" />
                                    {a.trim()}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {selProd.usageInstructions && (
                            <div>
                              <h3 className="text-xl font-bold text-gray-900 mb-3">Usage Instructions</h3>
                              <p className="text-gray-600 leading-relaxed">{selProd.usageInstructions}</p>
                            </div>
                          )}
                        </div>
                      )}

                                            {curTab === "bulk" && (
                        <div className="space-y-6">
                          {(selProd.availablePackaging || selProd.availableVariants) && (
                            <div>
                              <h3 className="text-xl font-bold text-gray-900 mb-4">Available Pack Sizes</h3>
                              <div className="flex flex-wrap gap-3">
                                {(selProd.availablePackaging || selProd.availableVariants).split(",").map((v, i) => (
                                  <span key={i} className="px-5 py-2.5 rounded-md font-bold border border-gray-200 bg-gray-50 text-gray-800">{v.trim()}</span>
                                ))}
                              </div>
                            </div>
                          )}
                          {selProd.packaging && (
                            <div>
                              <h3 className="text-xl font-bold text-gray-900 mb-3">Packaging Details</h3>
                              <p className="text-gray-600 leading-relaxed">{selProd.packaging}</p>
                            </div>
                          )}
                        </div>
                      )}

                                            {curTab === "nutrition" && (
                        <div>
                          <p className="text-sm text-gray-500 mb-4 font-medium uppercase tracking-wider">Approximate values per 100g serving</p>
                          <table className="w-full">
                            <tbody>
                              {[
                                { label: "Energy", value: selProd.nutritionEnergy },
                                { label: "Protein", value: selProd.nutritionProtein },
                                { label: "Carbohydrates", value: selProd.nutritionCarbs },
                                { label: "Sugar", value: selProd.nutritionSugar },
                                { label: "Fat", value: selProd.nutritionFat },
                                { label: "Sodium", value: selProd.nutritionSodium },
                              ].filter(r => r.value).map((row, i) => (
                                <tr key={i} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                                  <th className="py-4 pr-6 text-left text-sm font-bold text-gray-800 w-2/5">{row.label}</th>
                                  <td className="py-4 text-gray-600">{row.value}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>

                                        <div className="lg:col-span-2">
                      <div className="rounded-2xl p-6 sm:p-8" style={{ backgroundColor: productsBg === "#ffffff" ? "#f4ede4" : (productsBg || "#f4ede4") }}>
                        <h3 className="text-2xl font-bold text-gray-900 mb-6">Get Wholesale Price</h3>
                        {wsSuccess ? (
                          <div className="flex flex-col items-center justify-center py-8 text-center bg-white rounded-xl shadow-sm border border-gray-100">
                            <div className="text-5xl mb-4">✅</div>
                            <h4 className="text-xl font-black text-gray-900 mb-2">Inquiry Sent!</h4>
                            <p className="text-gray-500 text-sm mb-5">Thank you! We&apos;ll contact you soon regarding {selProd.name}.</p>
                            <button onClick={() => setWsSuccess(false)}
                              className="px-5 py-2.5 rounded-xl font-bold text-sm text-white cursor-pointer transition-all hover:opacity-90" style={{ backgroundColor: pc }}>Send Another</button>
                          </div>
                        ) : (
                          <form 
                            className="space-y-4"
                            onSubmit={(e) => onWholesaleSubmit(e, selProd)}
                          >
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <input required name="name" type="text" placeholder="Your Name *" className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-opacity-50 bg-white" style={{ '--tw-ring-color': pc }} />
                              <input required name="phone" type="tel" placeholder="Mobile Number *" className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-opacity-50 bg-white" style={{ '--tw-ring-color': pc }} />
                            </div>
                            <input required name="email" type="email" placeholder="Email Address *" className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-opacity-50 bg-white" style={{ '--tw-ring-color': pc }} />
                            <textarea name="message" placeholder="Message" rows="4" className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-opacity-50 bg-white resize-none" style={{ '--tw-ring-color': pc }}></textarea>

                            <button type="submit" disabled={wsSubmitting} className="w-full font-bold text-sm py-4 rounded-xl text-white transition-all hover:opacity-90 mt-2 shadow-md cursor-pointer disabled:opacity-60" style={{ backgroundColor: pc }}>
                              {wsSubmitting ? "SENDING..." : "GET QUOTATION"}
                            </button>
                          </form>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* ══ FOOTER ══ */}
      <footer className="pt-20 pb-12 mt-12" style={{ backgroundColor: fBg, color: fText }}>
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8 border-b pb-12" style={{ borderColor: fText + "15" }}>
            <div className="lg:pr-4">
              <h3 className="text-xl font-bold mb-4" style={{ color: sc, fontFamily: 'Georgia, serif' }}>{seller.name.toUpperCase()}</h3>
              <p className="text-sm opacity-90 leading-relaxed font-medium mb-6">
                {seller.aboutText || seller.footerAbout || "Authentic products crafted with tradition, quality, and passion."}
              </p>
              {Object.values(social).some(Boolean) && (
                <div className="flex gap-3">
                  {Object.entries(social).filter(([, v]) => v).map(([key, url]) => {
                    const paths = SOCIAL_ICONS[key]; if (!paths) return null;
                    return (
                      <a key={key} href={url} target="_blank" rel="noreferrer"
                        className="w-9 h-9 rounded-full flex items-center justify-center hover:opacity-80 transition-all hover:scale-110 cursor-pointer shadow-sm"
                        style={{ backgroundColor: sc, color: fBg }} title={key}>
                        <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                          {Array.isArray(paths) ? paths.map((p, i) => <path key={i} d={p} fill="currentColor" stroke="none" />) : <path d={paths} fill="currentColor" stroke="none" />}
                        </svg>
                      </a>
                    );
                  })}
                </div>
              )}
            </div>

            <div>
              <h4 className="font-bold text-base mb-5" style={{ color: sc, fontFamily: 'Georgia, serif' }}>QUICK LINKS</h4>
              <ul className="space-y-2.5 text-sm font-medium opacity-90">
                {NAV.map(t => (
                  <li key={t}>
                    <button onClick={() => { setSelProd(null); setTab(t); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="hover:opacity-100 hover:translate-x-1 transition-all cursor-pointer">{NL[t]}</button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-base mb-5" style={{ color: sc, fontFamily: 'Georgia, serif' }}>OUR PRODUCTS</h4>
              <ul className="space-y-2.5 text-sm font-medium opacity-90">
                {products.slice(0, 5).map((p, i) => (
                  <li key={i}>
                    <button onClick={() => { setSelProd(p); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="hover:opacity-100 hover:translate-x-1 transition-all cursor-pointer text-left line-clamp-1">{p.name}</button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-base mb-5" style={{ color: sc, fontFamily: 'Georgia, serif' }}>CONTACT</h4>
              <div className="space-y-3 text-sm font-medium opacity-90">
                {[seller.address, seller.city, seller.state, seller.pincode].filter(Boolean).length > 0 && <p className="leading-relaxed">{[seller.address, seller.city, seller.state, seller.pincode].filter(Boolean).join(", ")}</p>}
                {displayEmail && <p><a href={`mailto:${displayEmail}`} className="hover:opacity-100 transition break-all">{displayEmail}</a></p>}
                {displayPhone && <p><a href={`tel:${displayPhone}`} className="hover:opacity-100 transition">{displayPhone}</a></p>}
                <p className="opacity-75 pt-2">Manufacturer | Brand Owner | Exporter</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-between pt-8 border-t mt-8" style={{ borderColor: fText + "15" }}>
            <div className="text-[11px] opacity-70 font-medium mb-4 md:mb-0">
              © {new Date().getFullYear()} {seller.name}. All rights reserved.
            </div>
            <div className="text-[11px] font-bold">
              <Link href="/" className="opacity-70 hover:opacity-100 transition px-3 py-1.5 rounded-lg bg-black/5">{fCopy}</Link>
            </div>
          </div>
        </div>
      </footer>

      {/* ══ INQUIRY POPUP MODAL ══ */}
      {showInquiryPopup && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)' }}
          onClick={e => { if (e.target === e.currentTarget) setShowInquiryPopup(false); }}>
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-[fadeIn_0.2s_ease]" style={{ animation: 'slideUp 0.25s ease' }}>
                        <div className="px-6 py-4 flex items-center justify-between" style={{ backgroundColor: pc }}>
              <div>
                <h3 className="text-white font-black text-lg">{inquiryProd ? `Inquiry: ${inquiryProd.name}` : 'Send Inquiry'}</h3>
                <p className="text-white/70 text-xs mt-0.5">We&apos;ll get back to you within 24 hours</p>
              </div>
              <button onClick={() => setShowInquiryPopup(false)}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition cursor-pointer">✕</button>
            </div>
                        <div className="p-6">
              {inquirySuccess ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <div className="text-5xl mb-4">✅</div>
                  <h4 className="text-xl font-black text-gray-900 mb-2">Inquiry Sent!</h4>
                  <p className="text-gray-500 text-sm mb-5">Thank you! We&apos;ll contact you soon{inquiryProd ? ` regarding ${inquiryProd.name}` : ''}.</p>
                  <div className="flex gap-3">
                    <button onClick={() => { setInquirySuccess(false); setInquiryForm({ name: '', phone: '', email: '', message: '' }); }}
                      className="px-5 py-2.5 rounded-xl font-bold text-sm border border-gray-200 hover:bg-gray-50 cursor-pointer">Send Another</button>
                    <button onClick={() => setShowInquiryPopup(false)}
                      className="px-5 py-2.5 rounded-xl font-bold text-sm text-white cursor-pointer" style={{ backgroundColor: pc }}>Close</button>
                  </div>
                </div>
              ) : (
                <form onSubmit={onInquirySubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-gray-600 mb-1 uppercase tracking-wider">Your Name *</label>
                      <input type="text" required placeholder="Enter your name" value={inquiryForm.name}
                        onChange={e => setInquiryForm(p => ({ ...p, name: e.target.value }))}
                        className="w-full px-3.5 py-3 rounded-xl border-2 border-gray-100 text-sm outline-none bg-gray-50 font-medium transition"
                        onFocus={e => e.target.style.borderColor = pc} onBlur={e => e.target.style.borderColor = '#f3f4f6'} />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-600 mb-1 uppercase tracking-wider">Phone *</label>
                      <input type="tel" required placeholder="Enter your phone number" value={inquiryForm.phone}
                        onChange={e => setInquiryForm(p => ({ ...p, phone: e.target.value }))}
                        className="w-full px-3.5 py-3 rounded-xl border-2 border-gray-100 text-sm outline-none bg-gray-50 font-medium transition"
                        onFocus={e => e.target.style.borderColor = pc} onBlur={e => e.target.style.borderColor = '#f3f4f6'} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1 uppercase tracking-wider">Email</label>
                    <input type="email" placeholder="Enter your email address" value={inquiryForm.email}
                      onChange={e => setInquiryForm(p => ({ ...p, email: e.target.value }))}
                      className="w-full px-3.5 py-3 rounded-xl border-2 border-gray-100 text-sm outline-none bg-gray-50 font-medium transition"
                      onFocus={e => e.target.style.borderColor = pc} onBlur={e => e.target.style.borderColor = '#f3f4f6'} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1 uppercase tracking-wider">Message</label>
                    <textarea rows={3} placeholder="Enter your message..." value={inquiryForm.message}
                      onChange={e => setInquiryForm(p => ({ ...p, message: e.target.value }))}
                      className="w-full px-3.5 py-3 rounded-xl border-2 border-gray-100 text-sm outline-none resize-none bg-gray-50 font-medium transition"
                      onFocus={e => e.target.style.borderColor = pc} onBlur={e => e.target.style.borderColor = '#f3f4f6'} />
                  </div>
                  <button type="submit" disabled={inquirySubmitting}
                    className="w-full text-white font-black py-3.5 rounded-xl shadow-lg hover:opacity-90 transition text-sm cursor-pointer tracking-wide disabled:opacity-60"
                    style={{ backgroundColor: pc }}>
                    {inquirySubmitting ? 'Sending...' : '📩 Send Inquiry →'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
