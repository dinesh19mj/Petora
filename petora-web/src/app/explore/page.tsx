"use client";

import React, { useState, useMemo, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { 
  Search, 
  SlidersHorizontal, 
  MapPin, 
  X,
  Compass,
  LayoutGrid,
  List,
  Heart,
  BadgeCheck,
  Sparkles,
  Layers,
  ArrowRight,
  ShieldCheck,
  Dog,
  Feather,
  FishSymbol,
  Leaf,
  Package,
  Check,
  RotateCcw,
  PhoneCall,
  Video
} from "lucide-react";
import ProductCard from "@/components/marketplace/ProductCard";
import EnquiryModal from "@/components/marketplace/EnquiryModal";
import MobileBottomNav from "@/components/layout/MobileBottomNav";
import { fetchListings } from "@/lib/api/listings";
import { fetchCategories, DynamicCategory } from "@/lib/api/categories";
import { Listing } from "@/types";
import { formatCurrency } from "@/lib/utils";

const CATEGORY_VISUAL_MAP: Record<
  string,
  { icon: React.ComponentType<{ className?: string }>; color: string; bg: string }
> = {
  ALL: { icon: Compass, color: "text-[#0B5D3B]", bg: "bg-[#EBF7F0]" },
  PETS: { icon: Dog, color: "text-[#0B5D3B]", bg: "bg-[#EBF7F0]" },
  BIRDS: { icon: Feather, color: "text-[#FF8A00]", bg: "bg-[#FFF6EB]" },
  AQUATICS: { icon: FishSymbol, color: "text-[#04A3E7]", bg: "bg-[#E5F6FD]" },
  PLANTS: { icon: Leaf, color: "text-[#16A34A]", bg: "bg-[#EFF9F2]" },
  FOOD_ACCESSORIES: { icon: Package, color: "text-slate-700", bg: "bg-slate-100" },
};

function ExploreContent() {
  const searchParams = useSearchParams();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [selectedCity, setSelectedCity] = useState("ALL");
  const [onlyWholesale, setOnlyWholesale] = useState(false);
  const [sortBy, setSortBy] = useState<"NEWEST" | "PRICE_ASC" | "PRICE_DESC">("NEWEST");
  const [activeEnquiryListing, setActiveEnquiryListing] = useState<Listing | null>(null);
  const [liveListings, setLiveListings] = useState<Listing[]>([]);
  const [dynamicCategories, setDynamicCategories] = useState<DynamicCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Mobile specific state
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const [mobileFavorites, setMobileFavorites] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    Promise.all([
      fetchListings().catch(() => []),
      fetchCategories().catch(() => []),
    ])
      .then(([listingsData, categoriesData]) => {
        if (!active) return;
        setLiveListings(Array.isArray(listingsData) ? listingsData : []);
        setDynamicCategories(Array.isArray(categoriesData) ? categoriesData : []);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const allListings = liveListings;

  const categoryItems = useMemo(() => {
    const dynamic = dynamicCategories.map((cat) => {
      const style = CATEGORY_VISUAL_MAP[cat.code] || CATEGORY_VISUAL_MAP.FOOD_ACCESSORIES;
      return {
        code: cat.code,
        name: cat.name,
        fullName: cat.name,
        icon: style.icon,
        color: style.color,
        bg: style.bg,
      };
    });
    return [
      {
        code: "ALL",
        name: "All",
        fullName: "All Categories",
        icon: Compass,
        color: "text-[#0B5D3B]",
        bg: "bg-[#EBF7F0]",
      },
      ...dynamic,
    ];
  }, [dynamicCategories]);

  useEffect(() => {
    const cat = searchParams.get("category");
    if (cat) setSelectedCategory(cat.toUpperCase());
    const q = searchParams.get("q");
    if (q) setSearch(q);
    const city = searchParams.get("city");
    if (city) setSelectedCity(city);
  }, [searchParams]);

  const cities = useMemo(() => {
    const list = Array.from(new Set(allListings.map((l) => l.city)));
    return ["ALL", ...list];
  }, [allListings]);

  // Live count per category
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: allListings.length };
    allListings.forEach((item) => {
      counts[item.category] = (counts[item.category] || 0) + 1;
    });
    return counts;
  }, [allListings]);

  const filteredListings = useMemo(() => {
    return allListings.filter((l) => {
      const matchSearch =
        l.title.toLowerCase().includes(search.toLowerCase()) ||
        l.description.toLowerCase().includes(search.toLowerCase()) ||
        l.sellerBusinessName.toLowerCase().includes(search.toLowerCase());
      const matchCategory = selectedCategory === "ALL" || l.category === selectedCategory;
      const matchCity = selectedCity === "ALL" || l.city === selectedCity;
      const matchWholesale = !onlyWholesale || l.isWholesale;

      return matchSearch && matchCategory && matchCity && matchWholesale;
    }).sort((a, b) => {
      if (sortBy === "PRICE_ASC") return a.price - b.price;
      if (sortBy === "PRICE_DESC") return b.price - a.price;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [allListings, search, selectedCategory, selectedCity, onlyWholesale, sortBy]);

  // Active filter count for mobile badge
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (selectedCategory !== "ALL") count++;
    if (selectedCity !== "ALL") count++;
    if (onlyWholesale) count++;
    if (sortBy !== "NEWEST") count++;
    if (search.trim()) count++;
    return count;
  }, [selectedCategory, selectedCity, onlyWholesale, sortBy, search]);

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setMobileFavorites((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleResetFilters = () => {
    setSearch("");
    setSelectedCategory("ALL");
    setSelectedCity("ALL");
    setOnlyWholesale(false);
    setSortBy("NEWEST");
  };

  return (
    <div className="min-h-screen bg-background">
      
      {/* ========================================================================= */}
      {/* MOBILE VIEW (block lg:hidden) - Custom Stylish App-like Experience        */}
      {/* ========================================================================= */}
      <div className="block lg:hidden px-3.5 pt-3 pb-32 space-y-3.5 bg-[#F8FAF6] min-h-screen">
        
        {/* Top Search & Filter Bar */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Search pets, plants, fish, breeders..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-8 py-2.5 rounded-2xl bg-white border border-[#E3ECE0] text-xs font-semibold text-foreground placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0C4E33] shadow-xs transition-all"
            />
            <Search className="w-3.5 h-3.5 text-emerald-800/70 absolute left-3 top-1/2 -translate-y-1/2" />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Filter Sheet Trigger */}
          <button
            onClick={() => setIsFilterSheetOpen(true)}
            className={`relative p-2.5 rounded-2xl border transition-all flex items-center justify-center shrink-0 ${
              activeFilterCount > 0
                ? "bg-[#07351F] text-white border-[#07351F] shadow-sm"
                : "bg-white text-gray-700 border-[#E3ECE0] hover:bg-gray-50 shadow-xs"
            }`}
            aria-label="Filter Options"
          >
            <SlidersHorizontal className="w-4 h-4" />
            {activeFilterCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#B5F456] text-[#07351F] font-black text-[9px] flex items-center justify-center shadow">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Visual Category Shelf with Icon Badges & Counts */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none -mx-3.5 px-3.5">
          {categoryItems.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.code;
            const count = categoryCounts[cat.code] || 0;

            return (
              <button
                key={cat.code}
                onClick={() => setSelectedCategory(cat.code)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl border transition-all whitespace-nowrap shrink-0 shadow-xs ${
                  isSelected
                    ? "bg-[#07351F] text-white border-[#07351F] shadow-md"
                    : "bg-white text-gray-700 border-[#E8EFE5] hover:border-emerald-300"
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                    isSelected ? "bg-white/20 text-[#B5F456]" : `${cat.bg} ${cat.color}`
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </div>
                <span className="text-xs font-bold">{cat.name}</span>
                <span
                  className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${
                    isSelected ? "bg-white/20 text-white" : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Quick Filter Strip (City, Wholesale, Sort Chips) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none -mx-3.5 px-3.5 text-xs">
          
          {/* Quick City Chip */}
          <div className="relative shrink-0">
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className={`appearance-none pl-6 pr-6 py-1.5 rounded-xl border text-[11px] font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-600 shadow-2xs ${
                selectedCity !== "ALL"
                  ? "bg-[#EBF7F0] text-[#07351F] border-emerald-300 font-bold"
                  : "bg-white text-gray-600 border-[#E5EDE3]"
              }`}
            >
              <option value="ALL">📍 All Locations</option>
              {cities.filter(c => c !== "ALL").map((city) => (
                <option key={city} value={city}>
                  📍 {city}
                </option>
              ))}
            </select>
            <MapPin className="w-3 h-3 text-emerald-700 absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Quick Wholesale Toggle */}
          <button
            onClick={() => setOnlyWholesale(!onlyWholesale)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11px] font-semibold transition-all shrink-0 shadow-2xs ${
              onlyWholesale
                ? "bg-[#07351F] text-[#B5F456] border-[#07351F]"
                : "bg-white text-gray-600 border-[#E5EDE3] hover:bg-gray-50"
            }`}
          >
            <Layers className="w-3 h-3" />
            <span>Wholesale</span>
            {onlyWholesale && <Check className="w-3 h-3 text-[#B5F456]" />}
          </button>

          {/* Quick Sort Chip */}
          <div className="relative shrink-0">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "NEWEST" | "PRICE_ASC" | "PRICE_DESC")}
              className={`appearance-none px-3 py-1.5 rounded-xl border text-[11px] font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-600 shadow-2xs ${
                sortBy !== "NEWEST"
                  ? "bg-[#EBF7F0] text-[#07351F] border-emerald-300 font-bold"
                  : "bg-white text-gray-600 border-[#E5EDE3]"
              }`}
            >
              <option value="NEWEST">⚡ Newest</option>
              <option value="PRICE_ASC">💰 Price: Low to High</option>
              <option value="PRICE_DESC">💎 Price: High to Low</option>
            </select>
          </div>

          {/* Reset Filters button if any active */}
          {activeFilterCount > 0 && (
            <button
              onClick={handleResetFilters}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-red-50 text-red-600 border border-red-200 text-[11px] font-bold shrink-0 hover:bg-red-100 transition-colors shadow-2xs"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>

        {/* Results Meta Strip & View Mode Switcher */}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-1.5 text-xs text-gray-600">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-bold text-gray-900">{filteredListings.length}</span>
            <span className="text-gray-500 text-[11px]">listings available</span>
          </div>

          {/* View Mode Toggle: Grid vs List */}
          <div className="flex items-center bg-white p-0.5 rounded-xl border border-[#E3ECE0] shadow-2xs">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded-lg transition-all ${
                viewMode === "grid"
                  ? "bg-[#07351F] text-white shadow-xs"
                  : "text-gray-400 hover:text-gray-700"
              }`}
              aria-label="Grid View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-1.5 rounded-lg transition-all ${
                viewMode === "list"
                  ? "bg-[#07351F] text-white shadow-xs"
                  : "text-gray-400 hover:text-gray-700"
              }`}
              aria-label="List View"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* MOBILE LISTINGS: Grid View (2-Column) vs List View (1-Column Detailed)    */}
        {/* ========================================================================= */}
        {isLoading ? (
          <div className="grid grid-cols-2 gap-2.5">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-60 rounded-2xl bg-white border border-[#E8EFE5] animate-pulse"
              />
            ))}
          </div>
        ) : filteredListings.length > 0 ? (
          viewMode === "grid" ? (
            /* Compact 2-Column Mobile Grid Cards */
            <div className="grid grid-cols-2 gap-2.5">
              {filteredListings.map((listing) => {
                const isFav = mobileFavorites[listing.id];
                return (
                  <div
                    key={listing.id}
                    className="group bg-white rounded-2xl border border-[#E4EDE2] shadow-[0_3px_12px_-6px_rgba(6,43,26,0.08)] overflow-hidden flex flex-col justify-between transition-all active:scale-[0.99]"
                  >
                    <div>
                      {/* Clean Compact Photo */}
                      <div className="relative aspect-[16/11] w-full overflow-hidden bg-[#F3F7F2]">
                        <Link href={`/listings/${listing.id}`} className="block w-full h-full">
                          <img
                            src={listing.images[0] || "/showcase/golden.jpg"}
                            alt={listing.title}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        </Link>

                        <button
                          onClick={(e) => toggleFavorite(listing.id, e)}
                          className={`absolute top-1.5 right-1.5 w-6 h-6 rounded-full backdrop-blur-md flex items-center justify-center transition-all active:scale-90 ${
                            isFav
                              ? "bg-rose-500 text-white shadow-xs"
                              : "bg-white/85 text-gray-600 shadow-2xs"
                          }`}
                          aria-label="Add to favorites"
                        >
                          <Heart className={`w-3 h-3 ${isFav ? "fill-white text-white" : ""}`} />
                        </button>
                      </div>

                      {/* Compact Body */}
                      <div className="p-2 space-y-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="px-1.5 py-0.5 rounded-md bg-[#EFF7EE] text-[#0C4E33] text-[9px] font-bold truncate max-w-[78%]">
                            {listing.subcategoryName || listing.category}
                          </span>
                          {listing.videoUrl && (
                            <Video className="w-2.5 h-2.5 text-amber-600 shrink-0" />
                          )}
                        </div>

                        <Link href={`/listings/${listing.id}`} className="block">
                          <h3 className="font-display font-bold text-[11.5px] text-gray-900 leading-tight line-clamp-1">
                            {listing.title}
                          </h3>
                        </Link>

                        <div className="flex items-center gap-1 text-[9.5px] text-gray-500 truncate">
                          <MapPin className="w-2.5 h-2.5 text-[#0C4E33] shrink-0" />
                          <span className="truncate">{listing.city}</span>
                        </div>
                      </div>
                    </div>

                    {/* Compact Inline Price + Enquire Row */}
                    <div className="px-2 pb-2 pt-1.5 border-t border-[#F0F5EE] flex items-center justify-between gap-1">
                      <div className="min-w-0">
                        <div className="font-display text-xs font-black text-[#062B1A] leading-none truncate">
                          {formatCurrency(listing.price)}
                        </div>
                        {listing.unitOfMeasure && (
                          <div className="text-[8.5px] font-medium text-gray-400 leading-tight mt-0.5 truncate">
                            /{listing.unitOfMeasure}
                          </div>
                        )}
                      </div>

                      <button
                        onClick={() => setActiveEnquiryListing(listing)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#062B1A] hover:bg-[#0C4E33] active:scale-95 text-[#B5F456] font-display text-[10px] font-extrabold shrink-0 transition-all"
                      >
                        Enquire
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* Compact 1-Column Mobile List Cards */
            <div className="space-y-2">
              {filteredListings.map((listing) => {
                const isFav = mobileFavorites[listing.id];
                return (
                  <div
                    key={listing.id}
                    className="bg-white rounded-2xl border border-[#E4EDE2] p-2 shadow-2xs flex gap-2.5 relative"
                  >
                    {/* Compact Thumbnail */}
                    <div className="relative w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-[#F3F7F2]">
                      <Link href={`/listings/${listing.id}`} className="block w-full h-full">
                        <img
                          src={listing.images[0] || "/showcase/golden.jpg"}
                          alt={listing.title}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      </Link>

                      <button
                        onClick={(e) => toggleFavorite(listing.id, e)}
                        className={`absolute top-1 right-1 w-5 h-5 rounded-full backdrop-blur-md flex items-center justify-center active:scale-90 transition-all ${
                          isFav ? "bg-rose-500 text-white" : "bg-white/85 text-gray-600"
                        }`}
                      >
                        <Heart className={`w-2.5 h-2.5 ${isFav ? "fill-white text-white" : ""}`} />
                      </button>
                    </div>

                    {/* Compact Details */}
                    <div className="flex-1 flex flex-col justify-between min-w-0">
                      <div className="space-y-0.5">
                        <div className="flex items-center justify-between gap-1">
                          <span className="px-1.5 py-0.5 rounded-md bg-[#EFF7EE] text-[#0C4E33] text-[9px] font-bold truncate">
                            {listing.subcategoryName || listing.category}
                          </span>
                          <span className="inline-flex items-center gap-0.5 text-[9.5px] text-gray-500 font-medium shrink-0">
                            <MapPin className="w-2.5 h-2.5 text-[#0C4E33]" />
                            {listing.city}
                          </span>
                        </div>

                        <Link href={`/listings/${listing.id}`}>
                          <h3 className="font-display font-bold text-xs text-gray-900 leading-tight line-clamp-1">
                            {listing.title}
                          </h3>
                        </Link>
                      </div>

                      {/* Price & CTA */}
                      <div className="pt-1 flex items-center justify-between gap-2">
                        <div className="flex items-baseline gap-0.5">
                          <span className="font-display font-black text-xs text-[#062B1A]">
                            {formatCurrency(listing.price)}
                          </span>
                          {listing.unitOfMeasure && (
                            <span className="text-[9px] font-medium text-gray-400">
                              /{listing.unitOfMeasure}
                            </span>
                          )}
                        </div>

                        <button
                          onClick={() => setActiveEnquiryListing(listing)}
                          className="px-2.5 py-1 rounded-lg bg-[#062B1A] text-[#B5F456] font-display text-[10px] font-extrabold active:scale-95 transition-transform"
                        >
                          Enquire
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : (
          /* Empty Search State */
          <div className="bg-white rounded-3xl border border-[#E8EFE5] p-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-800 flex items-center justify-center mx-auto">
              <SlidersHorizontal className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base text-gray-900">No listings match your filters</h3>
            <p className="text-xs text-gray-500 max-w-xs mx-auto">
              Try clearing your search keyword or selecting a different location/category.
            </p>
            <button
              onClick={handleResetFilters}
              className="px-5 py-2.5 rounded-xl bg-[#07351F] text-white text-xs font-bold shadow-sm"
            >
              Reset All Filters
            </button>
          </div>
        )}

        {/* ========================================================================= */}
        {/* MOBILE FILTER BOTTOM SHEET DRAWER                                         */}
        {/* ========================================================================= */}
        {isFilterSheetOpen && (
          <div className="fixed inset-0 z-50 flex items-end justify-center">
            {/* Backdrop */}
            <div 
              className="absolute inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
              onClick={() => setIsFilterSheetOpen(false)}
            />

            {/* Bottom Drawer Card */}
            <div className="relative w-full max-w-lg bg-white rounded-t-[28px] border-t border-gray-200 shadow-2xl p-5 space-y-4 max-h-[85vh] overflow-y-auto">
              
              {/* Drag Handle & Header */}
              <div className="text-center">
                <div className="w-10 h-1 rounded-full bg-gray-300 mx-auto mb-3" />
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-base text-gray-900">Filter &amp; Sort Listings</h3>
                  <button
                    onClick={() => setIsFilterSheetOpen(false)}
                    className="p-1 rounded-full hover:bg-gray-100 text-gray-500"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Category Filter */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Category
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {categoryItems.map((cat) => (
                    <button
                      key={cat.code}
                      onClick={() => setSelectedCategory(cat.code)}
                      className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-between ${
                        selectedCategory === cat.code
                          ? "bg-[#07351F] text-white border-[#07351F]"
                          : "bg-gray-50 text-gray-700 border-gray-200"
                      }`}
                    >
                      <span>{cat.name}</span>
                      {selectedCategory === cat.code && <Check className="w-3.5 h-3.5 text-[#B5F456]" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Location Filter */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Location / City
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {cities.map((city) => (
                    <button
                      key={city}
                      onClick={() => setSelectedCity(city)}
                      className={`p-2 rounded-xl border text-xs font-semibold flex items-center justify-between ${
                        selectedCity === city
                          ? "bg-emerald-50 text-emerald-900 border-emerald-300 font-bold"
                          : "bg-gray-50 text-gray-600 border-gray-200"
                      }`}
                    >
                      <span>{city === "ALL" ? "All Locations" : city}</span>
                      {selectedCity === city && <Check className="w-3.5 h-3.5 text-emerald-700" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sort Order */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Sort Order
                </label>
                <div className="space-y-1.5">
                  {[
                    { id: "NEWEST", label: "⚡ Newest Additions" },
                    { id: "PRICE_ASC", label: "💰 Price: Low to High" },
                    { id: "PRICE_DESC", label: "💎 Price: High to Low" },
                  ].map((s) => (
                    <button
                      key={s.id}
                      onClick={() => setSortBy(s.id as any)}
                      className={`w-full p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between ${
                        sortBy === s.id
                          ? "bg-[#07351F] text-white border-[#07351F]"
                          : "bg-gray-50 text-gray-700 border-gray-200"
                      }`}
                    >
                      <span>{s.label}</span>
                      {sortBy === s.id && <Check className="w-3.5 h-3.5 text-[#B5F456]" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Wholesale Only Switch */}
              <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-gray-900">Wholesale Only</div>
                  <div className="text-[11px] text-gray-500">Only view bulk seller lots with MOQ</div>
                </div>
                <input
                  type="checkbox"
                  checked={onlyWholesale}
                  onChange={(e) => setOnlyWholesale(e.target.checked)}
                  className="w-5 h-5 rounded text-[#07351F] focus:ring-[#07351F] border-gray-300 cursor-pointer"
                />
              </div>

              {/* Bottom Actions */}
              <div className="pt-2 flex items-center gap-2">
                <button
                  onClick={handleResetFilters}
                  className="flex-1 py-3 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-50"
                >
                  Reset All
                </button>
                <button
                  onClick={() => setIsFilterSheetOpen(false)}
                  className="flex-1 py-3 rounded-xl bg-[#07351F] text-white text-xs font-bold shadow-md"
                >
                  Apply ({filteredListings.length})
                </button>
              </div>

            </div>
          </div>
        )}

      </div>

      {/* ========================================================================= */}
      {/* DESKTOP VIEW (hidden lg:block) - 100% UNTOUCHED ORIGINAL DESKTOP DESIGN    */}
      {/* ========================================================================= */}
      <div className="hidden lg:block py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-border">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-petora-gold mb-1">
                <Compass className="w-3.5 h-3.5" />
                <span>Discovery Catalog</span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-black text-petora-primary">
                Explore All Listings
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Showing {filteredListings.length} verified listings from ethical sellers across India
              </p>
            </div>

            {/* Sort By Dropdown */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-muted-foreground uppercase">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as "NEWEST" | "PRICE_ASC" | "PRICE_DESC")}
                className="px-3 py-2 rounded-xl border border-border bg-card text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-petora-primary"
              >
                <option value="NEWEST">Newest Additions</option>
                <option value="PRICE_ASC">Price: Low to High</option>
                <option value="PRICE_DESC">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Filter Controls Bar */}
          <div className="bg-card p-4 rounded-2xl border border-border shadow-subtle flex flex-col lg:flex-row items-center gap-3">
            
            {/* Keyword Search */}
            <div className="relative flex-1 w-full">
              <input
                type="text"
                placeholder="Search by breed, plant species, strain, or seller name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-hidden focus:ring-2 focus:ring-petora-primary"
              />
              <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-3.5" />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* City Filter */}
            <div className="flex items-center gap-2 w-full lg:w-auto">
              <div className="relative w-full lg:w-48">
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-border bg-background text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-petora-primary"
                >
                  {cities.map((city) => (
                    <option key={city} value={city}>
                      {city === "ALL" ? "All Locations" : city}
                    </option>
                  ))}
                </select>
                <MapPin className="w-4 h-4 text-muted-foreground absolute left-2.5 top-3" />
              </div>
            </div>

            {/* Wholesale Toggle */}
            <label className="flex items-center gap-2 px-3 py-2.5 rounded-xl border border-border bg-background text-xs font-semibold cursor-pointer w-full lg:w-auto justify-center select-none">
              <input
                type="checkbox"
                checked={onlyWholesale}
                onChange={(e) => setOnlyWholesale(e.target.checked)}
                className="rounded text-petora-primary focus:ring-petora-primary"
              />
              <span>Wholesale Only</span>
            </label>
          </div>

          {/* Category Pills Bar */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            <button
              onClick={() => setSelectedCategory("ALL")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                selectedCategory === "ALL"
                  ? "bg-petora-primary text-white shadow-xs"
                  : "bg-card text-muted-foreground hover:bg-muted border border-border"
              }`}
            >
              All Categories
            </button>
            {dynamicCategories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.code)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  selectedCategory === cat.code
                    ? "bg-petora-primary text-white shadow-xs"
                    : "bg-card text-muted-foreground hover:bg-muted border border-border"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Results Grid */}
          {filteredListings.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredListings.map((listing) => (
                <ProductCard
                  key={listing.id}
                  listing={listing}
                  onEnquire={(item) => setActiveEnquiryListing(item)}
                />
              ))}
            </div>
          ) : (
            <div className="bg-card rounded-3xl border border-border p-12 text-center space-y-4 max-w-md mx-auto">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto text-muted-foreground">
                <SlidersHorizontal className="w-8 h-8" />
              </div>
              <h3 className="font-display font-bold text-xl text-foreground">No listings found</h3>
              <p className="text-sm text-muted-foreground">
                We couldn&apos;t find any verified listings matching your active filters. Try clearing your search keyword or selecting a different location.
              </p>
              <button
                onClick={() => {
                  setSearch("");
                  setSelectedCategory("ALL");
                  setSelectedCity("ALL");
                  setOnlyWholesale(false);
                }}
                className="px-6 py-2.5 rounded-full bg-petora-primary text-white text-xs font-bold hover:bg-petora-forest-dark transition-all"
              >
                Reset All Filters
              </button>
            </div>
          )}

        </div>
      </div>

      {/* Floating Bottom Navigation Bar on Mobile */}
      <MobileBottomNav />

      {/* Global Enquiry Modal */}
      <EnquiryModal
        listing={activeEnquiryListing}
        isOpen={Boolean(activeEnquiryListing)}
        onClose={() => setActiveEnquiryListing(null)}
      />
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-3 border-petora-primary border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <ExploreContent />
    </Suspense>
  );
}
