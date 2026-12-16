
"use client";

import {
  StoreProvider,
  useStore,
} from "@/lib/store-context";

import Navbar from "@/components/store/Navbar";
import HeroSection from "@/components/store/HeroSection";
import ProductCard from "@/components/store/ProductCard";
import CategoryCard from "@/components/store/CategoryCard";
import FeaturesSection from "@/components/store/FeaturesSection";
import TestimonialSection from "@/components/store/TestimonialSection";
import CartSidebar from "@/components/store/CartSidebar";
import Footer from "@/components/store/Footer";
import TrackingPixels from "@/components/store/TrackingPixels";

import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

interface HeroSlide {
  id: number;
  title: string | null;
  titleAr: string | null;
  subtitle: string | null;
  subtitleAr: string | null;
  image: string | null;
  link: string | null;
}

interface Product {
  id: number;
  name: string;
  nameAr: string | null;
  slug: string;
  price: string;
  comparePrice: string | null;
  images: string[] | null;
  colors: { name: string; hex: string }[] | null;
  isFeatured: boolean | null;
  isNewArrival: boolean | null;
  material: string | null;
  materialAr: string | null;
  sizes: string[] | null;
  categoryId: number | null;
  stock: number | null;
  description: string | null;
  descriptionAr: string | null;
  isActive: boolean | null;
  createdAt: Date | null;
  updatedAt: Date | null;
}

interface Category {
  id: number;
  name: string;
  nameAr: string | null;
  slug: string;
  image: string | null;
  description: string | null;
  parentId: number | null;
  isActive: boolean | null;
  sortOrder: number | null;
  createdAt: Date | null;
}

interface InitialStoreSettings {
  [key: string]: string;
}

interface Props {
  slides: HeroSlide[];
  featuredProducts: Product[];
  newArrivals: Product[];
  categories: Category[];
  settings: InitialStoreSettings;
}

function StoreHome({
  slides,
  featuredProducts,
  newArrivals,
  categories,
  settings,
}: Props) {
  const { language, t } = useStore();
  const isArabic = language === "ar";

  const text = {
    en: {
      shopByCategory: "SHOP BY CATEGORY",
      categoryDescription: "Explore the SIIN collections.",
      curatedForYou: "SELECTED FOR YOU",
      featuredProducts: "Featured Products",
      bannerSmall: "THE SIIN EXPERIENCE",
      bannerTitle: "MORE THAN FASHION.",
      bannerAccent: "IT'S A LIFESTYLE.",
      bannerDescription:
        "Designed for everyday life. Made to express your style.",
      shopCollection: "EXPLORE COLLECTION",
      justIn: "FRESH DROPS",
      newArrivals: "New Arrivals",
      discover: "DISCOVER YOUR STYLE",
      viewCollection: "VIEW COLLECTION",
    },
    ar: {
      shopByCategory: "تسوق حسب الفئة",
      categoryDescription: "اكتشف مجموعات SIIN واختر الستايل ديالك.",
      curatedForYou: "اختياراتنا ليك",
      featuredProducts: "المنتجات المميزة",
      bannerSmall: "عالم SIIN BRAND",
      bannerTitle: "أكثر من مجرد ملابس.",
      bannerAccent: "إنها أسلوب حياة.",
      bannerDescription:
        "تصاميم عصرية للحياة اليومية، عبّر على الستايل ديالك مع SIIN.",
      shopCollection: "اكتشف المجموعة",
      justIn: "وصل حديثاً",
      newArrivals: "أحدث المنتجات",
      discover: "اكتشف الستايل ديالك",
      viewCollection: "اكتشف المجموعة",
    },
  };

  const txt = text[language];

  const mainCategories = categories
    .filter(
      (category) =>
        category.parentId == null &&
        category.isActive !== false
    )
    .sort(
      (a, b) =>
        (a.sortOrder ?? 0) - (b.sortOrder ?? 0) ||
        a.name.localeCompare(b.name)
    );

  const arrowClass = isArabic
    ? "rotate-180 group-hover:-translate-x-1"
    : "group-hover:translate-x-1";

  const sectionHeading = (
    eyebrow: string,
    heading: string,
    description?: string
  ) => (
    <div className="mb-9 sm:mb-12">
      <div className="flex items-center gap-3 mb-3">
        <span className="h-[2px] w-8 bg-orange-500" />
        <span className="text-[11px] sm:text-xs font-bold tracking-[0.22em] text-orange-600 uppercase">
          {eyebrow}
        </span>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-black">
          {heading}
        </h2>

        {description && (
          <p className="text-sm sm:text-base text-gray-500 max-w-md leading-relaxed">
            {description}
          </p>
        )}
      </div>
    </div>
  );

  return (
    <div
      className="min-h-screen bg-white text-black"
      dir={isArabic ? "rtl" : "ltr"}
    >
      <TrackingPixels />

      <Navbar />
      <CartSidebar />

      {/* Main Hero */}
      <div className="bg-black">
        <HeroSection
          slides={slides}
          initialHeroVideoUrl={settings.hero_slider_video_url || ""}
          initialHeroVideoEnabled={
            settings.hero_slider_video_enabled === "true"
          }
        />
      </div>

      {/* Featured Products */}
      {featuredProducts.length > 0 && (
        <section className="bg-white py-12 sm:py-20">
          <div className="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-10">
            <div className="flex items-center justify-between gap-4 mb-8 sm:mb-10">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles size={17} className="text-orange-500" />
                  <span className="text-[10px] sm:text-xs font-bold tracking-[0.2em] uppercase text-orange-600">
                    {txt.curatedForYou}
                  </span>
                </div>

                <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-black">
                  {txt.featuredProducts}
                </h2>
              </div>

              <Link
                href="/products?isFeatured=true"
                prefetch={false}
                className="group inline-flex items-center gap-2 border border-black px-3 sm:px-5 py-2.5 text-[10px] sm:text-xs font-bold uppercase tracking-wider hover:bg-black hover:text-white transition-colors"
              >
                {t("viewAll")}
                <ArrowRight
                  size={15}
                  className={`transition-transform ${arrowClass}`}
                />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
              {featuredProducts.slice(0, 4).map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Categories */}
      {mainCategories.length > 0 && (
        <section className="bg-[#111111] py-14 sm:py-20">
          <div className="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-10">
            <div className="mb-9 sm:mb-12">
              <div className="flex items-center gap-3 mb-3">
                <span className="h-[2px] w-8 bg-orange-500" />
                <span className="text-[11px] sm:text-xs font-bold tracking-[0.22em] text-orange-500 uppercase">
                  {txt.discover}
                </span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight mb-3">
                {txt.shopByCategory}
              </h2>

              <p className="text-sm sm:text-base text-gray-400 max-w-lg">
                {txt.categoryDescription}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {mainCategories.map((category) => (
                <div
                  key={category.id}
                  className="group"
                >
                  <CategoryCard category={category} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Brand Statement Banner */}
      <section className="bg-black py-16 sm:py-24 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/10 blur-[100px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-orange-500/10 blur-[100px] rounded-full pointer-events-none" />

        <div className="relative max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="border-y border-white/20 py-10 sm:py-16 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
            <div className="max-w-3xl">
              <span className="text-orange-500 text-xs sm:text-sm font-bold tracking-[0.25em] uppercase">
                {txt.bannerSmall}
              </span>

              <h2 className="mt-5 text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.05] text-white">
                {txt.bannerTitle}
                <span className="block text-orange-500 mt-2">
                  {txt.bannerAccent}
                </span>
              </h2>

              <p className="mt-6 text-gray-400 text-sm sm:text-lg max-w-xl leading-relaxed">
                {txt.bannerDescription}
              </p>
            </div>

            <Link
              href="/products"
              prefetch={false}
              className="group inline-flex items-center justify-center gap-4 bg-white text-black hover:bg-orange-500 hover:text-white px-7 sm:px-9 py-4 font-bold text-xs sm:text-sm uppercase tracking-wider transition-colors shrink-0"
            >
              {txt.shopCollection}
              <ArrowRight
                size={18}
                className={`transition-transform ${arrowClass}`}
              />
            </Link>
          </div>

          <div className="mt-7 flex items-center justify-between text-[10px] sm:text-xs tracking-[0.25em] text-white/40 uppercase">
            <span>SIIN BRAND</span>
            <span>EST. SIIN</span>
            <span>STYLE / IDENTITY</span>
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      {newArrivals.length > 0 && (
        <section className="bg-white py-14 sm:py-20">
          <div className="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-10">
            <div className="flex items-end justify-between gap-4 mb-8 sm:mb-10">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="h-[2px] w-8 bg-orange-500" />
                  <span className="text-[10px] sm:text-xs font-bold tracking-[0.2em] uppercase text-orange-600">
                    {txt.justIn}
                  </span>
                </div>

                <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-black">
                  {txt.newArrivals}
                </h2>
              </div>

              <Link
                href="/products?isNewArrival=true"
                prefetch={false}
                className="group inline-flex items-center gap-2 text-black hover:text-orange-600 text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-colors"
              >
                {t("viewAll")}
                <ArrowRight
                  size={15}
                  className={`transition-transform ${arrowClass}`}
                />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
              {newArrivals.slice(0, 4).map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      <TestimonialSection />
      <FeaturesSection />
      <Footer />
    </div>
  );
}

export default function ClientPage(props: Props) {
  return (
    <StoreProvider initialSettings={props.settings}>
      <StoreHome {...props} />
    </StoreProvider>
  );
}



