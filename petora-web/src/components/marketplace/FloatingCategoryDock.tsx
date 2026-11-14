"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, MapPin, ArrowRight, ArrowUpRight, SlidersHorizontal, Sparkles } from "lucide-react";

interface CategoryDockItem {
  id: string;
  title: string;
  subtitle: string;
  tag?: string;
  href: string;
  accentHex: string;
  iconBgDefault: string;
  iconBgHover: string;
  iconColorDefault: string;
  iconColorHover: string;
  hoverCardBg: string;
  glowColor: string;
  bottomBarColor: string;
  icon: (props: { className?: string }) => React.ReactNode;
}

const CATEGORIES: CategoryDockItem[] = [
  {
    id: "pets",
    title: "Pets",
    subtitle: "Dogs, Cats & Small Pets",
    tag: "Verified",
    href: "/explore?category=PETS",
    accentHex: "#0B5D3B",
    iconBgDefault: "bg-gradient-to-br from-[#EBF7F0] to-[#D9F2E2]",
    iconBgHover: "group-hover:from-[#0B5D3B] group-hover:to-[#157F52]",
    iconColorDefault: "text-[#0B5D3B]",
    iconColorHover: "group-hover:text-white",
    hoverCardBg: "hover:bg-[#F2FAF4]/80",
    glowColor: "group-hover:shadow-[0_10px_24px_-4px_rgba(11,93,59,0.32)]",
    bottomBarColor: "bg-[#0B5D3B]",
    icon: ({ className = "w-7 h-7" }) => (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M12 14c-1.9 0-3.6 1.45-3.6 3.4 0 1.7 1.45 3.1 3.6 3.1s3.6-1.4 3.6-3.1c0-1.95-1.7-3.4-3.6-3.4z" />
        <ellipse cx="6.4" cy="12.2" rx="2.1" ry="2.6" transform="rotate(-15 6.4 12.2)" />
        <ellipse cx="17.6" cy="12.2" rx="2.1" ry="2.6" transform="rotate(15 17.6 12.2)" />
        <ellipse cx="9.2" cy="7.8" rx="2.2" ry="2.8" transform="rotate(-6 9.2 7.8)" />
        <ellipse cx="14.8" cy="7.8" rx="2.2" ry="2.8" transform="rotate(6 14.8 7.8)" />
      </svg>
    ),
  },
  {
    id: "aquatics",
    title: "Aquatics",
    subtitle: "Fish, Corals & Tanks",
    tag: "Live Stock",
    href: "/explore?category=AQUATICS",
    accentHex: "#04A3E7",
    iconBgDefault: "bg-gradient-to-br from-[#E5F6FD] to-[#CEF0FC]",
    iconBgHover: "group-hover:from-[#04A3E7] group-hover:to-[#0284C7]",
    iconColorDefault: "text-[#04A3E7]",
    iconColorHover: "group-hover:text-white",
    hoverCardBg: "hover:bg-[#EBF7FD]/80",
    glowColor: "group-hover:shadow-[0_10px_24px_-4px_rgba(4,163,231,0.36)]",
    bottomBarColor: "bg-[#04A3E7]",
    icon: ({ className = "w-7 h-7" }) => (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M12.5 4.5C7.2 4.5 3.2 8.3 1.5 12c1.7 3.7 5.7 7.5 11 7.5c2.6 0 4.9-.9 6.8-2.4l3.2 2.4v-4.8l1-2.7l-1-2.7V4.5l-3.2 2.4c-1.9-1.5-4.2-2.4-6.8-2.4zM9 13.2c-.8 0-1.5-.7-1.5-1.5s.7-1.5 1.5-1.5s1.5.7 1.5 1.5s-.7 1.5-1.5 1.5z" />
        <path d="M14 8.5c1.8 1.1 2.8 2.3 2.8 3.5s-1 2.4-2.8 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />
        <circle cx="9" cy="11.7" r="0.6" fill="white" />
      </svg>
    ),
  },
  {
    id: "plants",
    title: "Plants",
    subtitle: "Aquatic & Exotic Flora",
    tag: "Fresh",
    href: "/explore?category=PLANTS",
    accentHex: "#54AC68",
    iconBgDefault: "bg-gradient-to-br from-[#EDF8F0] to-[#DBF2E1]",
    iconBgHover: "group-hover:from-[#54AC68] group-hover:to-[#388E4E]",
    iconColorDefault: "text-[#54AC68]",
    iconColorHover: "group-hover:text-white",
    hoverCardBg: "hover:bg-[#EFF9F2]/80",
    glowColor: "group-hover:shadow-[0_10px_24px_-4px_rgba(84,172,104,0.34)]",
    bottomBarColor: "bg-[#54AC68]",
    icon: ({ className = "w-7 h-7" }) => (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M18.8 3.2C18.8 3.2 11 4.5 6.5 9c-3.8 3.8-3.3 9.4-3.3 9.4s5.8.5 9.6-3.3c4.5-4.5 6-11.9 6-11.9z" />
        <path d="M3.2 18.4c3.5-3.5 8-5.5 12.8-6.4" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" opacity="0.75" />
        <path d="M13.5 13.5c-2.4 3.2-3.8 6.5-4.5 8.5c2.4-.6 5.8-2.2 7.8-4.8c.8-1 1.4-2.1 1.8-3.2c-1.8.3-3.6.1-5.1-.5z" opacity="0.9" />
      </svg>
    ),
  },
  {
    id: "pet-products",
    title: "Pet Products",
    subtitle: "Feed, Supplies & Cages",
    tag: "Supplies",
    href: "/explore?category=FOOD_ACCESSORIES",
    accentHex: "#FF8A00",
    iconBgDefault: "bg-gradient-to-br from-[#FFF4E5] to-[#FFE6C7]",
    iconBgHover: "group-hover:from-[#FF8A00] group-hover:to-[#E57500]",
    iconColorDefault: "text-[#FF8A00]",
    iconColorHover: "group-hover:text-white",
    hoverCardBg: "hover:bg-[#FFF8F0]/80",
    glowColor: "group-hover:shadow-[0_10px_24px_-4px_rgba(255,138,0,0.36)]",
    bottomBarColor: "bg-[#FF8A00]",
    icon: ({ className = "w-7 h-7" }) => (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M4 10h16l-1.8 10.5a2 2 0 0 1-2 1.5H7.8a2 2 0 0 1-2-1.5L4 10z" fill="currentColor" fillOpacity="0.16" />
        <path d="M9 10V6.5a3 3 0 0 1 6 0V10" />
        <path d="M12 13.5c-.7-.8-1.8-.8-2.3 0c-.6.8-.4 1.8.3 2.5l2 2l2-2c.7-.7.9-1.7.3-2.5c-.5-.8-1.6-.8-2.3 0z" fill="currentColor" strokeWidth="1" />
      </svg>
    ),
  },
  {
    id: "pet-care",
    title: "Pet Care",
    subtitle: "Health, Grooming & Vets",
    tag: "Care Hub",
    href: "/explore?category=PETS&care=true",
    accentHex: "#FF4D8D",
    iconBgDefault: "bg-gradient-to-br from-[#FEEFF4] to-[#FDDCE7]",
    iconBgHover: "group-hover:from-[#FF4D8D] group-hover:to-[#E0266B]",
    iconColorDefault: "text-[#FF4D8D]",
    iconColorHover: "group-hover:text-white",
    hoverCardBg: "hover:bg-[#FFF1F6]/80",
    glowColor: "group-hover:shadow-[0_10px_24px_-4px_rgba(255,77,141,0.36)]",
    bottomBarColor: "bg-[#FF4D8D]",
    icon: ({ className = "w-7 h-7" }) => (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M12 12.8c-1.8 0-3.4 1.4-3.4 3.3c0 1.6 1.4 2.8 3.4 2.8s3.4-1.2 3.4-2.8c0-1.9-1.6-3.3-3.4-3.3zm-1 2.2h2v1.1h1.1v1.4h-1.1v1.1h-2v-1.1h-1.1v-1.4h1.1v-1.1z" />
        <ellipse cx="6.8" cy="11.5" rx="1.8" ry="2.2" transform="rotate(-15 6.8 11.5)" />
        <ellipse cx="17.2" cy="11.5" rx="1.8" ry="2.2" transform="rotate(15 17.2 11.5)" />
        <ellipse cx="9.2" cy="7.2" rx="1.9" ry="2.4" transform="rotate(-6 9.2 7.2)" />
        <ellipse cx="14.8" cy="7.2" rx="1.9" ry="2.4" transform="rotate(6 14.8 7.2)" />
      </svg>
    ),
  },
  {
    id: "all-categories",
    title: "All Categories",
    subtitle: "50+ Marketplace Hubs",
    tag: "Explore",
    href: "/categories",
    accentHex: "#0B5D3B",
    iconBgDefault: "bg-gradient-to-br from-[#F1F6F3] to-[#E3EDE6]",
    iconBgHover: "group-hover:from-[#0B5D3B] group-hover:to-[#042B1A]",
    iconColorDefault: "text-[#0B5D3B]",
    iconColorHover: "group-hover:text-[#A5D614]",
    hoverCardBg: "hover:bg-[#F4F8F5]/80",
    glowColor: "group-hover:shadow-[0_10px_24px_-4px_rgba(11,93,59,0.38)]",
    bottomBarColor: "bg-[#0B5D3B]",
    icon: ({ className = "w-7 h-7" }) => (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
        <rect x="3" y="3" width="7.5" height="7.5" rx="2.5" />
        <rect x="13.5" y="3" width="7.5" height="7.5" rx="2.5" />
        <rect x="3" y="13.5" width="7.5" height="7.5" rx="2.5" />
        <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2.5" />
      </svg>
    ),
  },
];

export default function FloatingCategoryDock() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCity, setSelectedCity] = useState("ALL");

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
    <div className="relative z-30 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20 sm:-mt-24 md:-mt-28 pb-10">
      
      {/* Outer Floating Glass Island */}
      <div className="relative bg-white/95 backdrop-blur-2xl rounded-3xl sm:rounded-[36px] shadow-[0_24px_70px_-15px_rgba(11,93,59,0.16),0_10px_30px_-5px_rgba(0,0,0,0.04)] border border-white/90 ring-1 ring-black/[0.04] p-4 sm:p-6 lg:p-7 space-y-5 transition-all">
        
        {/* Subtle Ambient Background Highlight Accent Glow */}
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-3/4 h-12 bg-gradient-to-r from-[#A5D614]/20 via-[#04A3E7]/20 to-[#FF4D8D]/20 blur-2xl pointer-events-none -z-10 rounded-full" />

        {/* 1. Integrated Search & Quick Filter Console */}
        <form
          onSubmit={handleSearch}
          className="relative bg-gray-50/90 rounded-2xl sm:rounded-full p-2 sm:p-2.5 border border-gray-200/70 shadow-xs flex flex-col sm:flex-row items-center gap-2"
        >
          {/* Search Input Field */}
          <div className="flex items-center gap-3 flex-1 w-full px-3 py-1">
            <Search className="w-5 h-5 text-gray-400 flex-shrink-0" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search pets, fish, plants, products or sellers..."
              className="w-full bg-transparent text-gray-900 placeholder-gray-400 text-sm sm:text-base font-medium focus:outline-hidden"
            />
          </div>

          {/* City Filter Dropdown */}
          <div className="flex items-center gap-2 border-t sm:border-t-0 sm:border-l border-gray-200 w-full sm:w-auto px-3 py-1">
            <MapPin className="w-4 h-4 text-petora-primary flex-shrink-0" />
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="bg-transparent text-xs sm:text-sm font-semibold text-gray-700 focus:outline-hidden cursor-pointer"
            >
              <option value="ALL">All India</option>
              <option value="Bangalore">Bangalore</option>
              <option value="Chennai">Chennai</option>
              <option value="Mumbai">Mumbai</option>
              <option value="Delhi">Delhi NCR</option>
              <option value="Hyderabad">Hyderabad</option>
              <option value="Kolkata">Kolkata</option>
              <option value="Pune">Pune</option>
            </select>
          </div>

          {/* Filter Sliders Button */}
          <button
            type="button"
            onClick={() => router.push("/explore")}
            className="hidden md:flex items-center justify-center w-10 h-10 rounded-full bg-white hover:bg-gray-100 text-gray-700 transition-colors shadow-xs border border-gray-200"
            title="Open Advanced Filters"
            aria-label="Advanced Filters"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>

          {/* Explore Listings CTA Submit Button */}
          <button
            type="submit"
            className="w-full sm:w-auto px-6 py-3 rounded-xl sm:rounded-full bg-petora-primary hover:bg-petora-forest-dark text-white font-display font-bold text-sm tracking-wide transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 flex-shrink-0 group"
          >
            <span>Explore Listings</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </form>

        {/* Popular Trending Tags Strip */}
        <div className="flex items-center justify-between flex-wrap gap-2 pt-0.5 px-1 text-xs">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-semibold text-gray-500 text-[11px] uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-petora-highlight" />
              Popular:
            </span>
            {[
              "Golden Retriever",
              "Discus Fish",
              "Cockatiel",
              "Monstera Albo",
              "Planted Aquarium",
            ].map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => handleQuickTag(tag)}
                className="px-2.5 py-1 rounded-full bg-gray-100/80 hover:bg-emerald-50 text-gray-600 hover:text-petora-primary font-medium text-[11px] transition-colors"
              >
                {tag}
              </button>
            ))}
          </div>

          <Link
            href="/explore"
            className="text-[11px] font-bold text-petora-primary hover:text-petora-secondary flex items-center gap-0.5 ml-auto"
          >
            <span>Advanced Search</span>
            <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>

        {/* Subtle Horizontal Divider */}
        <div className="h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent" />

        {/* 2. Categories Grid (3 cols on mobile, 6 cols on sm/desktop) */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-3.5 lg:gap-4">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              href={cat.href}
              className={`group relative flex flex-col items-center justify-between p-3 sm:p-4 rounded-2xl sm:rounded-[24px] ${cat.hoverCardBg} transition-all duration-300 ease-out cursor-pointer overflow-hidden border border-transparent hover:border-black/[0.04] hover:-translate-y-1.5`}
              aria-label={`Explore ${cat.title}`}
            >
              {/* Top Micro-Tag / Badge on Desktop Hover */}
              <div className="w-full flex items-center justify-end h-4 mb-1">
                {cat.tag && (
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-white/90 shadow-2xs text-gray-700 hidden lg:inline-flex items-center gap-0.5">
                    {cat.tag}
                    <ArrowUpRight className="w-2.5 h-2.5 text-gray-500" />
                  </span>
                )}
              </div>

              {/* Glowing Gradient Icon Container */}
              <div
                className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl sm:rounded-[20px] ${cat.iconBgDefault} ${cat.iconBgHover} ${cat.iconColorDefault} ${cat.iconColorHover} ${cat.glowColor} flex items-center justify-center transition-all duration-300 ease-out transform group-hover:scale-108 group-hover:rotate-1 shadow-xs`}
              >
                <div className="absolute inset-0 rounded-2xl sm:rounded-[20px] bg-gradient-to-t from-black/5 to-white/40 pointer-events-none" />
                {cat.icon({ className: "w-7 h-7 sm:w-8 sm:h-8 transition-transform duration-300 group-hover:scale-105" })}
              </div>

              {/* Category Title & Descriptive Micro-Subtitle */}
              <div className="text-center mt-3 w-full">
                <span className="block font-display font-bold text-sm sm:text-[15px] text-gray-900 group-hover:text-black tracking-tight transition-colors">
                  {cat.title}
                </span>
                <span className="text-[11px] sm:text-xs font-medium text-gray-400 group-hover:text-gray-600 transition-colors hidden sm:block mt-0.5 line-clamp-1">
                  {cat.subtitle}
                </span>
              </div>

              {/* Interactive Bottom Color Indicator Bar */}
              <div className="w-full flex justify-center mt-2.5 sm:mt-3 h-1">
                <div
                  className={`w-0 group-hover:w-8 sm:group-hover:w-10 h-1 rounded-full ${cat.bottomBarColor} transition-all duration-300 ease-out`}
                />
              </div>

            </Link>
          ))}
        </div>

      </div>
    </div>
  );
}
