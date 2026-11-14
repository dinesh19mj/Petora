"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal, ArrowRight, MapPin } from "lucide-react";

export default function HeroSearchBar() {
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
    <div className="w-full max-w-4xl mx-auto px-4">
      {/* Main Search Pill Container */}
      <form
        onSubmit={handleSearch}
        className="relative bg-white/95 backdrop-blur-xl rounded-2xl sm:rounded-full p-2 sm:p-2.5 shadow-[0_15px_35px_-5px_rgba(0,0,0,0.15)] border border-white/80 ring-1 ring-black/[0.05] flex flex-col sm:flex-row items-center gap-2"
      >
        {/* Search Input Field */}
        <div className="flex items-center gap-3 flex-1 w-full px-3 py-1.5">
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
        <div className="flex items-center gap-2 border-t sm:border-t-0 sm:border-l border-gray-100 w-full sm:w-auto px-3 py-1">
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
          className="hidden md:flex items-center justify-center w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors"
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

      {/* Trending Search Tags */}
      <div className="flex items-center justify-center flex-wrap gap-2 mt-3 text-xs">
        <span className="font-semibold text-gray-600 hidden sm:inline">Popular:</span>
        {[
          "Golden Retriever",
          "Wild Discus",
          "Sun Conure",
          "Monstera Albo",
          "Planted Aquariums",
        ].map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => handleQuickTag(tag)}
            className="px-3 py-1 rounded-full bg-white/80 hover:bg-white text-gray-700 hover:text-petora-primary font-medium shadow-2xs border border-white/60 transition-all hover:scale-105"
          >
            {tag}
          </button>
        ))}
      </div>
    </div>
  );
}

