"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Truck, Layers } from "lucide-react";

interface CategoryPill {
  id: string;
  name: string;
  href: string;
  icon: (props: { className?: string }) => React.ReactNode;
}

const CATEGORIES: CategoryPill[] = [
  {
    id: "pets",
    name: "Pets",
    href: "/explore?category=PETS",
    icon: ({ className = "w-4 h-4" }) => (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M12 14c-1.9 0-3.6 1.45-3.6 3.4 0 1.7 1.45 3.1 3.6 3.1s3.6-1.4 3.6-3.1c0-1.95-1.7-3.4-3.6-3.4z" />
        <ellipse cx="6.4" cy="12.2" rx="2" ry="2.5" transform="rotate(-15 6.4 12.2)" />
        <ellipse cx="17.6" cy="12.2" rx="2" ry="2.5" transform="rotate(15 17.6 12.2)" />
        <ellipse cx="9.2" cy="7.8" rx="2.1" ry="2.7" transform="rotate(-6 9.2 7.8)" />
        <ellipse cx="14.8" cy="7.8" rx="2.1" ry="2.7" transform="rotate(6 14.8 7.8)" />
      </svg>
    ),
  },
  {
    id: "birds",
    name: "Birds",
    href: "/explore?category=BIRDS",
    icon: ({ className = "w-4 h-4" }) => (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M21 5c-1.11-.35-2.33-.5-3.5-.5-1.95 0-4.05.4-5.5 1.5-1.45-1.1-3.55-1.5-5.5-1.5S2.45 4.9 1 6v14.65c0 .25.25.5.5.5.1 0 .15-.05.25-.05C3.1 20.45 5.05 20 6.5 20c1.95 0 4.05.4 5.5 1.5 1.35-.85 3.8-1.5 5.5-1.5 1.65 0 3.35.3 4.75 1.05.1.05.15.05.25.05.25 0 .5-.25.5-.5V6c-.6-.45-1.25-.75-2-1z" opacity="0" />
        <path d="M19.5 3.5c-2.5 0-5.5 2-7.5 4.5-1.5-1.5-3.5-2.5-6-2.5-3 0-5 2.5-5 5.5 0 5 7 11 11 11s11-6 11-11c0-4-1.5-7.5-3.5-7.5zm-5 5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5-1.5-.67-1.5-1.5.67-1.5 1.5-1.5z" />
      </svg>
    ),
  },
  {
    id: "aquatics",
    name: "Aquatics",
    href: "/explore?category=AQUATICS",
    icon: ({ className = "w-4 h-4" }) => (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M12 5C7.5 5 3.8 8.2 2 12c1.8 3.8 5.5 7 10 7 2.3 0 4.4-.8 6-2.2l3 2.2v-4.5l1-2.5-1-2.5V5l-3 2.2C16.4 5.8 14.3 5 12 5zm-3 8c-.8 0-1.5-.7-1.5-1.5S8.2 10 9 10s1.5.7 1.5 1.5S9.8 13 9 13z" />
      </svg>
    ),
  },
  {
    id: "plants",
    name: "Plants",
    href: "/explore?category=PLANTS",
    icon: ({ className = "w-4 h-4" }) => (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66l.95-2.3c.48.17.98.3 1.34.3C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75C7 8 17 8 17 8z" />
      </svg>
    ),
  },
  {
    id: "equipment",
    name: "Equipment",
    href: "/explore?category=FOOD_ACCESSORIES&type=equipment",
    icon: ({ className = "w-4 h-4" }) => (
      <Layers className={className} />
    ),
  },
  {
    id: "food",
    name: "Food",
    href: "/explore?category=FOOD_ACCESSORIES&type=food",
    icon: ({ className = "w-4 h-4" }) => (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M18 6h-2c0-2.21-1.79-4-4-4S8 3.79 8 6H6c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-6-2c1.1 0 2 .9 2 2h-4c0-1.1.9-2 2-2zm6 16H6V8h2v2c0 .55.45 1 1 1s1-.45 1-1V8h4v2c0 .55.45 1 1 1s1-.45 1-1V8h2v12z" />
      </svg>
    ),
  },
];

export default function ExactCategoryBar() {
  const [activeCategory, setActiveCategory] = useState("pets");

  return (
    <div className="w-full py-4 relative z-10">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Horizontal Scroll / Carousel Container with Side Arrows */}
        <div className="flex items-center justify-between gap-2 sm:gap-3">
          
          {/* Left Arrow Button */}
          <button
            type="button"
            className="w-9 h-9 rounded-full bg-white border border-gray-200/90 shadow-2xs hover:bg-gray-50 flex items-center justify-center text-gray-700 transition-all flex-shrink-0"
            aria-label="Previous categories"
          >
            <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
          </button>

          {/* Category Pills List */}
          <div className="flex items-center gap-2.5 sm:gap-3 overflow-x-auto scrollbar-none py-1 flex-1 justify-start md:justify-center">
            
            {CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat.id;

              return (
                <Link
                  key={cat.id}
                  href={cat.href}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold transition-all whitespace-nowrap flex-shrink-0 ${
                    isActive
                      ? "bg-[#0C4E33] text-white shadow-md shadow-[#0C4E33]/20"
                      : "bg-white hover:bg-gray-50 text-gray-800 border border-gray-200/90 shadow-2xs hover:border-gray-300"
                  }`}
                >
                  <span className={isActive ? "text-white" : "text-[#0C4E33]"}>
                    {cat.icon({ className: "w-4 h-4" })}
                  </span>
                  <span>{cat.name}</span>
                </Link>
              );
            })}

            {/* Delivery Services Special Pill */}
            <Link
              href="/delivery"
              className="flex items-center gap-2.5 px-5 py-2 rounded-full bg-white hover:bg-gray-50 text-gray-800 border border-gray-200/90 shadow-2xs hover:border-gray-300 text-xs font-bold transition-all whitespace-nowrap flex-shrink-0"
            >
              <div className="w-7 h-7 rounded-full bg-[#EBF7EF] text-[#0C4E33] flex items-center justify-center">
                <Truck className="w-4 h-4" />
              </div>
              <div className="text-left leading-tight">
                <span>Delivery</span><br />
                <span className="text-[10px] text-gray-500 font-semibold">Services</span>
              </div>
            </Link>

          </div>

          {/* Right Arrow Button */}
          <button
            type="button"
            className="w-9 h-9 rounded-full bg-white border border-gray-200/90 shadow-2xs hover:bg-gray-50 flex items-center justify-center text-gray-700 transition-all flex-shrink-0"
            aria-label="Next categories"
          >
            <ChevronRight className="w-4 h-4 stroke-[2.5]" />
          </button>

        </div>

      </div>
    </div>
  );
}

