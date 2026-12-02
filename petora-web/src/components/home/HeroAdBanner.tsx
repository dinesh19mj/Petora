"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Megaphone, Sparkles } from "lucide-react";
import {
  fetchPublicActiveAds,
  trackAdClick,
  trackAdImpression,
  AdvertisementDto
} from "@/lib/api/ads";

interface HeroAdBannerProps {
  variant: "mobile" | "desktop";
  fallback: React.ReactNode;
}

export function HeroAdBanner({ variant, fallback }: HeroAdBannerProps) {
  const [ads, setAds] = useState<AdvertisementDto[]>([]);
  const [rotationSec, setRotationSec] = useState(5);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const trackedImpressions = useRef<Set<string>>(new Set());

  useEffect(() => {
    let active = true;
    fetchPublicActiveAds("HERO_BANNER")
      .then((res) => {
        if (!active) return;
        setAds(res.ads ?? []);
        if (res.rotationIntervalSec && res.rotationIntervalSec >= 2) {
          setRotationSec(res.rotationIntervalSec);
        }
      })
      .catch(() => {
        if (active) setAds([]);
      })
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (ads.length <= 1 || paused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % ads.length);
    }, rotationSec * 1000);
    return () => clearInterval(timer);
  }, [ads.length, rotationSec, paused]);

  const currentAd = ads[activeIndex] ?? ads[0] ?? null;

  useEffect(() => {
    if (!currentAd) return;
    if (trackedImpressions.current.has(currentAd.adUuid)) return;
    trackedImpressions.current.add(currentAd.adUuid);
    trackAdImpression(currentAd.adUuid);
  }, [currentAd]);

  if (!loaded || !currentAd) {
    return <>{fallback}</>;
  }

  const targetHref =
    currentAd.targetType === "LISTING" && currentAd.targetListingUuid
      ? `/listings/${currentAd.targetListingUuid}`
      : currentAd.targetUrl || "/explore";

  const isExternal =
    currentAd.targetType === "EXTERNAL_URL" &&
    /^https?:\/\//i.test(targetHref);

  const handleAdClick = () => {
    trackAdClick(currentAd.adUuid);
  };

  if (variant === "mobile") {
    const promoCard = (
      <div
        className="relative w-full h-[156px] sm:h-[184px] overflow-hidden rounded-[22px] bg-black/20 shadow-[0_12px_28px_-8px_rgba(4,50,22,0.4)] border border-white/15 group"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <img
          key={currentAd.adUuid}
          src={currentAd.imageUrl}
          alt={currentAd.headline || "Sponsored Advertisement"}
          className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500"
        />

        {/* Subtle edge scrims for crisp tag legibility */}
        <div className="absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-black/45 to-transparent pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/55 to-transparent pointer-events-none" />

        {/* Top-Left Ad Tag */}
        <span className="absolute top-2.5 left-2.5 z-10 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-black/55 backdrop-blur-md border border-[#B5F456]/40 text-[9px] font-black uppercase tracking-wider text-[#B5F456] shadow-xs">
          <Megaphone className="w-2.5 h-2.5" />
          <span>Ad</span>
        </span>

        {/* Bottom-Right CTA Tag */}
        <span className="absolute bottom-2.5 right-2.5 z-10 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#B5F456] text-[#062B1A] font-display font-black text-[11px] leading-none shadow-[0_4px_14px_rgba(0,0,0,0.28)] border border-white/30 group-hover:brightness-105 transition-all max-w-[65%]">
          <span className="truncate">{currentAd.ctaLabel || "View Offer"}</span>
          <ArrowRight className="w-3 h-3 stroke-[2.8] shrink-0 group-hover:translate-x-0.5 transition-transform" />
        </span>

        {/* Multi-Ad Indicator Dots (Bottom-Left) */}
        {ads.length > 1 ? (
          <div className="absolute bottom-3 left-3 z-10 flex items-center gap-1.5 pointer-events-none">
            {ads.map((ad, idx) => (
              <span
                key={ad.adUuid}
                className={`h-1.5 rounded-full transition-all shadow-xs ${
                  idx === activeIndex ? "w-5 bg-white" : "w-1.5 bg-white/55"
                }`}
              />
            ))}
          </div>
        ) : null}
      </div>
    );

    if (isExternal) {
      return (
        <a
          href={targetHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleAdClick}
          aria-label={currentAd.headline || "Open sponsored advertisement"}
          className="block w-full"
        >
          {promoCard}
        </a>
      );
    }

    return (
      <Link
        href={targetHref}
        onClick={handleAdClick}
        aria-label={currentAd.headline || "Open sponsored advertisement"}
        className="block w-full"
      >
        {promoCard}
      </Link>
    );
  }

  // DESKTOP VARIANT: Sponsored Emerald Spotlight Card
  const desktopCard = (
    <div
      className="relative overflow-hidden rounded-[24px] bg-gradient-to-r from-[#062B1A] via-[#0B472E] to-[#126840] p-5 text-white shadow-[0_14px_32px_-12px_rgba(6,43,26,0.45)] ring-1 ring-inset ring-white/15 group"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="absolute -top-12 -right-10 w-44 h-44 bg-[#B5F456]/20 rounded-full blur-3xl pointer-events-none" />

      <div className="relative flex items-center justify-between gap-5">
        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#B5F456]/20 border border-[#B5F456]/40 text-[10px] font-black uppercase tracking-wider text-[#B5F456]">
              <Sparkles className="w-3 h-3" />
              Sponsored Spotlight
            </span>
            {currentAd.sellerBusinessName && (
              <span className="text-xs font-semibold text-white/75 truncate">
                by {currentAd.sellerBusinessName}
              </span>
            )}
          </div>

          <h3 className="font-display font-black text-xl text-white leading-tight line-clamp-1">
            {currentAd.headline}
          </h3>
          <p className="text-xs text-white/80 font-medium leading-relaxed line-clamp-2">
            {currentAd.subtitle}
          </p>

          <div className="flex items-center gap-3 pt-1">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#B5F456] text-[#062B1A] font-display font-black text-xs shadow-xs group-hover:brightness-105 transition-all">
              <span>{currentAd.ctaLabel || "View Offer"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>

        <div className="w-44 h-28 rounded-[18px] p-1 border-2 border-[#B5F456]/45 bg-black/30 shadow-lg overflow-hidden shrink-0">
          <img
            src={currentAd.imageUrl}
            alt={currentAd.headline}
            className="w-full h-full object-cover rounded-[14px] group-hover:scale-105 transition-transform duration-500"
          />
        </div>
      </div>
    </div>
  );

  if (isExternal) {
    return (
      <a
        href={targetHref}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleAdClick}
        className="block"
      >
        {desktopCard}
      </a>
    );
  }

  return (
    <Link href={targetHref} onClick={handleAdClick} className="block">
      {desktopCard}
    </Link>
  );
}
