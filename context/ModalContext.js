"use client";
import { createContext, useContext, useState, useEffect, useRef, useCallback } from "react";
import { usePathname } from "next/navigation";
import EnquiryModal from "@/components/forms/EnquiryForm";
import MarketplaceEnquiryModal from "@/components/forms/MarketplaceEnquiryModal";

const ModalContext = createContext();

const MARKETPLACE_INITIAL_DELAY_MS = 2500;
const MARKETPLACE_REPEAT_DELAY_MS = 60000;

const STATIC_ROUTES_MODAL = [
  "/", "/aboutus", "/blog", "/contactus", "/digital-marketing",
  "/documentation-compliance", "/gst-registration", "/brand-connect", "/marketplace",
  "/privacy", "/seller-onboarding", "/services", "/solutions",
  "/startup-consulting", "/tech-solutions", "/term-services",
  "/terms-and-conditions", "/termsevices", "/website-development",
  "/custom-website-development", "/trademark-registration",
  "/iso-certification", "/startup-india-registration",
  "/crm-development", "/seo-services",
  "/social-media-marketing", "/logo-design",
  "/appoint-distributors",
  "/company-registration",
  "/fssai-registration",
];

function isSellerPage(path) {
  if (!path) return false;
  const isKnownStatic = STATIC_ROUTES_MODAL.some(r => path === r || path.startsWith(r + "/"));
  const isKnownPrefix =
    path.startsWith("/adminpanel") ||
    path.startsWith("/sellers") ||
    path.startsWith("/buyers") ||
    path.startsWith("/brand-connect") ||
    path.startsWith("/marketplace") ||
    path.startsWith("/company-registration") ||
    path.startsWith("/fssai-registration") ||
    path.startsWith("/seller-buyer-registration") ||
    path.startsWith("/feed.xml") ||
    path.startsWith("/api");
  return !isKnownStatic && !isKnownPrefix;
}

function isMarketplaceModalRoute(path) {
  if (!path) return false;
  return (
    path === "/brand-connect" ||
    path.startsWith("/brand-connect/") ||
    path === "/marketplace" ||
    path.startsWith("/marketplace/") ||
    path === "/sellers" ||
    path.startsWith("/sellers/") ||
    path === "/buyers" ||
    path.startsWith("/buyers/") ||
    isSellerPage(path)
  );
}

const NO_MODAL_PAGES = ["/services"];
const isNoModal = (path) => NO_MODAL_PAGES.includes(path) || path.startsWith("/adminpanel") || path.startsWith("/brand-connect") || path.startsWith("/marketplace") || path.startsWith("/sellers") || path.startsWith("/buyers") || isSellerPage(path);


export const ModalProvider = ({ children }) => {
  const pathname = usePathname();
  const [trackedPath, setTrackedPath] = useState(pathname);
  const [isOpen, setIsOpen] = useState(false);
  const [isMarketplaceOpen, setIsMarketplaceOpen] = useState(false);
  const [mpSubmitted, setMpSubmitted] = useState(false);

  const reopenTimerRef = useRef(null);
  const mpTimerRef = useRef(null);
  const mpLastCancelledAtRef = useRef(null);
  const pathnameRef = useRef(pathname);

  // Sync open states on navigation without calling setState synchronously inside useEffect
  if (trackedPath !== pathname) {
    setTrackedPath(pathname);
    if (isNoModal(pathname) && isOpen) {
      setIsOpen(false);
    }
    if ((!isMarketplaceModalRoute(pathname) || mpSubmitted) && isMarketplaceOpen) {
      setIsMarketplaceOpen(false);
    }
  }

  const clearMarketplaceTimer = useCallback(() => {
    if (mpTimerRef.current) {
      clearTimeout(mpTimerRef.current);
      mpTimerRef.current = null;
    }
  }, []);

  const scheduleMarketplaceOpen = useCallback((delayMs) => {
    clearMarketplaceTimer();
    mpTimerRef.current = setTimeout(() => {
      if (isMarketplaceModalRoute(pathnameRef.current)) {
        setIsMarketplaceOpen(true);
      }
    }, delayMs);
  }, [clearMarketplaceTimer]);

  // Modal Open karne ka function
  const openModal = useCallback(() => {
    if (isMarketplaceModalRoute(pathname)) {
      clearMarketplaceTimer();
      setIsMarketplaceOpen(true);
      return;
    }
    if (isNoModal(pathname)) return;
    setIsOpen(true);
  }, [pathname, clearMarketplaceTimer]);

  const closeModal = useCallback(() => {
    setIsOpen(false);
    // 40 seconds baad firse dikhane ka timer (optional logic)
    clearTimeout(reopenTimerRef.current);
    reopenTimerRef.current = setTimeout(() => {
      if (!isNoModal(pathnameRef.current)) {
        setIsOpen(true);
      }
    }, 40000);
  }, []);

  const closeMarketplaceModal = useCallback((opts = {}) => {
    if (!opts?.submitted && !mpSubmitted) {
      // Mark cancel time so the effect schedules the 60-second repeat timer
      mpLastCancelledAtRef.current = Date.now();
    }
    setIsMarketplaceOpen(false);
  }, [mpSubmitted]);

  const handleMarketplaceSubmitted = useCallback(() => {
    setMpSubmitted(true);
    clearMarketplaceTimer();
  }, [clearMarketplaceTimer]);

  // Auto-scroll logic for standard service enquiry modal
  useEffect(() => {
    pathnameRef.current = pathname;

    if (isNoModal(pathname)) {
      clearTimeout(reopenTimerRef.current);
      return undefined;
    }

    const handleScroll = () => {
      const scrollPosition = window.scrollY + window.innerHeight;
      const pageHeight = document.documentElement.scrollHeight;

      // 50% scroll hone par modal khulega
      if (scrollPosition >= pageHeight * 0.5) {
        setIsOpen(true);
        window.removeEventListener("scroll", handleScroll);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [pathname]);

  // Auto-open and 60-second repeat schedule on marketplace, sellers, and buyers listing pages
  useEffect(() => {
    pathnameRef.current = pathname;

    if (!isMarketplaceModalRoute(pathname) || mpSubmitted) {
      clearMarketplaceTimer();
      return undefined;
    }

    if (isMarketplaceOpen) return undefined;

    let delay = MARKETPLACE_INITIAL_DELAY_MS;
    if (mpLastCancelledAtRef.current !== null) {
      const elapsed = Date.now() - mpLastCancelledAtRef.current;
      delay =
        elapsed >= MARKETPLACE_REPEAT_DELAY_MS
          ? MARKETPLACE_INITIAL_DELAY_MS
          : MARKETPLACE_REPEAT_DELAY_MS - elapsed;
    }

    scheduleMarketplaceOpen(delay);
    return () => clearMarketplaceTimer();
  }, [pathname, isMarketplaceOpen, mpSubmitted, clearMarketplaceTimer, scheduleMarketplaceOpen]);

  return (
    <ModalContext.Provider value={{ onOpenModal: openModal }}>
      {children}
      {/* Ek hi global modal poore app ke liye */}
      <EnquiryModal isOpen={isOpen && !isNoModal(pathname)} onClose={closeModal} />
      <MarketplaceEnquiryModal
        isOpen={isMarketplaceOpen && isMarketplaceModalRoute(pathname)}
        onClose={closeMarketplaceModal}
        onSubmitted={handleMarketplaceSubmitted}
        pagePath={pathname}
      />
    </ModalContext.Provider>
  );
};

export const useModal = () => useContext(ModalContext);
