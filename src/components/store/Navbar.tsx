
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  Menu,
  X,
  Heart,
  Globe,
  Search,
  ArrowUpRight,
} from "lucide-react";
import { useStore } from "@/lib/store-context";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [logoClicks, setLogoClicks] = useState(0);
  const [showAdminHint, setShowAdminHint] = useState(false);

  const {
    cartCount,
    setIsCartOpen,
    language,
    setLanguage,
    settings,
    t,
  } = useStore();

  const handleLogoClick = (e: React.MouseEvent) => {
    e.preventDefault();

    const newCount = logoClicks + 1;
    setLogoClicks(newCount);

    if (newCount >= 4) {
      window.location.href = "/admin";
    } else if (newCount >= 2) {
      setShowAdminHint(true);

      setTimeout(() => {
        setShowAdminHint(false);
      }, 2000);
    }

    setTimeout(() => {
      setLogoClicks(0);
    }, 3000);
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 35);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { href: "/", label: t("home") },
    { href: "/products", label: t("shop") },
    {
      href: "/products?category=leather-jackets",
      label: language === "ar" ? "جاكيتات" : "Jackets",
    },
    {
      href: "/products?isFeatured=true",
      label: t("featured"),
    },
    { href: "/about", label: t("about") },
  ];

  const toggleLanguage = () => {
    setLanguage(language === "en" ? "ar" : "en");
  };

  const storeName =
    language === "ar"
      ? settings.store_name_ar || settings.store_name
      : settings.store_name;

  const storeDescription =
    language === "ar"
      ? settings.store_description_ar || settings.store_description
      : settings.store_description;

  const isArabic = language === "ar";

  return (
    <>
      {/* Announcement Bar */}
      <div className="relative z-[60] bg-black text-white">
        <div className="max-w-[1500px] mx-auto px-4 py-2 flex items-center justify-center gap-2 text-[9px] sm:text-[10px] tracking-[0.18em] uppercase font-semibold">
          <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
          <span>
            {isArabic
              ? "SIIN BRAND — اكتشف الستايل ديالك"
              : "SIIN BRAND — DISCOVER YOUR STYLE"}
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
        </div>
      </div>

      {/* Main Header */}
      <nav
        className={`sticky top-0 z-50 w-full bg-white transition-shadow duration-300 ${
          isScrolled ? "shadow-md shadow-black/5" : "border-b border-gray-100"
        }`}
      >
        <div className="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="h-[70px] sm:h-[82px] flex items-center justify-between gap-4">

            {/* Mobile Menu */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden w-10 h-10 flex items-center justify-center text-black hover:text-orange-600 transition-colors"
              aria-label={t("menu")}
            >
              {isMobileMenuOpen ? <X size={23} /> : <Menu size={23} />}
            </button>

            {/* Desktop Links */}
            <div
              className={`hidden lg:flex items-center gap-7 xl:gap-9 flex-1 ${
                isArabic ? "flex-row-reverse" : ""
              }`}
            >
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="relative text-[11px] xl:text-xs font-bold tracking-[0.12em] uppercase text-black hover:text-orange-600 transition-colors group whitespace-nowrap"
                >
                  {link.label}
                  <span className="absolute -bottom-2 left-0 w-0 h-[2px] bg-orange-500 transition-all duration-300 group-hover:w-full" />
                </Link>
              ))}
            </div>

            {/* Logo */}
            <button
              onClick={handleLogoClick}
              className="relative flex flex-col items-center justify-center shrink-0 min-w-0"
              aria-label="SIIN BRAND"
            >
              {settings.logo_url ? (
                <img
                  src={settings.logo_url}
                  alt={storeName || "SIIN BRAND"}
                  className="h-10 sm:h-12 max-w-[145px] sm:max-w-[190px] object-contain"
                />
              ) : (
                <>
                  <span className="text-[27px] sm:text-[34px] leading-none font-black tracking-[0.16em] text-black">
                    SIIN
                  </span>
                  <span className="mt-1 text-[8px] sm:text-[9px] leading-none tracking-[0.48em] font-bold text-orange-600">
                    BRAND
                  </span>
                </>
              )}

              {showAdminHint && (
                <span className="absolute top-full mt-2 text-[10px] text-orange-600 whitespace-nowrap">
                  {isArabic
                    ? `${4 - logoClicks} ضغطات للدخول للإدارة`
                    : `${4 - logoClicks} clicks to admin`}
                </span>
              )}
            </button>

            {/* Actions */}
            <div
              className={`flex items-center justify-end gap-2 sm:gap-4 flex-1 ${
                isArabic ? "flex-row-reverse" : ""
              }`}
            >
              <Link
                href="/products"
                aria-label={isArabic ? "البحث عن المنتجات" : "Search products"}
                className="hidden sm:flex w-10 h-10 items-center justify-center text-black hover:text-orange-600 transition-colors"
              >
                <Search size={19} />
              </Link>

              <button
                onClick={toggleLanguage}
                className="flex items-center gap-1.5 text-black hover:text-orange-600 transition-colors"
                title={isArabic ? "English" : "العربية"}
              >
                <Globe size={18} />
                <span className="text-[10px] sm:text-xs font-bold">
                  {isArabic ? "EN" : "عربي"}
                </span>
              </button>

              <button
                className="hidden sm:flex w-10 h-10 items-center justify-center text-black hover:text-orange-600 transition-colors"
                aria-label={isArabic ? "المفضلة" : "Wishlist"}
              >
                <Heart size={19} />
              </button>

              <button
                onClick={() => setIsCartOpen(true)}
                className="relative w-10 h-10 flex items-center justify-center text-black hover:text-orange-600 transition-colors"
                aria-label={t("cart")}
              >
                <ShoppingBag size={21} />
                {cartCount > 0 && (
                  <span className="absolute top-0 right-0 min-w-[17px] h-[17px] px-1 rounded-full bg-orange-500 text-white text-[9px] font-bold flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <button
            className="absolute inset-0 bg-black/60"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-label="Close menu"
          />

          <div
            className={`absolute top-0 bottom-0 w-[min(85%,360px)] bg-white shadow-2xl ${
              isArabic ? "right-0" : "left-0"
            }`}
            dir={isArabic ? "rtl" : "ltr"}
          >
            <div className="bg-black text-white px-6 py-7 flex items-center justify-between">
              <div>
                <div className="text-3xl font-black tracking-[0.15em]">
                  SIIN
                </div>
                <div className="text-[9px] text-orange-500 font-bold tracking-[0.5em] mt-1">
                  BRAND
                </div>
              </div>

              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-10 h-10 border border-white/20 flex items-center justify-center hover:bg-white hover:text-black transition-colors"
                aria-label="Close menu"
              >
                <X size={21} />
              </button>
            </div>

            <div className="px-6 py-7">
              <p className="text-[10px] font-bold tracking-[0.25em] text-orange-600 mb-5 uppercase">
                {isArabic ? "اكتشف SIIN" : "EXPLORE SIIN"}
              </p>

              <div className="divide-y divide-gray-100">
                {navLinks.map((link, index) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center justify-between py-5 text-sm font-bold text-black hover:text-orange-600 transition-colors"
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight size={16} className="text-orange-500" />
                  </Link>
                ))}
              </div>

              <button
                onClick={toggleLanguage}
                className="mt-8 w-full flex items-center justify-center gap-3 bg-black text-white py-4 text-xs font-bold uppercase tracking-wider hover:bg-orange-500 transition-colors"
              >
                <Globe size={17} />
                {isArabic ? "Switch to English" : "التبديل إلى العربية"}
              </button>

              <div className="mt-10 pt-6 border-t border-gray-100 text-center">
                <span className="text-[10px] tracking-[0.3em] font-bold text-gray-300">
                  SIIN BRAND — STYLE / IDENTITY
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
