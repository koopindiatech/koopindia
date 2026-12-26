// Category & Contact Access Control Utility for Koop India
// Manages privacy of Buyer & Seller direct contact details based on registration, live status & category match.

export const KOOP_SUPPORT_PHONE = "+91 95998 26131";
export const KOOP_SUPPORT_EMAIL = "support@koopindia.com";

/**
 * Computes clean 1-2 letter uppercase initials for avatar/logo fallbacks
 */
export function getBuyerInitials(name = "") {
  if (!name || typeof name !== "string") return "BY";
  const words = name
    .trim()
    .split(/\s+/)
    .map((w) => w.replace(/[^a-zA-Z0-9]/g, ""))
    .filter(Boolean);
  if (words.length === 0) return "BY";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

const ALREADY_MASKED_BUYER_RE = /^[a-zA-Z0-9]{1,2}(?:\*\*\*[a-zA-Z0-9]{0,2}){1,2}$/;

/**
 * Masks a buyer/company/contact name (e.g. "Aridhya Spices" -> "Ar***Sp",
 * "Shri Mahaveer Traders" -> "Sh***Ma***Tr", "Prashant" -> "Pr***nt")
 * so complete buyer names stay hidden until the visitor logs into Koop India.
 */
export function maskBuyerName(name = "") {
  if (!name || typeof name !== "string") return "Ve***Bu";
  const trimmed = name.trim();
  if (ALREADY_MASKED_BUYER_RE.test(trimmed)) return trimmed;
  const rawWords = trimmed
    .split(/\s+/)
    .map((w) => w.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, ""))
    .filter(Boolean);

  if (rawWords.length === 0) return "Ve***Bu";

  if (rawWords.length === 1) {
    const clean = rawWords[0].replace(/[^a-zA-Z0-9]/g, "");
    if (!clean) return "Ve***Bu";
    if (clean.length <= 2) return clean;
    if (clean.length <= 4) return `${clean.slice(0, 2)}***`;
    return `${clean.slice(0, 2)}***${clean.slice(-2)}`;
  }

  return rawWords
    .slice(0, 3)
    .map((w) => {
      const clean = w.replace(/[^a-zA-Z0-9]/g, "");
      if (!clean) return "";
      return clean.length >= 2 ? clean.slice(0, 2) : clean;
    })
    .filter(Boolean)
    .join("***");
}

/**
 * Replaces occurrences of a full buyer/company name inside free-text descriptions
 * with its masked representation so unlogged visitors cannot read company names in "About".
 */
export function maskTextWithBuyerName(text = "", buyerName = "") {
  if (!text || typeof text !== "string") return "";
  if (!buyerName || typeof buyerName !== "string") return text;
  const trimmed = buyerName.trim();
  if (trimmed.length < 3) return text;
  const masked = maskBuyerName(trimmed);
  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return text.replace(new RegExp(escaped, "gi"), masked);
}

/**
 * Builds a privacy-safe, masked public buyer object from a raw Firestore document
 * so logged-out visitors can see live listings without exposing identity or contact details.
 */
export function buildMaskedPublicBuyer(data = {}, { id = "", slug = "" } = {}) {
  const rawBuyerName = data.buyerName || data.companyName || "";
  const maskedName = maskBuyerName(rawBuyerName);
  const buyerInitials = getBuyerInitials(rawBuyerName);
  const aboutText = data.about || data.description || "";
  const maskedAbout = maskTextWithBuyerName(aboutText, rawBuyerName);
  const stripLargeDataUrl = (val) =>
    typeof val === "string" && val.startsWith("data:") && val.length > 20000 ? "" : val;

  return {
    id: id || data.id || "",
    slug: data.slug || slug || "",
    profileId: data.profileId || "",
    status: data.status || "",
    buyerName: maskedName,
    companyName: maskedName,
    maskedName,
    buyerInitials,
    tagline: stripLargeDataUrl(maskTextWithBuyerName(data.tagline || "", rawBuyerName)),
    category: data.category || "",
    subcategory: data.subcategory || "",
    businessType: data.businessType || "",
    estYear: data.estYear || data.establishmentYear || "",
    city: data.city || "",
    state: data.state || "",
    contactRole: data.contactRole || data.designation || "",
    rating: data.rating || "",
    reviewCount: data.reviewCount || "",
    primaryColor: data.primaryColor || "#f97316",
    isVerified: Boolean(data.isVerified),
    isFeatured: Boolean(data.isFeatured),
    gstVerified: Boolean(data.gstVerified),
    panVerified: Boolean(data.panVerified),
    companyVerified: Boolean(data.companyVerified),
    about: stripLargeDataUrl(maskedAbout),
    description: stripLargeDataUrl(maskedAbout),
    aboutHtml: stripLargeDataUrl(maskTextWithBuyerName(data.aboutHtml || "", rawBuyerName)),
    productCategories: Array.isArray(data.productCategories) ? data.productCategories : [],
    buyersWeWorkWith: Array.isArray(data.buyersWeWorkWith)
      ? data.buyersWeWorkWith.map((b) =>
          b && typeof b === "object" ? { ...b, logoUrl: stripLargeDataUrl(b.logoUrl || "") } : b
        )
      : [],
    whyUs: Array.isArray(data.whyUs) ? data.whyUs : [],
    requirements: Array.isArray(data.requirements) ? data.requirements : [],
    preferredStates: Array.isArray(data.preferredStates) ? data.preferredStates : [],
    stats: Array.isArray(data.stats) ? data.stats : [],
    annualTurnover: data.annualTurnover || "",
    numberOfOutlets: data.numberOfOutlets || "",
    presence: data.presence || "",
    buyingFrequency: data.buyingFrequency || "",
    paymentTerms: data.paymentTerms || "",
    deliveryArea: data.deliveryArea || "",
    hideContact: true,
    hidePhone: true,
    contactName: "",
    contactEmail: "",
    email: "",
    contactPhone: "",
    phone: "",
    whatsapp: "",
    website: "",
    address: "",
    gstNumber: "",
    gstinNumber: "",
    panNumber: "",
    cinNumber: "",
    logoUrl: "",
    coverImageUrl: "",
    contactPhotoUrl: "",
    mapEmbedUrl: "",
    assignedSellerIds: [],
    assignedSellerSlugs: [],
    assignedSellerEmails: [],
    assignedSellers: [],
    password: "",
  };
}

/**
 * Normalizes a category string for reliable comparison
 */
export function normalizeCategory(str) {
  if (!str || typeof str !== "string") return "";
  return str
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]/g, "");
}

export const GENERIC_CATEGORY_STOPWORDS = new Set([
  "all", "other", "products", "supplies", "equipment", "services", "hardware",
  "components", "materials", "items", "and", "all products", "other products",
  "all categories", "allcategories"
]);

export function isGenericStopword(str) {
  if (!str || typeof str !== "string") return true;
  const s = str.trim().toLowerCase();
  return GENERIC_CATEGORY_STOPWORDS.has(s) || /^(all|other|all products|other products)$/i.test(s);
}

/**
 * Extracts all relevant category tokens from a Seller object
 */
export function extractSellerCategories(seller) {
  if (!seller) return [];
  const set = new Set();

  if (seller.category && typeof seller.category === "string") {
    const s = seller.category.trim();
    if (!isGenericStopword(s)) set.add(s);
  }
  if (seller.subcategory && typeof seller.subcategory === "string") {
    const s = seller.subcategory.trim();
    if (!isGenericStopword(s)) set.add(s);
  }

  // productCategories: [{ id, name }, ...] or ['Spices', ...]
  if (Array.isArray(seller.productCategories)) {
    seller.productCategories.forEach((c) => {
      const val = typeof c === "string" ? c.trim() : (c?.name || "").trim();
      if (val && !isGenericStopword(val)) set.add(val);
    });
  }

  // products: [{ name, categoryId, category, subCategoryId }, ...]
  if (Array.isArray(seller.products)) {
    seller.products.forEach((p) => {
      if (p?.category && typeof p.category === "string") {
        const val = p.category.trim();
        if (val && !isGenericStopword(val)) set.add(val);
      }
      if (p?.subCategoryId && typeof p.subCategoryId === "string") {
        const val = p.subCategoryId.trim();
        if (val && !isGenericStopword(val)) set.add(val);
      }
    });
  }

  if (typeof seller.productCategoryText === "string" && seller.productCategoryText.trim()) {
    seller.productCategoryText.split(/[,;\n]+/).forEach((item) => {
      const val = item.trim();
      if (val && !isGenericStopword(val)) set.add(val);
    });
  }

  return Array.from(set).filter(Boolean);
}

/**
 * Extracts all relevant category tokens from a Buyer object
 */
export function extractBuyerCategories(buyer) {
  if (!buyer) return [];
  const set = new Set();

  if (buyer.category && typeof buyer.category === "string") {
    const s = buyer.category.trim();
    if (!isGenericStopword(s)) set.add(s);
  }
  if (buyer.subcategory && typeof buyer.subcategory === "string") {
    const s = buyer.subcategory.trim();
    if (!isGenericStopword(s)) set.add(s);
  }

  if (Array.isArray(buyer.productCategories)) {
    buyer.productCategories.forEach((c) => {
      const val = typeof c === "string" ? c.trim() : (c?.name || c?.label || "").trim();
      if (val && !isGenericStopword(val)) set.add(val);
    });
  }

  if (typeof buyer.productCategoryText === "string" && buyer.productCategoryText.trim()) {
    buyer.productCategoryText.split(/[,;\n]+/).forEach((item) => {
      const val = item.trim();
      if (val && !isGenericStopword(val)) set.add(val);
    });
  }

  if (typeof buyer.requirements === "string" && buyer.requirements.trim()) {
    buyer.requirements.split(/[,;\n]+/).forEach((item) => {
      const val = item.trim();
      if (val && !isGenericStopword(val)) set.add(val);
    });
  } else if (Array.isArray(buyer.requirements)) {
    buyer.requirements.forEach((item) => {
      const val = typeof item === "string" ? item.trim() : (item?.name || item?.label || "").trim();
      if (val && !isGenericStopword(val)) set.add(val);
    });
  }

  return Array.from(set).filter(Boolean);
}

export const STANDARD_CATEGORIES = [
  "Agriculture", "Apparel & Fashion", "Automobile", "Brass Hardware & Components",
  "Business Services", "Chemicals", "Computer Hardware & Software", "Construction & Real Estate",
  "Consumer Electronics", "Electronics & Electrical Supplies", "Energy & Power", "Environment & Pollution",
  "Food & Beverage", "Furniture", "Gifts & Crafts", "Health & Beauty",
  "Home Supplies", "Home Textiles & Furnishings", "Hospital & Medical Supplies", "Hotel Supplies & Equipment",
  "Industrial Supplies", "Jewelry & Gemstones", "Leather & Leather Products", "Machinery",
  "Mineral & Metals", "Office & School Supplies", "Packaging & Paper", "Pharmaceuticals",
  "Pipes, Tubes & Fittings", "Plastics & Products", "Printing & Publishing", "Scientific & Laboratory Instruments",
  "Security & Protection", "Sports & Entertainment", "Telecommunications", "Textiles & Fabrics",
  "Toys", "Transportation"
];

// Mapping variations & subcategories strictly to their canonical category
export const CATEGORY_SYNONYMS = {
  "Food & Beverage": [
    "food", "foods", "beverage", "beverages", "food & beverages", "foods & beverages",
    "fmcg", "fmcg & grocery", "grocery", "groceries", "snacks & namkeen", "snack", "snacks",
    "namkeen", "spices & masala", "spices", "masala", "blended masala", "packaged foods",
    "packaged food", "other packaged foods", "edible oils", "edible oil", "bakery & confectionery",
    "tea & coffee", "tea", "coffee", "rice", "pulses", "flour", "atta", "dal", "dairy products",
    "chips & wafers", "namkeen & bhujia", "alcoholic beverages", "grains & cereals", "organic food",
    "biscuits & cookies", "frozen foods", "packaged beverages", "sweets & confectionery"
  ],
  "Health & Beauty": [
    "health & beauty", "beauty", "cosmetics", "cosmetic", "skincare", "haircare",
    "personal care", "herbal & ayurvedic beauty", "ayurvedic & herbal", "ayurvedic", "herbal",
    "herbal cosmetics", "herbal & ayurvedic personal care", "salon & spa supplies", "fragrances & deodorants"
  ],
  "Pharmaceuticals": [
    "pharmaceutical", "pharmaceuticals", "pharma", "medicines", "medicine", "generic drugs",
    "generic medicines", "tablets & capsules", "syrups & liquids", "ayurvedic & herbal medicines",
    "nutraceuticals", "otc medicines", "pharma products"
  ],
  "Apparel & Fashion": [
    "apparel", "fashion", "clothing", "garments", "textiles & garments", "wear", "ethnic wear",
    "western wear", "mens wear", "womens wear", "kids & baby wear", "footwear", "fashion accessories"
  ],
  "Chemicals": [
    "chemical", "chemicals", "chemicals & fertilizers", "fertilizers", "industrial chemicals",
    "cleaning chemicals", "adhesives & sealants", "coating & paints", "solvents", "dyes & pigments"
  ],
  "Home Supplies": [
    "home supplies", "household supplies", "household essentials", "cleaning supplies",
    "kitchenware", "kitchen accessories", "bathroom accessories", "disposable items", "pest control"
  ],
  "Construction & Real Estate": [
    "construction", "consturction", "building materials", "tiles & flooring", "real estate",
    "cement & concrete", "sanitaryware & fittings", "doors & windows", "paints & wall finishes"
  ],
  "Electronics & Electrical Supplies": [
    "electronics & electrical", "electronics and electrical", "electrical", "electrical supplies",
    "electronics & hardware", "cables & wires", "switches & sockets", "led & lighting",
    "transformers & switchgear", "transformers", "circuit breakers", "solar panels & systems"
  ],
  "Agriculture": [
    "agriculture", "agriculture & farming", "farming", "agro", "seeds & saplings",
    "fertilizers & nutrients", "livestock feed", "farm equipment", "seeds & seedlings", "animal feed",
    "animal feed & cattle feed", "poultry feed & supplies"
  ],
  "Automobile": [
    "automobile", "automotive", "automotive parts", "auto parts", "lubricants & oils",
    "lubricant oil", "spare parts", "filters & lubricants", "two wheeler parts", "batteries",
    "tires & tubes", "electric bike & scooter", "electric bike", "electric scooter", "ebike",
    "car accessories", "bike accessories", "braking systems"
  ],
  "Packaging & Paper": [
    "packaging & paper", "packaging", "corrugated boxes", "paper bags", "flexible packaging",
    "paper", "carton", "labels & tapes", "packaging films", "kraft paper & board"
  ],
  "Hospital & Medical Supplies": [
    "hospital & medical supplies", "medical supplies", "hospital supplies", "medical equipment",
    "surgical instruments", "disposable medical supplies", "diagnostic equipment", "ppe & masks"
  ],
  "Gifts & Crafts": [
    "gift & craft", "gifts & crafts", "handicrafts", "corporate gifts", "decorative items",
    "wooden crafts", "candles & scents", "gift items", "home decor crafts", "home décor crafts"
  ],
  "Consumer Electronics": [
    "consumer electronics", "appliance store", "home appliance", "mobile phones & accessories",
    "home appliances", "audio & headphones", "televisions & home theater", "smart home devices"
  ],
  "Pipes, Tubes & Fittings": [
    "pipes, tubes & fittings", "pipes & tubes", "pvc pipes", "pipe fittings", "valves & cocks",
    "hose pipes", "industrial tubing"
  ],
  "Industrial Supplies": [
    "industrial supplies", "tools", "fasteners & bolts", "industrial hardware", "bearings & belts",
    "welding supplies", "pumps & compressors", "safety gear & ppe"
  ],
  "Computer Hardware & Software": [
    "computer hardware & software", "computer hardware", "it products", "software", "laptops & desktops",
    "networking equipment", "printers & scanners", "enterprise software"
  ],
  "Energy & Power": [
    "energy & power", "solar energy systems", "generators & inverters", "batteries & ups"
  ],
  "Furniture": [
    "furniture", "furniture & interiors", "office furniture", "home furniture", "other furniture",
    "modular furniture", "beds & mattresses", "sofas & chairs", "tables & desks"
  ],
  "Home Textiles & Furnishings": [
    "home textiles & furnishings", "home textiles", "curtains & blinds", "bed linen & sheets",
    "cushions & covers", "carpets & rugs", "towels & bath linen"
  ],
  "Hotel Supplies & Equipment": [
    "hotel supplies & equipment", "commercial kitchen equipment", "hotel linen", "guest amenities",
    "tableware & crockery"
  ],
  "Jewelry & Gemstones": [
    "jewelry & gemstones", "jewelry", "fashion jewelry", "gemstones", "silver jewelry", "gold jewelry"
  ],
  "Leather & Leather Products": [
    "leather & leather products", "leather products", "leather footwear", "leather bags", "leather belts"
  ],
  "Machinery": [
    "machinery", "food processing machinery", "packaging machinery", "industrial machinery",
    "agricultural machinery", "textile machinery", "cnc & lathe machines"
  ],
  "Mineral & Metals": [
    "mineral & metals", "minerals & metals", "steel", "iron & steel", "aluminum products",
    "copper & brass", "industrial minerals", "scrap metal"
  ],
  "Plastics & Products": [
    "plastics & products", "plastic products", "plastic containers & bottles", "plastic molded components",
    "plastic", "plastics", "plastic dustbins", "plastic household goods", "plastic household products",
    "plastic furniture"
  ],
  "Printing & Publishing": [
    "printing & publishing", "commercial printing", "digital printing", "offset printing services"
  ],
  "Security & Protection": [
    "security & protection", "cctv cameras & systems", "fire safety", "access control & biometrics"
  ],
  "Sports & Entertainment": [
    "sports & entertainment", "fitness & gym equipment", "sports goods", "outdoor sports goods"
  ],
  "Telecommunications": [
    "telecommunications", "telecom", "optical fiber", "wireless equipment", "networking switches & routers"
  ],
  "Textiles & Fabrics": [
    "textiles & fabrics", "fabrics", "cotton fabrics", "yarn & thread", "synthetic fabrics", "denim fabrics"
  ],
  "Toys": [
    "toys", "educational toys", "board games", "plastic & action toys", "soft & plush toys"
  ],
  "Transportation": [
    "transportation", "logistics & cargo services", "commercial vehicles", "warehousing equipment"
  ],
  "Brass Hardware & Components": [
    "brass hardware & components", "brass hardware", "brass screws & fasteners", "brass precision turned parts"
  ],
  "Environment & Pollution": [
    "environment & pollution", "water & wastewater treatment", "recycling", "waste management"
  ],
  "Office & School Supplies": [
    "office & school supplies", "school supplies", "stationery", "office supplies", "notebooks & diaries", "pens & writing instruments"
  ],
  "Scientific & Laboratory Instruments": [
    "scientific & laboratory instruments", "laboratory equipment", "laboratory glassware", "microscopes", "testing & measurement equipment"
  ],
  "Business Services": [
    "business services", "consulting", "company registration", "taxation & accounting services", "digital marketing"
  ]
};

// Multi-category canonical reverse lookup (built below after CATEGORY_MAP so subcategories are also indexed)
let CANONICAL_MULTI_MAP = null;

function ensureCanonicalMap() {
  if (CANONICAL_MULTI_MAP) return CANONICAL_MULTI_MAP;
  const map = new Map();
  const add = (key, canon) => {
    const norm = normalizeCategory(key);
    if (!norm || !canon) return;
    let set = map.get(norm);
    if (!set) {
      set = new Set();
      map.set(norm, set);
    }
    set.add(canon);
  };

  STANDARD_CATEGORIES.forEach((cat) => add(cat, cat));
  for (const [canon, syns] of Object.entries(CATEGORY_SYNONYMS)) {
    add(canon, canon);
    for (const s of syns) add(s, canon);
  }
  for (const [canon, data] of Object.entries(CATEGORY_MAP)) {
    add(canon, canon);
    for (const sub of data.subs || []) add(sub, canon);
  }
  CANONICAL_MULTI_MAP = map;
  return map;
}

export function toCanonicalCategory(str) {
  if (!str) return null;
  const norm = normalizeCategory(str);
  if (!norm) return null;
  const set = ensureCanonicalMap().get(norm);
  if (!set || set.size === 0) return null;
  return set.values().next().value;
}

function checkCategoryPair(normA, normB) {
  if (!normA || !normB) return false;
  if (normA === normB) return true;

  const map = ensureCanonicalMap();
  const setA = map.get(normA);
  const setB = map.get(normB);

  // Support subcategories that legitimately appear under multiple parent categories
  if (setA && setB) {
    for (const canon of setA) {
      if (setB.has(canon)) return true;
    }
    return false;
  }

  return false;
}

// Subcategory aliases grounded in live Firestore values
const SUBCATEGORY_SYNONYM_GROUPS = {
  "Pulses & Grains": ["rice", "pulses", "flour", "atta", "dal", "grains", "grains & cereals", "basmati rice", "wheat flour", "besan", "maida", "sooji", "suji", "poha"],
  "Tea & Coffee": ["tea", "coffee", "green tea", "black tea", "chai", "instant coffee"],
  "Packaged Snacks & Namkeen": ["snacks", "snack", "namkeen", "snacks & namkeen", "namkeen & bhujia", "bhujia", "chips", "chips & wafers", "wafers", "khakhra", "makhana", "mixture", "roasted snacks"],
  "Spices & Masala": ["spices", "spice", "masala", "blended masala", "whole spices", "ground spices", "chilli powder", "turmeric", "coriander"],
  "Edible Oils & Ghee": ["edible oils", "edible oil", "cooking oil", "mustard oil", "sunflower oil", "ghee", "desi ghee", "groundnut oil", "coconut oil", "soybean oil"],
  "Biscuits & Cookies": ["biscuits", "cookies", "biscuits & cookies", "rusk", "rusks"],
  "Bakery Products": ["bakery", "bakery & confectionery", "bakery products", "bread", "cakes", "cake"],
  "Sweets & Confectionery": ["sweets", "confectionery", "sweets & confectionery", "mithai", "chocolates", "chocolate", "candies", "candy"],
  "Health Foods & Nutrition": ["organic food", "health food", "health foods", "nutrition", "protein"],
  "Ready-to-Eat Foods": ["packaged foods", "packaged food", "other packaged foods", "ready to eat", "rte"],
  "Juices & Fruit Drinks": ["packaged beverages", "fruit juice", "juices", "soft drink"],
  "Lubricants & Oils": ["lubricant oil", "lubricants", "engine oil", "motor oil", "grease", "lubricants & oils", "filters & lubricants"],
  "EV Components & Accessories": ["electric bike & scooter", "electric bike", "electric scooter", "e-bike", "ebike", "ev", "electric vehicle", "e-rickshaw"],
  "Vehicle Accessories": ["car accessories", "bike accessories", "auto accessories", "two wheeler accessories", "four wheeler accessories"],
  "Farm Tools & Implements": ["farm equipment", "farm tools", "agricultural tools"],
  "Agricultural Machinery": ["farm equipment", "agro machinery"],
  "Animal Feed & Cattle Feed": ["animal feed", "cattle feed", "livestock feed", "animal feed & cattle feed"],
  "Poultry Feed & Supplies": ["poultry feed", "poultry feed & supplies", "poultry"],
  "Herbal & Ayurvedic Personal Care": ["herbal & ayurvedic", "ayurvedic & herbal", "herbal cosmetics", "herbal & ayurvedic beauty", "ayurvedic personal care"],
  "Plastic Household Products": ["plastic dustbins", "plastic dustbin", "plastic household goods", "plastic household", "dustbins", "buckets"],
  "Plastic Household Goods": ["plastic dustbins", "plastic dustbin", "plastic household products", "plastic household", "dustbins", "buckets"],
  "Home Décor Crafts": ["home decor crafts", "home décor crafts", "decor crafts"],
  "Home Décor": ["home decor crafts", "home décor crafts", "home decor"],
  "Corporate Gifts": ["gift items", "gift item"],
  "Festive Gifts": ["gift items", "gift item"],
  "Kitchenware": ["kitchen accessories", "kitchen utensils"],
  "Generic Medicines": ["pharma products", "medicines", "medicine", "generic drugs"],
  "Branded Medicines": ["pharma products"],
};

let SUBCATEGORY_LOOKUP = null;
function ensureSubcategoryLookup() {
  if (SUBCATEGORY_LOOKUP) return SUBCATEGORY_LOOKUP;
  const map = new Map();
  for (const [sub, syns] of Object.entries(SUBCATEGORY_SYNONYM_GROUPS)) {
    const normSub = normalizeCategory(sub);
    const set = new Set([normSub, ...syns.map(normalizeCategory).filter(Boolean)]);
    map.set(normSub, set);
  }
  SUBCATEGORY_LOOKUP = map;
  return map;
}

/**
 * Matches a buyer or seller record against a selected subcategory label,
 * handling real Firestore short tokens stored across subcategory, productCategories,
 * productCategoryText, requirements, and products[].subCategoryId/category.
 */
export function matchSubcategory(item, targetSub) {
  if (!targetSub || targetSub === "All" || targetSub === "All Subcategories") return true;
  if (!item) return false;
  const normSub = normalizeCategory(targetSub);
  if (!normSub) return true;

  const acceptable = ensureSubcategoryLookup().get(normSub) || new Set([normSub]);
  const tokens = [];

  const pushStr = (val) => {
    if (typeof val === "string" && val.trim()) {
      tokens.push(val.trim());
    }
  };
  const pushList = (val) => {
    if (Array.isArray(val)) {
      val.forEach((entry) => {
        if (typeof entry === "string") pushStr(entry);
        else if (entry && typeof entry === "object") {
          pushStr(entry.name || entry.label || entry.title || "");
        }
      });
    } else if (typeof val === "string" && val.trim()) {
      val.split(/[,;\n]+/).forEach(pushStr);
    }
  };

  pushStr(item.subcategory);
  pushStr(item.category);
  pushList(item.productCategories);
  pushList(item.productCategoryText);
  pushList(item.requirements);

  if (Array.isArray(item.products)) {
    item.products.forEach((p) => {
      if (p && typeof p === "object") {
        pushStr(p.subCategoryId);
        pushStr(p.category);
      }
    });
  }

  return tokens.some((tok) => acceptable.has(normalizeCategory(tok)));
}

/**
 * Check if any category from listA matches any category from listB
 */
export function isCategoryMatch(listA = [], listB = []) {
  const normA = (Array.isArray(listA) ? listA : [listA]).map(normalizeCategory).filter(Boolean);
  const normB = (Array.isArray(listB) ? listB : [listB]).map(normalizeCategory).filter(Boolean);

  if (normA.length === 0 || normB.length === 0) return false;

  for (const a of normA) {
    for (const b of normB) {
      if (checkCategoryPair(a, b)) return true;
    }
  }
  return false;
}

/**
 * Robust Category matcher comparing single/array category with target category
 */
export function matchCategory(itemCategory, targetCategory) {
  if (!targetCategory || targetCategory === "All" || targetCategory === "All Categories") return true;
  if (!itemCategory) return false;
  const listA = Array.isArray(itemCategory)
    ? itemCategory.map(c => typeof c === "string" ? c : (c?.name || c?.label || ""))
    : [itemCategory];
  const listB = Array.isArray(targetCategory)
    ? targetCategory.map(c => typeof c === "string" ? c : (c?.name || c?.label || ""))
    : [targetCategory];
  return isCategoryMatch(listA, listB);
}

// Keep Devanagari chars (\u0900-\u097F) while normalizing "&", punctuation and spacing
function normalizePlaceText(str = "") {
  return String(str || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[._\-\/\\()[\]{}:;,'"`]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const escapeRegex = (s = "") => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const STATE_ALIAS_GROUPS = {
  "andhra pradesh": ["andhra pradesh", "andhrapradesh", "andhra", "ap", "a p"],
  "arunachal pradesh": ["arunachal pradesh", "arunachal"],
  "assam": ["assam", "asam", "असम"],
  "bihar": ["bihar", "br", "बिहार"],
  "chhattisgarh": ["chhattisgarh", "chattisgarh", "cg", "छत्तीसगढ़"],
  "goa": ["goa", "गोवा"],
  "gujarat": ["gujarat", "gujrat", "gj", "guj", "गुजरात"],
  "haryana": ["haryana", "harayana", "hariyana", "hry", "hr", "हरियाणा"],
  "himachal pradesh": ["himachal pradesh", "himachal", "hp", "h p", "हिमाचल प्रदेश"],
  "jharkhand": ["jharkhand", "jh", "झारखंड"],
  "karnataka": ["karnataka", "karnatka", "ka", "कर्नाटक"],
  "kerala": ["kerala", "kerla", "kl", "केरल"],
  "madhya pradesh": ["madhya pradesh", "madhyapradesh", "mp", "m p", "मध्य प्रदेश"],
  "maharashtra": ["maharashtra", "maharastra", "mh", "महाराष्ट्र"],
  "manipur": ["manipur"],
  "meghalaya": ["meghalaya"],
  "mizoram": ["mizoram"],
  "nagaland": ["nagaland"],
  "odisha": ["odisha", "orissa", "od", "or", "ओडिशा"],
  "punjab": ["punjab", "pb", "पंजाब"],
  "rajasthan": ["rajasthan", "rajsthan", "rajashthan", "rj", "राजस्थान"],
  "sikkim": ["sikkim"],
  "tamil nadu": ["tamil nadu", "tamilnadu", "tn", "t n", "तमिलनाडु"],
  "telangana": ["telangana", "telengana", "ts", "tg", "तेलंगाना"],
  "tripura": ["tripura"],
  "uttar pradesh": [
    "uttar pradesh", "uttarpradesh", "uttar pardesh", "utter pradesh",
    "uattar pardesh", "uttarpardesh", "uttar prdesh", "up", "u p", "उत्तर प्रदेश"
  ],
  "uttarakhand": ["uttarakhand", "uttrakhand", "uttaranchal", "uk", "उत्तराखंड"],
  "west bengal": ["west bengal", "westbengal", "wb", "w b", "पश्चिम बंगाल"],
  "delhi": ["delhi", "new delhi", "delhi ncr", "nct of delhi", "nct delhi", "dl", "del", "दिल्ली", "नई दिल्ली"],
  "jammu and kashmir": ["jammu and kashmir", "jammu kashmir", "j and k", "jk", "j k", "kashmir", "jammu"],
  "chandigarh": ["chandigarh", "ch", "चंडीगढ़"],
  "puducherry": ["puducherry", "pondicherry", "py"],
  "ladakh": ["ladakh", "la"],
  "dadra and nagar haveli and daman and diu": [
    "dadra and nagar haveli and daman and diu",
    "dadra and nagar haveli", "daman and diu", "daman", "diu", "silvassa", "dnhdd"
  ],
  "andaman and nicobar islands": ["andaman and nicobar islands", "andaman and nicobar", "andaman", "nicobar"],
  "lakshadweep": ["lakshadweep"],
};

const STATE_LOOKUP = new Map();
const SHORT_STATE_CODES = new Map();
const LONG_STATE_ALIASES = [];

for (const [canon, aliases] of Object.entries(STATE_ALIAS_GROUPS)) {
  for (const alias of aliases) {
    const norm = normalizePlaceText(alias);
    if (!norm) continue;
    STATE_LOOKUP.set(norm, canon);
    const compact = norm.replace(/\s+/g, "");
    if (norm.length <= 3 && !/[\u0900-\u097F]/.test(norm)) {
      SHORT_STATE_CODES.set(norm, canon);
      if (compact.length <= 2) SHORT_STATE_CODES.set(compact, canon);
    } else {
      LONG_STATE_ALIASES.push([norm, canon]);
    }
  }
}
LONG_STATE_ALIASES.sort((a, b) => b[0].length - a[0].length);

const STATE_PLACEHOLDERS = new Set([
  "", "india", "indian", "verify location", "please verify", "select state",
  "not specified", "n a", "na", "none", "null", "unknown", "pan india",
  "all", "all india", "all states", "anywhere", "other"
]);

// Unambiguous Indian city -> canonical state mapping for dirty state fields & "Verify Location" fallback
const UNAMBIGUOUS_CITY_TO_STATE = {
  // Uttar Pradesh
  "noida": "uttar pradesh", "greater noida": "uttar pradesh", "gautam buddh nagar": "uttar pradesh",
  "gautam buddha nagar": "uttar pradesh", "ghaziabad": "uttar pradesh", "gaziabad": "uttar pradesh",
  "agra": "uttar pradesh", "lucknow": "uttar pradesh", "kanpur": "uttar pradesh",
  "varanasi": "uttar pradesh", "banaras": "uttar pradesh", "benaras": "uttar pradesh",
  "meerut": "uttar pradesh", "meerut city": "uttar pradesh", "prayagraj": "uttar pradesh",
  "allahabad": "uttar pradesh", "pilibhit": "uttar pradesh", "barabanki": "uttar pradesh",
  "aligarh": "uttar pradesh", "moradabad": "uttar pradesh", "bareilly": "uttar pradesh",
  "gorakhpur": "uttar pradesh", "jhansi": "uttar pradesh", "mathura": "uttar pradesh",
  "firozabad": "uttar pradesh", "saharanpur": "uttar pradesh", "muzaffarnagar": "uttar pradesh",
  "hathras": "uttar pradesh", "auraiya": "uttar pradesh", "bahjoi": "uttar pradesh",
  "etah": "uttar pradesh", "sambhal": "uttar pradesh", "kasganj": "uttar pradesh",
  "budaun": "uttar pradesh", "badayun": "uttar pradesh", "kannauj": "uttar pradesh",
  "mainpuri": "uttar pradesh", "ganjdundwara": "uttar pradesh", "baheri": "uttar pradesh",
  "sahaswan": "uttar pradesh",
  // Haryana
  "faridabad": "haryana", "gurgaon": "haryana", "gurugram": "haryana", "gurgoan": "haryana",
  "panipat": "haryana", "rohtak": "haryana", "hisar": "haryana", "karnal": "haryana",
  "ambala": "haryana", "sonipat": "haryana", "panchkula": "haryana", "yamunanagar": "haryana",
  "rewari": "haryana", "bahadurgarh": "haryana", "sirsa": "haryana", "bhiwani": "haryana",
  "ferozpur jhirka": "haryana",
  // Delhi
  "delhi": "delhi", "new delhi": "delhi", "dwarka": "delhi", "rohini": "delhi",
  "saket": "delhi", "saket place": "delhi", "karkardooma": "delhi", "delhi ncr": "delhi",
  // Uttarakhand
  "dehradun": "uttarakhand", "dehra dun": "uttarakhand", "haridwar": "uttarakhand", "roorkee": "uttarakhand",
  "haldwani": "uttarakhand", "rishikesh": "uttarakhand", "rudrapur": "uttarakhand",
  "nainital": "uttarakhand",
  // Maharashtra
  "mumbai": "maharashtra", "bombay": "maharashtra", "navi mumbai": "maharashtra",
  "thane": "maharashtra", "pune": "maharashtra", "nagpur": "maharashtra",
  "nashik": "maharashtra", "chhatrapati sambhajinagar": "maharashtra", "solapur": "maharashtra",
  "kolhapur": "maharashtra", "sangli": "maharashtra", "satara": "maharashtra",
  "jalgaon": "maharashtra", "amravati": "maharashtra", "akola": "maharashtra",
  "latur": "maharashtra", "nanded": "maharashtra", "palghar": "maharashtra",
  "kalyan": "maharashtra", "dombivli": "maharashtra", "mira bhayandar": "maharashtra",
  "vasai": "maharashtra", "panvel": "maharashtra", "ahmednagar": "maharashtra", "mumbra": "maharashtra",
  // Karnataka
  "bengaluru": "karnataka", "bangalore": "karnataka", "banglore": "karnataka",
  "mysuru": "karnataka", "mysore": "karnataka", "mangaluru": "karnataka",
  "mangalore": "karnataka", "hubballi": "karnataka", "hubli": "karnataka",
  "belagavi": "karnataka", "belgaum": "karnataka", "kalaburagi": "karnataka",
  "gulbarga": "karnataka", "davanagere": "karnataka", "davangere": "karnataka",
  "ballari": "karnataka", "bellary": "karnataka", "shivamogga": "karnataka",
  "shimoga": "karnataka", "tumakuru": "karnataka", "tumkur": "karnataka",
  "udupi": "karnataka", "dharwad": "karnataka", "chamaranagara": "karnataka",
  // Gujarat
  "ahmedabad": "gujarat", "ahmadabad": "gujarat", "ahemdabad": "gujarat",
  "surat": "gujarat", "vadodara": "gujarat", "baroda": "gujarat", "rajkot": "gujarat",
  "bhavnagar": "gujarat", "jamnagar": "gujarat", "gandhinagar": "gujarat",
  "junagadh": "gujarat", "anand": "gujarat", "navsari": "gujarat", "morbi": "gujarat",
  "vapi": "gujarat", "bharuch": "gujarat", "mehsana": "gujarat", "gandhidham": "gujarat",
  // Rajasthan
  "jaipur": "rajasthan", "jodhpur": "rajasthan", "udaipur": "rajasthan", "kota": "rajasthan",
  "ajmer": "rajasthan", "bikaner": "rajasthan", "alwar": "rajasthan", "bhilwara": "rajasthan",
  "sikar": "rajasthan", "pali": "rajasthan", "bharatpur": "rajasthan", "sri ganganagar": "rajasthan",
  "rajakhera": "rajasthan", "nohar": "rajasthan",
  // Tamil Nadu
  "chennai": "tamil nadu", "madras": "tamil nadu", "coimbatore": "tamil nadu",
  "madurai": "tamil nadu", "tiruchirappalli": "tamil nadu", "trichy": "tamil nadu",
  "salem": "tamil nadu", "tirunelveli": "tamil nadu", "erode": "tamil nadu",
  "vellore": "tamil nadu", "thoothukudi": "tamil nadu", "tuticorin": "tamil nadu",
  "tiruppur": "tamil nadu", "hosur": "tamil nadu", "nagercoil": "tamil nadu",
  "kanchipuram": "tamil nadu", "ranipet": "tamil nadu",
  // West Bengal
  "kolkata": "west bengal", "calcutta": "west bengal", "howrah": "west bengal",
  "durgapur": "west bengal", "asansol": "west bengal", "siliguri": "west bengal",
  "bardhaman": "west bengal", "kharagpur": "west bengal", "malda": "west bengal",
  "hooghly": "west bengal", "haldia": "west bengal",
  // Telangana & Andhra Pradesh
  "hyderabad": "telangana", "secunderabad": "telangana", "warangal": "telangana",
  "nizamabad": "telangana", "karimnagar": "telangana", "khammam": "telangana",
  "visakhapatnam": "andhra pradesh", "vizag": "andhra pradesh", "vishakhapatnam": "andhra pradesh",
  "vijayawada": "andhra pradesh", "guntur": "andhra pradesh", "nellore": "andhra pradesh",
  "kurnool": "andhra pradesh", "rajahmundry": "andhra pradesh", "tirupati": "andhra pradesh",
  "kakinada": "andhra pradesh", "kadapa": "andhra pradesh", "anantapur": "andhra pradesh",
  // Kerala
  "kochi": "kerala", "cochin": "kerala", "ernakulam": "kerala", "udyogamandal": "kerala",
  "thiruvananthapuram": "kerala", "trivandrum": "kerala", "kozhikode": "kerala",
  "calicut": "kerala", "thrissur": "kerala", "kollam": "kerala", "palakkad": "kerala",
  "kannur": "kerala", "alappuzha": "kerala", "kottayam": "kerala",
  // Bihar & Jharkhand
  "patna": "bihar", "gaya": "bihar", "bhagalpur": "bihar", "muzaffarpur": "bihar",
  "purnia": "bihar", "darbhanga": "bihar", "begusarai": "bihar", "arrah": "bihar",
  "katihar": "bihar", "chapra": "bihar",
  "ranchi": "jharkhand", "jamshedpur": "jharkhand", "dhanbad": "jharkhand",
  "bokaro": "jharkhand", "deoghar": "jharkhand", "hazaribagh": "jharkhand",
  // MP & Chhattisgarh
  "bhopal": "madhya pradesh", "indore": "madhya pradesh", "jabalpur": "madhya pradesh",
  "gwalior": "madhya pradesh", "ujjain": "madhya pradesh", "sagar": "madhya pradesh",
  "dewas": "madhya pradesh", "satna": "madhya pradesh", "ratlam": "madhya pradesh",
  "rewa": "madhya pradesh", "katni": "madhya pradesh",
  "raipur": "chhattisgarh", "durg": "chhattisgarh", "bhilai": "chhattisgarh",
  "korba": "chhattisgarh", "rajnandgaon": "chhattisgarh",
  // Punjab, HP, JK, Chandigarh, Goa, Odisha, Assam & others
  "ludhiana": "punjab", "amritsar": "punjab", "jalandhar": "punjab",
  "patiala": "punjab", "bathinda": "punjab", "mohali": "punjab",
  "hoshiarpur": "punjab", "pathankot": "punjab", "moga": "punjab",
  "phagwara": "punjab", "zirakpur": "punjab",
  "bhubaneswar": "odisha", "cuttack": "odisha", "rourkela": "odisha",
  "berhampur": "odisha", "sambalpur": "odisha", "puri": "odisha", "balasore": "odisha",
  "guwahati": "assam", "silchar": "assam", "dibrugarh": "assam",
  "jorhat": "assam", "nagaon": "assam", "tinsukia": "assam", "tezpur": "assam",
  "shimla": "himachal pradesh", "dharamshala": "himachal pradesh", "solan": "himachal pradesh",
  "mandi": "himachal pradesh", "baddi": "himachal pradesh", "kullu": "himachal pradesh",
  "una": "himachal pradesh", "kangra": "himachal pradesh",
  "panaji": "goa", "margao": "goa", "mapusa": "goa", "vasco da gama": "goa", "ponda": "goa",
  "srinagar": "jammu and kashmir", "jammu": "jammu and kashmir", "anantnag": "jammu and kashmir",
  "baramulla": "jammu and kashmir", "udhampur": "jammu and kashmir",
  "chandigarh": "chandigarh", "puducherry": "puducherry", "pondicherry": "puducherry",
  "leh": "ladakh", "kargil": "ladakh", "gangtok": "sikkim", "agartala": "tripura",
  "shillong": "meghalaya", "imphal": "manipur", "aizawl": "mizoram",
  "kohima": "nagaland", "dimapur": "nagaland", "itanagar": "arunachal pradesh",
  "silvassa": "dadra and nagar haveli and daman and diu",
  "daman": "dadra and nagar haveli and daman and diu",
  "diu": "dadra and nagar haveli and daman and diu",
  "port blair": "andaman and nicobar islands", "kavaratti": "lakshadweep",
};

const CITY_STATE_KEYS = Object.keys(UNAMBIGUOUS_CITY_TO_STATE).sort((a, b) => b.length - a.length);

function hasWholeToken(haystack, needle) {
  if (!haystack || !needle) return false;
  const re = new RegExp(`(?:^|[^a-z0-9\\u0900-\\u097F])${escapeRegex(needle)}(?:$|[^a-z0-9\\u0900-\\u097F])`);
  return re.test(haystack);
}

function resolveCanonicalStatesFromText(rawText, { allowCityFallback = true } = {}) {
  const matched = new Set();
  if (!rawText || typeof rawText !== "string") return matched;

  const segments = rawText
    .split(/[,;\n/|]+/)
    .map(normalizePlaceText)
    .filter(Boolean);

  for (const seg of segments) {
    if (STATE_PLACEHOLDERS.has(seg)) continue;

    // 1. Direct state alias / Devanagari / short code segment match
    if (STATE_LOOKUP.has(seg)) {
      matched.add(STATE_LOOKUP.get(seg));
      continue;
    }

    // 2. Short code followed by digits/pincode (e.g. "Mp-464228" -> "mp 464228")
    const codePrefix = seg.match(/^([a-z]{2})\s+\d+/);
    if (codePrefix && SHORT_STATE_CODES.has(codePrefix[1])) {
      matched.add(SHORT_STATE_CODES.get(codePrefix[1]));
      continue;
    }

    // 3. Long state name/alias inside a combined segment (e.g. "Mumbai Maharashtra", "Saket Place New Delhi")
    let segMatchedState = false;
    for (const [alias, canon] of LONG_STATE_ALIASES) {
      if (hasWholeToken(seg, alias)) {
        matched.add(canon);
        segMatchedState = true;
      }
    }
    if (segMatchedState) continue;

    // 4. Unambiguous city entered directly inside state field (e.g. "Noida", "Faridabad", "Gurgaon")
    if (allowCityFallback) {
      for (const cityKey of CITY_STATE_KEYS) {
        if (hasWholeToken(seg, cityKey)) {
          matched.add(UNAMBIGUOUS_CITY_TO_STATE[cityKey]);
          break;
        }
      }
    }
  }

  return matched;
}

export function matchState(itemState, targetState, fallbackCityOrDistrict = null) {
  if (!targetState || targetState === "All" || targetState === "All States") return true;

  const targetNorm = normalizePlaceText(targetState);
  const targetCanon = STATE_LOOKUP.get(targetNorm) || targetNorm;

  if (Array.isArray(itemState)) {
    return itemState.some((entry) => matchState(entry, targetState, null));
  }

  const rawState = typeof itemState === "string" ? itemState : "";
  const resolved = resolveCanonicalStatesFromText(rawState, { allowCityFallback: true });
  if (resolved.size > 0) {
    return resolved.has(targetCanon);
  }

  // Only fall back to city/district when state is empty or a placeholder (e.g. "Verify Location", "India")
  if (fallbackCityOrDistrict) {
    const candidates = Array.isArray(fallbackCityOrDistrict)
      ? fallbackCityOrDistrict
      : [fallbackCityOrDistrict];
    for (const cand of candidates) {
      if (typeof cand !== "string" || !cand.trim()) continue;
      const normCand = normalizePlaceText(cand);
      if (STATE_PLACEHOLDERS.has(normCand)) continue;
      for (const cityKey of CITY_STATE_KEYS) {
        if (hasWholeToken(normCand, cityKey)) {
          if (UNAMBIGUOUS_CITY_TO_STATE[cityKey] === targetCanon) return true;
        }
      }
    }
  }

  return false;
}

const CITY_ALIAS_GROUPS = [
  ["mumbai", "bombay"],
  ["bengaluru", "bangalore", "banglore"],
  ["gurugram", "gurgaon", "gurgoan"],
  ["kolkata", "calcutta"],
  ["chennai", "madras"],
  ["mysuru", "mysore"],
  ["mangaluru", "mangalore"],
  ["hubballi", "hubli"],
  ["belagavi", "belgaum"],
  ["kalaburagi", "gulbarga"],
  ["prayagraj", "allahabad"],
  ["vadodara", "baroda"],
  ["kochi", "cochin", "ernakulam"],
  ["thiruvananthapuram", "trivandrum"],
  ["varanasi", "banaras", "benaras", "kashi"],
  ["delhi", "new delhi"],
  ["noida", "gautam buddh nagar", "gautam buddha nagar", "gb nagar"],
  ["visakhapatnam", "vizag", "vishakhapatnam"],
  ["tiruchirappalli", "trichy"],
  ["puducherry", "pondicherry"],
  ["ahmedabad", "ahmadabad", "ahemdabad"],
  ["kozhikode", "calicut"],
  ["shivamogga", "shimoga"],
  ["ballari", "bellary"],
  ["tumakuru", "tumkur"],
  ["davanagere", "davangere"],
  ["vijayapura", "bijapur"],
  ["chhatrapati sambhajinagar", "aurangabad"],
  ["thoothukudi", "tuticorin"],
  ["kanpur", "cawnpore"],
  ["ghaziabad", "gaziabad"],
  ["faridabad", "faridbad"],
  ["lucknow", "lukhnow"],
];

const CITY_ALIAS_LOOKUP = new Map();
for (const group of CITY_ALIAS_GROUPS) {
  const normGroup = group.map(normalizePlaceText).filter(Boolean);
  for (const term of normGroup) {
    CITY_ALIAS_LOOKUP.set(term, normGroup);
  }
}

/**
 * Robust City matcher supporting arrays ([city, district]), city aliases
 * (Mumbai/Bombay, Bengaluru/Bangalore, Gurugram/Gurgaon, Noida/Gautam Buddh Nagar, etc.),
 * whole-word matching, and safe word-start prefix matching while typing (3+ chars).
 */
export function matchCity(itemCityOrArray, queryCity) {
  if (!queryCity || !String(queryCity).trim()) return true;
  const qNorm = normalizePlaceText(queryCity);
  if (!qNorm) return true;

  const candidates = (Array.isArray(itemCityOrArray) ? itemCityOrArray : [itemCityOrArray])
    .filter((v) => typeof v === "string" && v.trim())
    .map(normalizePlaceText)
    .filter((v) => v && !STATE_PLACEHOLDERS.has(v));

  if (candidates.length === 0) return false;

  const expandedQueries = CITY_ALIAS_LOOKUP.get(qNorm) || [qNorm];
  const allowWordPrefix = qNorm.length >= 3 && !CITY_ALIAS_LOOKUP.has(qNorm);

  return candidates.some((cand) =>
    expandedQueries.some((term) => {
      if (hasWholeToken(cand, term)) return true;
      if (allowWordPrefix) {
        const prefixRe = new RegExp(`(?:^|[^a-z0-9\\u0900-\\u097F])${escapeRegex(term)}`);
        return prefixRe.test(cand);
      }
      return false;
    })
  );
}

/**
 * Evaluates contact access for a user viewing a Buyer listing
 */
export function checkSellerToBuyerAccess({ currentUser, userListing, buyer }) {
  if (!buyer) {
    return { hasAccess: false, reason: "not_found", message: "Buyer profile not found." };
  }

  // 1. Admin always has full access
  if (currentUser?.role === "admin") {
    return { hasAccess: true, reason: "admin", message: "Admin full access." };
  }

  // 2. Buyer viewing their own listing
  const isOwner = currentUser?.role === "buyer" && (
    currentUser?.linkedSlug === buyer?.slug ||
    currentUser?.linkedId === buyer?.id ||
    (currentUser?.email && (buyer?.contactEmail || buyer?.email || "").toLowerCase() === currentUser.email.toLowerCase())
  );
  if (isOwner) {
    return { hasAccess: true, reason: "owner", message: "Your own buyer listing." };
  }

  // 3. Buyer has explicitly opted to hide contact details
  if (buyer?.hideContact || buyer?.hidePhone) {
    return {
      hasAccess: false,
      reason: "buyer_hidden",
      message: "This buyer has opted to keep their direct contact details private. Please connect via Koop India Desk.",
    };
  }

  // 4. Admin explicitly assigned this seller to this buyer
  const isAssigned = currentUser?.role === "seller" && (
    (Array.isArray(buyer?.assignedSellerIds) && buyer.assignedSellerIds.includes(currentUser.linkedId)) ||
    (Array.isArray(buyer?.assignedSellerSlugs) && buyer.assignedSellerSlugs.includes(currentUser.linkedSlug)) ||
    (Array.isArray(buyer?.assignedSellerEmails) && buyer.assignedSellerEmails.includes(currentUser.email?.toLowerCase())) ||
    (Array.isArray(buyer?.assignedSellers) && buyer.assignedSellers.some(s =>
      s?.id === currentUser.linkedId ||
      s?.slug === currentUser.linkedSlug ||
      (s?.email && s.email.toLowerCase() === currentUser.email?.toLowerCase())
    ))
  );
  if (isAssigned) {
    return { hasAccess: true, reason: "assigned", message: "Admin assigned direct contact access." };
  }

  // 5. Check if visitor is a logged-in seller
  if (currentUser?.role === "seller") {
    // Check if seller has a listing on our portal
    if (!userListing) {
      return {
        hasAccess: false,
        reason: "not_listed",
        message: "You are not listed on Koop India yet. Direct contact details unlock once your business is registered and listed as Live on our portal.",
      };
    }

    // Check if seller's listing is live
    const listingStatus = userListing?.status || "draft";
    if (listingStatus !== "live") {
      return {
        hasAccess: false,
        reason: "listing_not_live",
        message: `Your seller listing is currently in "${listingStatus}" status. Contact details unlock once your listing is verified and set to Live on our portal by Admin.`,
      };
    }

    // Match seller category against buyer category
    const sellerCats = extractSellerCategories(userListing);
    const buyerCats = extractBuyerCategories(buyer);
    const matched = isCategoryMatch(sellerCats, buyerCats);

    if (matched) {
      return {
        hasAccess: true,
        reason: "category_match",
        message: "Verified Seller: Unlocked via matching category.",
        matchedCategories: { seller: sellerCats, buyer: buyerCats },
      };
    } else {
      const buyerCatName = buyer.category || "this category";
      const sellerCatName = userListing?.category || "different category";
      return {
        hasAccess: false,
        reason: "category_mismatch",
        message: `Direct contact is unlocked for sellers listed in "${buyerCatName}". Your listing is in "${sellerCatName}".`,
      };
    }
  }

  // 6. Unregistered / Public visitor / Buyer viewing another buyer
  return {
    hasAccess: false,
    reason: "not_logged_in",
    message: "Buyer contact details are private. Only verified businesses listed on Koop India can view direct contact details.",
  };
}

/**
 * Evaluates contact access for a user viewing a Seller listing
 */
export function checkBuyerToSellerAccess({ currentUser, userListing, seller }) {
  if (!seller) {
    return { hasAccess: false, reason: "not_found", message: "Seller profile not found." };
  }

  // 1. Admin always has full access
  if (currentUser?.role === "admin") {
    return { hasAccess: true, reason: "admin", message: "Admin full access." };
  }

  // 2. Seller viewing their own listing
  const isOwner = currentUser?.role === "seller" && (
    currentUser?.linkedSlug === seller?.slug ||
    currentUser?.linkedId === seller?.id ||
    (currentUser?.email && (seller?.email || "").toLowerCase() === currentUser.email.toLowerCase())
  );
  if (isOwner) {
    return { hasAccess: true, reason: "owner", message: "Your own seller listing." };
  }

  // 3. Seller has explicitly opted to hide contact details
  if (seller?.hideContact || seller?.hidePhone) {
    return {
      hasAccess: false,
      reason: "seller_hidden",
      message: "This seller has opted to keep their direct contact details private. Please connect via Koop India Desk.",
    };
  }

  // 4. Check if visitor is a logged-in buyer
  if (currentUser?.role === "buyer") {
    // Check if buyer has a profile listed on our portal
    if (!userListing) {
      return {
        hasAccess: false,
        reason: "not_listed",
        message: "You are not listed on Koop India yet. Direct contact details unlock once your business profile is registered and listed as Live on our portal.",
      };
    }

    // Check if buyer's listing is live
    const listingStatus = userListing?.status || "draft";
    if (listingStatus !== "live") {
      return {
        hasAccess: false,
        reason: "listing_not_live",
        message: `Your buyer profile is currently in "${listingStatus}" status. Contact details unlock once your profile is verified and set to Live on our portal by Admin.`,
      };
    }

    // Match buyer category against seller category
    const buyerCats = extractBuyerCategories(userListing);
    const sellerCats = extractSellerCategories(seller);
    const matched = isCategoryMatch(buyerCats, sellerCats);

    if (matched) {
      return {
        hasAccess: true,
        reason: "category_match",
        message: "Verified Buyer: Unlocked via matching category.",
        matchedCategories: { buyer: buyerCats, seller: sellerCats },
      };
    } else {
      const sellerCatName = seller.category || "this category";
      const buyerCatName = userListing?.category || "different category";
      return {
        hasAccess: false,
        reason: "category_mismatch",
        message: `Direct contact is unlocked for buyers in "${sellerCatName}". Your registered category is "${buyerCatName}".`,
      };
    }
  }

  // 4. Unregistered / Public visitor / Seller viewing another seller
  return {
    hasAccess: false,
    reason: "not_logged_in",
    message: "Contact details are private. Register or login as a verified Buyer in this category to unlock.",
  };
}

export const CATEGORY_MAP = {
  "Agriculture": { emoji: "🌾", subs: ["Agri Commodities","Agricultural Machinery","Animal Feed & Cattle Feed","Biofertilizers","Crop Protection Products","Drip & Sprinkler Equipment","Farm Tools & Implements","Fertilizers","Greenhouse Supplies","Herbicides & Fungicides","Irrigation Systems","Organic Farming Inputs","Pesticides & Insecticides","Post-Harvest Equipment","Poultry Feed & Supplies","Seeds & Planting Material"] },
  "Apparel & Fashion": { emoji: "👗", subs: ["Bags & Wallets","Belts & Suspenders","Ethnic Wear","Fashion Accessories","Footwear","Innerwear & Loungewear","Kids' Clothing","Men's Clothing","Scarves & Stoles","Sportswear & Activewear","Sunglasses & Eyewear","Uniforms & Workwear","Watches","Western Wear","Women's Clothing"] },
  "Automobile": { emoji: "🚗", subs: ["Automotive Electricals","Batteries","Braking Systems","Car Care Products","Commercial Vehicle Parts","EV Components & Accessories","Filters","Garage & Workshop Equipment","Lighting & Accessories","Lubricants & Oils","Passenger Vehicle Parts","Three-Wheeler Parts","Two-Wheeler Parts","Tyres & Tubes","Vehicle Accessories"] },
  "Brass Hardware & Components": { emoji: "🔩", subs: ["Brass Anchors & Bushes","Brass Cable Glands","Brass Decorative Hardware","Brass Electrical Components","Brass Fasteners","Brass Industrial Components","Brass Inserts","Brass Machined Components","Brass Plumbing Fittings","Brass Sanitary Fittings","Brass Terminals & Connectors","Brass Turned Parts","Brass Valves"] },
  "Business Services": { emoji: "💼", subs: ["Accounting & Tax Services","Business Consulting","Company Registration & Compliance","CRM & Software Development","Digital Marketing Services","Distributor & Dealer Appointment Services","Franchise Development","Lead Generation Services","Logistics & Supply Chain Services","Market Research Services","Packaging & Design Services","Recruitment & HR Services","Trademark & Intellectual Property Services","Training & Skill Development","Website Development"] },
  "Chemicals": { emoji: "🧪", subs: ["Adhesives & Sealants","Agrochemicals","Chemical Raw Materials","Cleaning Chemicals","Construction Chemicals","Dyes & Pigments","Food-Grade Chemicals","Industrial Chemicals","Laboratory Chemicals","Lubricant Additives","Paints & Coatings","Rubber Chemicals","Specialty Chemicals","Textile Chemicals","Water Treatment Chemicals"] },
  "Computer Hardware & Software": { emoji: "💻", subs: ["Backup & Data Management","Business & Accounting Software","Cloud & Hosting Services","Computer Components","Computer Peripherals","Cybersecurity Software","Desktop Computers","ERP & CRM Software","IT Accessories","Laptops & Workstations","Networking Equipment","Operating Systems","POS Hardware & Software","Printers & Scanners","Servers & Storage"] },
  "Construction & Real Estate": { emoji: "🏗️", subs: ["Bricks, Blocks & Tiles","Building Hardware","Cement & Cement Products","Construction Chemicals","Doors & Windows","Flooring Materials","Insulation Materials","Modular Construction Products","Paints & Wall Finishes","Plumbing Materials","Plywood & Laminates","Roofing Materials","Sanitaryware","Timber & Wood Products","Waterproofing Solutions"] },
  "Consumer Electronics": { emoji: "📱", subs: ["Audio Systems & Speakers","Cameras & Accessories","Consumer Batteries","Drones","Gaming Accessories","Headphones & Earphones","Home Entertainment","Mobile Accessories","Personal Audio Devices","Power Banks & Chargers","Projectors","Smart Home Devices","Smart Watches & Wearables","Televisions"] },
  "Electronics & Electrical Supplies": { emoji: "⚡", subs: ["Batteries & Inverters","Circuit Breakers & Protection","Connectors & Terminals","Control Gear","Earthing & Lightning Protection","Electrical Accessories","Electrical Panels","Industrial Automation","LED Lighting","Motors & Drives","Power Distribution Products","Solar Electrical Components","Switches & Sockets","Transformers","Wires & Cables"] },
  "Energy & Power": { emoji: "🔋", subs: ["Biomass Energy Products","Diesel & Gas Generator Sets","Energy Efficiency Products","Energy Meters","Energy Storage Systems","EV Charging Equipment","Power Conditioning Equipment","Power Generation Equipment","Power Plant Components","Solar Batteries","Solar Inverters","Solar Mounting Structures","Solar Panels & Modules","Solar Water Heaters","Wind Energy Components"] },
  "Environment & Pollution": { emoji: "🌱", subs: ["Air Filtration Systems","Air Pollution Control","Biodegradable Products","Composting Equipment","Effluent Treatment Plants","Environmental Monitoring Systems","Noise Pollution Control","Oil Spill Control Products","Recycling Equipment","Solid Waste Management","Waste Handling Equipment","Wastewater Treatment Equipment","Water Testing Instruments","Water Treatment Systems"] },
  "Food & Beverage": { emoji: "🍱", subs: ["Animal Food & Pet Food","Bakery Products","Biscuits & Cookies","Dairy Products","Dry Fruits & Nuts","Edible Oils & Ghee","Frozen Foods","Health Foods & Nutrition","Juices & Fruit Drinks","Packaged Drinking Water","Packaged Snacks & Namkeen","Pickles & Chutneys","Pulses & Grains","Ready-to-Cook Foods","Ready-to-Eat Foods","Sauces, Ketchup & Dips","Soft Drinks & Energy Drinks","Spices & Masala","Sweets & Confectionery","Tea & Coffee"] },
  "Furniture": { emoji: "🪑", subs: ["Bedroom Furniture","Chairs & Seating","Furniture Hardware","Home Furniture","Hotel Furniture","Industrial Furniture","Kitchen Furniture","Living Room Furniture","Mattresses & Bed Bases","Modular Furniture","Office Furniture","Outdoor & Garden Furniture","Retail Display Fixtures","School & Institutional Furniture","Wooden Furniture"] },
  "Gifts & Crafts": { emoji: "🎁", subs: ["Art & Craft Supplies","Candles & Fragrance Gifts","Corporate Gifts","Festive Gifts","Gift Hampers","Greeting Cards","Handicrafts","Home Décor Crafts","Personalized Gifts","Promotional Gifts","Souvenirs","Traditional Crafts","Trophies & Awards","Wedding & Occasion Gifts"] },
  "Health & Beauty": { emoji: "💄", subs: ["Baby Care","Bath & Body Products","Beauty Salon Products","Beauty Tools & Accessories","Cosmetics & Makeup","Essential Oils","Feminine Hygiene","Hair Care","Herbal & Ayurvedic Personal Care","Men's Grooming","Oral Care","Perfumes & Deodorants","Personal Hygiene","Skin Care"] },
  "Home Supplies": { emoji: "🧹", subs: ["Bathroom Accessories","Bedding Essentials","Cookware & Bakeware","Home Décor","Home Storage & Organization","Home Utility Products","Household Cleaning Products","Kitchenware","Laundry Products","Lighting & Lamps","Pest Control Products","Plastic Household Products","Small Home Appliances","Tableware & Dinnerware"] },
  "Home Textiles & Furnishings": { emoji: "🛋️", subs: ["Bed Sheets & Pillow Covers","Blankets & Comforters","Carpets & Rugs","Curtains & Drapes","Cushions & Throws","Decorative Fabrics","Institutional Linen","Kitchen Linen","Mats & Door Mats","Mattress Protectors","Mosquito Nets","Quilts & Dohars","Table Linen","Towels & Bath Linen","Upholstery Fabrics"] },
  "Hospital & Medical Supplies": { emoji: "🏥", subs: ["Dental Supplies","Diagnostic Equipment","Hospital Furniture","Hospital Housekeeping Supplies","IV & Infusion Supplies","Laboratory Consumables","Medical Disposables","Medical Imaging Equipment","Oxygen & Respiratory Equipment","Patient Monitoring Devices","PPE & Safety Wear","Rehabilitation Equipment","Sterilization Equipment","Surgical Instruments","Wound Care Products"] },
  "Hotel Supplies & Equipment": { emoji: "🏨", subs: ["Access Control & Key Systems","Bed & Bath Linen","Buffet & Catering Equipment","Commercial Kitchen Equipment","Food Service Disposables","Guest Room Amenities","Hotel Cleaning Chemicals","Hotel Furniture","Hotel Toiletries","Hotel Uniforms","Housekeeping Supplies","Laundry Equipment","Minibar Equipment","Restaurant Tableware","Spa & Wellness Supplies"] },
  "Industrial Supplies": { emoji: "🏭", subs: ["Bearings & Power Transmission","Compressors & Pneumatics","Factory Maintenance Supplies","Hydraulics","Industrial Adhesives","Industrial Fasteners","Industrial Filters","Material Handling Equipment","Process Equipment","Pumps & Pump Parts","Safety Equipment & PPE","Seals & Gaskets","Tools & Tooling","Valves & Flow Control","Welding Equipment & Consumables"] },
  "Jewelry & Gemstones": { emoji: "💎", subs: ["Bridal Jewelry","Diamond Jewelry","Fashion Jewelry","Gemstones & Precious Stones","Gold Jewelry","Imitation Jewelry","Jewelry Display Supplies","Jewelry Findings & Components","Jewelry Packaging","Jewelry Tools & Equipment","Men's Jewelry","Pearls & Pearl Jewelry","Silver Jewelry"] },
  "Leather & Leather Products": { emoji: "👞", subs: ["Belts","Industrial Leather Goods","Leather Accessories","Leather Bags","Leather Care Products","Leather Footwear","Leather Garments","Saddlery & Equestrian Goods","Synthetic Leather Products","Travel Goods","Upholstery Leather","Wallets & Card Holders"] },
  "Machinery": { emoji: "⚙️", subs: ["Agricultural Machinery","Bottling & Filling Machinery","CNC Machines","Construction Machinery","Food Processing Machinery","Industrial Automation Machinery","Machine Tools","Material Handling Machinery","Packaging Machinery","Pharmaceutical Machinery","Plastic Processing Machinery","Printing Machinery","Pumps & Compressors","Textile Machinery","Woodworking Machinery"] },
  "Mineral & Metals": { emoji: "⛏️", subs: ["Aluminium Products","Copper & Brass","Foundry Products","Industrial Minerals","Iron & Steel Products","Metal Bars & Rods","Metal Pipes & Tubes","Metal Powders","Metal Scrap & Recyclables","Metal Sheets & Plates","Non-Metallic Minerals","Stainless Steel","Wire & Wire Products","Zinc & Lead"] },
  "Office & School Supplies": { emoji: "✏️", subs: ["Art & Craft Supplies","Classroom Supplies","Educational Aids","Files, Folders & Organizers","Notebooks & Registers","Office Consumables","Office Furniture","Office Machines","Office Paper","Pens, Pencils & Writing Instruments","Printer Consumables","School Bags & Backpacks","School Uniform Accessories","Stationery Kits","Whiteboards & Presentation Supplies"] },
  "Packaging & Paper": { emoji: "📦", subs: ["Cartons & Folding Boxes","Corrugated Boxes","Flexible Packaging","Food Packaging","Industrial Packaging","Labels & Stickers","Packaging Films","Packaging Machinery","Paper Bags","Paper Rolls & Sheets","Pharmaceutical Packaging","Plastic Packaging","Printing Paper","Protective Packaging","Tissue & Hygiene Paper"] },
  "Pharmaceuticals": { emoji: "💊", subs: ["Ayurvedic Medicines","Branded Medicines","Diagnostic Products","Disinfectants & Antiseptics","Generic Medicines","Homeopathic Products","Medical Consumables","Nutraceuticals","OTC Products","Pharma Packaging","Pharmaceutical Raw Materials","Surgical Products","Veterinary Medicines","Vitamins & Supplements"] },
  "Pipes, Tubes & Fittings": { emoji: "🔧", subs: ["Copper Pipes & Fittings","CPVC Pipes & Fittings","Ductile Iron Pipes","GI Pipes & Fittings","HDPE Pipes","Hoses & Flexible Tubing","Industrial Process Piping","Irrigation Pipes","MS Pipes & Tubes","Pipe Clamps & Supports","PPR Pipes & Fittings","PVC Pipes & Fittings","Stainless Steel Tubes","UPVC Pipes & Fittings","Valves & Pipe Accessories"] },
  "Plastics & Products": { emoji: "🛞", subs: ["Blow-Moulded Products","Engineering Plastics","Injection-Moulded Products","Plastic Components","Plastic Furniture","Plastic Granules","Plastic Household Goods","Plastic Moulds & Dies","Plastic Packaging Products","Plastic Pipes & Fittings","Plastic Raw Materials & Resins","Plastic Sheets & Films","PVC Products","Recycled Plastics"] },
  "Printing & Publishing": { emoji: "🖨️", subs: ["Binding & Finishing Equipment","Books & Publications","Commercial Printing","Digital Printing","Educational Publishing","Labels & Tags","Large-Format Printing","Offset Printing","Packaging Printing","Printing Inks & Consumables","Printing Plates & Materials","Promotional Printing","Publishing Services","Security Printing"] },
  "Scientific & Laboratory Instruments": { emoji: "🔬", subs: ["Analytical Instruments","Balances & Weighing Equipment","Calibration Equipment","Environmental Testing Instruments","Lab Furniture","Lab Plasticware","Lab Safety Products","Laboratory Chemicals & Reagents","Laboratory Glassware","Microscopes & Optical Instruments","pH & Water Testing Instruments","Research & Educational Lab Kits","Sample Preparation Equipment","Scientific Sensors","Testing & Measurement Instruments"] },
  "Security & Protection": { emoji: "🛡️", subs: ["Access Control Systems","Alarm Systems","Biometric Systems","CCTV Cameras & Systems","Cybersecurity Products","Fire Detection & Alarm Systems","Fire Extinguishers","Firefighting Equipment","Locks & Padlocks","Metal Detectors","Perimeter Security","Personal Protective Equipment","Safes & Vaults","Safety Signage","Security Guards' Equipment"] },
  "Sports & Entertainment": { emoji: "⚽", subs: ["Audio-Visual Equipment","Camping & Outdoor Recreation","Event & Stage Equipment","Fitness Equipment","Gym Accessories","Indoor Sports Equipment","Musical Instruments","Outdoor Sports Equipment","Racket Sports Equipment","Sports Apparel","Sports Footwear","Swimming Pool Equipment","Team Sports Goods","Toys & Recreational Products","Trophies & Medals"] },
  "Telecommunications": { emoji: "📡", subs: ["Antennas & RF Components","Communication Test Equipment","Fiber Optic Products","Mobile Network Accessories","Network Racks & Cabinets","PBX & VoIP Systems","Routers & Modems","Satellite Communication Equipment","Switching Equipment","Telecom Cables","Telecom Installation Tools","Telecom Network Equipment","Telecom Power Systems","Two-Way Radios"] },
  "Textiles & Fabrics": { emoji: "🧵", subs: ["Blended Fabrics","Cotton Fabrics","Denim Fabrics","Garment Fabrics","Home Furnishing Fabrics","Industrial Textiles","Knitted Fabrics","Nonwoven Fabrics","Polyester Fabrics","Silk & Silk Fabrics","Technical Textiles","Textile Dyes & Auxiliaries","Textile Yarns","Wool & Wool Blends","Woven Fabrics"] },
  "Toys": { emoji: "🧸", subs: ["Action Figures","Board Games & Puzzles","Building & Construction Toys","Creative & Craft Kits","Dolls & Accessories","Educational Toys","Electronic Toys","Infant & Toddler Toys","Outdoor Play Equipment","Remote-Controlled Toys","Ride-On Toys","Soft Toys","Sports Toys","Toy Parts & Accessories","Traditional Toys"] },
  "Transportation": { emoji: "🚚", subs: ["Air Cargo Services","Cold Chain Logistics","Courier & Express Services","Fleet Management Solutions","Freight & Cargo Services","Last-Mile Delivery","Logistics Software","Material Handling & Logistics Equipment","Moving & Relocation","Packaging & Cargo Protection","Rail Transport Services","Road Transport Services","Sea Freight & Shipping","Warehousing & Distribution"] },
};

export const CATEGORIES = Object.keys(CATEGORY_MAP);

export const CATEGORY_SUBCATEGORIES = Object.fromEntries(
  Object.entries(CATEGORY_MAP).map(([cat, data]) => [cat, data.subs])
);

export const PRODUCT_CATEGORY_ICONS = Object.entries(CATEGORY_MAP).map(
  ([label, data]) => ({ label, icon: data.emoji })
);

export const FILTER_STATES = [
  "All States",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
];
