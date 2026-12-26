import Link from "next/link";
import Image from "next/image";

const safeStr = (v) => (typeof v === "string" ? v : v?.name || v?.label || "");

const getInitials = (name = "") => {
  const words = String(name || "")
    .trim()
    .split(/\s+/)
    .map((w) => w.replace(/[^a-zA-Z0-9]/g, ""))
    .filter(Boolean);
  if (words.length === 0) return "S";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
};

const getProductsText = (s) => {
  const productNames = Array.isArray(s.products)
    ? s.products
        .map((p) => (typeof p === "string" ? p.trim() : (p?.name || p?.title || "").trim()))
        .filter(Boolean)
    : [];
  if (productNames.length > 0) return productNames.slice(0, 6).join(", ");

  const catNames = Array.isArray(s.productCategories)
    ? s.productCategories
        .map((c) => safeStr(c).trim())
        .filter((c) => c && !/^all products$/i.test(c))
    : [];
  if (catNames.length > 0) return catNames.slice(0, 5).join(", ");

  return safeStr(s.subcategory) || safeStr(s.category) || "View full product catalog";
};

export default function SellerCard({ s }) {
  const displayName = s.name || s.companyName || "Seller";
  const categoryLabel =
    safeStr(s.category) || safeStr(s.productCategories?.[0]) || s.natureOfBusiness || "Seller";
  const businessTypeDisplay = s.natureOfBusiness || s.businessType || "Manufacturer";
  const establishedYear = s.establishmentYear || s.estYear || "";
  const cityOnly = (s.city || "").trim() || "India";
  const productsText = getProductsText(s);
  const accentColor = s.primaryColor || "#1e3a5f";

  return (
    <Link
      href={s.slug ? `/${s.slug}` : "/brand-connect"}
      prefetch={false}
      target="_blank"
      className="flex flex-col bg-white rounded-2xl border border-gray-200/90 overflow-hidden group transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:border-orange-200 h-full"
    >
      {/* Large Top Logo Showcase */}
      <div className="w-full h-[112px] sm:h-[120px] bg-white border-b border-gray-100 flex items-center justify-center px-4 py-3 relative overflow-hidden">
        {s.logoUrl ? (
          <Image
            src={s.logoUrl}
            alt={displayName}
            fill
            className="object-contain p-3.5 transition-transform duration-300 group-hover:scale-[1.03]"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 240px"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div
            className="w-14 h-14 rounded-xl flex items-center justify-center font-black text-lg select-none border"
            style={{
              backgroundColor: `${accentColor}12`,
              borderColor: `${accentColor}28`,
              color: accentColor,
            }}
          >
            {getInitials(displayName)}
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="p-3 sm:p-3.5 flex flex-col flex-1">
        {/* Category Pill */}
        <span className="inline-block self-start max-w-full truncate px-2.5 py-0.5 rounded-full bg-[#fff4ec] text-[#c26d2d] text-[10px] font-semibold leading-none mb-1.5">
          {categoryLabel}
        </span>

        {/* Full Seller Name */}
        <h3
          className="font-extrabold text-gray-900 text-[13.5px] sm:text-[14.5px] leading-snug line-clamp-1 mb-2 group-hover:text-[#f0640c] transition-colors"
          title={displayName}
        >
          {displayName}
        </h3>

        {/* Key Metadata (City only, no contact number, no certification) */}
        <div className="space-y-0.5 text-[11px]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-gray-500 font-medium flex-shrink-0">Business type</span>
            <span className="font-bold text-gray-900 text-right truncate">{businessTypeDisplay}</span>
          </div>
          {establishedYear && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-gray-500 font-medium flex-shrink-0">Established</span>
              <span className="font-bold text-gray-900 text-right truncate">{establishedYear}</span>
            </div>
          )}
          <div className="flex items-center justify-between gap-2">
            <span className="text-gray-500 font-medium flex-shrink-0">City</span>
            <span className="font-bold text-gray-900 text-right truncate">{cityOnly}</span>
          </div>
        </div>

        {/* Products List */}
        <div className="mt-2 mb-3">
          <p className="text-[10.5px] text-gray-500 font-medium mb-0.5">Products</p>
          <p
            className="text-[11px] text-gray-800 leading-snug line-clamp-2 min-h-[30px]"
            title={productsText}
          >
            {productsText}
          </p>
        </div>

        {/* Bottom CTA Pill */}
        <div className="mt-auto">
          <span className="w-full py-2 px-3 rounded-full bg-[#f0640c] group-hover:bg-[#1e3a5f] text-white font-bold text-[12px] flex items-center justify-center gap-1 transition-colors shadow-xs">
            <span>View Details</span>
            <span aria-hidden="true">→</span>
          </span>
        </div>
      </div>
    </Link>
  );
}
