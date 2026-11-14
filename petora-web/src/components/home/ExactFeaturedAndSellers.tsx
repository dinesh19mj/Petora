"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  Heart, 
  MapPin, 
  Star, 
  MessageSquare, 
  ArrowRight, 
  Award,
  ShieldCheck
} from "lucide-react";
import { BottomRightLeaves } from "@/components/common/LeafDecorations";

interface ExactFeaturedAndSellersProps {
  onEnquire: (listing: {
    id: string;
    title: string;
    price: string;
    city: string;
    sellerBusinessName: string;
    images: string[];
  }) => void;
}

interface ExactListingCard {
  id: string;
  category: string;
  categoryBadge: string;
  badgeIcon: string;
  title: string;
  price: string;
  location: string;
  rating: number;
  reviews: number;
  image: string;
}

const FEATURED_CARDS: ExactListingCard[] = [
  {
    id: "card-1",
    category: "PETS",
    categoryBadge: "Pets",
    badgeIcon: "🐾",
    title: "Golden Retriever Puppies",
    price: "₹28,000",
    location: "Bengaluru, KA",
    rating: 4.9,
    reviews: 126,
    image: "/showcase/golden.jpg",
  },
  {
    id: "card-2",
    category: "BIRDS",
    categoryBadge: "Birds",
    badgeIcon: "🦜",
    title: "Blue & Yellow Macaw",
    price: "₹85,000",
    location: "Chennai, TN",
    rating: 4.8,
    reviews: 64,
    image: "/showcase/macaw.jpg",
  },
  {
    id: "card-3",
    category: "AQUATICS",
    categoryBadge: "Aquatics",
    badgeIcon: "🐠",
    title: "Clownfish (Pair)",
    price: "₹3,200",
    location: "Kochi, KL",
    rating: 4.7,
    reviews: 98,
    image: "/showcase/clownfish.jpg",
  },
  {
    id: "card-4",
    category: "PLANTS",
    categoryBadge: "Plants",
    badgeIcon: "🌿",
    title: "Lotus – Pink (Live Plant)",
    price: "₹450",
    location: "Pune, MH",
    rating: 4.9,
    reviews: 210,
    image: "/showcase/lotus.jpg",
  },
];

export default function ExactFeaturedAndSellers({ onEnquire }: ExactFeaturedAndSellersProps) {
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
    { id: "EQUIPMENT", label: "Equipment" },
  ];

  const filteredCards = activeTab === "FOR_YOU" 
    ? FEATURED_CARDS 
    : FEATURED_CARDS.filter((c) => c.category === activeTab);

  return (
    <section className="relative w-full py-6 pb-16">
      
      {/* Decorative Botanical Leaf in bottom-right corner matching design */}
      <BottomRightLeaves />

      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          
          {/* ========================================================
              LEFT COLUMN: Featured Listings (9 cols)
             ======================================================== */}
          <div className="lg:col-span-9 flex flex-col justify-between">
            
            {/* Header & Category Filters */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-5 gap-3 border-b border-gray-200/70 mb-5">
              
              <div className="flex items-center gap-4 flex-wrap">
                <h2 className="font-display font-bold text-2xl text-gray-900 tracking-tight">
                  Featured Listings
                </h2>

                {/* Filter Tabs */}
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

              {/* View All Listings Link */}
              <Link
                href="/explore"
                className="text-xs font-bold text-gray-700 hover:text-[#0C4E33] flex items-center gap-1 group flex-shrink-0"
              >
                <span>View All Listings</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>

            {/* 4 Featured Product Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {filteredCards.map((card) => {
                const isFav = Boolean(favorites[card.id]);

                return (
                  <div
                    key={card.id}
                    className="bg-white rounded-2xl border border-gray-200/80 shadow-2xs hover:shadow-md transition-all duration-300 flex flex-col overflow-hidden group"
                  >
                    {/* Media Container */}
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-50">
                      <img
                        src={card.image}
                        alt={card.title}
                        className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-500 ease-out"
                      />

                      {/* Top Left Category Badge */}
                      <div className="absolute top-2.5 left-2.5 z-10">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/95 backdrop-blur-xs text-gray-800 text-[10px] font-bold shadow-2xs">
                          <span>{card.badgeIcon}</span>
                          <span>{card.categoryBadge}</span>
                        </span>
                      </div>

                      {/* Favorite Heart Button */}
                      <button
                        type="button"
                        onClick={(e) => toggleFavorite(card.id, e)}
                        className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white/80 hover:bg-white text-gray-700 flex items-center justify-center transition-all shadow-2xs z-10"
                        aria-label="Save to favorites"
                      >
                        <Heart className={`w-3.5 h-3.5 ${isFav ? "fill-red-500 text-red-500" : "text-gray-600"}`} />
                      </button>
                    </div>

                    {/* Card Content Details */}
                    <div className="p-3.5 flex flex-col flex-1 justify-between gap-3">
                      
                      <div className="space-y-1">
                        <h3 className="font-display font-bold text-sm text-gray-900 leading-snug line-clamp-1 group-hover:text-[#0C4E33] transition-colors">
                          {card.title}
                        </h3>

                        {/* Price */}
                        <div className="font-display font-black text-sm text-[#0C4E33]">
                          {card.price}
                        </div>

                        {/* Location & Rating */}
                        <div className="flex items-center justify-between text-[11px] text-gray-500 pt-0.5">
                          <span className="flex items-center gap-1 truncate max-w-[110px]">
                            <MapPin className="w-3 h-3 text-gray-400 flex-shrink-0" />
                            <span>{card.location}</span>
                          </span>

                          <span className="flex items-center gap-0.5 font-semibold text-gray-700 flex-shrink-0">
                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                            <span>{card.rating}</span>
                            <span className="text-gray-400 font-normal">({card.reviews})</span>
                          </span>
                        </div>
                      </div>

                      {/* Enquire Now Button */}
                      <button
                        type="button"
                        onClick={() => onEnquire({
                          id: card.id,
                          title: card.title,
                          price: card.price,
                          city: card.location,
                          sellerBusinessName: "Verified Breeder Partner",
                          images: [card.image]
                        })}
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

          </div>

          {/* ========================================================
              RIGHT COLUMN: Trusted Sellers Card (3 cols)
             ======================================================== */}
          <div className="lg:col-span-3">
            <div className="bg-gradient-to-b from-[#0F472B] to-[#0A3821] rounded-[28px] p-6 text-white flex flex-col justify-between shadow-[0_12px_35px_-10px_rgba(15,71,43,0.3)] relative overflow-hidden h-full min-h-[360px]">
              
              {/* Subtle inner ambient ring */}
              <div className="absolute top-0 right-0 w-40 h-40 bg-white/[0.03] rounded-full blur-2xl pointer-events-none" />

              <div>
                {/* Certificate Ribbon Icon */}
                <div className="w-8 h-8 rounded-full bg-[#1A5B3A] text-[#75BA15] flex items-center justify-center mb-3">
                  <Award className="w-5 h-5 stroke-[2.2]" />
                </div>

                <h3 className="font-display font-bold text-lg text-white">
                  Trusted Sellers
                </h3>
                <p className="text-xs text-white/70 mt-0.5">
                  Verified, rated and ready to connect
                </p>

                {/* 3 Vertically Stacked Trusted Seller Cards */}
                <div className="space-y-2.5 pt-4 pb-2">
                  
                  {/* Seller 1: AquaRealm */}
                  <Link
                    href="/explore?category=AQUATICS"
                    className="p-2.5 rounded-2xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/12 backdrop-blur-md flex items-center justify-between gap-3 group transition-all"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-white text-[#04A3E7] flex items-center justify-center shadow-xs flex-shrink-0 group-hover:scale-105 transition-transform p-1.5">
                        <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                          <path d="M12 5C7.5 5 3.8 8.2 2 12c1.8 3.8 5.5 7 10 7 2.3 0 4.4-.8 6-2.2l3 2.2v-4.5l1-2.5-1-2.5V5l-3 2.2C16.4 5.8 14.3 5 12 5zm-3 8c-.8 0-1.5-.7-1.5-1.5S8.2 10 9 10s1.5.7 1.5 1.5S9.8 13 9 13z" />
                        </svg>
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[13px] font-bold text-white truncate">AquaRealm</span>
                          <ShieldCheck className="w-3.5 h-3.5 text-[#B5F456] flex-shrink-0" />
                        </div>
                        <div className="text-[10.5px] text-white/65 truncate">
                          Ornamental Fish &amp; Corals
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0 px-2 py-0.5 rounded-full bg-black/20 text-white text-[11px] font-bold">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      <span>4.9</span>
                    </div>
                  </Link>

                  {/* Seller 2: PetNest */}
                  <Link
                    href="/explore?category=PETS"
                    className="p-2.5 rounded-2xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/12 backdrop-blur-md flex items-center justify-between gap-3 group transition-all"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-white text-[#FF8A00] flex items-center justify-center shadow-xs flex-shrink-0 group-hover:scale-105 transition-transform p-1.5">
                        <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                          <path d="M12 14c-1.9 0-3.6 1.45-3.6 3.4 0 1.7 1.45 3.1 3.6 3.1s3.6-1.4 3.6-3.1c0-1.95-1.7-3.4-3.6-3.4z" />
                          <ellipse cx="6.4" cy="12.2" rx="2" ry="2.5" transform="rotate(-15 6.4 12.2)" />
                          <ellipse cx="17.6" cy="12.2" rx="2" ry="2.5" transform="rotate(15 17.6 12.2)" />
                          <ellipse cx="9.2" cy="7.8" rx="2.1" ry="2.7" transform="rotate(-6 9.2 7.8)" />
                          <ellipse cx="14.8" cy="7.8" rx="2.1" ry="2.7" transform="rotate(6 14.8 7.8)" />
                        </svg>
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[13px] font-bold text-white truncate">PetNest</span>
                          <ShieldCheck className="w-3.5 h-3.5 text-[#B5F456] flex-shrink-0" />
                        </div>
                        <div className="text-[10.5px] text-white/65 truncate">
                          Pedigree Puppies &amp; Kittens
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0 px-2 py-0.5 rounded-full bg-black/20 text-white text-[11px] font-bold">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      <span>4.8</span>
                    </div>
                  </Link>

                  {/* Seller 3: GreenLife */}
                  <Link
                    href="/explore?category=PLANTS"
                    className="p-2.5 rounded-2xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/12 backdrop-blur-md flex items-center justify-between gap-3 group transition-all"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-white text-[#54AC68] flex items-center justify-center shadow-xs flex-shrink-0 group-hover:scale-105 transition-transform p-1.5">
                        <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                          <path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66l.95-2.3c.48.17.98.3 1.34.3C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75C7 8 17 8 17 8z" />
                        </svg>
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[13px] font-bold text-white truncate">GreenLife</span>
                          <ShieldCheck className="w-3.5 h-3.5 text-[#B5F456] flex-shrink-0" />
                        </div>
                        <div className="text-[10.5px] text-white/65 truncate">
                          Aquatic Plants &amp; Rare Bonsai
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0 px-2 py-0.5 rounded-full bg-black/20 text-white text-[11px] font-bold">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      <span>4.9</span>
                    </div>
                  </Link>

                </div>
              </div>

              {/* Bottom Action Button */}
              <div className="pt-3 border-t border-white/10">
                <Link
                  href="/seller/dashboard"
                  className="w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-xs group"
                >
                  <span>Explore All Sellers</span>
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
