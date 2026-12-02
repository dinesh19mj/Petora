"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Package,
  Truck,
  Search,
  MapPin,
  ArrowRight,
  Store,
  Users,
  Star,
  TrendingUp,
  Sparkles,
  Megaphone
} from "lucide-react";
import { TopLeftLeaves } from "@/components/common/LeafDecorations";
import {
  fetchPublicActiveAds,
  trackAdClick,
  trackAdImpression,
  AdvertisementDto
} from "@/lib/api/ads";

export default function ExactHeroSection() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCity, setSelectedCity] = useState("ALL");
  const [currentAdIndex, setCurrentAdIndex] = useState(0);
  const [isAdPaused, setIsAdPaused] = useState(false);
  const [liveAds, setLiveAds] = useState<AdvertisementDto[]>([]);
  const [rotationMs, setRotationMs] = useState(4500);
  const trackedImpressions = useRef<Set<string>>(new Set());

  useEffect(() => {
    let active = true;
    fetchPublicActiveAds("HERO_BANNER")
      .then((res) => {
        if (!active) return;
        setLiveAds(res.ads ?? []);
        setCurrentAdIndex(0);
        if (res.rotationIntervalSec && res.rotationIntervalSec >= 2) {
          setRotationMs(res.rotationIntervalSec * 1000);
        }
      })
      .catch(() => {
        if (active) setLiveAds([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const totalSlides = liveAds.length;

  useEffect(() => {
    if (isAdPaused || totalSlides <= 1) return;
    const interval = setInterval(() => {
      setCurrentAdIndex((prev) => (prev + 1) % totalSlides);
    }, rotationMs);
    return () => clearInterval(interval);
  }, [isAdPaused, totalSlides, rotationMs]);

  const activeLiveAd = liveAds.length > 0 ? liveAds[currentAdIndex % liveAds.length] : null;

  useEffect(() => {
    if (!activeLiveAd) return;
    if (trackedImpressions.current.has(activeLiveAd.adUuid)) return;
    trackedImpressions.current.add(activeLiveAd.adUuid);
    trackAdImpression(activeLiveAd.adUuid);
  }, [activeLiveAd]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchTerm.trim()) params.set("q", searchTerm.trim());
    if (selectedCity !== "ALL") params.set("city", selectedCity);
    router.push(`/explore?${params.toString()}`);
  };

  const handleQuickTag = (tag: string) => {
    router.push(`/explore?q=${encodeURIComponent(tag)}`);
  };

  return (
    <section className="relative w-full pt-4 sm:pt-6 pb-4">
      {/* Botanical Leaf in Top-Left Corner matching design */}
      <TopLeftLeaves />

      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">

          {/* ========================================================
              1. LEFT GREEN CARD: Complete Discovery Platform (3 cols)
             ======================================================== */}
          {/* ========================================================
              1. LEFT GREEN CARD: Complete Discovery Platform (3 cols)
             ======================================================== */}
          <div className="lg:col-span-3 bg-gradient-to-b from-[#07351F] via-[#0C4E33] to-[#126840] rounded-[28px] sm:rounded-[32px] p-6 sm:p-7 text-white flex flex-col justify-between shadow-[0_12px_35px_-10px_rgba(12,78,51,0.35)] relative overflow-hidden min-h-[380px]">

            {/* Ambient Lighting Orbs */}
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-[#B5F456]/15 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-[#04A3E7]/15 rounded-full blur-3xl pointer-events-none" />

            {/* Top Block: Eyebrow + Impact Heading + Subtitle */}
            <div className="relative z-10 space-y-2.5">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/35 backdrop-blur-md border border-[#B5F456]/35 text-[10px] font-extrabold uppercase text-[#B5F456] shadow-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-[#B5F456] animate-pulse" />
                <span>Verified Ecosystem</span>
              </div>

              <h2 className="font-display font-black text-2xl sm:text-[26px] leading-[1.18] text-white tracking-tight">
                A Complete<br />
                Discovery Platform<br />
                for <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#B5F456] to-[#8EE014]">Pet Lovers</span>
              </h2>

              <p className="text-xs text-white/80 leading-relaxed font-medium">
                Connecting conscious owners with verified breeders, aviaries &amp; nurseries across India.
              </p>
            </div>

            {/* Middle Block: 3 Frosted Feature Tiles with Rich Padding */}
            <div className="space-y-3 py-3 relative z-10">

              {/* Feature 1: Verified Sellers */}
              <div className="bg-white/[0.09] hover:bg-white/[0.14] border border-white/15 backdrop-blur-md rounded-[20px] p-3 flex items-center gap-3 shadow-xs transition-all group">
                <div className="w-9 h-9 rounded-xl bg-[#B5F456]/20 border border-[#B5F456]/30 text-[#B5F456] flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform shadow-2xs">
                  <ShieldCheck className="w-4.5 h-4.5 stroke-[2.4]" />
                </div>
                <div className="min-w-0">
                  <div className="text-[13px] font-extrabold text-white tracking-wide leading-tight">
                    Verified Sellers
                  </div>
                  <div className="text-[10.5px] text-white/65 leading-tight mt-0.5">
                    100% KYC &amp; cruelty pledge checked
                  </div>
                </div>
              </div>

              {/* Feature 2: Curated Selection */}
              <div className="bg-white/[0.09] hover:bg-white/[0.14] border border-white/15 backdrop-blur-md rounded-[20px] p-3 flex items-center gap-3 shadow-xs transition-all group">
                <div className="w-9 h-9 rounded-xl bg-[#04A3E7]/20 border border-[#04A3E7]/30 text-[#04A3E7] flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform shadow-2xs">
                  <Package className="w-4.5 h-4.5 stroke-[2.4]" />
                </div>
                <div className="min-w-0">
                  <div className="text-[13px] font-extrabold text-white tracking-wide leading-tight">
                    4 Core Verticals
                  </div>
                  <div className="text-[10.5px] text-white/65 leading-tight mt-0.5">
                    Pets, birds, aquatics &amp; flora
                  </div>
                </div>
              </div>

              {/* Feature 3: Safe Transport */}
              <div className="bg-white/[0.09] hover:bg-white/[0.14] border border-white/15 backdrop-blur-md rounded-[20px] p-3 flex items-center gap-3 shadow-xs transition-all group">
                <div className="w-9 h-9 rounded-xl bg-[#FF8A00]/20 border border-[#FF8A00]/30 text-[#FF8A00] flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform shadow-2xs">
                  <Truck className="w-4.5 h-4.5 stroke-[2.4]" />
                </div>
                <div className="min-w-0">
                  <div className="text-[13px] font-extrabold text-white tracking-wide leading-tight">
                    Delivery Services
                  </div>
                  <div className="text-[10.5px] text-white/65 leading-tight mt-0.5">
                    Independent transport partners
                  </div>
                </div>
              </div>

            </div>

            {/* Bottom Block: Trust Seal Strip */}
            <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] font-semibold text-white/80 relative z-10">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#B5F456] animate-pulse" />
                <span>Zero Cruelty Standards</span>
              </span>
              <span className="text-[10px] font-extrabold text-[#B5F456] bg-black/30 px-2 py-0.5 rounded-full border border-[#B5F456]/30">
                Pan-India
              </span>
            </div>

          </div>

          {/* ========================================================
              2. CENTER WHITE CARD: Discover Products for Your Passion (6 cols)
             ======================================================== */}
          <div className="lg:col-span-6 bg-white rounded-[28px] sm:rounded-[32px] p-6 sm:p-8 border border-[#E7EFE4] shadow-[0_12px_35px_-10px_rgba(0,0,0,0.04)] flex flex-col justify-between relative overflow-hidden min-h-[380px]">

            <div className="flex flex-col md:flex-row items-center justify-between gap-6 flex-1">

              {/* Left Column of Center Card */}
              <div className="flex-1 space-y-4">

                {/* Spaced Eyebrow - Clean One-Line Layout with Bullet Accents */}
                <div className="inline-flex items-center gap-2.5 text-[11px] font-extrabold tracking-[0.22em] text-[#6A786E] uppercase whitespace-nowrap">
                  <span>DISCOVER</span>
                  <span className="w-1 h-1 rounded-full bg-[#75BA15]" />
                  <span>CONNECT</span>
                  <span className="w-1 h-1 rounded-full bg-[#75BA15]" />
                  <span>ENQUIRE</span>
                </div>

                {/* Main Headline */}
                <h1 className="font-display text-3xl sm:text-4xl lg:text-[40px] font-black text-gray-900 leading-[1.12] tracking-tight">
                  Discover Products<br />
                  for <span className="text-[#75BA15]">Your Passion</span>
                </h1>

                {/* Subtitle */}
                <p className="text-xs sm:text-[13px] text-gray-500 leading-relaxed max-w-md">
                  Explore thousands of listings from trusted sellers across pets, birds, aquatics, plants and more.
                </p>

                {/* Floating Search Bar */}
                <form
                  onSubmit={handleSearch}
                  className="bg-white rounded-full p-1.5 shadow-[0_4px_22px_rgba(0,0,0,0.06)] border border-gray-200/80 flex items-center gap-2 max-w-xl"
                >
                  {/* Search Input */}
                  <div className="flex items-center gap-2 flex-1 pl-3 pr-2">
                    <Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search for pets, fish, birds, plants, equipment..."
                      className="w-full bg-transparent text-gray-900 placeholder-gray-400 text-xs sm:text-[13px] font-medium focus:outline-hidden"
                    />
                  </div>

                  {/* Vertical Divider */}
                  <div className="h-5 w-[1px] bg-gray-200 hidden sm:block" />

                  {/* Location Selector */}
                  <div className="hidden sm:flex items-center gap-1 text-xs font-semibold text-gray-700 pr-1">
                    <MapPin className="w-3.5 h-3.5 text-[#0C4E33]" />
                    <select
                      value={selectedCity}
                      onChange={(e) => setSelectedCity(e.target.value)}
                      className="bg-transparent text-xs font-semibold text-gray-700 focus:outline-hidden cursor-pointer pr-1"
                    >
                      <option value="ALL">All India</option>
                      <option value="Bangalore">Bangalore</option>
                      <option value="Chennai">Chennai</option>
                      <option value="Mumbai">Mumbai</option>
                      <option value="Delhi">Delhi</option>
                      <option value="Kochi">Kochi</option>
                    </select>
                  </div>

                  {/* Search CTA Button */}
                  <button
                    type="submit"
                    className="px-4 sm:px-5 py-2 rounded-full bg-[#0C4E33] hover:bg-[#073620] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all group flex-shrink-0"
                  >
                    <span>Search</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </form>

                {/* Stylish Trending Tags Bar */}
                <div className="flex items-center flex-wrap gap-1.5 pt-1.5 text-[11px]">
                  <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EAF5E5] text-[#0C4E33] text-[10.5px] font-black uppercase tracking-wider shadow-2xs mr-1">
                    <TrendingUp className="w-3 h-3 stroke-[2.5]" />
                    <span>Trending</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleQuickTag("Betta Fish")}
                    className="px-2.5 py-1 rounded-full bg-white hover:bg-[#EAF5E5] text-gray-700 hover:text-[#0C4E33] border border-gray-200 hover:border-[#0C4E33]/30 font-semibold transition-all shadow-2xs flex items-center gap-1 active:scale-95"
                  >
                    <span className="text-xs">🐟</span>
                    <span>Betta Fish</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickTag("Parrots")}
                    className="px-2.5 py-1 rounded-full bg-white hover:bg-[#EAF5E5] text-gray-700 hover:text-[#0C4E33] border border-gray-200 hover:border-[#0C4E33]/30 font-semibold transition-all shadow-2xs flex items-center gap-1 active:scale-95"
                  >
                    <span className="text-xs">🪶</span>
                    <span>Parrots</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickTag("Aquarium Plants")}
                    className="px-2.5 py-1 rounded-full bg-white hover:bg-[#EAF5E5] text-gray-700 hover:text-[#0C4E33] border border-gray-200 hover:border-[#0C4E33]/30 font-semibold transition-all shadow-2xs flex items-center gap-1 active:scale-95"
                  >
                    <span className="text-xs">🌱</span>
                    <span>Aquarium Plants</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickTag("Indoor Plants")}
                    className="px-2.5 py-1 rounded-full bg-white hover:bg-[#EAF5E5] text-gray-700 hover:text-[#0C4E33] border border-gray-200 hover:border-[#0C4E33]/30 font-semibold transition-all shadow-2xs flex items-center gap-1 active:scale-95"
                  >
                    <span className="text-xs">🌿</span>
                    <span>Indoor Plants</span>
                  </button>
                </div>

              </div>

              {/* Right: The Hexagonal/Polygonal Betta Fish Visual */}
              <div className="relative flex-shrink-0">
                <div className="w-48 h-48 sm:w-56 sm:h-56 lg:w-60 lg:h-60 rounded-[32px] p-1.5 border-2 border-[#75BA15] shadow-[0_10px_30px_rgba(117,186,21,0.25)] relative overflow-hidden bg-black/5 group">
                  <img
                    src="/hero/petora.png"
                    alt="Petora"
                    className="w-full h-full object-cover object-center rounded-[26px] group-hover:scale-108 transition-transform duration-700 ease-out"
                  />
                  {/* Subtle inner glass highlight */}
                  <div className="absolute inset-0 rounded-[26px] bg-gradient-to-t from-black/20 via-transparent to-white/20 pointer-events-none" />
                </div>
              </div>

            </div>

          </div>

          {/* ========================================================
              3. RIGHT COLUMN: Are You a Seller? & Stats Card (3 cols)
             ======================================================== */}
          <div className="lg:col-span-3 flex flex-col justify-between gap-4 sm:gap-5">

            {/* Top Card: Are You a Seller? */}
            <Link
              href="/auth/register?role=SELLER"
              className="bg-gradient-to-r from-[#EFF7E7] to-[#E3F2D4] border border-[#D5EAC4] rounded-[24px] p-5 shadow-2xs hover:shadow-sm transition-all flex items-center justify-between gap-3 group"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-[#DCEDB8] text-[#0C4E33] flex items-center justify-center flex-shrink-0 shadow-2xs">
                  <Store className="w-5 h-5 stroke-[2.2]" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-sm text-[#0C4E33]">
                    Are You a Seller?
                  </h3>
                  <p className="text-[11px] text-gray-600 leading-snug mt-0.5">
                    List your products, get enquiries and grow your business.
                  </p>
                </div>
              </div>

              <div className="w-8 h-8 rounded-full bg-white text-[#0C4E33] shadow-xs flex items-center justify-center flex-shrink-0 group-hover:translate-x-0.5 transition-transform">
                <ArrowRight className="w-4 h-4" />
              </div>
            </Link>

            {/* Bottom Card: Sponsored Products Auto-Scrolling Advertisement */}
            <div
              onMouseEnter={() => setIsAdPaused(true)}
              onMouseLeave={() => setIsAdPaused(false)}
              className="bg-white rounded-[24px] p-4 border border-[#E7EFE4] shadow-xs flex flex-col justify-between flex-1 relative overflow-hidden group"
            >
              {/* Ad Header */}
              <div className="flex items-center justify-between pb-2">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#EAF5E5] text-[#0C4E33] text-[9.5px] font-black uppercase tracking-wider shadow-2xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#75BA15] animate-pulse" />
                  <span>Featured Ad</span>
                </div>

                {/* Micro Carousel Navigation Arrows */}
                {totalSlides > 1 && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setCurrentAdIndex((prev) => (prev - 1 + totalSlides) % totalSlides)}
                      className="w-5 h-5 rounded-full bg-gray-100 hover:bg-[#EAF5E5] hover:text-[#0C4E33] text-gray-500 flex items-center justify-center transition-colors text-xs font-bold cursor-pointer"
                      aria-label="Previous advertisement"
                    >
                      ‹
                    </button>
                    <button
                      type="button"
                      onClick={() => setCurrentAdIndex((prev) => (prev + 1) % totalSlides)}
                      className="w-5 h-5 rounded-full bg-gray-100 hover:bg-[#EAF5E5] hover:text-[#0C4E33] text-gray-500 flex items-center justify-center transition-colors text-xs font-bold cursor-pointer"
                      aria-label="Next advertisement"
                    >
                      ›
                    </button>
                  </div>
                )}
              </div>

              {/* Active Product Ad Content (Live Booked Ad or Fallback Showcase) */}
              {activeLiveAd ? (() => {
                const targetHref =
                  activeLiveAd.targetType === "LISTING" && activeLiveAd.targetListingUuid
                    ? `/listings/${activeLiveAd.targetListingUuid}`
                    : activeLiveAd.targetUrl || "/explore";
                const isExternal =
                  activeLiveAd.targetType === "EXTERNAL_URL" && /^https?:\/\//i.test(targetHref);

                const inner = (
                  <>
                    {/* Ad Image Frame */}
                    <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden bg-gray-100 shadow-2xs">
                      <img
                        key={activeLiveAd.adUuid}
                        src={activeLiveAd.imageUrl}
                        alt={activeLiveAd.headline}
                        className="w-full h-full object-cover object-center group-hover/ad:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-[#0C4E33]/85 backdrop-blur-md text-[#B5F456] text-[8.5px] font-extrabold border border-[#B5F456]/30">
                        Sponsored
                      </div>
                    </div>

                    {/* Details Row */}
                    <div className="pt-2 space-y-0.5">
                      <h4 className="font-display font-extrabold text-xs text-gray-900 group-hover/ad:text-[#0C4E33] transition-colors truncate">
                        {activeLiveAd.headline}
                      </h4>
                      <p className="text-[10.5px] text-gray-500 font-medium line-clamp-1">
                        {activeLiveAd.subtitle}
                      </p>
                      {activeLiveAd.sellerBusinessName && (
                        <div className="text-[10px] text-gray-400 font-semibold truncate">
                          by {activeLiveAd.sellerBusinessName}
                        </div>
                      )}
                    </div>

                    {/* Bottom CTA */}
                    <div className="pt-1.5 mt-1 border-t border-gray-100 flex items-center justify-end">
                      <span className="text-[10.5px] font-extrabold text-[#0C4E33] group-hover/ad:translate-x-0.5 transition-transform flex items-center gap-1">
                        <span>{activeLiveAd.ctaLabel || "View Offer"}</span>
                        <ArrowRight className="w-3 h-3 stroke-[2.5]" />
                      </span>
                    </div>
                  </>
                );

                return isExternal ? (
                  <a
                    href={targetHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackAdClick(activeLiveAd.adUuid)}
                    className="flex-1 flex flex-col justify-between group/ad active:scale-[0.99] transition-all"
                  >
                    {inner}
                  </a>
                ) : (
                  <Link
                    href={targetHref}
                    onClick={() => trackAdClick(activeLiveAd.adUuid)}
                    className="flex-1 flex flex-col justify-between group/ad active:scale-[0.99] transition-all"
                  >
                    {inner}
                  </Link>
                );
              })() : (
                <Link
                  href="/seller/ads"
                  className="flex-1 flex flex-col items-center justify-center text-center gap-3 rounded-2xl bg-gradient-to-br from-[#F4FAF3] via-white to-[#EAF5E5] border border-dashed border-[#CBE3C3] p-5 group/ad hover:border-[#0C4E33]/50 transition-all"
                >
                  <div className="w-11 h-11 rounded-2xl bg-[#062B1A] text-[#B5F456] flex items-center justify-center shadow-xs group-hover/ad:scale-105 transition-transform">
                    <Megaphone className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-display font-black text-sm text-[#062B1A]">
                      Spotlight Your Store Here
                    </h4>
                    <p className="text-[11px] text-gray-500 font-medium leading-relaxed max-w-[200px]">
                      Promote your pets, birds, or aquatics right on the Petora Home page.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#062B1A] text-[#B5F456] font-display font-black text-[10.5px] group-hover/ad:translate-x-0.5 transition-transform">
                    <span>Book Spotlight Ad</span>
                    <ArrowRight className="w-3 h-3 stroke-[2.5]" />
                  </span>
                </Link>
              )}
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}
