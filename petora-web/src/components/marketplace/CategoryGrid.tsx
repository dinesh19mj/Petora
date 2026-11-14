"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CATEGORIES } from "@/lib/mockData";

export default function CategoryGrid() {
  return (
    <section className="py-12 sm:py-16 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-12 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-petora-gold block mb-1">
              Curated Specialities
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-black text-petora-forest tracking-tight">
              Explore Petora Collections
            </h2>
          </div>
          <p className="text-sm text-muted-foreground max-w-md">
            Directly connect with certified ethical breeders, aquatic horticulturists, botanical nurseries, and specialized transport.
          </p>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              href={`/categories/${cat.slug}`}
              className="group relative bg-card rounded-2xl border border-border p-3.5 flex flex-col justify-between hover:border-petora-leaf hover:shadow-card transition-all duration-300 overflow-hidden"
            >
              {/* Category Image with circular crop */}
              <div className="relative aspect-square w-full rounded-xl overflow-hidden mb-3 bg-petora-offwhite">
                <img
                  src={cat.imageUrl}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
                />
                <div 
                  className="absolute top-2 left-2 w-2.5 h-2.5 rounded-full" 
                  style={{ backgroundColor: cat.accentColor }} 
                />
              </div>

              {/* Title & Arrow */}
              <div className="flex items-center justify-between gap-1">
                <div className="text-xs sm:text-sm font-bold text-foreground group-hover:text-petora-forest transition-colors line-clamp-1">
                  {cat.name}
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-petora-forest group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all flex-shrink-0" />
              </div>

              <div className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5">
                {cat.subcategories.length} sub-branches
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

