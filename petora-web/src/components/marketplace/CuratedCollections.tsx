"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";

interface CollectionItem {
  id: string;
  title: string;
  tagline: string;
  count: string;
  image: string;
  link: string;
  gradient: string;
  badge: string;
}

const COLLECTIONS: CollectionItem[] = [
  {
    id: "companions",
    title: "Puppies & Kittens",
    tagline: "Champion bloodlines & ethical home breeders",
    count: "120+ Listings",
    image: "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=800&q=80",
    link: "/explore?category=PETS",
    gradient: "from-black/70 via-black/30 to-transparent",
    badge: "Most Popular",
  },
  {
    id: "aquatics",
    title: "Exotic Discus & Marine",
    tagline: "Quarantine-certified livestock & corals",
    count: "85+ Listings",
    image: "https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?auto=format&fit=crop&w=800&q=80",
    link: "/explore?category=AQUATICS",
    gradient: "from-black/70 via-black/30 to-transparent",
    badge: "Live Arrival Guaranteed",
  },
  {
    id: "birds",
    title: "Hand-Tamed Aviary Birds",
    tagline: "Socialized parrots, cockatiels & finches",
    count: "45+ Listings",
    image: "https://images.unsplash.com/photo-1552728089-57bdde30beb3?auto=format&fit=crop&w=800&q=80",
    link: "/explore?category=BIRDS",
    gradient: "from-black/70 via-black/30 to-transparent",
    badge: "Exotic Aviary",
  },
  {
    id: "botanicals",
    title: "Rare Aroids & Bonsai",
    tagline: "Tissue-cultured exotics & aged bonsai",
    count: "60+ Listings",
    image: "https://images.unsplash.com/photo-1463936575829-25148e1db1b8?auto=format&fit=crop&w=800&q=80",
    link: "/explore?category=PLANTS",
    gradient: "from-black/70 via-black/30 to-transparent",
    badge: "Botanical Hub",
  },
];

export default function CuratedCollections() {
  return (
    <section className="py-12 sm:py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 sm:mb-10 gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-petora-highlight mb-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Curated Discoveries</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-black text-gray-900 tracking-tight">
              Explore by Passion
            </h2>
          </div>
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-petora-primary hover:text-petora-secondary transition-colors"
          >
            <span>View all categories</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 4 Bento / Grid Collection Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {COLLECTIONS.map((item) => (
            <Link
              key={item.id}
              href={item.link}
              className="group relative h-80 rounded-3xl overflow-hidden shadow-sm hover:shadow-[0_20px_40px_-15px_rgba(11,93,59,0.2)] transition-all duration-500 ease-out flex flex-col justify-end p-5"
            >
              {/* Image Background */}
              <img
                src={item.image}
                alt={item.title}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                loading="lazy"
              />

              {/* Gradient Scrim */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent transition-opacity group-hover:opacity-90" />

              {/* Top Badge */}
              <div className="absolute top-4 left-4 z-10">
                <span className="px-3 py-1 rounded-full bg-white/90 backdrop-blur-md text-gray-900 text-[11px] font-bold shadow-xs">
                  {item.badge}
                </span>
              </div>

              {/* Content Details */}
              <div className="relative z-10 space-y-1">
                <span className="text-[11px] font-semibold text-petora-lime uppercase tracking-wider block">
                  {item.count}
                </span>
                <h3 className="font-display font-bold text-xl text-white tracking-tight flex items-center justify-between">
                  <span>{item.title}</span>
                  <div className="w-7 h-7 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all -translate-y-1 group-hover:translate-y-0">
                    <ArrowUpRight className="w-4 h-4 text-white" />
                  </div>
                </h3>
                <p className="text-xs text-white/75 line-clamp-1">
                  {item.tagline}
                </p>
              </div>

            </Link>
          ))}
        </div>

      </div>
    </section>
  );
}

