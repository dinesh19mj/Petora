"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Sparkles, Compass } from "lucide-react";
import { CATEGORIES } from "@/lib/mockData";

export default function CategoriesPage() {
  return (
    <div className="min-h-screen bg-white py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-petora-primary text-xs font-bold uppercase tracking-wider">
            <Compass className="w-3.5 h-3.5" />
            <span>Marketplace Directory</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black text-gray-900 tracking-tight">
            Explore All Categories
          </h1>
          <p className="text-sm sm:text-base text-gray-500 leading-relaxed">
            Browse specialized marketplace hubs connecting caring buyers with verified breeders, hatcheries, and botanical nurseries across India.
          </p>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              href={`/explore?category=${cat.code}`}
              className="group bg-white rounded-3xl border border-gray-100 hover:border-petora-secondary/40 shadow-xs hover:shadow-[0_20px_45px_-12px_rgba(11,93,59,0.12)] p-6 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1"
            >
              <div className="space-y-4">
                <div className="relative aspect-[16/9] rounded-2xl overflow-hidden bg-gray-100">
                  <img
                    src={cat.imageUrl}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <span className="absolute bottom-3 left-3 text-white font-display font-bold text-lg drop-shadow-sm">
                    {cat.name}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
                  {cat.description}
                </p>

                {/* Subcategories tags */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {cat.subcategories.map((sub) => (
                    <span
                      key={sub.id}
                      className="text-[11px] px-2.5 py-1 rounded-lg bg-gray-50 text-gray-700 border border-gray-100 font-medium"
                    >
                      {sub.name}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-5 mt-5 border-t border-gray-100 flex items-center justify-between text-xs font-bold text-petora-primary group-hover:text-petora-secondary">
                <span>View All Listings</span>
                <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
            </Link>
          ))}
        </div>

      </div>
    </div>
  );
}

