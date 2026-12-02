"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Heart,
  MapPin,
  MessageSquare,
  ArrowRight,
  Award,
  ShieldCheck,
  Store
} from "lucide-react";
import { BottomRightLeaves } from "@/components/common/LeafDecorations";
import { Listing } from "@/types";
import { formatCurrency } from "@/lib/utils";

interface ExactFeaturedAndSellersProps {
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

export default function ExactFeaturedAndSellers({
  listings,
  isLoading,
  onEnquire,
}: ExactFeaturedAndSellersProps) {
  const [activeTab, setActiveTab] = useState("FOR_YOU");
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setFavorites((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const tabs = [
    { id: "FOR_YOU", label: "For You" },
    { id: "PETS", label: "Pets" },
    { id: "BIRDS", label: "Birds" },
    { id: "AQUATICS", label: "Aquatics" },
    { id: "PLANTS", label: "Plants" },
    { id: "FOOD_ACCESSORIES", label: "Supplies" },
  ];

  const filteredCards = useMemo(() => {
    const list =
      activeTab === "FOR_YOU"
        ? listings
        : listings.filter((c) => c.category === activeTab);
    return list.slice(0, 8);
  }, [listings, activeTab]);

  // Dynamically derive top active sellers from live listings
  const dynamicSellers = useMemo(() => {
    const map = new Map<
      string,
      { name: string; city: string; category: string; count: number }
    >();
    listings.forEach((l) => {
      const name = l.sellerBusinessName || "Verified Petora Seller";
      const existing = map.get(name);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(name, {
          name,
          city: l.city || "India",
          category: l.category,
          count: 1,
        });
      }
    });
    return Array.from(map.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 4);
  }, [listings]);

  return (
    <section className="relative w-full py-6 pb-16">
      <BottomRightLeaves />

      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">

          {/* ========================================================
              LEFT COLUMN: Live Featured Listings (9 cols)
             ======================================================== */}
          <div className="lg:col-span-9 flex flex-col justify-between">
            {/* Header & Category Filters */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-5 gap-3 border-b border-gray-200/70 mb-5">
              <div className="flex items-center gap-4 flex-wrap">
                <h2 className="font-display font-bold text-2xl text-gray-900 tracking-tight">
                  Featured Listings
                </h2>

                <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-1">
                  {tabs.map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                          isActive
                            ? "bg-[#54AC68] text-white shadow-2xs"
                            : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <Link
                href="/explore"
                className="text-xs font-bold text-gray-700 hover:text-[#0C4E33] flex items-center gap-1 group flex-shrink-0"
              >
                <span>View All Listings</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>

            {/* Dynamic Product Cards Grid */}
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="h-72 rounded-2xl bg-white border border-gray-200/80 animate-pulse"
                  />
                ))}
              </div>
            ) : filteredCards.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-200/80 p-10 text-center space-y-2">
                <div className="font-display font-bold text-base text-gray-900">
                  No active listings in this category yet
                </div>
                <p className="text-xs text-gray-500">
                  Publish a listing or switch categories to browse live Petora offerings.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {filteredCards.map((card) => {
                  const isFav = Boolean(favorites[card.id]);
                  const badge = CATEGORY_BADGE_MAP[card.category] || {
                    label: card.category,
                    icon: "✨",
                  };
                  const coverImg = card.images?.[0] || "/showcase/golden.jpg";

                  return (
                    <div
                      key={card.id}
                      className="bg-white rounded-2xl border border-gray-200/80 shadow-2xs hover:shadow-md transition-all duration-300 flex flex-col overflow-hidden group"
                    >
                      <Link
                        href={`/listings/${card.id}`}
                        className="relative aspect-[4/3] w-full overflow-hidden bg-gray-50 block"
                      >
                        <img
                          src={coverImg}
                          alt={card.title}
                          className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-500 ease-out"
                        />

                        <div className="absolute top-2.5 left-2.5 z-10">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/95 backdrop-blur-xs text-gray-800 text-[10px] font-bold shadow-2xs">
                            <span>{badge.icon}</span>
                            <span>{badge.label}</span>
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => toggleFavorite(card.id, e)}
                          className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white/80 hover:bg-white text-gray-700 flex items-center justify-center transition-all shadow-2xs z-10"
                          aria-label="Save to favorites"
                        >
                          <Heart
                            className={`w-3.5 h-3.5 ${
                              isFav ? "fill-red-500 text-red-500" : "text-gray-600"
                            }`}
                          />
                        </button>
                      </Link>

                      <div className="p-3.5 flex flex-col flex-1 justify-between gap-3">
                        <Link href={`/listings/${card.id}`} className="space-y-1 block">
                          <h3 className="font-display font-bold text-sm text-gray-900 leading-snug line-clamp-1 group-hover:text-[#0C4E33] transition-colors">
                            {card.title}
                          </h3>

                          <div className="font-display font-black text-sm text-[#0C4E33]">
                            {formatCurrency(card.price)}
                            {card.unitOfMeasure ? (
                              <span className="text-[11px] font-semibold text-gray-400">
                                {" "}/ {card.unitOfMeasure}
                              </span>
                            ) : null}
                          </div>

                          <div className="flex items-center justify-between text-[11px] text-gray-500 pt-0.5">
                            <span className="flex items-center gap-1 truncate">
                              <MapPin className="w-3 h-3 text-gray-400 flex-shrink-0" />
                              <span className="truncate">
                                {card.city}
                                {card.state ? `, ${card.state}` : ""}
                              </span>
                            </span>
                          </div>
                        </Link>

                        <button
                          type="button"
                          onClick={() => onEnquire(card)}
                          className="w-full py-1.5 px-3 rounded-full bg-[#F2F8F0] hover:bg-[#E5F2E1] text-[#0C4E33] border border-[#D5EAC4] text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-2xs hover:shadow-xs cursor-pointer"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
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
              RIGHT COLUMN: Dynamic Trusted Sellers Card (3 cols)
             ======================================================== */}
          <div className="lg:col-span-3">
            <div className="bg-gradient-to-b from-[#0F472B] to-[#0A3821] rounded-[28px] p-6 text-white flex flex-col justify-between shadow-[0_12px_35px_-10px_rgba(15,71,43,0.3)] relative overflow-hidden h-full min-h-[360px]">
              <div className="absolute top-0 right-0 w-40 h-40 bg-white/[0.03] rounded-full blur-2xl pointer-events-none" />

              <div>
                <div className="w-8 h-8 rounded-full bg-[#1A5B3A] text-[#75BA15] flex items-center justify-center mb-3">
                  <Award className="w-5 h-5 stroke-[2.2]" />
                </div>

                <h3 className="font-display font-bold text-lg text-white">
                  Trusted Sellers
                </h3>
                <p className="text-xs text-white/70 mt-0.5">
                  Verified storefronts active on Petora
                </p>

                <div className="space-y-2.5 pt-4 pb-2">
                  {dynamicSellers.length === 0 ? (
                    <div className="p-4 rounded-2xl bg-white/[0.06] border border-white/10 text-xs text-white/75 text-center">
                      Active sellers will appear here as listings go live.
                    </div>
                  ) : (
                    dynamicSellers.map((seller) => (
                      <Link
                        key={seller.name}
                        href={`/explore?category=${seller.category}`}
                        className="p-2.5 rounded-2xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/12 backdrop-blur-md flex items-center justify-between gap-3 group transition-all"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-white text-[#0C4E33] flex items-center justify-center shadow-xs flex-shrink-0 group-hover:scale-105 transition-transform">
                            <Store className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-[13px] font-bold text-white truncate">
                                {seller.name}
                              </span>
                              <ShieldCheck className="w-3.5 h-3.5 text-[#B5F456] flex-shrink-0" />
                            </div>
                            <div className="text-[10.5px] text-white/65 truncate">
                              {seller.city} • {seller.count}{" "}
                              {seller.count === 1 ? "listing" : "listings"}
                            </div>
                          </div>
                        </div>
                      </Link>
                    ))
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-white/10">
                <Link
                  href="/explore"
                  className="w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-xs group"
                >
                  <span>Explore Marketplace</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#B5F456] group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
