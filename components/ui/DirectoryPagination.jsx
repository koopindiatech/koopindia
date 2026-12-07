"use client";

import React from "react";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";

export default function DirectoryPagination({
  currentPage,
  totalPages,
  highestLoadedPage,
  hasMore,
  pageLoading,
  onPageChange,
  entityLabel = "Records",
  pageSize = 100,
  totalCount = null,
}) {
  const maxAccessiblePage = Math.max(
    currentPage,
    highestLoadedPage + (hasMore ? 1 : 0)
  );
  const effectiveTotalPages = totalPages || maxAccessiblePage;

  if (effectiveTotalPages <= 1 && !hasMore && currentPage === 1) {
    return null;
  }

  const handleSelectPage = (pageNum) => {
    if (pageLoading || pageNum === currentPage) return;
    onPageChange(pageNum);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 180, behavior: "smooth" });
    }
  };

  // Build compact numbered page list up to accessible pages (+ totalPages preview)
  const visibleMax = Math.min(effectiveTotalPages, maxAccessiblePage);
  const pageNumbers = [];
  for (let i = 1; i <= visibleMax; i += 1) {
    pageNumbers.push(i);
  }

  const canGoPrev = currentPage > 1 && !pageLoading;
  const canGoNext =
    !pageLoading &&
    (hasMore || (totalPages !== null && currentPage < totalPages));

  return (
    <div className="mt-8 bg-white rounded-2xl border border-gray-200/80 px-4 sm:px-6 py-4 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
      <div className="text-xs sm:text-sm text-gray-600 font-medium text-center sm:text-left">
        Page <span className="font-bold text-gray-900">{currentPage}</span>
        {totalPages ? (
          <>
            {" "}
            of <span className="font-bold text-gray-900">{totalPages}</span>
          </>
        ) : null}
        <span className="mx-2 text-gray-300">•</span>
        <span>Up to {pageSize} {entityLabel} per page</span>
        {totalCount !== null && (
          <span className="hidden md:inline text-gray-400"> ({totalCount} total)</span>
        )}
      </div>

      <div className="flex items-center flex-wrap justify-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={() => handleSelectPage(currentPage - 1)}
          disabled={!canGoPrev}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 bg-white hover:bg-orange-50 hover:border-orange-300 hover:text-orange-600 disabled:opacity-45 disabled:hover:bg-white disabled:hover:border-gray-200 disabled:hover:text-gray-700 cursor-pointer disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Previous</span>
        </button>

        {pageNumbers.map((num) => (
          <button
            key={num}
            type="button"
            onClick={() => handleSelectPage(num)}
            disabled={pageLoading}
            aria-current={num === currentPage ? "page" : undefined}
            className={`min-w-[36px] h-9 px-2.5 rounded-xl text-xs font-extrabold transition-colors cursor-pointer disabled:cursor-not-allowed ${
              num === currentPage
                ? "bg-[#F97316] text-white shadow-sm shadow-orange-500/25"
                : "border border-gray-200 bg-white text-gray-700 hover:bg-orange-50 hover:border-orange-300 hover:text-orange-600"
            }`}
          >
            {num}
          </button>
        ))}

        {totalPages && visibleMax < totalPages && (
          <span className="px-1.5 text-xs font-bold text-gray-400 select-none">
            … {totalPages}
          </span>
        )}

        <button
          type="button"
          onClick={() => handleSelectPage(currentPage + 1)}
          disabled={!canGoNext}
          className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 bg-white hover:bg-orange-50 hover:border-orange-300 hover:text-orange-600 disabled:opacity-45 disabled:hover:bg-white disabled:hover:border-gray-200 disabled:hover:text-gray-700 cursor-pointer disabled:cursor-not-allowed transition-colors"
        >
          {pageLoading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin text-orange-500" />
              <span>Loading...</span>
            </>
          ) : (
            <>
              <span>Next 100</span>
              <ChevronRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
