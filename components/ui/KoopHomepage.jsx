"use client";
import { useState, useEffect, useRef, useMemo, useCallback, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import MarketplaceHeader from "../layout/MarketplaceHeader";
import MarketplaceFooter from "../layout/MarketplaceFooter";
import SellerCard from "./cards/SellerCard";
import BuyerCard from "./cards/BuyerCard";
import { db } from "@/lib/firebase";
import {
  matchCategory,
  matchSubcategory,
  matchState,
  matchCity,
  extractSellerCategories,
  extractBuyerCategories,
  CATEGORY_MAP,
  FILTER_STATES,
  maskBuyerName,
  getBuyerInitials,
} from "@/lib/categoryAccess";
import { useIsLoggedIn } from "@/app/adminpanel/lib/auth";
import { collection, getDocs, query, orderBy, limit, where, doc, getDoc, onSnapshot } from "firebase/firestore";
import { useModal } from "@/context/ModalContext";
import {
  LayoutGrid,
  Sprout,
  Shirt,
  Car,
  Wrench,
  Briefcase,
  FlaskConical,
  Monitor,
  Building2,
  Smartphone,
  Zap,
  BatteryCharging,
  Leaf,
  UtensilsCrossed,
  Armchair,
  Gift,
  Flower2,
  Home,
  BedDouble,
  Stethoscope,
  Hotel,
  Factory,
  Gem,
  Footprints,
  Cog,
  Mountain,
  BookOpen,
  Package,
  Pill,
  Pipette,
  Cylinder,
  Printer,
  Microscope,
  ShieldCheck,
  Trophy,
  Radio,
  Scissors,
  Gamepad2,
  Truck,
} from "lucide-react";

const CATEGORY_ICON_MAP = {
  "Agriculture": Sprout,
  "Apparel & Fashion": Shirt,
  "Automobile": Car,
  "Brass Hardware & Components": Wrench,
  "Business Services": Briefcase,
  "Chemicals": FlaskConical,
  "Computer Hardware & Software": Monitor,
  "Construction & Real Estate": Building2,
  "Consumer Electronics": Smartphone,
  "Electronics & Electrical Supplies": Zap,
  "Energy & Power": BatteryCharging,
  "Environment & Pollution": Leaf,
  "Food & Beverage": UtensilsCrossed,
  "Furniture": Armchair,
  "Gifts & Crafts": Gift,
  "Health & Beauty": Flower2,
  "Home Supplies": Home,
  "Home Textiles & Furnishings": BedDouble,
  "Hospital & Medical Supplies": Stethoscope,
  "Hotel Supplies & Equipment": Hotel,
  "Industrial Supplies": Factory,
  "Jewelry & Gemstones": Gem,
  "Leather & Leather Products": Footprints,
  "Machinery": Cog,
  "Mineral & Metals": Mountain,
  "Office & School Supplies": BookOpen,
  "Packaging & Paper": Package,
  "Pharmaceuticals": Pill,
  "Pipes, Tubes & Fittings": Cylinder,
  "Plastics & Products": Pipette,
  "Printing & Publishing": Printer,
  "Scientific & Laboratory Instruments": Microscope,
  "Security & Protection": ShieldCheck,
  "Sports & Entertainment": Trophy,
  "Telecommunications": Radio,
  "Textiles & Fabrics": Scissors,
  "Toys": Gamepad2,
  "Transportation": Truck,
};


// SVG icon helpers
const Icon = ({ d, size = 20, cls = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={cls}>
    <path d={d} />
  </svg>
);
const SearchIcon = () => <Icon d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" size={18} />;
const StarIcon = ({ filled }) => (
  <svg width={13} height={13} viewBox="0 0 24 24" fill={filled ? "#F97316" : "none"}
    stroke="#F97316" strokeWidth={2}><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
);
const MapPin = () => <Icon d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z M12 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4" size={12} cls="inline" />;
const ArrowRight = () => <Icon d="M5 12h14M12 5l7 7-7 7" size={14} cls="inline" />;
const ChevronLeft = () => <Icon d="M15 18l-6-6 6-6" size={18} />;
const ChevronRight2 = () => <Icon d="M9 18l6-6-6-6" size={18} />;
const ChevronDown = () => <Icon d="M6 9l6 6 6-6" size={14} />;

const proxyImg = (u) => u;

const ini = (n = "") => n.split(" ").slice(0, 2).map(w => w[0] || "").join("").toUpperCase();

const CATEGORIES = Object.keys(CATEGORY_MAP).map(k => ({ label: k, emoji: CATEGORY_MAP[k].emoji, subs: CATEGORY_MAP[k].subs }));

const slugifyCategory = (label = "") =>
  label.toLowerCase().replace(/ & /g, "-").replace(/\s+/g, "-");

const resolveStateOption = (raw = "") => {
  if (!raw || raw === "All States") return "All States";
  return FILTER_STATES.find((st) => st !== "All States" && matchState(raw, st)) || "All States";
};

const isLiveRecord = (item) => {
  const statusNorm = String(item?.status || "").trim().toLowerCase();
  return statusNorm !== "paused" && statusNorm !== "draft";
};

const buildDirectoryHref = (basePath, { q, category, sub, state, city }) => {
  const params = new URLSearchParams();
  if (q && q.trim()) params.set("q", q.trim());
  if (category && category !== "All Categories") params.set("category", category);
  if (sub && sub !== "All") params.set("sub", sub);
  if (state && state !== "All States") params.set("state", state);
  if (city && city.trim()) params.set("city", city.trim());
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
};

const CERTS = ["All Certifications", "FSSAI", "GST", "ISO", "MSME", "Startup India", "BIS", "Organic Certified"];

const WHY = [
  { icon: "🛡️", title: "Verified & Trusted Buyers", desc: "All buyers are verified for quality, authenticity and business reliability." },
  { icon: "🏆", title: "Quality Assurance", desc: "We ensure high quality products from certified manufacturers." },
  { icon: "🤝", title: "Wide Business Network", desc: "Connect with distributors, retailers, exporters and business buyers." },
  { icon: "📍", title: "Nationwide Reach", desc: "Presence across all states of India for strong supply and distribution." },
];

const HOW_STEPS = [
  { num: "01", color: "bg-[#f97316]", label: "Register Your\nBuyer", icon: "📝" },
  { num: "02", color: "bg-[#1d4ed8]", label: "Verification &\nApproval", icon: "✅" },
  { num: "03", color: "bg-[#0ea5e9]", label: "Buyer Profile\nCreation", icon: "📄" },
  { num: "04", color: "bg-[#84cc16]", label: "Lead Generation\n& Promotion", icon: "📢" },
  { num: "05", color: "bg-[#f97316]", label: "Business\nGrowth", icon: "📈" },
];

const TESTIMONIALS = [
  { buyer: "Krivisha Industries", logo: "KI", color: "#1e40af", text: "\"Koop India helped us connect with verified distributors in 18 states and boost our sales by 300%\"", stars: 5 },
  { buyer: "Freemind Notebook", logo: "FN", color: "#059669", text: "\"Through Koop India, we reached thousands of buyers and expanded our buyer visibility nationwide.\"", stars: 5 },
  { buyer: "Hindustan Doors", logo: "HD", color: "#dc2626", text: "\"Excellent platform for buyer promotion and generating quality leads. Highly recommended!\"", stars: 5 },
];

// Skeleton loader
const Skeleton = ({ cls }) => <div className={`animate-pulse bg-gray-200 rounded-lg ${cls}`} />;

// Promotional banner carousel
const BannerSection = ({ banners }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (!banners || banners.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [banners]);

  if (!banners || banners.length === 0) return null;

  return (
    <section className="py-6 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="relative rounded-2xl overflow-hidden shadow-md group">
          <div 
            className="flex transition-transform duration-700 ease-in-out" 
            style={{ transform: `translateX(-${currentIndex * 100}%)` }}
          >
            {banners.map((b, i) => (
              <a key={i} href={b.link || "#"} target={b.link ? "_blank" : "_self"} rel="noopener noreferrer" 
                 className="flex-shrink-0 w-full">
                <img src={b.imageUrl} alt={`Banner ${i}`} className="w-full h-auto min-h-[150px] max-h-[500px] object-cover" />
              </a>
            ))}
          </div>
          
          {banners.length > 1 && (
            <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2 z-10">
              {banners.map((_, i) => (
                <button 
                  key={i} 
                  onClick={() => setCurrentIndex(i)}
                  className={`w-2 h-2 rounded-full transition-all ${i === currentIndex ? 'bg-white w-6 shadow-sm' : 'bg-white/50 hover:bg-white/80'}`}
                  aria-label={`Go to slide ${i + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default function KoopIndiaHomepage() {
  const isLoggedIn = useIsLoggedIn();
  const { onOpenModal } = useModal();
  const router = useRouter();
  const searchParams = useSearchParams();

  // Search and filter state
  const [search, setSearch] = useState(searchParams.get("q") || "");

  const urlCat = searchParams.get("category") || "";
  let initCat = "All Categories";
  if (urlCat) {
    const found = CATEGORIES.find(
      (c) => c.label.toLowerCase() === urlCat.toLowerCase() || slugifyCategory(c.label) === urlCat.toLowerCase()
    );
    if (found) initCat = found.label;
  }
  const [catSel, setCatSel] = useState(initCat);
  const [subCatSel, setSubCatSel] = useState(searchParams.get("sub") || "All");
  const [stateSel, setStateSel] = useState(resolveStateOption(searchParams.get("state") || ""));
  const [citySel, setCitySel] = useState(searchParams.get("city") || "");
  const [certSel, setCertSel] = useState("All Certifications");
  const [catDropOpen, setCatDropOpen] = useState(false);
  const catRef = useRef(null);
  const catScrollRef = useRef(null);
  const scrollCats = (dir) => {
    if (catScrollRef.current) {
      catScrollRef.current.scrollBy({ left: dir * 300, behavior: "smooth" });
    }
  };

  // Firestore entity data state
  const [sellers, setSellers] = useState([]);
  const [buyers, setBuyers] = useState([]);
  const [allBuyers, setAllBuyers] = useState([]);
  const [allSellers, setAllSellers] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [catalogLoading, setCatalogLoading] = useState(false);
  const sellersCatalogLoadedRef = useRef(false);
  const buyersCatalogLoadedRef = useRef(false);
  const sellersCatalogPromiseRef = useRef(null);
  const buyersCatalogPromiseRef = useRef(null);
  const [partnerLogos, setPartnerLogos] = useState([]);
  const [topBanners, setTopBanners] = useState([]);
  const [bottomBanners, setBottomBanners] = useState([]);
  const [logosLoading, setLogosLoading] = useState(true);
  const [logoIndex, setLogoIndex] = useState(0);

  // Buyer section filters
  const [buyerCatSel, setBuyerCatSel] = useState("All Categories");
  const [buyerSubCatSel, setBuyerSubCatSel] = useState("All");
  const [buyerStateSel, setBuyerStateSel] = useState("All States");
  const [buyerCitySel, setBuyerCitySel] = useState("");
  const buyerScrollRef = useRef(null);
  const scrollBuyerCats = (dir) => {
    if (buyerScrollRef.current) {
      buyerScrollRef.current.scrollBy({ left: dir * 280, behavior: "smooth" });
    }
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setLogoIndex(prev => prev + 1);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const [heroSettings, setHeroSettings] = useState({
    badge: "India's Growing Buyers",
    line1: "Discover Trusted",
    line2: "Indian Buyers",
    highlight: "Under One Roof",
    subtitle: "Connect with verified manufacturers, startups and MSME buyers across multiple industries.",
    statsListedBuyers: "1000+",
    statsCategories: "500+",
    statsStates: "28+",
    statsConnections: "50K+"
  });
  const [hubTab, setHubTab] = useState("buyers");

  // Deduplicated full-catalog loaders so filtering never races or double-fetches
  const ensureSellersCatalog = useCallback(() => {
    if (sellersCatalogLoadedRef.current) return Promise.resolve();
    if (sellersCatalogPromiseRef.current) return sellersCatalogPromiseRef.current;
    const p = getDocs(collection(db, "sellers"))
      .then((sSnap) => {
        const items = sSnap.docs.map((d) => ({ id: d.id, ...d.data() })).filter(isLiveRecord);
        items.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
        setAllSellers(items);
        sellersCatalogLoadedRef.current = true;
      })
      .catch((e) => console.error("Full sellers load error:", e))
      .finally(() => {
        sellersCatalogPromiseRef.current = null;
      });
    sellersCatalogPromiseRef.current = p;
    return p;
  }, []);

  const ensureBuyersCatalog = useCallback(() => {
    if (buyersCatalogLoadedRef.current) return Promise.resolve();
    if (buyersCatalogPromiseRef.current) return buyersCatalogPromiseRef.current;
    const p = getDocs(collection(db, "buyers"))
      .then((bSnap) => {
        const items = bSnap.docs.map((d) => ({ id: d.id, ...d.data() })).filter(isLiveRecord);
        items.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
        setAllBuyers(items);
        buyersCatalogLoadedRef.current = true;
      })
      .catch((e) => console.error("Full buyers load error:", e))
      .finally(() => {
        buyersCatalogPromiseRef.current = null;
      });
    buyersCatalogPromiseRef.current = p;
    return p;
  }, []);

  const ensureFullCatalogs = useCallback(async () => {
    if (sellersCatalogLoadedRef.current && buyersCatalogLoadedRef.current) return;
    setCatalogLoading(true);
    try {
      await Promise.all([ensureSellersCatalog(), ensureBuyersCatalog()]);
    } finally {
      setCatalogLoading(false);
    }
  }, [ensureSellersCatalog, ensureBuyersCatalog]);

  // Firestore data synchronization
  useEffect(() => {
    let unsubSettings = null;

    const fetchAll = async () => {
      setLoading(true);
      try {
        const [sellSnap, buyerSnap, blogSnap] = await Promise.all([
          getDocs(query(collection(db, "sellers"), where("isFeatured", "==", true))),
          getDocs(query(collection(db, "buyers"), where("isFeatured", "==", true))),
          getDocs(query(collection(db, "blogs"), orderBy("createdAt", "desc"), limit(5))).catch(async () => {
            return getDocs(query(collection(db, "blogs"), orderBy("date", "desc"), limit(5))).catch(() => ({ docs: [] }));
          }),
        ]);
        
        const fetchedSellers = sellSnap.docs
          .map(d => ({ id: d.id, ...d.data() }))
          .filter(s => s.isFeatured === true && isLiveRecord(s));
        const fetchedBuyers = buyerSnap.docs
          .map(d => ({ id: d.id, ...d.data() }))
          .filter(b => b.isFeatured === true && isLiveRecord(b));
        
        fetchedSellers.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
        fetchedBuyers.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));

        setSellers(fetchedSellers);
        setBuyers(fetchedBuyers);
        setBlogs(blogSnap.docs.map(d => ({ id: d.id, ...d.data() })));

        // Prefetch full catalogs in background so instant filtering works across all records
        ensureFullCatalogs();
      } catch (e) { console.error("Marketplace fetch error:", e); }
      finally { setLoading(false); }

      // Listen to partner logos and hero settings dynamically
      unsubSettings = onSnapshot(doc(db, "settings", "marketplace_page"), (mSnap) => {
        if (mSnap.exists()) {
          const data = mSnap.data();
          if (Array.isArray(data.partnerLogos)) {
            setPartnerLogos(data.partnerLogos.length > 0 ? data.partnerLogos : []);
          }
          if (Array.isArray(data.topBanners)) {
            setTopBanners(data.topBanners.length > 0 ? data.topBanners : []);
          }
          if (Array.isArray(data.bottomBanners)) {
            setBottomBanners(data.bottomBanners.length > 0 ? data.bottomBanners : []);
          }
          setHeroSettings(prev => ({
            badge: data.heroBadge !== undefined ? data.heroBadge : prev.badge,
            line1: data.heroTitleLine1 !== undefined ? data.heroTitleLine1 : prev.line1,
            line2: data.heroTitleLine2 !== undefined ? data.heroTitleLine2 : prev.line2,
            highlight: data.heroHighlight !== undefined ? data.heroHighlight : prev.highlight,
            subtitle: data.heroSubtitle !== undefined ? data.heroSubtitle : prev.subtitle,
            statsListedBuyers: data.statsListedBuyers !== undefined ? data.statsListedBuyers : prev.statsListedBuyers,
            statsCategories: data.statsCategories !== undefined ? data.statsCategories : prev.statsCategories,
            statsStates: data.statsStates !== undefined ? data.statsStates : prev.statsStates,
            statsConnections: data.statsConnections !== undefined ? data.statsConnections : prev.statsConnections
          }));
        }
        setLogosLoading(false);
      }, (e) => {
        console.error("Marketplace settings fetch error:", e);
        setLogosLoading(false);
      });
    };
    
    fetchAll();
    
    return () => { 
      if (unsubSettings) unsubSettings(); 
    };
  }, [ensureFullCatalogs]);

  // Dismiss category dropdown on outside click
  useEffect(() => {
    const fn = (e) => { if (catRef.current && !catRef.current.contains(e.target)) setCatDropOpen(false); };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  const isTopFiltered = Boolean(
    search.trim() ||
    catSel !== "All Categories" ||
    subCatSel !== "All" ||
    stateSel !== "All States" ||
    citySel.trim()
  );

  const isBuyerFiltered = Boolean(
    buyerCatSel !== "All Categories" ||
    buyerSubCatSel !== "All" ||
    buyerStateSel !== "All States" ||
    buyerCitySel.trim()
  );

  // Ensure full catalogs load whenever any filter becomes active
  useEffect(() => {
    if (isTopFiltered || isBuyerFiltered) {
      ensureFullCatalogs();
    }
  }, [isTopFiltered, isBuyerFiltered, ensureFullCatalogs]);

  const sellerMatchesText = (s, q) => {
    const prodCats = Array.isArray(s.productCategories)
      ? s.productCategories.map(c => (typeof c === "string" ? c : c?.name || c?.label || "")).join(" ")
      : "";
    const products = Array.isArray(s.products)
      ? s.products
          .map(p => (typeof p === "string" ? p : [p?.name, p?.title, p?.category, p?.subCategoryId].filter(Boolean).join(" ")))
          .join(" ")
      : (typeof s.products === "string" ? s.products : "");
    return (
      (s.name || "").toLowerCase().includes(q) ||
      (s.companyName || "").toLowerCase().includes(q) ||
      (s.category || "").toLowerCase().includes(q) ||
      (s.subcategory || "").toLowerCase().includes(q) ||
      (s.city || "").toLowerCase().includes(q) ||
      (s.district || "").toLowerCase().includes(q) ||
      (s.state || "").toLowerCase().includes(q) ||
      (s.natureOfBusiness || s.businessType || "").toLowerCase().includes(q) ||
      (s.productCategoryText || "").toLowerCase().includes(q) ||
      prodCats.toLowerCase().includes(q) ||
      products.toLowerCase().includes(q) ||
      matchCity([s.city, s.district], q)
    );
  };

  const buyerMatchesText = (b, q) => {
    const req = Array.isArray(b.requirements)
      ? b.requirements.map(r => (typeof r === "string" ? r : r?.name || r?.label || "")).join(" ")
      : String(b.requirements || b.requirement || "");
    const prodCats = Array.isArray(b.productCategories)
      ? b.productCategories.map(c => (typeof c === "string" ? c : c?.name || c?.label || "")).join(" ")
      : "";
    return (
      (b.buyerName || b.companyName || b.name || "").toLowerCase().includes(q) ||
      (b.category || "").toLowerCase().includes(q) ||
      (b.subcategory || "").toLowerCase().includes(q) ||
      (b.state || "").toLowerCase().includes(q) ||
      (b.city || "").toLowerCase().includes(q) ||
      (b.district || "").toLowerCase().includes(q) ||
      (b.businessType || "").toLowerCase().includes(q) ||
      (b.productCategoryText || "").toLowerCase().includes(q) ||
      req.toLowerCase().includes(q) ||
      prodCats.toLowerCase().includes(q) ||
      matchCity([b.city, b.district], q)
    );
  };

  const displayedSellers = useMemo(() => {
    if (!isTopFiltered) return sellers;
    const pool = allSellers.length > 0 ? allSellers : sellers;
    const q = search.toLowerCase().trim();
    return pool.filter((s) => {
      if (!isLiveRecord(s)) return false;
      if (q && !sellerMatchesText(s, q)) return false;
      if (catSel !== "All Categories") {
        const sCats = extractSellerCategories(s);
        if (!matchCategory(sCats, catSel)) return false;
      }
      if (subCatSel !== "All" && !matchSubcategory(s, subCatSel)) return false;
      if (stateSel !== "All States" && !matchState(s.state, stateSel, [s.city, s.district])) return false;
      if (citySel.trim() && !matchCity([s.city, s.district], citySel)) return false;
      return true;
    });
  }, [isTopFiltered, allSellers, sellers, search, catSel, subCatSel, stateSel, citySel]);

  const displayedBuyers = useMemo(() => {
    const anyFilter = isTopFiltered || isBuyerFiltered;
    const pool = anyFilter ? (allBuyers.length > 0 ? allBuyers : buyers) : buyers;
    const q = search.toLowerCase().trim();
    return pool.filter((b) => {
      if (!isLiveRecord(b)) return false;
      if (!anyFilter && !b.isFeatured) return false;

      if (isTopFiltered) {
        if (q && !buyerMatchesText(b, q)) return false;
        if (catSel !== "All Categories") {
          const bCats = extractBuyerCategories(b);
          if (!matchCategory(bCats, catSel)) return false;
        }
        if (subCatSel !== "All" && !matchSubcategory(b, subCatSel)) return false;
        if (stateSel !== "All States" && !matchState(b.state, stateSel, [b.city, b.district]) && !matchState(b.preferredStates, stateSel)) return false;
        if (citySel.trim() && !matchCity([b.city, b.district], citySel)) return false;
      }

      if (buyerCatSel !== "All Categories") {
        const bCats = extractBuyerCategories(b);
        if (!matchCategory(bCats, buyerCatSel) && !matchCategory(b.businessType, buyerCatSel)) return false;
      }
      if (buyerSubCatSel !== "All" && !matchSubcategory(b, buyerSubCatSel)) return false;
      if (buyerStateSel !== "All States" && !matchState(b.state, buyerStateSel, [b.city, b.district]) && !matchState(b.preferredStates, buyerStateSel)) return false;
      if (buyerCitySel.trim() && !matchCity([b.city, b.district], buyerCitySel)) return false;

      return true;
    });
  }, [
    isTopFiltered,
    isBuyerFiltered,
    allBuyers,
    buyers,
    search,
    catSel,
    subCatSel,
    stateSel,
    citySel,
    buyerCatSel,
    buyerSubCatSel,
    buyerStateSel,
    buyerCitySel,
  ]);

  const searching = (isTopFiltered && catalogLoading && allSellers.length === 0) ||
    ((isTopFiltered || isBuyerFiltered) && catalogLoading && allBuyers.length === 0);

  const clearTopFilters = () => {
    setSearch("");
    setCatSel("All Categories");
    setSubCatSel("All");
    setStateSel("All States");
    setCitySel("");
  };

  const clearBuyerFilters = () => {
    setBuyerCatSel("All Categories");
    setBuyerSubCatSel("All");
    setBuyerStateSel("All States");
    setBuyerCitySel("");
  };

  const handleSearch = () => {
    ensureFullCatalogs();
    const el = document.getElementById("sellers-section");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleKeyDown = (e) => { if (e.key === "Enter") handleSearch(); };

  const sellersViewAllHref = buildDirectoryHref("/sellers", {
    q: search,
    category: catSel,
    sub: subCatSel,
    state: stateSel,
    city: citySel,
  });

  const buyersViewAllHref = buildDirectoryHref("/buyers", {
    q: search,
    category: buyerCatSel !== "All Categories" ? buyerCatSel : catSel,
    sub: buyerSubCatSel !== "All" ? buyerSubCatSel : subCatSel,
    state: buyerStateSel !== "All States" ? buyerStateSel : stateSel,
    city: buyerCitySel.trim() ? buyerCitySel : citySel,
  });

  const Stars = ({ n }) => Array.from({ length: 5 }, (_, i) => <StarIcon key={i} filled={i < n} />);

  const selectedCatData = CATEGORIES.find(c => c.label === catSel);

  return (
    <div className="bg-white text-gray-800 font-sans" style={{ fontFamily: "'Inter','Segoe UI',sans-serif" }}>

      <MarketplaceHeader onOpenModal={onOpenModal} />

      {/* Hero Section */}
      {(() => {
        const heroStats = [
          {
            val: heroSettings.statsListedBuyers,
            label: "Buyers Listed",
            icon: (
              <svg viewBox="0 0 24 24" className="w-7 h-7 sm:w-8 sm:h-8 flex-shrink-0" fill="none" aria-hidden="true">
                <circle cx="9" cy="8.5" r="3" stroke="#0f2447" strokeWidth="1.7" fill="#fff7ed" />
                <path d="M3.5 18.5c0-2.76 2.46-5 5.5-5s5.5 2.24 5.5 5" stroke="#0f2447" strokeWidth="1.7" strokeLinecap="round" />
                <circle cx="16.5" cy="9.5" r="2.2" stroke="#f97316" strokeWidth="1.7" />
                <path d="M16 14c2.4.3 4.5 2.15 4.5 4.5" stroke="#f97316" strokeWidth="1.7" strokeLinecap="round" />
              </svg>
            ),
          },
          {
            val: heroSettings.statsCategories,
            label: "Categories",
            icon: (
              <svg viewBox="0 0 24 24" className="w-7 h-7 sm:w-8 sm:h-8 flex-shrink-0" fill="none" aria-hidden="true">
                <path d="M12 3L4 7.5v9L12 21l8-4.5v-9L12 3z" fill="#fff7ed" stroke="#f97316" strokeWidth="1.7" strokeLinejoin="round" />
                <path d="M4 7.5L12 12l8-4.5M12 12v9" stroke="#f97316" strokeWidth="1.7" strokeLinejoin="round" />
              </svg>
            ),
          },
          {
            val: heroSettings.statsStates,
            label: "States Covered",
            icon: (
              <svg viewBox="0 0 24 24" className="w-7 h-7 sm:w-8 sm:h-8 flex-shrink-0" fill="none" aria-hidden="true">
                <path d="M12 21s7-6.1 7-11.5A7 7 0 1 0 5 9.5C5 14.9 12 21 12 21z" fill="#f97316" fillOpacity="0.16" stroke="#f97316" strokeWidth="1.7" strokeLinejoin="round" />
                <circle cx="12" cy="9.5" r="2.5" fill="#f97316" />
              </svg>
            ),
          },
          {
            val: heroSettings.statsConnections,
            label: "Business Connections",
            icon: (
              <svg viewBox="0 0 24 24" className="w-7 h-7 sm:w-8 sm:h-8 flex-shrink-0" fill="none" aria-hidden="true">
                <path d="M3.5 11.5l4-4 4 3 3-3 6 4" stroke="#f97316" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M6.5 14.5l3 3c.7.7 1.8.7 2.5 0l1-1c.7.7 1.8.7 2.5 0l2-2" stroke="#0f2447" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M3.5 11.5L7 15M20.5 11.5L17 15" stroke="#f97316" strokeWidth="1.7" strokeLinecap="round" />
              </svg>
            ),
          },
        ];

        const renderLogoCards = (isDesktopStage = false) => (
          <div
            className={
              isDesktopStage
                ? "grid grid-cols-3 gap-2 xl:gap-2.5 w-full"
                : "grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-2.5 max-w-[440px] mx-auto w-full relative z-10"
            }
          >
            {logosLoading
              ? Array.from({ length: 7 }).map((_, i) => (
                  <div
                    key={i}
                    className={`animate-pulse rounded-xl bg-white/90 border border-white shadow-[0_6px_20px_rgba(15,36,71,0.07)] w-full ${
                      isDesktopStage ? "aspect-[2.12/1]" : "h-[54px] sm:h-[66px]"
                    }`}
                  />
                ))
              : partnerLogos.length > 0
              ? (() => {
                  const numCards = Math.min(9, partnerLogos.length);
                  return Array.from({ length: numCards }).map((_, i) => {
                    const logosForCard = [];
                    for (let j = i; j < partnerLogos.length; j += numCards) {
                      logosForCard.push(partnerLogos[j]);
                    }
                    if (logosForCard.length === 0) return null;

                    const activeIdx = logoIndex % logosForCard.length;
                    const activeLogo = logosForCard[activeIdx];

                    const href = activeLogo?.link
                      ? (activeLogo.link.startsWith("http")
                          ? activeLogo.link
                          : activeLogo.link.startsWith("/")
                          ? activeLogo.link
                          : `https://${activeLogo.link}`)
                      : null;
                    const delay = `${(i % 3) * 0.45}s`;
                    const cardStyle = { animationDelay: delay };
                    const cardClass = `hero-logo-card rounded-xl bg-white/92 backdrop-blur-[2px] border border-white/95 shadow-[0_8px_22px_rgba(15,36,71,0.10)] hover:shadow-[0_14px_30px_rgba(15,36,71,0.16)] hover:border-orange-100 hover:-translate-y-0.5 transition-all duration-300 relative overflow-hidden w-full flex items-center justify-center ${
                      isDesktopStage ? "aspect-[2.12/1]" : "h-[54px] sm:h-[66px]"
                    }`;
                    const cardContent = (
                      <div className="w-full h-full flex items-center justify-center relative p-1.5 sm:p-2">
                        {logosForCard.map((l, j) => (
                          <img
                            key={j}
                            src={proxyImg(l.imageUrl)}
                            alt="Partner Brand"
                            className="object-contain z-10 transition-opacity duration-700 absolute max-w-[92%] max-h-[84%]"
                            style={{
                              opacity: j === activeIdx ? 1 : 0,
                              pointerEvents: j === activeIdx ? "auto" : "none",
                            }}
                          />
                        ))}
                      </div>
                    );

                    return href ? (
                      <a
                        key={i}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={cardStyle}
                        className={cardClass}
                      >
                        {cardContent}
                      </a>
                    ) : (
                      <div key={i} style={cardStyle} className={cardClass}>
                        {cardContent}
                      </div>
                    );
                  });
                })()
              : null}
          </div>
        );

        return (
          <section className="relative bg-gradient-to-br from-[#ffffff] via-[#fbfdff] to-[#f4f8fd] pt-24 sm:pt-28 lg:pt-[64px] pb-10 sm:pb-12 lg:pb-0 lg:min-h-[550px] xl:min-h-[600px] 2xl:min-h-[630px] flex items-center overflow-hidden">
            {/* Desktop Locked Stage: India Map, Orange Waves, B2B Handshake & Partner Logo Cards share one exact 16:9 coordinate box */}
            <div className="hidden lg:block absolute top-[64px] bottom-0 left-0 right-0 overflow-hidden z-0 pointer-events-none">
              <div className="relative h-full w-full">
                <div className="absolute bottom-0 right-0 h-full aspect-[16/9] max-w-none">
                  <img
                    src="/images/marketplace-hero-bg.webp"
                    alt=""
                    aria-hidden="true"
                    fetchPriority="high"
                    decoding="async"
                    className="w-full h-full object-cover select-none pointer-events-none"
                    style={{
                      maskImage: "linear-gradient(to right, transparent 0%, transparent 20%, black 40%, black 100%)",
                      WebkitMaskImage: "linear-gradient(to right, transparent 0%, transparent 20%, black 40%, black 100%)",
                    }}
                  />

                  {/* Partner logo cards anchored strictly to the belly of India, leaving J&K visible above & handshake unobstructed below */}
                  <div
                    className="pointer-events-auto absolute z-10"
                    style={{
                      left: "41%",
                      width: "43%",
                      top: "21%",
                    }}
                  >
                    {renderLogoCards(true)}
                  </div>
                </div>
              </div>
              {/* Soft left veil to keep headline typography razor sharp across laptop widths */}
              <div className="absolute inset-y-0 left-0 w-[48%] bg-gradient-to-r from-[#fbfdff] via-[#fbfdff]/80 to-transparent" />
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full relative z-10 pointer-events-none">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-4 items-center">
                {/* Left Column: Existing Dynamic Hero Content & CTAs */}
                <div className="lg:col-span-5 xl:col-span-6 lg:py-14 xl:py-16 pointer-events-auto">
                  {heroSettings.badge && (
                    <div className="inline-flex items-center gap-2 bg-[#fff7f0] border border-[#f8d7be] rounded-full px-4 py-1.5 mb-5 shadow-[0_2px_10px_rgba(249,115,22,0.08)]">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#f97316] inline-block flex-shrink-0" />
                      <span className="text-[11px] sm:text-xs font-bold text-[#9a3412] tracking-wide">
                        {heroSettings.badge}
                      </span>
                    </div>
                  )}

                  <h1 className="text-[34px] sm:text-5xl xl:text-[56px] font-black text-[#0f2447] leading-[1.09] tracking-[-0.025em] mb-5">
                    {heroSettings.line1}
                    <br />
                    {heroSettings.line2}
                    <br />
                    <span className="relative inline-block text-[#f97316] mt-0.5">
                      {heroSettings.highlight}
                      <svg
                        viewBox="0 0 320 14"
                        fill="none"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                        className="absolute -bottom-2 left-0 w-full h-3 pointer-events-none"
                      >
                        <path
                          d="M3 10.5C82 3.5 224 2.2 317 9"
                          stroke="#fb923c"
                          strokeOpacity="0.65"
                          strokeWidth="3.2"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                  </h1>

                  <p className="text-[#334155] text-[15px] sm:text-base font-medium mb-7 leading-relaxed max-w-[460px]">
                    {heroSettings.subtitle}
                  </p>

                  <div className="flex flex-wrap items-center gap-3.5 mb-9">
                    <Link
                      href="/seller-buyer-registration"
                      className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#f97316] to-[#ea580c] hover:from-[#ea580c] hover:to-[#c2410c] text-white font-bold text-sm px-7 py-3.5 transition-all shadow-[0_10px_24px_rgba(249,115,22,0.32)] hover:-translate-y-0.5"
                    >
                      List Your Brand <ArrowRight />
                    </Link>
                    <Link
                      href="/seller-buyer-registration"
                      className="inline-flex items-center gap-2 rounded-full bg-white/95 border border-[#cbd5e1] hover:border-[#0f2447] hover:bg-[#f8fafc] text-[#0f2447] font-bold text-sm px-7 py-3.5 transition-all shadow-[0_4px_14px_rgba(15,36,71,0.06)] hover:-translate-y-0.5"
                    >
                      Find Buyers <ArrowRight />
                    </Link>
                  </div>

                  <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-x-6 gap-y-4 sm:gap-x-7 xl:gap-x-8">
                    {heroStats.map((s) => (
                      <div key={s.label} className="flex items-center gap-2.5">
                        {s.icon}
                        <div>
                          <p className="font-black text-[#0f2447] text-[18px] sm:text-[20px] leading-none tracking-tight">
                            {s.val}
                          </p>
                          <p className="text-[#475569] text-[10.5px] font-semibold mt-1 whitespace-nowrap">
                            {s.label}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Mobile / Tablet Visual Stage: J&K visible above, compact cards centered, handshake cleanly below */}
                <div className="lg:hidden pointer-events-auto">
                  <div className="relative rounded-3xl overflow-hidden border border-[#e6edf6] bg-[#fafdff] pt-16 sm:pt-20 pb-28 sm:pb-36 px-3 sm:px-5 shadow-[0_10px_30px_rgba(15,36,71,0.06)]">
                    <img
                      src="/images/marketplace-hero-bg.webp"
                      alt=""
                      aria-hidden="true"
                      decoding="async"
                      className="pointer-events-none select-none absolute bottom-0 right-0 w-[135%] sm:w-[115%] max-w-none h-full object-cover object-[86%_100%] opacity-95"
                    />
                    <div className="relative z-10">{renderLogoCards(false)}</div>
                  </div>
                </div>
              </div>
            </div>

            <style>{`
              @keyframes hero-logo-float {
                0%, 100% { transform: translateY(0px); }
                50% { transform: translateY(-3px); }
              }
              .hero-logo-card {
                animation: hero-logo-float 4.2s ease-in-out infinite;
              }
              .hero-logo-card:hover {
                animation-play-state: paused;
              }
              @media (prefers-reduced-motion: reduce) {
                .hero-logo-card {
                  animation: none;
                }
              }
            `}</style>
          </section>
        );
      })()}



      {/* Search Bar */}
      <section className="bg-[#1e3a5f] py-4 sm:py-5 px-3 sm:px-6 relative sm:sticky sm:top-[64px] z-40 shadow-xl">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row items-stretch gap-2 bg-white rounded-2xl p-2 shadow-2xl shadow-blue-900/30">
            <div className="flex items-center flex-1 gap-2 px-3">
              <SearchIcon />
              <input
                type="text"
                placeholder="Search buyers, products or categories..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                onKeyDown={handleKeyDown}
                className="flex-1 text-sm py-2 outline-none text-gray-700 placeholder:text-gray-400 bg-transparent"
              />
            </div>

            <div className="relative w-full sm:w-auto">
              <select value={stateSel} onChange={e => setStateSel(e.target.value)}
                className="w-full appearance-none bg-gray-50 border border-gray-200 text-xs font-semibold text-gray-600 pl-3 pr-7 py-2.5 rounded-xl outline-none cursor-pointer hover:border-gray-300 min-w-[140px]">
                {FILTER_STATES.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>

            <div className="relative flex items-center bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 sm:py-1 w-full sm:w-auto sm:min-w-[145px]">
              <MapPin />
              <input
                type="text"
                placeholder="City (e.g. Delhi)"
                value={citySel}
                onChange={e => setCitySel(e.target.value)}
                onKeyDown={handleKeyDown}
                className="bg-transparent text-xs font-semibold text-gray-700 outline-none w-full pl-2 placeholder:text-gray-400"
              />
              {citySel && (
                <button
                  type="button"
                  onClick={() => setCitySel("")}
                  className="text-gray-400 hover:text-gray-600 ml-1 text-xs cursor-pointer"
                  aria-label="Clear city"
                >
                  ×
                </button>
              )}
            </div>

            <button onClick={handleSearch} disabled={searching}
              className="bg-[#F97316] hover:bg-orange-600 text-white font-black px-7 py-2.5 rounded-xl transition-all hover:scale-105 shadow-lg shadow-orange-400/30 text-sm flex-shrink-0 disabled:opacity-70 flex items-center justify-center gap-2 cursor-pointer">
              {searching ? <span className="animate-spin">⏳</span> : null} Search
            </button>
          </div>

          {isTopFiltered && (
            <div className="flex flex-wrap items-center gap-2 mt-2 px-1">
              {search.trim() && (
                <span className="text-[10px] font-bold bg-white/20 text-white px-3 py-1 rounded-full flex items-center gap-1">
                  🔍 &ldquo;{search.trim()}&rdquo;
                  <button type="button" onClick={() => setSearch("")} className="ml-1 hover:text-orange-300 cursor-pointer">×</button>
                </span>
              )}
              {catSel !== "All Categories" && (
                <span className="text-[10px] font-bold bg-white/20 text-white px-3 py-1 rounded-full flex items-center gap-1">
                  {catSel} {subCatSel !== "All" && `› ${subCatSel}`}
                  <button type="button" onClick={() => { setCatSel("All Categories"); setSubCatSel("All"); }} className="ml-1 hover:text-orange-300 cursor-pointer">×</button>
                </span>
              )}
              {stateSel !== "All States" && (
                <span className="text-[10px] font-bold bg-white/20 text-white px-3 py-1 rounded-full flex items-center gap-1">
                  {stateSel}
                  <button type="button" onClick={() => setStateSel("All States")} className="ml-1 hover:text-orange-300 cursor-pointer">×</button>
                </span>
              )}
              {citySel.trim() && (
                <span className="text-[10px] font-bold bg-white/20 text-white px-3 py-1 rounded-full flex items-center gap-1">
                  📍 {citySel.trim()}
                  <button type="button" onClick={() => setCitySel("")} className="ml-1 hover:text-orange-300 cursor-pointer">×</button>
                </span>
              )}
              <button
                type="button"
                onClick={clearTopFilters}
                className="text-[10px] font-bold text-orange-300 hover:text-orange-200 underline ml-1 cursor-pointer"
              >
                Clear all
              </button>
            </div>
          )}
        </div>
      </section>



      {/* Categories Filter */}
      <section className="bg-white py-6 px-4 sm:px-6 border-b border-gray-100">
        <div className="max-w-7xl mx-auto">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-orange-500">BROWSE BY</span>
              <h2 className="text-2xl font-black text-[#1e3a5f] mt-1 tracking-tight">Explore All Categories</h2>
            </div>
            {(catSel !== "All Categories" || subCatSel !== "All") && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-orange-50 text-orange-700 border border-orange-200 px-3 py-1.5 rounded-full">
                  <span>{catSel}</span>
                  {subCatSel !== "All" && <span className="text-orange-400">› {subCatSel}</span>}
                </span>
                <button
                  type="button"
                  onClick={() => { setCatSel("All Categories"); setSubCatSel("All"); }}
                  className="inline-flex items-center gap-1 text-[11px] font-bold bg-white hover:bg-red-50 text-gray-700 hover:text-red-600 border border-gray-200 hover:border-red-200 px-3 py-1.5 rounded-full transition-colors cursor-pointer"
                >
                  <span>×</span>
                  <span>Clear Filter</span>
                </button>
              </div>
            )}
          </div>
          
          <div className="relative">
            {/* Left Scroll Button */}
            <button 
              onClick={() => scrollCats(-1)} 
              aria-label="Scroll Categories Left"
              className="flex absolute left-0 top-1/2 -translate-y-[calc(50%+8px)] -ml-2 sm:-ml-4 z-20 w-8 h-8 sm:w-10 sm:h-10 items-center justify-center bg-white border border-gray-200 shadow-md sm:shadow-lg rounded-full text-gray-600 hover:text-orange-500 hover:border-orange-300 active:scale-95 transition-all hover:scale-105"
            >
              <ChevronLeft />
            </button>

            {/* Right Scroll Button */}
            <button 
              onClick={() => scrollCats(1)} 
              aria-label="Scroll Categories Right"
              className="flex absolute right-0 top-1/2 -translate-y-[calc(50%+8px)] -mr-2 sm:-mr-4 z-20 w-8 h-8 sm:w-10 sm:h-10 items-center justify-center bg-white border border-gray-200 shadow-md sm:shadow-lg rounded-full text-gray-600 hover:text-orange-500 hover:border-orange-300 active:scale-95 transition-all hover:scale-105"
            >
              <ChevronRight2 />
            </button>

            <div
              ref={catScrollRef}
              className="cat-cards-scroll flex gap-2 overflow-x-auto pt-1 pb-3 px-1 scroll-smooth"
            >
              <button
                type="button"
                onClick={() => { setCatSel("All Categories"); setSubCatSel("All"); }}
                className={`flex-shrink-0 w-[88px] sm:w-[98px] h-[94px] sm:h-[104px] rounded-xl px-1.5 pt-2.5 pb-2 flex flex-col items-center justify-start gap-1.5 transition-all cursor-pointer ${
                  catSel === "All Categories"
                    ? "bg-[#fff4ec] ring-2 ring-[#f97316] text-[#c2410c] shadow-sm shadow-orange-500/15"
                    : "bg-[#f1f2f8] hover:bg-[#e7eaf4] text-[#1e293b]"
                }`}
              >
                <span className={`w-9 h-9 rounded-full bg-white flex items-center justify-center shadow-[0_2px_8px_rgba(15,36,71,0.06)] flex-shrink-0 ${catSel === "All Categories" ? "text-[#f97316]" : "text-[#475569]"}`}>
                  <LayoutGrid size={17} strokeWidth={1.7} aria-hidden="true" />
                </span>
                <span className="text-[10px] sm:text-[10.5px] font-bold leading-tight text-center line-clamp-2">
                  All Categories
                </span>
              </button>
              {CATEGORIES.map((cat) => {
                const CatIcon = CATEGORY_ICON_MAP[cat.label] || Package;
                const active = catSel === cat.label;
                return (
                  <button
                    key={cat.label}
                    type="button"
                    onClick={() => {
                      if (active) {
                        setCatSel("All Categories");
                        setSubCatSel("All");
                      } else {
                        setCatSel(cat.label);
                        setSubCatSel("All");
                      }
                    }}
                    className={`flex-shrink-0 w-[88px] sm:w-[98px] h-[94px] sm:h-[104px] rounded-xl px-1.5 pt-2.5 pb-2 flex flex-col items-center justify-start gap-1.5 transition-all cursor-pointer ${
                      active
                        ? "bg-[#fff4ec] ring-2 ring-[#f97316] text-[#c2410c] shadow-sm shadow-orange-500/15"
                        : "bg-[#f1f2f8] hover:bg-[#e7eaf4] text-[#1e293b]"
                    }`}
                  >
                    <span className={`w-9 h-9 rounded-full bg-white flex items-center justify-center shadow-[0_2px_8px_rgba(15,36,71,0.06)] flex-shrink-0 ${active ? "text-[#f97316]" : "text-[#475569]"}`}>
                      <CatIcon size={17} strokeWidth={1.7} aria-hidden="true" />
                    </span>
                    <span className="text-[10px] sm:text-[10.5px] font-bold leading-tight text-center line-clamp-2">
                      {cat.label}
                    </span>
                  </button>
                );
              })}
            </div>
            <style>{`
              .cat-cards-scroll::-webkit-scrollbar { height: 7px; }
              .cat-cards-scroll::-webkit-scrollbar-track { background: #f1f5f9; border-radius: 9999px; }
              .cat-cards-scroll::-webkit-scrollbar-thumb { background: #9ca3af; border-radius: 9999px; }
              .cat-cards-scroll::-webkit-scrollbar-thumb:hover { background: #6b7280; }
              .cat-cards-scroll { scrollbar-width: thin; scrollbar-color: #9ca3af #f1f5f9; }
            `}</style>
          </div>

          {/* Subcategories Filter Bar */}
          {selectedCatData?.subs?.length > 0 && (
            <div className="mt-3 pt-3 border-t border-gray-100">
              <div className="flex items-center justify-between gap-2 mb-2">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-gray-400">
                  {selectedCatData.emoji} {selectedCatData.label} Subcategories ({selectedCatData.subs.length})
                </p>
                <button
                  type="button"
                  onClick={() => { setCatSel("All Categories"); setSubCatSel("All"); }}
                  className="text-[11px] font-bold text-red-500 hover:text-red-600 hover:underline cursor-pointer flex-shrink-0"
                >
                  × Clear Category
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setSubCatSel("All")}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition-all cursor-pointer ${subCatSel === "All" ? "border-orange-500 bg-orange-500 text-white shadow-xs" : "border-gray-200 bg-gray-50 text-gray-600 hover:border-orange-300 hover:text-orange-600"}`}
                >
                  All Subcategories
                </button>
                {selectedCatData.subs.map(sub => (
                  <button
                    key={sub}
                    onClick={() => setSubCatSel(sub)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${subCatSel === sub ? "border-orange-500 bg-orange-50 text-orange-600 shadow-xs" : "border-gray-200 bg-white text-gray-600 hover:border-orange-300 hover:text-orange-600"}`}
                  >
                    {sub}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Featured Sellers / Search Results */}
      <section className="py-14 px-4 sm:px-6 bg-orange-50/60" id="sellers-section">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
            <div>
              <p className="text-[11px] font-extrabold text-[#F97316] uppercase tracking-widest mb-1">
                {isTopFiltered ? "Showing Matches" : "Verified Partners"}
              </p>
              <h2 className="text-2xl font-black text-[#1e3a5f] tracking-tight">
                {isTopFiltered ? `Search Results (${displayedSellers.length})` : "Featured Sellers"}
              </h2>
            </div>
            <Link href={sellersViewAllHref} className="flex items-center gap-2 text-sm font-bold text-[#1e3a5f] bg-white border border-[#1e3a5f]/20 hover:border-[#1e3a5f] px-4 py-2 rounded-xl transition-all hover:shadow-md">
              {isTopFiltered ? "View All Matches" : "View All"} <ArrowRight />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            {loading || searching
              ? [...Array(10)].map((_, i) => <Skeleton key={i} cls="h-60" />)
              : displayedSellers.length > 0
                ? displayedSellers.slice(0, 10).map(s => <SellerCard key={s.id} s={s} />)
                : isTopFiltered
                  ? (
                    <div className="col-span-full text-center py-12 text-gray-400">
                      <div className="text-4xl mb-2">🔍</div>
                      <p className="font-bold text-gray-600">No sellers found matching your filters.</p>
                      <button
                        type="button"
                        onClick={clearTopFilters}
                        className="mt-3 text-xs font-bold text-orange-500 hover:underline cursor-pointer"
                      >
                        Clear filters
                      </button>
                    </div>
                  )
                  : <div className="col-span-full text-center py-12 text-gray-400"><div className="text-4xl mb-2">🏪</div><p className="font-bold">No sellers yet</p></div>
            }
          </div>
        </div>
      </section>

      <BannerSection banners={topBanners} />

      {/* Featured Buyers */}
      <section className="py-14 px-4 sm:px-6 bg-rose-50/60" id="buyers-section">
        <div className="max-w-7xl mx-auto">
          {/* Header with Title, State dropdown and City input */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <p className="text-[11px] font-extrabold text-[#F97316] uppercase tracking-widest mb-1">
                {isTopFiltered || isBuyerFiltered ? "Filtered Matches" : "Top Buyers"}
              </p>
              <h2 className="text-2xl font-black text-[#1e3a5f] tracking-tight">
                {isTopFiltered || isBuyerFiltered ? `Filtered Buyers (${displayedBuyers.length})` : "Featured Buyers"}
              </h2>
            </div>
            
            <div className="flex items-center flex-wrap gap-2.5">
              {/* State Filter dropdown for buyers */}
              <div className="relative">
                <select
                  value={buyerStateSel}
                  onChange={e => setBuyerStateSel(e.target.value)}
                  className="appearance-none bg-white border border-gray-200 text-xs font-bold text-gray-700 pl-3 pr-8 py-2.5 rounded-xl outline-none cursor-pointer hover:border-orange-300 shadow-sm"
                >
                  {FILTER_STATES.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
                  <ChevronDown />
                </div>
              </div>

              {/* City Filter input for buyers */}
              <div className="relative flex items-center bg-white border border-gray-200 rounded-xl px-3 py-2 shadow-sm hover:border-orange-300 min-w-[140px]">
                <MapPin />
                <input
                  type="text"
                  placeholder="City (e.g. Delhi)"
                  value={buyerCitySel}
                  onChange={e => setBuyerCitySel(e.target.value)}
                  className="bg-transparent text-xs font-bold text-gray-700 outline-none w-full pl-1.5 placeholder:text-gray-400"
                />
                {buyerCitySel && (
                  <button
                    type="button"
                    onClick={() => setBuyerCitySel("")}
                    className="text-gray-400 hover:text-gray-600 ml-1 text-xs cursor-pointer"
                    aria-label="Clear buyer city"
                  >
                    ×
                  </button>
                )}
              </div>

              <Link href={buyersViewAllHref} className="flex items-center gap-2 text-sm font-bold text-[#1e3a5f] bg-white border border-[#1e3a5f]/20 hover:border-[#1e3a5f] px-4 py-2 rounded-xl transition-all hover:shadow-md">
                {isTopFiltered || isBuyerFiltered ? "View All Matches" : "View All"} <ArrowRight />
              </Link>
            </div>
          </div>

          {/* Categories Carousel Filter for Buyers */}
          <div className="mb-6 relative">
            {/* Left Scroll Button */}
            <button 
              onClick={() => scrollBuyerCats(-1)} 
              aria-label="Scroll Buyer Categories Left"
              className="flex absolute left-0 top-1/2 -translate-y-1/2 -ml-2 sm:-ml-4 z-20 w-8 h-8 sm:w-10 sm:h-10 items-center justify-center bg-white border border-gray-200 shadow-md sm:shadow-lg rounded-full text-gray-600 hover:text-orange-500 hover:border-orange-300 active:scale-95 transition-all hover:scale-105"
            >
              <ChevronLeft />
            </button>

            {/* Right Scroll Button */}
            <button 
              onClick={() => scrollBuyerCats(1)} 
              aria-label="Scroll Buyer Categories Right"
              className="flex absolute right-0 top-1/2 -translate-y-1/2 -mr-2 sm:-mr-4 z-20 w-8 h-8 sm:w-10 sm:h-10 items-center justify-center bg-white border border-gray-200 shadow-md sm:shadow-lg rounded-full text-gray-600 hover:text-orange-500 hover:border-orange-300 active:scale-95 transition-all hover:scale-105"
            >
              <ChevronRight2 />
            </button>

            <div 
              ref={buyerScrollRef}
              className="flex gap-2.5 overflow-x-auto pb-3 px-6 sm:px-1 scrollbar-hide scroll-smooth" 
              style={{ msOverflowStyle: 'none', scrollbarWidth: 'none' }}
            >
              <button
                onClick={() => { setBuyerCatSel("All Categories"); setBuyerSubCatSel("All"); }}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border whitespace-nowrap transition-all font-bold text-xs ${buyerCatSel === "All Categories" ? "border-orange-500 bg-orange-50 text-orange-600 shadow-sm" : "border-gray-200 bg-white text-gray-700 hover:border-orange-300 hover:bg-orange-50/50"}`}
              >
                <span>📁</span> All Categories
              </button>
              {CATEGORIES.map(cat => (
                <button
                  key={cat.label}
                  onClick={() => { setBuyerCatSel(cat.label); setBuyerSubCatSel("All"); }}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border whitespace-nowrap transition-all font-bold text-xs ${buyerCatSel === cat.label ? "border-orange-500 bg-orange-50 text-orange-600 shadow-sm" : "border-gray-200 bg-white text-gray-700 hover:border-orange-300 hover:bg-orange-50/50"}`}
                >
                  <span>{cat.emoji}</span> {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Subcategories Filter Bar for Buyers */}
          {buyerCatSel !== "All Categories" && CATEGORY_MAP[buyerCatSel]?.subs?.length > 0 && (
            <div className="mb-5 bg-white/80 rounded-xl p-3 border border-rose-100">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-gray-400 mb-2">
                {CATEGORY_MAP[buyerCatSel].emoji} {buyerCatSel} Subcategories ({CATEGORY_MAP[buyerCatSel].subs.length})
              </p>
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => setBuyerSubCatSel("All")}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold transition-all cursor-pointer ${buyerSubCatSel === "All" ? "border-orange-500 bg-orange-500 text-white" : "border-gray-200 bg-white text-gray-600 hover:border-orange-300 hover:text-orange-600"}`}
                >
                  All Subcategories
                </button>
                {CATEGORY_MAP[buyerCatSel].subs.map(sub => (
                  <button
                    key={sub}
                    onClick={() => setBuyerSubCatSel(sub)}
                    className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-all cursor-pointer ${buyerSubCatSel === sub ? "border-orange-500 bg-orange-50 text-orange-600" : "border-gray-200 bg-white text-gray-600 hover:border-orange-300 hover:text-orange-600"}`}
                  >
                    {sub}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Active Filter Badges */}
          {isBuyerFiltered && (
            <div className="flex flex-wrap items-center gap-2 mb-6">
              <span className="text-xs text-gray-500 font-semibold">Active filters:</span>
              {buyerCatSel !== "All Categories" && (
                <span className="text-[11px] font-bold bg-white text-orange-600 border border-orange-200 px-3 py-1 rounded-full flex items-center gap-1 shadow-sm">
                  {buyerCatSel} {buyerSubCatSel !== "All" && `› ${buyerSubCatSel}`}
                  <button type="button" onClick={() => { setBuyerCatSel("All Categories"); setBuyerSubCatSel("All"); }} className="ml-1 hover:text-orange-800 cursor-pointer">×</button>
                </span>
              )}
              {buyerStateSel !== "All States" && (
                <span className="text-[11px] font-bold bg-white text-orange-600 border border-orange-200 px-3 py-1 rounded-full flex items-center gap-1 shadow-sm">
                  {buyerStateSel}
                  <button type="button" onClick={() => setBuyerStateSel("All States")} className="ml-1 hover:text-orange-800 cursor-pointer">×</button>
                </span>
              )}
              {buyerCitySel.trim() && (
                <span className="text-[11px] font-bold bg-white text-orange-600 border border-orange-200 px-3 py-1 rounded-full flex items-center gap-1 shadow-sm">
                  📍 {buyerCitySel.trim()}
                  <button type="button" onClick={() => setBuyerCitySel("")} className="ml-1 hover:text-orange-800 cursor-pointer">×</button>
                </span>
              )}
              <button 
                type="button"
                onClick={clearBuyerFilters}
                className="text-xs text-gray-400 hover:text-orange-500 font-bold underline ml-1 cursor-pointer"
              >
                Clear filters
              </button>
            </div>
          )}

          {/* Buyers Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            {loading || searching
              ? [...Array(10)].map((_, i) => <Skeleton key={i} cls="h-60" />)
              : displayedBuyers.length > 0
                ? displayedBuyers.slice(0, 10).map(b => <BuyerCard key={b.id} b={b} />)
                : (
                  <div className="col-span-full text-center py-12 text-gray-400">
                    <div className="text-4xl mb-2">🔍</div>
                    <p className="font-bold text-gray-600">No buyers found matching current filters.</p>
                    <p className="text-xs text-gray-400 mt-1">Try changing category, state or city filter.</p>
                    {isBuyerFiltered && (
                      <button
                        type="button"
                        onClick={clearBuyerFilters}
                        className="mt-4 text-xs font-bold text-orange-500 hover:underline cursor-pointer"
                      >
                        Reset Buyer Filters
                      </button>
                    )}
                  </div>
                )
            }
          </div>
        </div>
      </section>

      <BannerSection banners={bottomBanners} />

      {/* Smart Business Connections */}
      <section className="relative pt-8 sm:pt-10 pb-16 sm:pb-20 px-4 sm:px-6 overflow-hidden bg-gradient-to-b from-[#f0f6ff] via-[#f7faff] to-[#eef4ff]">
        {/* Decorative top-left soft concentric blue rings */}
        <svg
          viewBox="0 0 360 360"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none select-none absolute -top-20 -left-24 w-72 sm:w-96 h-72 sm:h-96 opacity-55"
        >
          <circle cx="140" cy="140" r="105" stroke="#cfe0f7" strokeWidth="1.5" />
          <circle cx="140" cy="140" r="145" stroke="#dce8f9" strokeWidth="26" strokeOpacity="0.45" />
        </svg>

        {/* Decorative bottom-right subtle blue arc */}
        <svg
          viewBox="0 0 420 260"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none select-none absolute bottom-0 right-0 w-[260px] sm:w-[380px] lg:w-[440px] h-auto"
        >
          <path
            d="M420 120C320 140 245 205 160 260H420V120Z"
            fill="#f97316"
          />
          <path
            d="M420 156C332 170 260 218 190 260H420V156Z"
            fill="#07224d"
          />
          <path
            d="M420 185C350 198 295 232 248 260H420V185Z"
            fill="#031636"
          />
        </svg>

        <div className="relative z-10 max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-14">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#fff7ef] border border-[#f5d0a9] px-4 py-1.5 shadow-[0_2px_10px_rgba(249,115,22,0.08)]">
              <span className="w-2 h-2 rounded-full bg-[#f97316] inline-block" />
              <span className="text-xs font-bold text-[#c2410c] tracking-wide">
                Smart Business Connections
              </span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-black text-[#082047] leading-[1.15] tracking-[-0.02em] mt-4">
              Connect Distributors &amp; Buyers
              <br />
              <span className="text-[#f97316] inline-block">
                Across India
                <span className="block mx-auto mt-1.5 h-[3.5px] w-14 rounded-full bg-[#f97316]" />
              </span>
            </h2>

            <p className="text-[#334155] text-sm sm:text-[15.5px] leading-relaxed font-medium mt-4 max-w-[540px] mx-auto">
              Expand your business network and find the right business partners through Koop India Brand Connect.
            </p>
          </div>

          {/* 3-Node Connection Flow over Dotted India Map */}
          <div className="relative py-2 sm:py-6">
            {/* Centered Dotted India Map */}
            <div className="pointer-events-none select-none absolute inset-0 flex items-center justify-center z-0">
              <img
                src="/images/india-dotted-map.webp"
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                className="w-[300px] sm:w-[370px] lg:w-[410px] max-w-full h-auto opacity-80"
              />
            </div>

            <div className="relative z-10 flex flex-col lg:flex-row items-center justify-center gap-5 lg:gap-4 xl:gap-6">
              {/* Left Card: Brands / Sellers */}
              <div className="relative w-full max-w-[330px] lg:w-[310px] xl:w-[330px] bg-white rounded-2xl border border-white/90 shadow-[0_12px_34px_rgba(15,36,71,0.08)] hover:shadow-[0_16px_40px_rgba(15,36,71,0.12)] transition-all duration-300 px-5 sm:px-6 py-5 overflow-hidden">
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-4 bottom-4 w-[4.5px] rounded-r-full bg-[#f97316]"
                />
                <div className="flex items-start gap-4">
                  <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#082047] flex items-center justify-center flex-shrink-0 text-white shadow-[0_8px_18px_rgba(8,32,71,0.22)]">
                    <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current" aria-hidden="true">
                      <path d="M2 21V9.5l6 3.5V9.5l6 3.5V6h2v6.5l4-2.5V21H2zm4-4h2v-2H6v2zm4 0h2v-2h-2v2zm4 0h2v-2h-2v2zm3.5-11.5L18 3h2l.5 2.5h-3z" />
                    </svg>
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-extrabold text-[#082047] text-[17px] leading-tight">
                      Brands / Sellers
                    </h3>
                    <p className="text-[13px] text-[#475569] mt-1 leading-snug">
                      Showcase your products and grow your reach.
                    </p>
                  </div>
                </div>
                <div className="mt-4 pl-[68px] sm:pl-[72px]">
                  <Link
                    href="/seller-buyer-registration"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#f97316] bg-[#fffaf5] hover:bg-[#f97316] text-[#d95306] hover:text-white text-xs font-bold px-5 py-2 transition-colors shadow-[0_3px_10px_rgba(249,115,22,0.12)]"
                  >
                    <span>List Your Brand</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>

              {/* Arrow: Left -> Center */}
              <div className="flex-shrink-0 text-[#f97316]" aria-hidden="true">
                <svg viewBox="0 0 64 28" className="hidden lg:block w-12 xl:w-14 h-7" fill="none">
                  <path
                    d="M4 18C19 7 38 7 56 15"
                    stroke="currentColor"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />
                  <path
                    d="M47 9.5L58 16L45.5 20"
                    stroke="currentColor"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <svg viewBox="0 0 28 36" className="lg:hidden w-7 h-9" fill="none">
                  <path d="M14 4v26" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
                  <path d="M8 24l6 7 6-7" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>

              {/* Center Hub: Koop India */}
              <div className="w-44 h-44 sm:w-48 sm:h-48 rounded-full bg-white shadow-[0_18px_46px_rgba(15,36,71,0.13)] ring-[10px] ring-white/55 border border-[#e3ecf8] flex flex-col items-center justify-center flex-shrink-0 text-center px-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#123266] to-[#071e42] shadow-[0_6px_16px_rgba(8,32,71,0.28)] flex items-center justify-center mb-2.5">
                  <span className="text-white font-black text-2xl leading-none">K</span>
                </div>
                <div className="font-black text-[18px] tracking-tight leading-none text-[#082047]">
                  KOOP <span className="text-[#f97316]">INDIA</span>
                </div>
                <p className="text-[8.5px] font-bold text-[#475569] uppercase tracking-[0.14em] mt-1.5">
                  Grow Brands. Grow India
                </p>
              </div>

              {/* Arrow: Center -> Right */}
              <div className="flex-shrink-0 text-[#f97316]" aria-hidden="true">
                <svg viewBox="0 0 64 28" className="hidden lg:block w-12 xl:w-14 h-7" fill="none">
                  <path
                    d="M4 18C19 7 38 7 56 15"
                    stroke="currentColor"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />
                  <path
                    d="M47 9.5L58 16L45.5 20"
                    stroke="currentColor"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <svg viewBox="0 0 28 36" className="lg:hidden w-7 h-9" fill="none">
                  <path d="M14 4v26" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
                  <path d="M8 24l6 7 6-7" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>

              {/* Right Card: Distributors & Buyers */}
              <div className="relative w-full max-w-[330px] lg:w-[310px] xl:w-[330px] bg-white rounded-2xl border border-white/90 shadow-[0_12px_34px_rgba(15,36,71,0.08)] hover:shadow-[0_16px_40px_rgba(15,36,71,0.12)] transition-all duration-300 px-5 sm:px-6 py-5 overflow-hidden">
                <span
                  aria-hidden="true"
                  className="absolute right-0 top-4 bottom-4 w-[4.5px] rounded-l-full bg-[#f97316]"
                />
                <div className="flex items-start gap-4">
                  <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#082047] flex items-center justify-center flex-shrink-0 text-white shadow-[0_8px_18px_rgba(8,32,71,0.22)]">
                    <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current" aria-hidden="true">
                      <path d="M12 12a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4zm-6.5.4a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8zm13 0a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8zM12 14c-2.67 0-8 1.34-8 4v1.5h16V18c0-2.66-5.33-4-8-4zm-6.5.5c-.4 0-.82.03-1.26.08C2.42 14.92 1 16.03 1 17.5V19h2v-1.2c0-1.31.78-2.43 2.02-3.27.16-.01.32-.03.48-.03zm13 0c.16 0 .32.02.48.03 1.24.84 2.02 1.96 2.02 3.27V19h2v-1.5c0-1.47-1.42-2.58-3.24-2.92-.44-.05-.86-.08-1.26-.08z" />
                    </svg>
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-extrabold text-[#082047] text-[17px] leading-tight">
                      Distributors &amp; Buyers
                    </h3>
                    <p className="text-[13px] text-[#475569] mt-1 leading-snug">
                      Discover trusted brands and business opportunities.
                    </p>
                  </div>
                </div>
                <div className="mt-4 pl-[68px] sm:pl-[72px]">
                  <Link
                    href="/buyers"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#f97316] bg-[#fffaf5] hover:bg-[#f97316] text-[#d95306] hover:text-white text-xs font-bold px-5 py-2 transition-colors shadow-[0_3px_10px_rgba(249,115,22,0.12)]"
                  >
                    <span>Find Buyers</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom 4-Trust Pill Bar */}
          <div className="max-w-[920px] mx-auto mt-10 sm:mt-12 bg-white/95 backdrop-blur-xs rounded-2xl lg:rounded-full border border-[#e6edf8] shadow-[0_12px_32px_rgba(15,36,71,0.07)] px-4 sm:px-6 py-4">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-0 lg:divide-x lg:divide-[#e2e8f0]">
              {[
                {
                  title: "Trusted Network",
                  desc: "Verified Businesses",
                  icon: (
                    <svg viewBox="0 0 24 24" className="w-6 h-6 text-[#1d4ed8] flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M3.5 11.5l4-4 4 3 3-3 6 4" />
                      <path d="M6.5 14.5l3 3c.7.7 1.8.7 2.5 0l1-1c.7.7 1.8.7 2.5 0l2-2" />
                      <path d="M3.5 11.5L7 15M20.5 11.5L17 15" />
                    </svg>
                  ),
                },
                {
                  title: "Wider Reach",
                  desc: "Pan-India Presence",
                  icon: (
                    <svg viewBox="0 0 24 24" className="w-6 h-6 text-[#1d4ed8] flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M4 20V14M9 20V10M14 20V12M19 20V6" />
                      <path d="M4 11l5-4 4 3 6-6" />
                    </svg>
                  ),
                },
                {
                  title: "Safe & Secure",
                  desc: "Business Environment",
                  icon: (
                    <svg viewBox="0 0 24 24" className="w-6 h-6 text-[#1d4ed8] flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M12 2.8L4.8 5.9v5.4c0 4.6 3.1 8.5 7.2 9.9 4.1-1.4 7.2-5.3 7.2-9.9V5.9L12 2.8z" />
                      <path d="M9 12l2.1 2.1 4-4.2" />
                    </svg>
                  ),
                },
                {
                  title: "Faster Growth",
                  desc: "More Opportunities",
                  icon: (
                    <svg viewBox="0 0 24 24" className="w-6 h-6 text-[#f97316] flex-shrink-0" fill="currentColor" aria-hidden="true">
                      <path d="M13 2L4.5 13h6l-1.5 9L19.5 10.5h-6L13 2z" />
                    </svg>
                  ),
                },
              ].map((item) => (
                <div key={item.title} className="flex items-center justify-center lg:justify-center gap-2.5 lg:px-4">
                  {item.icon}
                  <div className="min-w-0">
                    <p className="font-extrabold text-[#082047] text-[13px] leading-tight whitespace-nowrap">
                      {item.title}
                    </p>
                    <p className="text-[11px] font-medium text-[#475569] leading-tight mt-0.5 whitespace-nowrap">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Value Proposition */}
      <section className="py-14 px-4 sm:px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl font-bold text-[#1e3a5f] text-center mb-8 tracking-tight uppercase">WHY CHOOSE KOOP INDIA?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {WHY.map(w => (
              <div key={w.title} className="flex flex-row items-center gap-4 p-5 rounded-xl bg-white border border-gray-200 transition-all hover:shadow-md">
                <div className="text-4xl flex-shrink-0">{w.icon}</div>
                <div>
                  <h3 className="font-bold text-[#1e3a5f] text-[15px] leading-tight mb-1">{w.title}</h3>
                  <p className="text-[#1e3a5f]/80 text-xs leading-relaxed font-medium">{w.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Latest Highlights (Sellers, Buyers, Blogs) */}
      <section className="py-14 px-4 sm:px-6 bg-orange-50/60">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">

                    <div>
            <div className="flex items-center justify-between mb-5">
              <div>
                <p className="text-[10px] font-extrabold text-[#F97316] uppercase tracking-widest">Recently Joined</p>
                <h3 className="font-black text-[#1e3a5f] text-sm uppercase tracking-wide mt-0.5">Latest Sellers</h3>
              </div>
              <Link href="/sellers" className="text-xs font-bold text-[#F97316] hover:underline">View All →</Link>
            </div>
            <div className="space-y-2.5">
              {loading
                ? [...Array(4)].map((_, i) => <Skeleton key={i} cls="h-14" />)
                : sellers.slice(0, 4).map(s => {
                  const rawSellerName = s.name || s.companyName || "Seller";
                  const displaySellerName = rawSellerName;
                  return (
                  <Link key={s.id} href={`/${s.slug}`} prefetch={false} target="_blank"
                    className="bg-white rounded-2xl px-4 py-3 flex items-center gap-3 border border-gray-100 hover:border-blue-200 hover:shadow-md transition-all group">
                    <div className="w-14 h-14 rounded-xl flex items-center justify-center font-black text-sm flex-shrink-0 overflow-hidden ring-2 ring-gray-100"
                      style={{ background: `linear-gradient(135deg, ${s.primaryColor ? s.primaryColor + '18' : '#e8eef8'}, ${s.primaryColor ? s.primaryColor + '0a' : '#f0f4fc'})`, border: `1.5px solid ${s.primaryColor || '#1e3a5f'}22` }}>
                      {isLoggedIn && s.logoUrl ? <img src={proxyImg(s.logoUrl)} alt="" className="w-full h-full object-contain p-0.5" /> : <span className="text-xs">{getBuyerInitials(rawSellerName)}</span>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-gray-800 text-xs truncate">{displaySellerName}</p>
                      <p className="text-gray-400 text-[10px]">{s.city || "India"}</p>
                    </div>
                    <span className="text-[9px] font-extrabold px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 border border-blue-100 flex-shrink-0">New</span>
                  </Link>
                );})}
            </div>
          </div>

                    <div>
            <div className="flex items-center justify-between mb-5">
              <div>
                <p className="text-[10px] font-extrabold text-[#F97316] uppercase tracking-widest">Recently Joined</p>
                <h3 className="font-black text-[#1e3a5f] text-sm uppercase tracking-wide mt-0.5">Latest Buyers</h3>
              </div>
              <Link href="/buyers" className="text-xs font-bold text-[#F97316] hover:underline">View All →</Link>
            </div>
            <div className="space-y-2.5">
              {loading
                ? [...Array(4)].map((_, i) => <Skeleton key={i} cls="h-14" />)
                : buyers.slice(0, 4).map(b => {
                  const displayBuyerName = isLoggedIn ? b.buyerName : maskBuyerName(b.buyerName);
                  return (
                  <Link key={b.id} href={`/buyers/${b.slug}`} prefetch={false} target="_blank"
                    className="bg-white rounded-2xl px-4 py-3 flex items-center gap-3 border border-gray-100 hover:border-orange-200 hover:shadow-md transition-all group">
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center font-black text-xs flex-shrink-0 overflow-hidden ring-2 ring-gray-100"
                      style={{ background: `linear-gradient(135deg, ${b.primaryColor ? b.primaryColor + '18' : '#fff4ec'}, ${b.primaryColor ? b.primaryColor + '0a' : '#fff8f3'})`, border: `1.5px solid ${b.primaryColor || '#f97316'}22` }}>
                      {isLoggedIn && b.logoUrl ? <img src={proxyImg(b.logoUrl)} alt="" className="w-full h-full object-contain p-0.5" /> : <span className="text-xs">{getBuyerInitials(b.buyerName)}</span>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-gray-800 text-xs truncate">{displayBuyerName}</p>
                      <p className="text-gray-400 text-[10px]">{b.state || "India"}</p>
                    </div>
                    <span className="text-[9px] font-extrabold px-2 py-0.5 rounded-full bg-orange-50 text-orange-500 border border-orange-100 flex-shrink-0">New</span>
                  </Link>
                );})}
            </div>
          </div>

                    <div>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-black text-[#1e3a5f] text-sm uppercase tracking-wide">LATEST BLOGS</h3>
              <Link href="/blog" className="text-xs font-bold text-[#F97316] hover:underline">View All →</Link>
            </div>
            <div className="space-y-2.5">
              {loading
                ? [...Array(5)].map((_, i) => <Skeleton key={i} cls="h-16" />)
                : blogs.length > 0
                  ? blogs.map(b => (
                    <Link key={b.id} href={b.slug ? `/blog/${b.slug}` : (b.id ? `/blog/${b.id}` : "/blog")} prefetch={false}
                      className="bg-white rounded-xl overflow-hidden border border-gray-100 hover:border-orange-200 hover:shadow-sm transition-all flex items-center gap-3 px-3 py-2 cursor-pointer">
                      <div className="w-14 h-12 rounded-lg flex items-center justify-center text-2xl flex-shrink-0 overflow-hidden bg-gray-100">
                        {b.imageUrl || b.coverImage || b.image
                          ? <img src={proxyImg(b.imageUrl || b.coverImage || b.image)} alt={b.title} className="w-full h-full object-cover" />
                          : "📝"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-gray-700 text-xs leading-snug mb-1 line-clamp-2">{b.title}</p>
                        <span className="text-[10px] font-bold text-[#F97316] hover:underline">Read More →</span>
                      </div>
                    </Link>
                  ))
                  : [
                    { title: "Top 10 Spice Buyers Making India Proud Globally", img: "🌶️" },
                    { title: "How Indian Buyers are Expanding in Global Markets", img: "🌍" },
                    { title: "Buyering Tips for Startups to Stand Out in 2026", img: "🚀" },
                  ].map((b, i) => (
                    <Link key={i} href="/blog"
                      className="bg-white rounded-xl overflow-hidden border border-gray-100 hover:border-orange-200 hover:shadow-sm transition-all flex items-center gap-3 px-3 py-2 cursor-pointer">
                      <div className="w-14 h-12 rounded-lg flex items-center justify-center text-2xl flex-shrink-0 bg-gray-50">{b.img}</div>
                      <div className="flex-1">
                        <p className="font-bold text-gray-700 text-xs leading-snug mb-1">{b.title}</p>
                        <span className="text-[10px] font-bold text-[#F97316]">Read More →</span>
                      </div>
                    </Link>
                  ))
              }
            </div>
          </div>
        </div>
      </section>

      {/* Business Roles & Active State Hubs */}
      <section className="relative py-16 sm:py-20 px-4 sm:px-6 overflow-hidden bg-gradient-to-br from-[#041736] via-[#07224f] to-[#0b3170] text-white">
        {/* Subtle ambient radial glow accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#f97316]/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-[#3b82f6]/15 blur-3xl"
        />

        <div className="relative z-10 max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-4 py-1.5 backdrop-blur-xs mb-4">
              <span className="w-2 h-2 rounded-full bg-[#f97316] inline-block" />
              <span className="text-[11px] font-bold uppercase tracking-widest text-orange-200">
                Pan-India Business Network
              </span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
              Explore Opportunities by{" "}
              <span className="text-[#fb923c]">Role &amp; State</span>
            </h2>
            <p className="text-blue-100/80 text-sm sm:text-[15px] mt-3 leading-relaxed">
              Whether you manufacture products or distribute them regionally, connect directly with verified partners across India through Koop Brand Connect.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left: 4 Business Role Cards */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  title: "Manufacturers & Brands",
                  desc: "Showcase your catalog and expand into new states with verified distributors.",
                  cta: "List Your Brand",
                  href: "/seller-buyer-registration",
                  accent: "from-[#f97316] to-[#ea580c]",
                  icon: (
                    <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
                      <path d="M2 21V9.5l6 3.5V9.5l6 3.5V6h2v6.5l4-2.5V21H2zm4-4h2v-2H6v2zm4 0h2v-2h-2v2zm4 0h2v-2h-2v2z" />
                    </svg>
                  ),
                },
                {
                  title: "Distributors & C&F",
                  desc: "Partner directly with fast-growing FMCG, pharma, food, and MSME brands.",
                  cta: "Browse Sellers",
                  href: "/sellers",
                  accent: "from-[#2563eb] to-[#1d4ed8]",
                  icon: (
                    <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M3 7h11v10H3z" />
                      <path d="M14 10h4l3 3v4h-7v-7z" />
                      <circle cx="7.5" cy="17.5" r="1.5" />
                      <circle cx="17.5" cy="17.5" r="1.5" />
                    </svg>
                  ),
                },
                {
                  title: "Wholesalers & Stockists",
                  desc: "Find bulk sourcing partners across 38+ product categories nationwide.",
                  cta: "Explore Catalog",
                  href: "/sellers",
                  accent: "from-[#0ea5e9] to-[#0284c7]",
                  icon: (
                    <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
                      <path d="M4 7.5l8 4.5 8-4.5M12 12v9" />
                    </svg>
                  ),
                },
                {
                  title: "Retailers & Trade Buyers",
                  desc: "Get discovered by trusted brands looking for strong regional shelf presence.",
                  cta: "Explore Buyers",
                  href: "/buyers",
                  accent: "from-[#10b981] to-[#059669]",
                  icon: (
                    <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M3 9l1.5-5h15L21 9" />
                      <path d="M4 9v10a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V9" />
                      <path d="M9 20v-6h6v6" />
                    </svg>
                  ),
                },
              ].map((role) => (
                <Link
                  key={role.title}
                  href={role.href}
                  className="group flex flex-col justify-between rounded-2xl bg-white/[0.06] border border-white/10 hover:bg-white/[0.11] hover:border-[#fb923c]/50 p-5 transition-all duration-200 hover:-translate-y-0.5"
                >
                  <div>
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${role.accent} text-white flex items-center justify-center shadow-lg mb-4`}>
                      {role.icon}
                    </div>
                    <h3 className="font-extrabold text-white text-[15.5px] leading-snug mb-1.5">
                      {role.title}
                    </h3>
                    <p className="text-blue-100/75 text-[12.5px] leading-relaxed">
                      {role.desc}
                    </p>
                  </div>
                  <div className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-bold text-[#fb923c] group-hover:translate-x-0.5 transition-transform">
                    <span>{role.cta}</span>
                    <span aria-hidden="true">→</span>
                  </div>
                </Link>
              ))}
            </div>

            {/* Right: Interactive State Hubs Panel */}
            <div className="lg:col-span-5 rounded-3xl bg-white/[0.05] border border-white/12 p-5 sm:p-6 backdrop-blur-xs flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-orange-300 mb-0.5">
                    Regional Discovery
                  </p>
                  <h3 className="font-black text-white text-lg leading-tight">
                    Top Business Hubs
                  </h3>
                </div>

                {/* Buyers / Sellers Toggle */}
                <div className="inline-flex rounded-full bg-[#041736]/80 border border-white/10 p-1 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setHubTab("buyers")}
                    className={`px-3.5 py-1.5 rounded-full transition-colors cursor-pointer ${
                      hubTab === "buyers"
                        ? "bg-[#f97316] text-white shadow-sm"
                        : "text-blue-100/80 hover:text-white"
                    }`}
                  >
                    Buyers
                  </button>
                  <button
                    type="button"
                    onClick={() => setHubTab("sellers")}
                    className={`px-3.5 py-1.5 rounded-full transition-colors cursor-pointer ${
                      hubTab === "sellers"
                        ? "bg-[#f97316] text-white shadow-sm"
                        : "text-blue-100/80 hover:text-white"
                    }`}
                  >
                    Sellers
                  </button>
                </div>
              </div>

              <p className="text-[12px] text-blue-100/75 mb-4">
                Jump straight to verified {hubTab === "buyers" ? "distributors & buyers" : "manufacturers & suppliers"} in major Indian markets:
              </p>

              <div className="flex flex-wrap gap-2 mb-5">
                {[
                  "Delhi",
                  "Maharashtra",
                  "Gujarat",
                  "Uttar Pradesh",
                  "Karnataka",
                  "Haryana",
                  "Rajasthan",
                  "Tamil Nadu",
                  "West Bengal",
                  "Punjab",
                  "Madhya Pradesh",
                  "Telangana",
                ].map((stateName) => (
                  <Link
                    key={stateName}
                    href={`/${hubTab}?state=${encodeURIComponent(stateName)}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.07] border border-white/10 hover:bg-[#f97316] hover:border-[#f97316] text-[12px] font-semibold text-blue-50 hover:text-white transition-colors"
                  >
                    <svg viewBox="0 0 24 24" className="w-3 h-3 fill-none stroke-current opacity-80" strokeWidth="2.2" aria-hidden="true">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                    <span>{stateName}</span>
                  </Link>
                ))}
              </div>

              <div className="mt-auto pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                <span className="text-[11px] font-medium text-blue-100/70">
                  Live filters across all 36 states &amp; UTs
                </span>
                <Link
                  href={`/${hubTab}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white text-[#07224f] hover:bg-orange-50 text-xs font-extrabold px-4 py-2 transition-colors shadow-sm"
                >
                  <span>View All {hubTab === "buyers" ? "Buyers" : "Sellers"}</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials & Success Stories */}
      <section className="py-14 px-4 sm:px-6 bg-pink-50/60" id="testimonials">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-black text-[#1e3a5f] tracking-tight">BUYER SUCCESS STORIES</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {TESTIMONIALS.map((t, i) => (
              <div key={i} className="bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-xl font-black text-white flex items-center justify-center text-sm shadow-sm"
                    style={{ backgroundColor: t.color }}>{t.logo}</div>
                  <div>
                    <p className="font-black text-[#1e3a5f] text-sm">{t.buyer}</p>
                    <div className="flex gap-0.5 mt-0.5"><Stars n={t.stars} /></div>
                  </div>
                </div>
                <p className="text-gray-600 text-xs leading-relaxed italic">{t.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-14 px-4 sm:px-6 bg-white" id="how-it-works">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl font-bold text-[#1e3a5f] text-center mb-10 tracking-tight uppercase">HOW IT WORKS?</h2>
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6 lg:gap-0">
            {HOW_STEPS.map((s, i) => [
              <div key={`step-${i}`} className="flex items-center gap-3 w-full lg:w-auto justify-center lg:justify-start">
                <div className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl flex-shrink-0 shadow-md ${s.color}`}>
                  {s.icon}
                </div>
                <div className="flex flex-col items-start text-left">
                  <span className="text-[13px] font-black leading-none mb-0.5 text-[#f97316]">{s.num}</span>
                  <p className="font-bold text-[#1e3a5f] text-[13px] leading-tight whitespace-pre-line">{s.label}</p>
                </div>
              </div>,
              i < HOW_STEPS.length - 1 && (
                <div key={`arrow-${i}`} className="hidden lg:flex flex-shrink-0 text-[#1e3a5f]/40 mx-2">
                  <svg width="32" height="24" viewBox="0 0 32 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M2 12h24" strokeDasharray="4 4" />
                    <path d="M22 8l4 4-4 4" />
                  </svg>
                </div>
              )
            ])}
          </div>
        </div>
      </section>

      {/* Call to Action Banner */}
      <section className="py-14 px-4 sm:px-6">
        <div className="max-w-[1200px] mx-auto flex flex-col lg:flex-row items-center justify-between gap-8 text-center lg:text-left bg-[#05193B] rounded-3xl px-8 py-10 lg:px-16 relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-6 left-[15%] text-white/30 text-2xl">✨</div>
            <div className="absolute top-10 right-[35%] text-white/20 text-xl">✨</div>
          </div>
          <div className="flex flex-col lg:flex-row items-center gap-4 lg:gap-8 relative z-10 w-full lg:w-auto">
            <div className="relative w-40 h-28 flex-shrink-0 hidden lg:block">
              <div className="absolute bottom-2 left-4 text-[80px] z-10 drop-shadow-2xl origin-bottom-left -rotate-12">🚀</div>
              <div className="absolute -bottom-4 -left-4 text-6xl opacity-90 z-20">☁️</div>
              <div className="absolute -bottom-2 left-10 text-6xl opacity-90 z-20">☁️</div>
            </div>
            <div className="flex-1">
              <h2 className="text-[26px] sm:text-3xl font-bold text-white mb-2 leading-snug tracking-wide">
                Ready to Grow Your Business Across India?
              </h2>
              <p className="text-gray-200 text-sm sm:text-[15px] max-w-xl font-normal leading-relaxed mx-auto lg:mx-0">
                List your brand on Koop India and connect with thousands of business buyers, distributors and retailers.
              </p>
            </div>
          </div>
          <div className="relative z-10 flex-shrink-0 mt-2 lg:mt-0">
            <Link
              href="/seller-buyer-registration"
              className="bg-[#f97316] hover:bg-[#ea580c] text-white font-bold px-8 py-3.5 rounded-full transition-all shadow-xl shadow-orange-500/20 text-[15px] flex items-center justify-center gap-2 hover:scale-105">
              List Your Brand Now →
            </Link>
          </div>
        </div>
      </section>

      <MarketplaceFooter />

    </div>
  );
}