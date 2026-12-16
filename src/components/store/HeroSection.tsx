
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import { useStore } from "@/lib/store-context";

interface HeroSlide {
  id: number;
  title: string | null;
  titleAr: string | null;
  subtitle: string | null;
  subtitleAr: string | null;
  image: string | null;
  link: string | null;
}

interface Props {
  slides: HeroSlide[];
  initialHeroVideoUrl?: string;
  initialHeroVideoEnabled?: boolean;
}

export default function HeroSection({
  slides,
  initialHeroVideoUrl,
  initialHeroVideoEnabled,
}: Props) {
  const hasInitialVideoConfig =
    typeof initialHeroVideoEnabled === "boolean";

  const [currentSlide, setCurrentSlide] = useState(0);
  const [heroVideoUrl, setHeroVideoUrl] = useState(initialHeroVideoUrl || "");
  const [heroVideoEnabled, setHeroVideoEnabled] = useState(
    Boolean(initialHeroVideoEnabled && initialHeroVideoUrl)
  );
  const [settingsLoaded, setSettingsLoaded] = useState(hasInitialVideoConfig);

  const videoRef = useRef<HTMLVideoElement>(null);
  const { language } = useStore();
  const isArabic = language === "ar";

  useEffect(() => {
    if (hasInitialVideoConfig) return;

    let cancelled = false;

    const loadHeroVideo = async () => {
      try {
        const res = await fetch("/api/settings", { cache: "no-store" });
        if (!res.ok) throw new Error(`Settings request failed: ${res.status}`);

        const data = await res.json();
        const settings = data.settings || {};

        const url = String(settings.hero_slider_video_url || "").trim();
        const enabled =
          String(settings.hero_slider_video_enabled || "false") === "true";

        if (!cancelled) {
          setHeroVideoUrl(url);
          setHeroVideoEnabled(Boolean(enabled && url));
        }
      } catch (err) {
        console.error("Failed to load hero video settings:", err);
      } finally {
        if (!cancelled) setSettingsLoaded(true);
      }
    };

    loadHeroVideo();

    return () => {
      cancelled = true;
    };
  }, [hasInitialVideoConfig]);

  useEffect(() => {
    if (!settingsLoaded || !heroVideoEnabled || !heroVideoUrl) return;

    const video = videoRef.current;
    if (!video) return;

    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;

    const tryAutoplay = async () => {
      if (videoRef.current !== video) return;

      try {
        await video.play();
      } catch (error) {
        console.warn("Hero video autoplay is not ready yet:", error);
      }
    };

    const handleReady = () => {
      void tryAutoplay();
    };

    video.addEventListener("loadeddata", handleReady);
    video.addEventListener("canplay", handleReady);
    video.load();
    void tryAutoplay();

    return () => {
      video.removeEventListener("loadeddata", handleReady);
      video.removeEventListener("canplay", handleReady);
    };
  }, [settingsLoaded, heroVideoEnabled, heroVideoUrl]);

  useEffect(() => {
    if (!settingsLoaded || heroVideoEnabled || slides.length <= 1) return;

    const nextIndex = (currentSlide + 1) % slides.length;
    const nextImage = slides[nextIndex]?.image;

    if (!nextImage) return;

    const img = new Image();
    img.decoding = "async";
    img.src = nextImage;
  }, [currentSlide, heroVideoEnabled, settingsLoaded, slides]);

  useEffect(() => {
    if (heroVideoEnabled || slides.length <= 1) return;

    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [heroVideoEnabled, slides.length]);

  const goToSlide = (index: number) => setCurrentSlide(index);

  const prevSlide = () =>
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);

  const nextSlide = () =>
    setCurrentSlide((prev) => (prev + 1) % slides.length);

  if (!settingsLoaded) {
    return (
      <section className="w-full min-h-[180px] md:min-h-[300px] bg-black" />
    );
  }

  if (heroVideoEnabled && heroVideoUrl) {
    return (
      <section className="relative w-full overflow-hidden bg-black">
        <video
          ref={videoRef}
          key={heroVideoUrl}
          src={heroVideoUrl}
          autoPlay
          muted
          playsInline
          loop
          preload="auto"
          controls={false}
          className="block w-full h-auto max-h-[780px] object-contain bg-black"
        >
          Your browser does not support video playback.
        </video>
      </section>
    );
  }

  if (!slides.length) return null;

  const slide = slides[currentSlide];
  const slideImage = slide.image || "/images/hero-default.jpg";

  return (
    <section
      className="relative w-full overflow-hidden bg-black group"
      dir={isArabic ? "rtl" : "ltr"}
    >
      {/* Hero image */}
      <div className="relative w-full overflow-hidden bg-black">
        <img
          key={slide.id}
          src={slideImage}
          alt={
            isArabic
              ? slide.titleAr || slide.title || "SIIN BRAND"
              : slide.title || "SIIN BRAND"
          }
          className="block w-full h-auto min-h-[420px] sm:min-h-0 object-cover"
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />

        {/* Editorial dark overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-black/10 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/10 pointer-events-none" />
      </div>

      {/* Hero content */}
      <div className="absolute inset-0 flex items-center">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16 w-full">
          <div
            className={`max-w-3xl ${
              isArabic ? "mr-0 ml-auto" : "ml-0 mr-auto"
            }`}
          >
            <div className="flex items-center gap-3 mb-5 sm:mb-7">
              <span className="w-9 sm:w-12 h-[2px] bg-orange-500" />
              <span className="text-orange-400 text-[10px] sm:text-xs font-bold tracking-[0.35em] uppercase">
                SIIN BRAND
              </span>
            </div>

            {(slide.title || slide.titleAr) && (
              <h1
                key={`title-${slide.id}`}
                className="text-white text-4xl sm:text-6xl md:text-7xl lg:text-[90px] font-black uppercase leading-[0.98] tracking-[-0.04em] mb-5 sm:mb-7 animate-[fadeIn_.5s_ease-out]"
              >
                {isArabic
                  ? slide.titleAr || slide.title
                  : slide.title || slide.titleAr}
              </h1>
            )}

            {(slide.subtitle || slide.subtitleAr) && (
              <p
                key={`subtitle-${slide.id}`}
                className="text-white/75 text-sm sm:text-base md:text-lg max-w-xl leading-relaxed mb-7 sm:mb-10 font-light"
              >
                {isArabic
                  ? slide.subtitleAr || slide.subtitle
                  : slide.subtitle || slide.subtitleAr}
              </p>
            )}

            <Link
              href={slide.link || "/products"}
              prefetch
              className="inline-flex items-center justify-center gap-4 bg-white hover:bg-orange-500 text-black hover:text-white px-7 sm:px-10 py-4 sm:py-5 text-[11px] sm:text-xs font-black tracking-[0.18em] uppercase transition-all duration-300 group/button"
            >
              <span>
                {isArabic ? "تسوق الآن" : "SHOP NOW"}
              </span>
              <ArrowRight
                size={17}
                className={`transition-transform duration-300 group-hover/button:translate-x-1 ${
                  isArabic ? "rotate-180" : ""
                }`}
              />
            </Link>

            <div className="mt-8 sm:mt-12 flex items-center gap-3">
              <span className="w-8 h-[2px] bg-orange-500" />
              <span className="text-white/50 text-[9px] sm:text-[10px] tracking-[0.3em] font-semibold uppercase">
                {isArabic ? "أسلوبك. هويتك." : "YOUR STYLE. YOUR IDENTITY."}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Slider controls */}
      {slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Previous slide"
            className="absolute left-3 sm:left-7 lg:left-10 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-12 sm:h-12 border border-white/30 text-white flex items-center justify-center bg-black/20 backdrop-blur-sm hover:bg-orange-500 hover:border-orange-500 transition-all duration-300"
          >
            <ChevronLeft size={21} />
          </button>

          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next slide"
            className="absolute right-3 sm:right-7 lg:right-10 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-12 sm:h-12 border border-white/30 text-white flex items-center justify-center bg-black/20 backdrop-blur-sm hover:bg-orange-500 hover:border-orange-500 transition-all duration-300"
          >
            <ChevronRight size={21} />
          </button>
        </>
      )}

      {/* Slide indicators */}
      {slides.length > 1 && (
        <div className="absolute bottom-5 sm:bottom-9 left-1/2 -translate-x-1/2 flex items-center gap-2 sm:gap-3 z-20">
          {slides.map((_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => goToSlide(index)}
              aria-label={`Go to slide ${index + 1}`}
              className={`h-[3px] transition-all duration-300 ${
                index === currentSlide
                  ? "w-10 sm:w-14 bg-orange-500"
                  : "w-4 sm:w-6 bg-white/40 hover:bg-white"
              }`}
            />
          ))}
        </div>
      )}

      {/* Slide counter */}
      {slides.length > 1 && (
        <div className="absolute bottom-5 sm:bottom-9 right-5 sm:right-10 z-20 hidden sm:block">
          <span className="text-white/60 text-[10px] tracking-[0.25em] font-semibold">
            {String(currentSlide + 1).padStart(2, "0")}
            <span className="mx-2 text-orange-500">/</span>
            {String(slides.length).padStart(2, "0")}
          </span>
        </div>
      )}
    </section>
  );
}





