"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import FloatingCategoryDock from "./FloatingCategoryDock";

export interface HeroSlide {
  id: string;
  category: string;
  link: string;
  image: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "pets-slide",
    category: "PETS",
    link: "/explore?category=PETS",
    image: "/hero/pets.png",
  },
  {
    id: "birds-slide",
    category: "BIRDS",
    link: "/explore?category=BIRDS",
    image: "/hero/birds.png",
  },
  {
    id: "fish-slide",
    category: "AQUATICS",
    link: "/explore?category=AQUATICS",
    image: "/hero/fish.png",
  },
  {
    id: "aquatic-slide",
    category: "PLANTS",
    link: "/explore?category=PLANTS",
    image: "/hero/aquatic.png",
  },
];

export default function HeroCarousel() {
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const nextSlide = useCallback(() => {
    setCurrent((prev) => (prev + 1) % HERO_SLIDES.length);
  }, []);

  const prevSlide = useCallback(() => {
    setCurrent((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  }, []);

  useEffect(() => {
    if (!isPaused) {
      timerRef.current = setInterval(() => {
        nextSlide();
      }, 5500);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPaused, nextSlide]);

  const slide = HERO_SLIDES[current];

  return (
    <div 
      className="relative w-full overflow-hidden bg-[#EFF6F0]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      aria-label="Petora Hero Banner Carousel"
    >
      {/* Main Banner Visual Area */}
      <div className="relative w-full aspect-[16/9] sm:aspect-[2/1] max-h-[640px] overflow-hidden flex items-center justify-center">
        
        {/* Animated Banner Slide */}
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeInOut" }}
            className="absolute inset-0 w-full h-full"
          >
            <Link 
              href={slide.link} 
              className="block w-full h-full group cursor-pointer"
              aria-label={`View ${slide.category} listings`}
            >
              <img
                src={slide.image}
                alt={`Petora ${slide.category} Banner`}
                className="w-full h-full object-cover object-center"
              />
            </Link>
          </motion.div>
        </AnimatePresence>

        {/* Carousel Left Circular Arrow */}
        <div className="absolute left-3 sm:left-6 z-30">
          <button
            onClick={prevSlide}
            aria-label="Previous Slide"
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/95 hover:bg-white text-gray-800 hover:text-petora-primary shadow-[0_4px_16px_rgba(0,0,0,0.15)] border border-gray-100 flex items-center justify-center transition-all hover:scale-105 active:scale-95"
          >
            <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>

        {/* Carousel Right Circular Arrow */}
        <div className="absolute right-3 sm:right-6 z-30">
          <button
            onClick={nextSlide}
            aria-label="Next Slide"
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/95 hover:bg-white text-gray-800 hover:text-petora-primary shadow-[0_4px_16px_rgba(0,0,0,0.15)] border border-gray-100 flex items-center justify-center transition-all hover:scale-105 active:scale-95"
          >
            <ChevronRight className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>

        {/* Pagination Dots */}
        <div className="absolute bottom-20 sm:bottom-24 left-0 right-0 z-30 flex justify-center">
          <div className="flex items-center gap-2 bg-white/80 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-gray-200/50 shadow-sm">
            {HERO_SLIDES.map((s, idx) => (
              <button
                key={s.id}
                onClick={() => setCurrent(idx)}
                aria-label={`Slide ${idx + 1}`}
                className={`transition-all duration-300 ${
                  current === idx
                    ? "w-7 h-2.5 rounded-full bg-petora-primary"
                    : "w-2.5 h-2.5 rounded-full bg-gray-300 hover:bg-gray-400"
                }`}
              />
            ))}
          </div>
        </div>

      </div>

      {/* Sleek, Modern, Redesigned Floating Categories Dock */}
      <FloatingCategoryDock />
    </div>
  );
}
