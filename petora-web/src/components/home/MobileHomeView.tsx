"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Listing } from "@/types";
import { formatCurrency } from "@/lib/utils";
import {
  Search,
  MapPin,
  ArrowRight,
  Heart,
  MessageSquare,
  Store,
  Dog,
  Feather,
  FishSymbol,
  Leaf
} from "lucide-react";
import { HeroAdBanner } from "./HeroAdBanner";

interface MobileHomeViewProps {
  listings: Listing[];
  isLoading: boolean;
  onEnquire: (listing: Listing) => void;
}

const CATEGORY_BADGE_MAP: Record<string, { label: string; icon: string }> = {
  PETS: { label: "Pets", icon: "🐾" },
  BIRDS: { label: "Birds", icon: "🦜" },
  AQUATICS: { label: "Aquatics", icon: "🐠" },
  PLANTS: { label: "Plants", icon: "🌿" },
  FOOD_ACCESSORIES: { label: "Supplies", icon: "📦" },
};

const EXPLORE_ARCH_CATEGORIES = [
  { name: "Pets", href: "/explore?category=PETS", image: "/category/arch/pets.jpg" },
  { name: "Birds", href: "/explore?category=BIRDS", image: "/category/arch/birds.jpg" },
  { name: "Aquatics", href: "/explore?category=AQUATICS", image: "/category/arch/aquatics.jpg" },
  { name: "Plants", href: "/explore?category=PLANTS", image: "/category/arch/plants.jpg" },
  { name: "Equipment", href: "/explore?category=FOOD_ACCESSORIES&type=equipment", image: "/category/arch/equipment.jpg" },
  { name: "Food", href: "/explore?category=FOOD_ACCESSORIES&type=food", image: "/category/arch/food.jpg" },
  { name: "Delivery", href: "/delivery", image: "/category/arch/delivery.jpg" },
];

export default function MobileHomeView({ listings, isLoading, onEnquire }: MobileHomeViewProps) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCity, setSelectedCity] = useState("All India");
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});

  const categoryCounts = useMemo(() => {
    const counts = { PETS: 0, BIRDS: 0, AQUATICS: 0, PLANTS: 0 };
    listings.forEach((l) => {
      if (l.category in counts) {
        counts[l.category as keyof typeof counts] += 1;
      }
    });
    return counts;
  }, [listings]);

  const availableCities = useMemo(() => {
    const set = new Set<string>();
    listings.forEach((l) => {
      if (l.city && l.city.trim()) set.add(l.city.trim());
    });
    return Array.from(set).sort();
  }, [listings]);

  const featuredListings = useMemo(() => {
    const filtered =
      selectedCity === "All India"
        ? listings
        : listings.filter((l) => l.city.toLowerCase() === selectedCity.toLowerCase());
    return filtered.slice(0, 6);
  }, [listings, selectedCity]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchTerm.trim()) params.set("q", searchTerm.trim());
    if (selectedCity !== "All India") params.set("city", selectedCity);
    router.push(`/explore?${params.toString()}`);
  };

  const toggleFav = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setFavorites((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="lg:hidden w-full bg-[#F6F8F2] min-h-screen pb-28 text-gray-900">

      {/* ========================================================
          1. MOBILE HERO CARD (Layout with Image Container + Pets, Aquatic Plants, Fish, Birds)
         ======================================================== */}
      <div className="bg-gradient-to-b from-[#07351F] via-[#0C4E33] to-[#126840] text-white pt-4 pb-10 px-4 rounded-b-[36px] shadow-[0_12px_30px_rgba(7,53,31,0.25)] relative overflow-hidden">

        {/* Top Section: Full-Width Promo / Live Advertisement Panel */}
        <div className="mb-3.5 relative z-10">
          <HeroAdBanner
            variant="mobile"
            fallback={
              <Link
                href="/explore"
                className="block w-full relative overflow-hidden rounded-[22px] bg-gradient-to-br from-[#068B3A] via-[#0AA245] to-[#19B954] px-4 py-4 sm:px-5 sm:py-5 text-white shadow-[0_12px_28px_-8px_rgba(4,50,22,0.38)] border border-white/15 group"
              >
                {/* Decorative Ambient Glow & Concentric Rings (Bottom-Right) */}
                <div className="absolute -top-10 -right-6 w-36 h-36 rounded-full bg-[#6BFF9B]/20 blur-2xl pointer-events-none" />
                <div className="absolute -bottom-11 -right-4 w-36 h-36 rounded-full border border-dashed border-white/20 pointer-events-none" />
                <div className="absolute -bottom-6 right-1 w-24 h-24 rounded-full border border-white/15 pointer-events-none" />

                <div className="relative z-10 flex items-center justify-between gap-3.5">
                  {/* Left Copy & CTA */}
                  <div className="flex-1 min-w-0 flex flex-col items-start">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25 backdrop-blur-xs text-[9.5px] font-extrabold uppercase tracking-wider text-white/95">
                      Verified Pet Marketplace
                    </span>

                    <h1 className="mt-2 font-display text-[18px] sm:text-[20px] font-black text-white leading-[1.15] tracking-tight">
                      Discover Products for Your Passion
                    </h1>

                    <p className="mt-1 text-[11.5px] text-white/85 font-medium leading-snug line-clamp-1">
                      Pets, birds, aquatics, plants &amp; trusted sellers near you
                    </p>

                    <span className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-[#073B20] font-display font-extrabold text-[11.5px] leading-none shadow-[0_4px_12px_rgba(0,0,0,0.12)] group-hover:bg-[#F3FFF6] transition-colors">
                      <span>Explore Now</span>
                      <ArrowRight className="w-3.5 h-3.5 stroke-[2.5] group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </div>

                  {/* Right Glass Squircle Visual */}
                  <div className="relative shrink-0 self-center">
                    <div className="w-[84px] h-[84px] sm:w-[94px] sm:h-[94px] rounded-[22px] bg-white/15 border border-white/25 backdrop-blur-sm p-1.5 shadow-[0_8px_20px_rgba(0,0,0,0.14)] overflow-hidden">
                      <img
                        src="/showcase/betta-fish.jpg?v=5"
                        alt="Exotic Betta Fish"
                        className="w-full h-full object-cover object-center rounded-[16px] group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  </div>
                </div>
              </Link>
            }
          />
        </div>

        {/* Bottom Hero Stats Bar (Minimal Translucent KPI Strip) */}
        <div className="rounded-2xl bg-[#042314]/45 backdrop-blur-md border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] grid grid-cols-4 divide-x divide-white/10 overflow-hidden z-10 relative">
          {/* 1. Pets */}
          <Link
            href="/explore?category=PETS"
            className="py-2.5 px-1 flex flex-col items-center justify-center hover:bg-white/[0.06] active:bg-white/10 transition-colors group"
          >
            <span className="font-display font-black text-[15px] text-white leading-none tracking-tight group-hover:scale-105 transition-transform">
              {categoryCounts.PETS}
            </span>
            <span className="mt-1.5 flex items-center gap-1 text-[10.5px] font-semibold text-white/80 leading-none tracking-tight">
              <Dog className="w-3 h-3 text-[#B5F456] stroke-[2.4]" />
              <span>Pets</span>
            </span>
          </Link>

          {/* 2. Birds */}
          <Link
            href="/explore?category=BIRDS"
            className="py-2.5 px-1 flex flex-col items-center justify-center hover:bg-white/[0.06] active:bg-white/10 transition-colors group"
          >
            <span className="font-display font-black text-[15px] text-white leading-none tracking-tight group-hover:scale-105 transition-transform">
              {categoryCounts.BIRDS}
            </span>
            <span className="mt-1.5 flex items-center gap-1 text-[10.5px] font-semibold text-white/80 leading-none tracking-tight">
              <Feather className="w-3 h-3 text-[#FBBF24] stroke-[2.4]" />
              <span>Birds</span>
            </span>
          </Link>

          {/* 3. Fish */}
          <Link
            href="/explore?category=AQUATICS"
            className="py-2.5 px-1 flex flex-col items-center justify-center hover:bg-white/[0.06] active:bg-white/10 transition-colors group"
          >
            <span className="font-display font-black text-[15px] text-white leading-none tracking-tight group-hover:scale-105 transition-transform">
              {categoryCounts.AQUATICS}
            </span>
            <span className="mt-1.5 flex items-center gap-1 text-[10.5px] font-semibold text-white/80 leading-none tracking-tight">
              <FishSymbol className="w-3 h-3 text-[#38BDF8] stroke-[2.4]" />
              <span>Fish</span>
            </span>
          </Link>

          {/* 4. Plants */}
          <Link
            href="/explore?category=PLANTS"
            className="py-2.5 px-1 flex flex-col items-center justify-center hover:bg-white/[0.06] active:bg-white/10 transition-colors group"
          >
            <span className="font-display font-black text-[15px] text-white leading-none tracking-tight group-hover:scale-105 transition-transform">
              {categoryCounts.PLANTS}
            </span>
            <span className="mt-1.5 flex items-center gap-1 text-[10.5px] font-semibold text-white/80 leading-none tracking-tight">
              <Leaf className="w-3 h-3 text-[#4ADE80] stroke-[2.4]" />
              <span>Plants</span>
            </span>
          </Link>
        </div>

      </div>

      {/* ========================================================
          2. FLOATING MOBILE SEARCH BAR
         ======================================================== */}
      <div className="px-4 -mt-5 relative z-20">
        <form
          onSubmit={handleSearch}
          className="bg-white rounded-full p-2.5 shadow-[0_8px_25px_rgba(0,0,0,0.08)] border border-gray-150 flex items-center gap-2"
        >
          {/* Search Input */}
          <div className="flex items-center gap-2 flex-1 pl-2">
            <Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search for pets, fish, birds, plants..."
              className="w-full bg-transparent text-gray-900 placeholder-gray-400 text-xs font-medium focus:outline-hidden"
            />
          </div>

          {/* Divider */}
          <div className="h-4 w-[1px] bg-gray-200" />

          {/* Location Selector */}
          <div className="flex items-center gap-1 pr-2 text-xs font-semibold text-gray-700">
            <MapPin className="w-3.5 h-3.5 text-[#0C4E33]" />
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="bg-transparent text-xs font-semibold text-gray-700 focus:outline-hidden cursor-pointer max-w-[96px] truncate"
            >
              <option value="All India">All India</option>
              {availableCities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </form>
      </div>

      {/* ========================================================
          3. MOBILE CATEGORY GRID (Pastel 3D Arch Cards)
         ======================================================== */}
      <div className="px-4 pt-5 pb-3">

        {/* Section Header */}
        <div className="flex items-center justify-between px-1 mb-2.5">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#126840] animate-pulse" />
            <h2 className="font-display font-black text-sm text-[#0C4E33] tracking-tight">
              Explore Categories
            </h2>
          </div>
          <Link
            href="/explore"
            className="text-[11px] font-bold text-[#0C4E33] hover:text-[#126840] flex items-center gap-0.5 group"
          >
            <span>All Categories</span>
            <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        {/* Single-Line Horizontal Scrollable Squircle Cards (4 visible per row) */}
        <div className="flex items-start gap-3 sm:gap-4 overflow-x-auto scrollbar-none pt-1 pb-2 snap-x snap-mandatory">
          {EXPLORE_ARCH_CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              href={cat.href}
              className="w-[calc((100%-2.25rem)/4)] sm:w-[calc((100%-3rem)/4)] flex-shrink-0 snap-start flex flex-col items-center group active:scale-95 transition-transform duration-200"
            >
              <div className="w-full aspect-square rounded-[24px] bg-white p-[3px] border border-[#D8E5D4] shadow-[0_6px_14px_-5px_rgba(12,78,51,0.16)]">
                <div className="w-full h-full rounded-[20px] overflow-hidden">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              </div>
              <span className="mt-2 text-center font-display font-bold text-[12px] sm:text-[13px] leading-[1.2] text-[#113128] tracking-tight whitespace-nowrap">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>

      </div>

      {/* ========================================================
          4. MOBILE FEATURED LISTINGS
         ======================================================== */}
      <div className="px-4 pt-2 space-y-3">

        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-lg text-gray-900 tracking-tight">
            Featured Listings
          </h2>

          <Link
            href="/explore"
            className="text-xs font-bold text-gray-700 hover:text-[#0C4E33] flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* 2-Column Dynamic Product Grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-56 rounded-2xl bg-white border border-gray-200/80 animate-pulse"
              />
            ))}
          </div>
        ) : featuredListings.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#DCE8D8] p-6 text-center space-y-2">
            <div className="font-display font-black text-sm text-[#062B1A]">
              No live listings yet
            </div>
            <p className="text-xs text-gray-500">
              Publish your first listing to appear on Petora&apos;s home feed.
            </p>
            <Link
              href="/seller/listings/new"
              className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-[#062B1A] text-[#B5F456] text-xs font-extrabold"
            >
              <span>Publish Listing</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {featuredListings.map((item) => {
              const badge = CATEGORY_BADGE_MAP[item.category] || { label: item.category, icon: "✨" };
              const coverImg = item.images?.[0] || "/showcase/golden.jpg";
              return (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-gray-200/80 shadow-2xs flex flex-col overflow-hidden"
                >
                  <Link
                    href={`/listings/${item.id}`}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-gray-100 block"
                  >
                    <img
                      src={coverImg}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-white/95 text-gray-800 text-[10px] font-bold shadow-2xs flex items-center gap-0.5">
                      <span>{badge.icon}</span>
                      <span>{badge.label}</span>
                    </span>
                    <button
                      type="button"
                      onClick={(e) => toggleFav(item.id, e)}
                      className="absolute top-2 right-2 w-6 h-6 rounded-full bg-white/80 flex items-center justify-center text-gray-700"
                    >
                      <Heart
                        className={`w-3 h-3 ${favorites[item.id] ? "fill-red-500 text-red-500" : ""}`}
                      />
                    </button>
                  </Link>

                  <div className="p-2.5 flex flex-col flex-1 justify-between gap-2">
                    <Link href={`/listings/${item.id}`} className="space-y-0.5 block">
                      <h3 className="font-display font-bold text-xs text-gray-900 line-clamp-1">
                        {item.title}
                      </h3>
                      <div className="font-display font-black text-xs text-[#0C4E33]">
                        {formatCurrency(item.price)}
                        {item.unitOfMeasure ? (
                          <span className="text-[9.5px] font-semibold text-gray-400">
                            {" "}/ {item.unitOfMeasure}
                          </span>
                        ) : null}
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-gray-500 pt-0.5">
                        <span className="flex items-center gap-0.5 truncate max-w-[110px]">
                          <MapPin className="w-2.5 h-2.5 text-gray-400 shrink-0" />
                          <span className="truncate">
                            {item.city}
                            {item.state ? `, ${item.state}` : ""}
                          </span>
                        </span>
                      </div>
                    </Link>

                    <button
                      type="button"
                      onClick={() => onEnquire(item)}
                      className="w-full py-1 px-2 rounded-full bg-[#EAF5E5] hover:bg-[#dcefd5] text-[#0C4E33] border border-[#CCE8C4] text-[11px] font-bold flex items-center justify-center gap-1 shadow-2xs"
                    >
                      <MessageSquare className="w-3 h-3" />
                      <span>Enquire Now</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>

      {/* ========================================================
          5. ARE YOU A SELLER? BANNER (Mobile Design)
         ======================================================== */}
      <div className="px-4 pt-4">
        <Link
          href="/auth/register?role=SELLER"
          className="bg-gradient-to-r from-[#0C4E33] to-[#126840] rounded-2xl p-3.5 text-white flex items-center justify-between gap-2 shadow-sm"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#98E628] text-[#0C4E33] flex items-center justify-center flex-shrink-0">
              <Store className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <h3 className="font-display font-bold text-xs text-white">
                Are You a Seller?
              </h3>
              <p className="text-[10px] text-white/80 leading-snug">
                List your products, get enquiries and grow your business.
              </p>
            </div>
          </div>

          <div className="px-3 py-1.5 rounded-full bg-[#B5F456] text-[#07351F] font-bold text-[11px] flex items-center gap-1 flex-shrink-0 shadow-xs">
            <span>Join as Seller</span>
            <ArrowRight className="w-3 h-3 stroke-[2.5]" />
          </div>
        </Link>
      </div>

    </div>
  );
}
