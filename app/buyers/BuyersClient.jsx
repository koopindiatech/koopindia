"use client";
import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import MarketplaceHeader from "@/components/layout/MarketplaceHeader";
import MarketplaceFooter from "@/components/layout/MarketplaceFooter";
import BuyerCard from "@/components/ui/cards/BuyerCard";
import DirectoryPagination from "@/components/ui/DirectoryPagination";
import { usePaginatedDirectory } from "@/lib/usePaginatedDirectory";
import { matchCategory, matchSubcategory, matchState, matchCity, extractBuyerCategories, CATEGORY_MAP, FILTER_STATES } from "@/lib/categoryAccess";

// SVG icon helpers
const SearchIcon = () => (
  <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const MapPinIcon = () => (
  <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const FilterIcon = () => (
  <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
  </svg>
);

const CATEGORIES = Object.entries(CATEGORY_MAP).map(([label, data]) => ({
  label,
  emoji: data.emoji,
}));

const slugifyCategory = (label = "") =>
  label.toLowerCase().replace(/ & /g, "-").replace(/\s+/g, "-");

const resolveStateOption = (raw = "") => {
  if (!raw || raw === "All States") return "All States";
  return FILTER_STATES.find((st) => st !== "All States" && matchState(raw, st)) || "All States";
};

const Skeleton = ({ cls }) => <div className={`animate-pulse bg-gray-200 rounded-lg ${cls}`} />;

// Helper to match buyer against a list of selected category labels
const matchBuyerCategories = (b, catList) => {
  if (!catList || catList.length === 0) return true;
  const buyerCats = extractBuyerCategories(b);
  return catList.some((cat) => matchCategory(buyerCats, cat));
};

export default function BuyersClient() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const initialSub = searchParams.get("sub") || "All";
  const initialState = resolveStateOption(searchParams.get("state") || "");
  const initialCity = searchParams.get("city") || "";
  const initialCats = useMemo(() => {
    const rawCat = searchParams.get("category") || "";
    if (!rawCat) return [];
    const tokens = rawCat.split(",").map((t) => t.trim()).filter(Boolean);
    const matched = [];
    for (const tok of tokens) {
      const found = CATEGORIES.find(
        (c) => c.label.toLowerCase() === tok.toLowerCase() || slugifyCategory(c.label) === tok.toLowerCase()
      );
      if (found && !matched.includes(found.label)) matched.push(found.label);
    }
    return matched;
  }, [searchParams]);

  const {
    items: buyers,
    loading,
    pageLoading,
    currentPage,
    pageSize,
    totalCount,
    totalPages,
    hasMore,
    highestLoadedPage,
    allLoaded,
    goToPage,
    loadAllForFiltering,
  } = usePaginatedDirectory("buyers", 100);
  const [filterPage, setFilterPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategories, setSelectedCategories] = useState(initialCats);
  const [selectedSubcategory, setSelectedSubcategory] = useState(initialSub);
  const [categorySearch, setCategorySearch] = useState("");
  const [stateSel, setStateSel] = useState(initialState);
  const [citySel, setCitySel] = useState(initialCity);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const isFiltered = Boolean(
    searchQuery.trim() ||
    selectedCategories.length > 0 ||
    (selectedSubcategory && selectedSubcategory !== "All") ||
    stateSel !== "All States" ||
    citySel.trim()
  );

  // Automatically load full directory whenever a filter is active so pagination never hides matching buyers
  useEffect(() => {
    if (!isFiltered || allLoaded) return;
    if (!hasMore && totalCount !== null && totalCount <= buyers.length) return;
    const hasImmediateFilter =
      selectedCategories.length > 0 ||
      (selectedSubcategory && selectedSubcategory !== "All") ||
      stateSel !== "All States" ||
      Boolean(initialQuery || initialCity);
    const delay = hasImmediateFilter ? 0 : 300;
    const timer = setTimeout(() => {
      loadAllForFiltering();
    }, delay);
    return () => clearTimeout(timer);
  }, [
    isFiltered,
    allLoaded,
    hasMore,
    totalCount,
    buyers.length,
    selectedCategories.length,
    selectedSubcategory,
    stateSel,
    initialQuery,
    initialCity,
    loadAllForFiltering,
  ]);

  // Categories filtered by the sidebar's search input
  const visibleCategories = useMemo(() => {
    if (!categorySearch.trim()) return CATEGORIES;
    const q = categorySearch.toLowerCase().trim();
    return CATEGORIES.filter(c => c.label.toLowerCase().includes(q));
  }, [categorySearch]);

  // Filter buyers based on search query, selected checkbox categories, subcategory, state, and city
  const filteredBuyers = useMemo(() => {
    return buyers.filter(b => {
      const statusNorm = String(b.status || "").trim().toLowerCase();
      if (statusNorm === "paused" || statusNorm === "draft") return false;

      let match = true;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const name = (b.buyerName || b.companyName || b.name || "").toLowerCase();
        const cat = (b.category || "").toLowerCase();
        const sub = (b.subcategory || "").toLowerCase();
        const state = (b.state || "").toLowerCase();
        const city = (b.city || "").toLowerCase();
        const district = (b.district || "").toLowerCase();
        const biz = (b.businessType || "").toLowerCase();
        const req = Array.isArray(b.requirements)
          ? b.requirements.map(r => (typeof r === "string" ? r : r?.name || r?.label || "")).join(" ").toLowerCase()
          : String(b.requirements || b.requirement || "").toLowerCase();
        const prodCats = Array.isArray(b.productCategories)
          ? b.productCategories.map(c => (typeof c === "string" ? c : c?.name || c?.label || "")).join(" ").toLowerCase()
          : "";
        const prodCatText = String(b.productCategoryText || "").toLowerCase();
        if (
          !(
            name.includes(q) ||
            cat.includes(q) ||
            sub.includes(q) ||
            state.includes(q) ||
            city.includes(q) ||
            district.includes(q) ||
            biz.includes(q) ||
            req.includes(q) ||
            prodCats.includes(q) ||
            prodCatText.includes(q) ||
            matchCity([b.city, b.district], q)
          )
        ) {
          match = false;
        }
      }

      if (match && selectedCategories.length > 0) {
        if (!matchBuyerCategories(b, selectedCategories)) {
          match = false;
        }
      }

      if (match && selectedSubcategory && selectedSubcategory !== "All") {
        if (!matchSubcategory(b, selectedSubcategory)) {
          match = false;
        }
      }

      if (match && stateSel !== "All States") {
        if (!matchState(b.state, stateSel, [b.city, b.district]) && !matchState(b.preferredStates, stateSel)) {
          match = false;
        }
      }

      if (match && citySel.trim()) {
        if (!matchCity([b.city, b.district], citySel)) {
          match = false;
        }
      }

      return match;
    });
  }, [buyers, searchQuery, selectedCategories, selectedSubcategory, stateSel, citySel]);

  const displayedBuyers = useMemo(() => {
    if (!allLoaded) return filteredBuyers;
    const start = (filterPage - 1) * pageSize;
    return filteredBuyers.slice(start, start + pageSize);
  }, [allLoaded, filterPage, filteredBuyers, pageSize]);

  const activeTotalPages = allLoaded
    ? Math.max(1, Math.ceil(filteredBuyers.length / pageSize))
    : totalPages;

  const toggleCategory = (catLabel) => {
    setFilterPage(1);
    setSelectedCategories(prev =>
      prev.includes(catLabel) ? prev.filter(c => c !== catLabel) : [...prev, catLabel]
    );
  };

  const clearCategories = () => {
    setFilterPage(1);
    setSelectedCategories([]);
    setSelectedSubcategory("All");
  };

  const clearFilters = () => {
    setFilterPage(1);
    setSearchQuery("");
    setSelectedCategories([]);
    setSelectedSubcategory("All");
    setStateSel("All States");
    setCitySel("");
  };

  const handleSearchTrigger = () => {
    setFilterPage(1);
    if (isFiltered && !allLoaded && (hasMore || totalCount === null || totalCount > buyers.length)) {
      loadAllForFiltering();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc]">
      <MarketplaceHeader />

      <main className="flex-1 pt-16">
        {/* Search Bar */}
        <section className="bg-[#1e3a5f] py-5 px-4 sm:px-6 shadow-md border-t border-white/5 relative z-30">
          <div className="max-w-7xl mx-auto">
            {/* SEO H1 — visually styled as subheading */}
            <h1 className="text-white text-lg font-bold mb-3 opacity-90">
              Buyers Directory — Distributors &amp; Wholesalers in India
            </h1>
            <div className="flex flex-col sm:flex-row items-stretch gap-2 bg-white rounded-2xl p-2 shadow-xl shadow-blue-900/20">
              <div className="flex items-center flex-1 gap-2 px-3">
                <SearchIcon />
                <input
                  type="text"
                  placeholder="Search buyers, requirements or categories..."
                  value={searchQuery}
                  onChange={e => { setFilterPage(1); setSearchQuery(e.target.value); }}
                  onKeyDown={e => { if (e.key === "Enter") handleSearchTrigger(); }}
                  className="flex-1 text-sm py-2 outline-none text-gray-700 placeholder:text-gray-400 bg-transparent"
                />
              </div>

              <div className="relative hidden md:block">
                <select
                  value={stateSel}
                  onChange={e => { setFilterPage(1); setStateSel(e.target.value); }}
                  className="appearance-none bg-gray-50 border border-gray-200 text-xs font-semibold text-gray-600 pl-3 pr-7 py-2.5 rounded-xl outline-none cursor-pointer hover:border-gray-300 min-w-[130px]"
                >
                  {FILTER_STATES.map(o => <option key={o}>{o}</option>)}
                </select>
              </div>

              {/* City Filter */}
              <div className="relative hidden md:flex items-center bg-gray-50 border border-gray-200 rounded-xl px-3 py-1 min-w-[130px]">
                <MapPinIcon />
                <input
                  type="text"
                  placeholder="City (e.g. Delhi)"
                  value={citySel}
                  onChange={e => { setFilterPage(1); setCitySel(e.target.value); }}
                  onKeyDown={e => { if (e.key === "Enter") handleSearchTrigger(); }}
                  className="bg-transparent text-xs font-semibold text-gray-700 outline-none w-full pl-2 placeholder:text-gray-400"
                />
                {citySel && (
                  <button onClick={() => { setFilterPage(1); setCitySel(""); }} className="text-gray-400 hover:text-gray-600 ml-1 text-xs">
                    ×
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={handleSearchTrigger}
                className="bg-[#F97316] hover:bg-orange-600 text-white font-black px-7 py-2.5 rounded-xl transition-all hover:scale-105 shadow-lg shadow-orange-400/30 text-sm flex-shrink-0 flex items-center gap-2 justify-center cursor-pointer"
              >
                Search
              </button>
            </div>

            {/* Mobile State and City Filter */}
            <div className="mt-2 grid grid-cols-2 gap-2 md:hidden">
              <select
                value={stateSel}
                onChange={e => { setFilterPage(1); setStateSel(e.target.value); }}
                className="w-full appearance-none bg-white/10 text-white border border-white/20 text-xs font-semibold px-3 py-2 rounded-xl outline-none"
              >
                {FILTER_STATES.map(o => <option key={o} value={o} className="text-gray-800">{o}</option>)}
              </select>
              <input
                type="text"
                placeholder="City..."
                value={citySel}
                onChange={e => { setFilterPage(1); setCitySel(e.target.value); }}
                onKeyDown={e => { if (e.key === "Enter") handleSearchTrigger(); }}
                className="w-full bg-white/10 text-white placeholder:text-white/60 border border-white/20 text-xs font-semibold px-3 py-2 rounded-xl outline-none"
              />
            </div>

            {(selectedCategories.length > 0 || (selectedSubcategory && selectedSubcategory !== "All") || stateSel !== "All States" || citySel || searchQuery) && (
              <div className="flex flex-wrap items-center gap-2 mt-3 px-1">
                {citySel && (
                  <span className="text-[11px] font-bold bg-white/20 text-white px-3 py-1 rounded-full flex items-center gap-1.5">
                    📍 {citySel}
                    <button onClick={() => { setFilterPage(1); setCitySel(""); }} className="ml-1 hover:text-orange-300 font-black">×</button>
                  </span>
                )}
                {selectedCategories.length > 0 && (
                  <span className="text-[11px] font-bold bg-white/20 text-white px-3 py-1 rounded-full flex items-center gap-1.5">
                    🏷️ {selectedCategories.length} {selectedCategories.length === 1 ? "category" : "categories"}
                    <button onClick={clearCategories} className="ml-1 hover:text-orange-300 font-black">×</button>
                  </span>
                )}
                {selectedSubcategory && selectedSubcategory !== "All" && (
                  <span className="text-[11px] font-bold bg-white/20 text-white px-3 py-1 rounded-full flex items-center gap-1.5">
                    🔖 {selectedSubcategory}
                    <button onClick={() => { setFilterPage(1); setSelectedSubcategory("All"); }} className="ml-1 hover:text-orange-300 font-black">×</button>
                  </span>
                )}
                {stateSel !== "All States" && (
                  <span className="text-[11px] font-bold bg-white/20 text-white px-3 py-1 rounded-full flex items-center gap-1.5">
                    📍 {stateSel}
                    <button onClick={() => { setFilterPage(1); setStateSel("All States"); }} className="ml-1 hover:text-orange-300 font-black">×</button>
                  </span>
                )}
                {searchQuery && (
                  <span className="text-[11px] font-bold bg-white/20 text-white px-3 py-1 rounded-full flex items-center gap-1.5">
                    🔍 &ldquo;{searchQuery}&rdquo;
                    <button onClick={() => { setFilterPage(1); setSearchQuery(""); }} className="ml-1 hover:text-orange-300 font-black">×</button>
                  </span>
                )}
                <button
                  onClick={clearFilters}
                  className="text-[11px] font-bold text-orange-300 hover:text-orange-200 underline ml-1 cursor-pointer"
                >
                  Clear all
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Main Content with Left Category Sidebar + Right Grid */}
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6">
          {/* Mobile Filter Toggle Button */}
          <div className="block lg:hidden mb-4">
            <button
              onClick={() => setMobileFilterOpen(p => !p)}
              className="w-full flex items-center justify-between bg-white border border-gray-200 px-4 py-3 rounded-xl shadow-xs font-bold text-sm text-gray-800 hover:border-orange-300"
            >
              <div className="flex items-center gap-2">
                <FilterIcon />
                <span>Filter by Category</span>
                {selectedCategories.length > 0 && (
                  <span className="bg-[#F97316] text-white text-xs px-2 py-0.5 rounded-full font-black">
                    {selectedCategories.length}
                  </span>
                )}
              </div>
              <span className="text-xs text-orange-600">
                {mobileFilterOpen ? "Hide Filters ▲" : "Show Filters ▼"}
              </span>
            </button>
          </div>

          <div className="flex flex-col lg:flex-row gap-6 items-start">
            {/* Left Sidebar Categories */}
            <aside
              className={`w-full lg:w-72 xl:w-80 flex-shrink-0 ${
                mobileFilterOpen ? "block" : "hidden lg:block"
              }`}
            >
              <div className="bg-white rounded-2xl border border-gray-200/80 shadow-xs p-4 sticky top-24">
                {/* Header */}
                <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <span className="text-base">🏷️</span>
                    <h3 className="font-extrabold text-gray-900 text-sm tracking-tight">Categories</h3>
                    {selectedCategories.length > 0 && (
                      <span className="text-[10px] font-black bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full">
                        {selectedCategories.length}
                      </span>
                    )}
                  </div>
                  {selectedCategories.length > 0 ? (
                    <button
                      onClick={clearCategories}
                      className="text-xs font-bold text-orange-600 hover:text-orange-700 transition-colors cursor-pointer"
                    >
                      Clear all
                    </button>
                  ) : (
                    <span className="text-[11px] font-medium text-gray-400">
                      {CATEGORIES.length} total
                    </span>
                  )}
                </div>

                {/* Category Search Input */}
                <div className="mt-3 relative">
                  <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-gray-400">
                    <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
                      <circle cx="11" cy="11" r="8" />
                      <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    placeholder="Search category..."
                    value={categorySearch}
                    onChange={e => setCategorySearch(e.target.value)}
                    className="w-full text-xs pl-8 pr-7 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-orange-500 focus:bg-white text-gray-800 placeholder:text-gray-400 transition-all"
                  />
                  {categorySearch && (
                    <button
                      onClick={() => setCategorySearch("")}
                      className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-gray-400 hover:text-gray-600 text-xs font-bold cursor-pointer"
                    >
                      ×
                    </button>
                  )}
                </div>

                {/* Select All / Deselect All */}
                <div className="flex items-center justify-between text-[11px] text-gray-500 pt-2.5 pb-1 px-1">
                  <button
                    onClick={() => {
                      setFilterPage(1);
                      if (visibleCategories.length > 0 && visibleCategories.every(c => selectedCategories.includes(c.label))) {
                        const visibleLabels = visibleCategories.map(c => c.label);
                        setSelectedCategories(prev => prev.filter(c => !visibleLabels.includes(c)));
                      } else {
                        const visibleLabels = visibleCategories.map(c => c.label);
                        setSelectedCategories(prev => Array.from(new Set([...prev, ...visibleLabels])));
                      }
                    }}
                    className="font-semibold text-orange-600 hover:underline cursor-pointer"
                  >
                    {visibleCategories.length > 0 && visibleCategories.every(c => selectedCategories.includes(c.label))
                      ? "Deselect All"
                      : "Select All"}
                  </button>
                  <span className="text-gray-400">
                    {visibleCategories.length} {visibleCategories.length === 1 ? "category" : "categories"}
                  </span>
                </div>

                {/* Categories Scrollable Checkbox List */}
                <div className="mt-1 max-h-[calc(100vh-19rem)] overflow-y-auto pr-1 space-y-0.5 text-xs">
                  {visibleCategories.map(cat => {
                    const isChecked = selectedCategories.includes(cat.label);
                    return (
                      <label
                        key={cat.label}
                        className={`flex items-center justify-between px-2.5 py-2 rounded-xl cursor-pointer select-none transition-all group ${
                          isChecked
                            ? "bg-orange-50 text-orange-950 font-semibold"
                            : "hover:bg-gray-50 text-gray-700"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleCategory(cat.label)}
                            className="w-4 h-4 rounded text-orange-500 border-gray-300 focus:ring-orange-500 cursor-pointer accent-[#F97316] flex-shrink-0"
                          />
                          <span className="text-sm flex-shrink-0">{cat.emoji}</span>
                          <span className="truncate text-xs group-hover:text-orange-600 transition-colors">
                            {cat.label}
                          </span>
                        </div>
                      </label>
                    );
                  })}
                  {visibleCategories.length === 0 && (
                    <div className="py-6 text-center text-gray-400 text-xs">
                      No category matching &ldquo;{categorySearch}&rdquo;
                    </div>
                  )}
                </div>
              </div>
            </aside>

            {/* Right Main Content */}
            <div className="flex-1 min-w-0">
              {/* Active Category Badges / Filters Bar */}
              {selectedCategories.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 mb-4 bg-orange-50/60 p-3 rounded-2xl border border-orange-100/80 shadow-xs">
                  <span className="text-xs font-bold text-gray-600 mr-1 flex items-center gap-1">
                    <span>Selected:</span>
                  </span>
                  {selectedCategories.map(cat => (
                    <span
                      key={cat}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold bg-white text-orange-700 border border-orange-200 px-2.5 py-1 rounded-lg shadow-2xs"
                    >
                      <span>{cat}</span>
                      <button
                        onClick={() => toggleCategory(cat)}
                        className="hover:text-red-500 font-bold ml-1 text-gray-400 cursor-pointer"
                        title={`Remove ${cat}`}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                  <button
                    onClick={clearCategories}
                    className="text-xs font-bold text-orange-600 hover:text-orange-700 underline ml-auto cursor-pointer"
                  >
                    Clear all
                  </button>
                </div>
              )}

              {/* Results Title & Count */}
              <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-gray-800">
                    {isFiltered ? "Search & Filter Results" : "Latest Buyers"}
                  </h2>
                  {!loading && isFiltered && !allLoaded && (hasMore || (totalCount !== null && totalCount > buyers.length)) && (
                    <p className="text-xs text-gray-500 mt-0.5">
                      Showing matches from Page {currentPage} ({buyers.length} loaded).{" "}
                      <button
                        type="button"
                        onClick={() => { setFilterPage(1); loadAllForFiltering(); }}
                        disabled={pageLoading}
                        className="font-bold text-orange-600 hover:underline cursor-pointer disabled:opacity-60"
                      >
                        {pageLoading ? "Loading all buyers..." : `Search across all ${totalCount || ""} buyers →`}
                      </button>
                    </p>
                  )}
                </div>
                <span className="text-xs font-bold text-orange-600 bg-orange-50 px-3 py-1.5 rounded-full border border-orange-100">
                  {loading
                    ? "Loading..."
                    : allLoaded
                      ? `${filteredBuyers.length} Buyers Found`
                      : `${filteredBuyers.length} on Page ${currentPage}${totalCount !== null ? ` • ${totalCount} Total` : ""}`}
                </span>
              </div>

              {/* Buyers Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4 sm:gap-5">
                {loading || pageLoading ? (
                  [...Array(8)].map((_, i) => <Skeleton key={i} cls="h-56" />)
                ) : displayedBuyers.length > 0 ? (
                  displayedBuyers.map(b => <BuyerCard key={b.id} b={b} />)
                ) : (
                  <div className="col-span-full bg-white rounded-2xl border border-gray-100 p-8 flex flex-col items-center justify-center text-center">
                    <div className="text-5xl mb-3">🔍</div>
                    <h3 className="text-lg font-bold text-gray-800 mb-1">No buyers found</h3>
                    <p className="text-xs text-gray-500 max-w-md mb-4">
                      We couldn&apos;t find any buyers matching your current filters
                      {selectedCategories.length > 0 && ` in ${selectedCategories.join(", ")}`}
                      {stateSel !== "All States" && ` from "${stateSel}"`}
                      {searchQuery && ` for "${searchQuery}"`}.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2.5">
                      {!allLoaded && isFiltered && hasMore && (
                        <button
                          type="button"
                          onClick={() => { setFilterPage(1); loadAllForFiltering(); }}
                          className="text-xs font-bold bg-[#1e3a5f] hover:bg-[#162d4a] text-white px-5 py-2.5 rounded-xl transition-all cursor-pointer"
                        >
                          Search All {totalCount || ""} Buyers
                        </button>
                      )}
                      <button
                        onClick={clearFilters}
                        className="text-xs font-bold bg-[#F97316] hover:bg-orange-600 text-white px-5 py-2.5 rounded-xl transition-all shadow-md shadow-orange-500/20 cursor-pointer"
                      >
                        Clear All Filters
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {!loading && (
                <DirectoryPagination
                  currentPage={allLoaded ? filterPage : currentPage}
                  totalPages={activeTotalPages}
                  highestLoadedPage={allLoaded ? (activeTotalPages || 1) : highestLoadedPage}
                  hasMore={allLoaded ? filterPage < (activeTotalPages || 1) : hasMore}
                  pageLoading={pageLoading}
                  onPageChange={allLoaded ? setFilterPage : goToPage}
                  entityLabel="Buyers"
                  pageSize={pageSize}
                  totalCount={allLoaded ? filteredBuyers.length : totalCount}
                />
              )}
            </div>
          </div>
        </div>
      </main>

      <MarketplaceFooter />
    </div>
  );
}
