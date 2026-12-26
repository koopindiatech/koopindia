"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { db } from "@/lib/firebase";
import {
  collection,
  getDocs,
  getCountFromServer,
  query,
  orderBy,
  limit,
  startAfter,
} from "firebase/firestore";

export const DIRECTORY_PAGE_SIZE = 100;

/**
 * Loads Firestore directory collections 1 page (100 docs) at a time using cursor pagination
 * (`startAfter` + `limit(100)`), keeping already-visited pages cached in memory so
 * initial page loads are fast and jumping back costs zero Firestore reads.
 */
export function usePaginatedDirectory(
  collectionName,
  pageSize = DIRECTORY_PAGE_SIZE,
  initialData = null
) {
  const initialItems = Array.isArray(initialData?.items) ? initialData.items : [];
  const hasInitialData = initialItems.length > 0;

  const [items, setItems] = useState(initialItems);
  const [loading, setLoading] = useState(!hasInitialData);
  const [pageLoading, setPageLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(
    typeof initialData?.totalCount === "number" ? initialData.totalCount : null
  );
  const [hasMore, setHasMore] = useState(
    hasInitialData ? initialItems.length >= pageSize : false
  );
  const [highestLoadedPage, setHighestLoadedPage] = useState(hasInitialData ? 1 : 0);
  const [allLoaded, setAllLoaded] = useState(false);

  const pagesCacheRef = useRef(hasInitialData ? { 1: initialItems } : {});
  const cursorsRef = useRef({});
  const hasMoreMapRef = useRef(
    hasInitialData ? { 1: initialItems.length >= pageSize } : {}
  );
  const useOrderedRef = useRef(true);
  const requestIdRef = useRef(0);

  const fetchBatch = useCallback(
    async (cursorDoc = null) => {
      const colRef = collection(db, collectionName);
      const runOrdered = async (ordered) => {
        const constraints = [];
        if (ordered) constraints.push(orderBy("createdAt", "desc"));
        if (cursorDoc) constraints.push(startAfter(cursorDoc));
        constraints.push(limit(pageSize));
        return getDocs(query(colRef, ...constraints));
      };

      if (useOrderedRef.current) {
        try {
          return await runOrdered(true);
        } catch {
          useOrderedRef.current = false;
        }
      }
      return runOrdered(false);
    },
    [collectionName, pageSize]
  );

  // Initial load: fetch ONLY Page 1 (100 docs) + lightweight aggregate total count (unless SSR hydrated)
  useEffect(() => {
    if (hasInitialData) {
      return;
    }
    let cancelled = false;
    const reqId = ++requestIdRef.current;

    const init = async () => {
      setLoading(true);
      pagesCacheRef.current = {};
      cursorsRef.current = {};
      hasMoreMapRef.current = {};
      useOrderedRef.current = true;
      setAllLoaded(false);

      try {
        const [snap, countSnap] = await Promise.all([
          fetchBatch(null),
          getCountFromServer(collection(db, collectionName)).catch(() => null),
        ]);

        if (cancelled || reqId !== requestIdRef.current) return;

        if (countSnap) {
          setTotalCount(countSnap.data().count);
        }

        const docsData = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        const lastDoc = snap.docs[snap.docs.length - 1] || null;
        const pageHasMore = snap.docs.length === pageSize;

        pagesCacheRef.current[1] = docsData;
        cursorsRef.current[1] = lastDoc;
        hasMoreMapRef.current[1] = pageHasMore;

        setItems(docsData);
        setCurrentPage(1);
        setHighestLoadedPage(1);
        setHasMore(pageHasMore);
      } catch (err) {
        console.error(`Error fetching paginated ${collectionName}:`, err);
      } finally {
        if (!cancelled && reqId === requestIdRef.current) {
          setLoading(false);
        }
      }
    };

    init();
    return () => {
      cancelled = true;
    };
  }, [collectionName, fetchBatch, hasInitialData, pageSize]);

  const goToPage = useCallback(
    async (targetPage) => {
      if (targetPage < 1 || targetPage === currentPage || pageLoading) return;

      // If full directory was loaded during an explicit full search, slice in-memory cleanly
      if (allLoaded && pagesCacheRef.current[targetPage]) {
        setItems(pagesCacheRef.current[targetPage]);
        setCurrentPage(targetPage);
        setHasMore(Boolean(hasMoreMapRef.current[targetPage]));
        return;
      }

      // Return instantly from memory cache if this page was already visited
      if (pagesCacheRef.current[targetPage]) {
        setItems(pagesCacheRef.current[targetPage]);
        setCurrentPage(targetPage);
        setHasMore(Boolean(hasMoreMapRef.current[targetPage]));
        return;
      }

      // Advance cursor sequentially from highest cached page up to targetPage
      setPageLoading(true);
      try {
        // If Page 1 came from SSR initialData without a client QueryDocumentSnapshot, fetch its cursor once
        if (!cursorsRef.current[1]) {
          const firstSnap = await fetchBatch(null);
          cursorsRef.current[1] = firstSnap.docs[firstSnap.docs.length - 1] || null;
          hasMoreMapRef.current[1] = firstSnap.docs.length === pageSize;
        }

        let p = 1;
        while (pagesCacheRef.current[p + 1]) {
          p += 1;
        }

        while (p < targetPage) {
          const prevCursor = cursorsRef.current[p];
          if (!prevCursor || !hasMoreMapRef.current[p]) break;

          const snap = await fetchBatch(prevCursor);
          const nextPage = p + 1;
          const docsData = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          const lastDoc = snap.docs[snap.docs.length - 1] || null;
          const pageHasMore = snap.docs.length === pageSize && docsData.length > 0;

          if (docsData.length === 0) {
            hasMoreMapRef.current[p] = false;
            break;
          }

          pagesCacheRef.current[nextPage] = docsData;
          cursorsRef.current[nextPage] = lastDoc;
          hasMoreMapRef.current[nextPage] = pageHasMore;
          p = nextPage;
          setHighestLoadedPage((prev) => Math.max(prev, nextPage));
        }

        if (pagesCacheRef.current[targetPage]) {
          setItems(pagesCacheRef.current[targetPage]);
          setCurrentPage(targetPage);
          setHasMore(Boolean(hasMoreMapRef.current[targetPage]));
        } else if (pagesCacheRef.current[p]) {
          setItems(pagesCacheRef.current[p]);
          setCurrentPage(p);
          setHasMore(false);
        }
      } catch (err) {
        console.error(`Error loading page ${targetPage} of ${collectionName}:`, err);
      } finally {
        setPageLoading(false);
      }
    },
    [allLoaded, collectionName, currentPage, fetchBatch, pageLoading, pageSize]
  );

  // Ensure full directory loads cleanly even if called right after mount
  const loadingAllRef = useRef(false);

  const loadAllForFiltering = useCallback(async () => {
    if (allLoaded || loadingAllRef.current) return;
    loadingAllRef.current = true;
    // Cancel any in-flight initial page fetch so it cannot overwrite the full dataset
    requestIdRef.current += 1;
    setPageLoading(true);
    try {
      const colRef = collection(db, collectionName);
      let snap;
      if (useOrderedRef.current) {
        try {
          snap = await getDocs(query(colRef, orderBy("createdAt", "desc")));
        } catch {
          snap = await getDocs(colRef);
        }
      } else {
        snap = await getDocs(colRef);
      }
      const allDocs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setItems(allDocs);
      setTotalCount(allDocs.length);
      setAllLoaded(true);
      setCurrentPage(1);
      setHasMore(false);
    } catch (err) {
      console.error(`Error loading all ${collectionName} records:`, err);
    } finally {
      loadingAllRef.current = false;
      setLoading(false);
      setPageLoading(false);
    }
  }, [allLoaded, collectionName]);

  const totalPages =
    totalCount !== null ? Math.max(1, Math.ceil(totalCount / pageSize)) : null;

  return {
    items,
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
  };
}
