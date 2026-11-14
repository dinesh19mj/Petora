"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  MapPin,
  ArrowRight,
  Heart,
  Star,
  MessageSquare,
  Store,
  Layers,
  Truck,
  PawPrint,
  Bird,
  Fish,
  Sprout,
  Bone,
  Wrench,
  Compass,
  Waves,
  Sparkles,
  Dog,
  Feather,
  FishSymbol,
  Leaf
} from "lucide-react";

interface MobileHomeViewProps {
  onEnquire: (listing: {
    id: string;
    title: string;
    price: string;
    city: string;
    sellerBusinessName: string;
    images: string[];
  }) => void;
}

export default function MobileHomeView({ onEnquire }: MobileHomeViewProps) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCity, setSelectedCity] = useState("All India");
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});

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
    <div className="lg:hidden w-full bg-[#F6F8F2] min-h-screen pb-5 text-gray-900">

      {/* ========================================================
          1. MOBILE HERO CARD (Layout with Image Container + Pets, Aquatic Plants, Fish, Birds)
         ======================================================== */}
      <div className="bg-gradient-to-b from-[#07351F] via-[#0C4E33] to-[#126840] text-white pt-4 pb-10 px-4 rounded-b-[36px] shadow-[0_12px_30px_rgba(7,53,31,0.25)] relative overflow-hidden">

        {/* Top Section: Text Content on Left + Rectangular Image Container on Right */}
        <div className="flex items-center justify-between gap-3 mb-3.5">

          {/* Left Text */}
          <div className="flex-1 min-w-0 space-y-1.5 z-10 pr-1">
            {/* Live / Verified Badge */}
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-black/30 border border-[#B5F456]/40 text-[9.5px] font-extrabold uppercase text-[#B5F456] shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-[#B5F456] animate-pulse" />
              <span>Verified Market</span>
            </div>

            {/* 2-Line Impact Headline */}
            <h1 className="font-display text-[18px] sm:text-[20px] font-black text-white leading-[1.15] tracking-tight uppercase">
              Discover Today.<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#B5F456] to-[#8EE014]">
                Love Tomorrow.
              </span>
            </h1>

            {/* Short 2-Line Subtitle */}
            <p className="text-[10.5px] text-white/80 leading-snug font-medium line-clamp-2">
              Verified breeders, aquarists &amp; nurseries across India.
            </p>
          </div>

          {/* Right Visual: Rectangular Visual Showcase (No Live Stock Tag, Clean Frame) */}
          <div className="relative flex-shrink-0 z-10 self-center">
            <div className="w-[126px] h-[96px] sm:w-[140px] sm:h-[104px] rounded-[20px] p-1 border-2 border-[#B5F456]/40 shadow-[0_8px_20px_rgba(0,0,0,0.35)] overflow-hidden bg-black/30 relative group">
              <img
                src="/showcase/betta-fish.jpg?v=5"
                alt="Exotic Betta Fish"
                className="w-full h-full object-cover object-center rounded-[16px] group-hover:scale-108 transition-transform duration-500"
              />
            </div>
          </div>

        </div>

        {/* 2 Side-by-Side Action Buttons with Themed Colors */}
        <div className="flex items-center gap-2 mb-3 z-10 relative">
          <Link
            href="/explore"
            className="flex-1 py-2 px-3 rounded-full bg-[#B5F456] hover:bg-[#a8f03b] text-[#07351F] font-display font-black text-xs flex items-center justify-center gap-1.5 shadow-[0_4px_14px_rgba(181,244,86,0.35)] active:scale-95 transition-all"
          >
            <Compass className="w-3.5 h-3.5 text-[#07351F] stroke-[2.5]" />
            <span>EXPLORE</span>
          </Link>

          <Link
            href="/explore?category=AQUATICS"
            className="flex-1 py-2 px-3 rounded-full bg-[#04A3E7] hover:bg-[#0284C7] text-white font-display font-black text-xs flex items-center justify-center gap-1.5 shadow-[0_4px_14px_rgba(4,163,231,0.35)] active:scale-95 transition-all"
          >
            <Waves className="w-3.5 h-3.5 text-white stroke-[2.5]" />
            <span>AQUATICS</span>
          </Link>
        </div>

        {/* Bottom Floating Stats / Categories Shelf (Theme-Colored Micro-Buttons) */}
        <div className="rounded-2xl bg-white/95 backdrop-blur-md border border-white/50 shadow-[0_6px_20px_rgba(0,0,0,0.12)] p-1.5 flex items-center gap-1.5 text-center z-10 relative">
          {/* 1. Pets (Forest Green Theme) */}
          <Link
            href="/explore?category=PETS"
            className="flex-1 py-1.5 px-1 rounded-xl bg-[#EBF7F0] hover:bg-[#D9F2E2] border border-[#0B5D3B]/15 flex flex-col items-center group active:scale-95 transition-all"
          >
            <span className="text-[11.5px] font-black text-[#0B5D3B] flex items-center gap-1 leading-none">
              <Dog className="w-3.5 h-3.5 text-[#0B5D3B] stroke-[2.4]" /> Pets
            </span>
            <span className="text-[9.5px] font-black text-[#0B5D3B]/80 font-display mt-0.5 tracking-tight">
              120+
            </span>
          </Link>

          {/* 2. Birds (Amber Gold Theme from Logo Bird) */}
          <Link
            href="/explore?category=BIRDS"
            className="flex-1 py-1.5 px-1 rounded-xl bg-[#FFF6EB] hover:bg-[#FFE8CC] border border-[#FF8A00]/20 flex flex-col items-center group active:scale-95 transition-all"
          >
            <span className="text-[11.5px] font-black text-[#D97706] flex items-center gap-1 leading-none">
              <Feather className="w-3.5 h-3.5 text-[#FF8A00] stroke-[2.4]" /> Birds
            </span>
            <span className="text-[9.5px] font-black text-[#D97706]/80 font-display mt-0.5 tracking-tight">
              85+
            </span>
          </Link>

          {/* 3. Fish (Aqua Blue Theme from Logo Fish) */}
          <Link
            href="/explore?category=AQUATICS"
            className="flex-1 py-1.5 px-1 rounded-xl bg-[#E5F6FD] hover:bg-[#CEF0FC] border border-[#04A3E7]/20 flex flex-col items-center group active:scale-95 transition-all"
          >
            <span className="text-[11.5px] font-black text-[#0284C7] flex items-center gap-1 leading-none">
              <FishSymbol className="w-3.5 h-3.5 text-[#04A3E7] stroke-[2.4]" /> Fish
            </span>
            <span className="text-[9.5px] font-black text-[#0284C7]/80 font-display mt-0.5 tracking-tight">
              150+
            </span>
          </Link>

          {/* 4. Plants (Emerald Leaf Green Theme from Logo Lotus) */}
          <Link
            href="/explore?category=PLANTS"
            className="flex-1 py-1.5 px-1 rounded-xl bg-[#EFF9F2] hover:bg-[#DBF2E1] border border-[#16A34A]/20 flex flex-col items-center group active:scale-95 transition-all"
          >
            <span className="text-[11.5px] font-black text-[#15803D] flex items-center gap-1 leading-none">
              <Leaf className="w-3.5 h-3.5 text-[#16A34A] stroke-[2.4]" /> Plants
            </span>
            <span className="text-[9.5px] font-black text-[#15803D]/80 font-display mt-0.5 tracking-tight">
              90+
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
              className="bg-transparent text-xs font-semibold text-gray-700 focus:outline-hidden cursor-pointer"
            >
              <option value="All India">All India</option>
              <option value="Bangalore">Bangalore</option>
              <option value="Chennai">Chennai</option>
              <option value="Mumbai">Mumbai</option>
              <option value="Delhi">Delhi</option>
              <option value="Kochi">Kochi</option>
            </select>
          </div>
        </form>
      </div>

      {/* ========================================================
          3. MOBILE CATEGORY GRID (Floating Frosted Capsule Cards)
         ======================================================== */}
      <div className="px-4 pt-5">

        {/* Section Header */}
        <div className="flex items-center justify-between px-1 mb-3">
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

        {/* Row 1: 4 Cinematic Floating Capsule Cards */}
        <div className="grid grid-cols-4 gap-2 sm:gap-2.5">

          {/* 1. Pets (Hero Forest Green Capsule) */}
          <Link
            href="/explore?category=PETS"
            className="relative aspect-[1/1.24] rounded-[22px] overflow-hidden shadow-[0_10px_24px_-4px_rgba(12,78,51,0.22)] border border-[#B8DCBA] group active:scale-95 transition-all duration-200"
          >
            <img
              src="/category/pets.png"
              alt="Pets"
              className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />

            {/* Top-Right Micro Accent */}
            <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-black/30 backdrop-blur-md border border-white/30 flex items-center justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-[#9AE624]" />
            </div>

            {/* Bottom Floating Pill Dock */}
            <div className="absolute bottom-1.5 inset-x-1 py-1.5 px-0.5 rounded-full bg-gradient-to-r from-[#0C4E33] to-[#14603B] text-white border border-[#9AE624]/40 shadow-[0_4px_14px_rgba(12,78,51,0.5)] flex items-center justify-center gap-1">
              <PawPrint className="w-3.5 h-3.5 text-[#9AE624] stroke-[2.4] flex-shrink-0" />
              <span className="font-display font-extrabold text-[11px] leading-none tracking-tight">Pets</span>
            </div>
          </Link>

          {/* 2. Birds (Frosted Glass Pill) */}
          <Link
            href="/explore?category=BIRDS"
            className="relative aspect-[1/1.24] rounded-[22px] overflow-hidden shadow-[0_6px_20px_-4px_rgba(0,0,0,0.12)] border border-white/80 group active:scale-95 transition-all duration-200"
          >
            <img
              src="/category/birds.png"
              alt="Birds"
              className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />

            {/* Bottom Floating Pill Dock */}
            <div className="absolute bottom-1.5 inset-x-1 py-1.5 px-0.5 rounded-full bg-white/95 backdrop-blur-md text-[#0C4E33] border border-white/60 shadow-[0_4px_14px_rgba(0,0,0,0.15)] flex items-center justify-center gap-1">
              <Bird className="w-3.5 h-3.5 text-[#0C4E33] stroke-[2.4] flex-shrink-0" />
              <span className="font-display font-extrabold text-[11px] leading-none tracking-tight">Birds</span>
            </div>
          </Link>

          {/* 3. Aquatics (Frosted Glass Pill) */}
          <Link
            href="/explore?category=AQUATICS"
            className="relative aspect-[1/1.24] rounded-[22px] overflow-hidden shadow-[0_6px_20px_-4px_rgba(0,0,0,0.12)] border border-white/80 group active:scale-95 transition-all duration-200"
          >
            <img
              src="/category/aquatics.png"
              alt="Aquatics"
              className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />

            {/* Bottom Floating Pill Dock */}
            <div className="absolute bottom-1.5 inset-x-1 py-1.5 px-0.5 rounded-full bg-white/95 backdrop-blur-md text-[#0369A1] border border-white/60 shadow-[0_4px_14px_rgba(0,0,0,0.15)] flex items-center justify-center gap-1">
              <Fish className="w-3.5 h-3.5 text-[#0284C7] stroke-[2.4] flex-shrink-0" />
              <span className="font-display font-extrabold text-[10px] sm:text-[10.5px] leading-none tracking-tight">Aquatics</span>
            </div>
          </Link>

          {/* 4. Plants (Frosted Glass Pill) */}
          <Link
            href="/explore?category=PLANTS"
            className="relative aspect-[1/1.24] rounded-[22px] overflow-hidden shadow-[0_6px_20px_-4px_rgba(0,0,0,0.12)] border border-white/80 group active:scale-95 transition-all duration-200"
          >
            <img
              src="/showcase/lotus.jpg?v=3"
              alt="Plants"
              className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />

            {/* Bottom Floating Pill Dock */}
            <div className="absolute bottom-1.5 inset-x-1 py-1.5 px-0.5 rounded-full bg-white/95 backdrop-blur-md text-[#166534] border border-white/60 shadow-[0_4px_14px_rgba(0,0,0,0.15)] flex items-center justify-center gap-1">
              <Sprout className="w-3.5 h-3.5 text-[#16A34A] stroke-[2.4] flex-shrink-0" />
              <span className="font-display font-extrabold text-[11px] leading-none tracking-tight">Plants</span>
            </div>
          </Link>

        </div>

        {/* Row 2: 3 Wider Floating Glass Cards */}
        <div className="grid grid-cols-3 gap-2 sm:gap-2.5 mt-2.5">

          {/* Equipment */}
          <Link
            href="/explore?category=FOOD_ACCESSORIES&type=equipment"
            className="relative h-20 rounded-[20px] overflow-hidden shadow-[0_6px_20px_-4px_rgba(0,0,0,0.1)] border border-white/80 group active:scale-95 transition-all duration-200"
          >
            <img
              src="/showcase/equipment.jpg?v=3"
              alt="Equipment"
              className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent pointer-events-none" />

            <div className="absolute bottom-1.5 inset-x-1.5 py-1.5 px-1.5 rounded-full bg-white/95 backdrop-blur-md text-[#0C4E33] border border-white/60 shadow-sm flex items-center justify-center gap-1.5">
              <Wrench className="w-3.5 h-3.5 text-[#0C4E33] stroke-[2.2] flex-shrink-0" />
              <span className="font-display font-extrabold text-[11px] leading-none tracking-tight">Equipment</span>
            </div>
          </Link>

          {/* Food */}
          <Link
            href="/explore?category=FOOD_ACCESSORIES&type=food"
            className="relative h-20 rounded-[20px] overflow-hidden shadow-[0_6px_20px_-4px_rgba(0,0,0,0.1)] border border-white/80 group active:scale-95 transition-all duration-200"
          >
            <img
              src="/showcase/food.jpg?v=3"
              alt="Food"
              className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent pointer-events-none" />

            <div className="absolute bottom-1.5 inset-x-1.5 py-1.5 px-1.5 rounded-full bg-white/95 backdrop-blur-md text-[#D97706] border border-white/60 shadow-sm flex items-center justify-center gap-1.5">
              <Bone className="w-3.5 h-3.5 text-[#D97706] stroke-[2.2] flex-shrink-0" />
              <span className="font-display font-extrabold text-[11px] leading-none tracking-tight text-gray-900">Food</span>
            </div>
          </Link>

          {/* Delivery Services */}
          <Link
            href="/delivery"
            className="relative h-20 rounded-[20px] overflow-hidden shadow-[0_6px_20px_-4px_rgba(0,0,0,0.1)] border border-white/80 group active:scale-95 transition-all duration-200"
          >
            <img
              src="/showcase/delivery-van.jpg?v=3"
              alt="Delivery Services"
              className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent pointer-events-none" />

            <div className="absolute bottom-1.5 inset-x-1.5 py-1.5 px-1 rounded-full bg-white/95 backdrop-blur-md text-[#0C4E33] border border-white/60 shadow-sm flex items-center justify-center gap-1">
              <Truck className="w-3.5 h-3.5 text-[#0C4E33] stroke-[2.2] flex-shrink-0" />
              <span className="font-display font-extrabold text-[10.5px] leading-none tracking-tight">Delivery</span>
            </div>
          </Link>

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

        {/* 2-Column Product Grid */}
        <div className="grid grid-cols-2 gap-3">

          {/* Card 1: Golden Retriever Puppies */}
          <div className="bg-white rounded-2xl border border-gray-200/80 shadow-2xs flex flex-col overflow-hidden">
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-100">
              <img
                src="/showcase/golden.jpg"
                alt="Golden Retriever Puppies"
                className="w-full h-full object-cover"
              />
              <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-white/95 text-gray-800 text-[10px] font-bold shadow-2xs flex items-center gap-0.5">
                <span>🐾</span>
                <span>Pets</span>
              </span>
              <button
                type="button"
                onClick={(e) => toggleFav("golden", e)}
                className="absolute top-2 right-2 w-6 h-6 rounded-full bg-white/80 flex items-center justify-center text-gray-700"
              >
                <Heart className={`w-3 h-3 ${favorites["golden"] ? "fill-red-500 text-red-500" : ""}`} />
              </button>
            </div>

            <div className="p-2.5 flex flex-col flex-1 justify-between gap-2">
              <div className="space-y-0.5">
                <h3 className="font-display font-bold text-xs text-gray-900 line-clamp-1">
                  Golden Retriever Puppies
                </h3>
                <div className="font-display font-black text-xs text-[#0C4E33]">
                  ₹28,000
                </div>
                <div className="flex items-center justify-between text-[10px] text-gray-500 pt-0.5">
                  <span className="flex items-center gap-0.5 truncate max-w-[80px]">
                    <MapPin className="w-2.5 h-2.5 text-gray-400" />
                    <span>Bengaluru, KA</span>
                  </span>
                  <span className="flex items-center gap-0.5 font-semibold text-gray-700">
                    <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                    4.9 (126)
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onEnquire({
                  id: "card-1",
                  title: "Golden Retriever Puppies",
                  price: "₹28,000",
                  city: "Bengaluru, KA",
                  sellerBusinessName: "Verified Breeder Partner",
                  images: ["/showcase/golden.jpg"]
                })}
                className="w-full py-1 px-2 rounded-full bg-[#EAF5E5] hover:bg-[#dcefd5] text-[#0C4E33] border border-[#CCE8C4] text-[11px] font-bold flex items-center justify-center gap-1 shadow-2xs"
              >
                <MessageSquare className="w-3 h-3" />
                <span>Enquire Now</span>
              </button>
            </div>
          </div>

          {/* Card 2: Clownfish (Pair) */}
          <div className="bg-white rounded-2xl border border-gray-200/80 shadow-2xs flex flex-col overflow-hidden">
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-100">
              <img
                src="/showcase/clownfish.jpg"
                alt="Clownfish (Pair)"
                className="w-full h-full object-cover"
              />
              <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-white/95 text-gray-800 text-[10px] font-bold shadow-2xs flex items-center gap-0.5">
                <span>🐠</span>
                <span>Aquatics</span>
              </span>
              <button
                type="button"
                onClick={(e) => toggleFav("clownfish", e)}
                className="absolute top-2 right-2 w-6 h-6 rounded-full bg-white/80 flex items-center justify-center text-gray-700"
              >
                <Heart className={`w-3 h-3 ${favorites["clownfish"] ? "fill-red-500 text-red-500" : ""}`} />
              </button>
            </div>

            <div className="p-2.5 flex flex-col flex-1 justify-between gap-2">
              <div className="space-y-0.5">
                <h3 className="font-display font-bold text-xs text-gray-900 line-clamp-1">
                  Clownfish (Pair)
                </h3>
                <div className="font-display font-black text-xs text-[#0C4E33]">
                  ₹3,200
                </div>
                <div className="flex items-center justify-between text-[10px] text-gray-500 pt-0.5">
                  <span className="flex items-center gap-0.5 truncate max-w-[80px]">
                    <MapPin className="w-2.5 h-2.5 text-gray-400" />
                    <span>Kochi, KL</span>
                  </span>
                  <span className="flex items-center gap-0.5 font-semibold text-gray-700">
                    <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                    4.7 (98)
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onEnquire({
                  id: "card-3",
                  title: "Clownfish (Pair)",
                  price: "₹3,200",
                  city: "Kochi, KL",
                  sellerBusinessName: "Ocean Reef Hatcheries",
                  images: ["/showcase/clownfish.jpg"]
                })}
                className="w-full py-1 px-2 rounded-full bg-[#EAF5E5] hover:bg-[#dcefd5] text-[#0C4E33] border border-[#CCE8C4] text-[11px] font-bold flex items-center justify-center gap-1 shadow-2xs"
              >
                <MessageSquare className="w-3 h-3" />
                <span>Enquire Now</span>
              </button>
            </div>
          </div>

        </div>

      </div>

      {/* ========================================================
          5. ARE YOU A SELLER? BANNER (Mobile Design)
         ======================================================== */}
      <div className="px-4 pt-4">
        <Link
          href="/seller/onboarding"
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
