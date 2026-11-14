"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  Heart, 
  MapPin, 
  BadgeCheck, 
  PhoneCall,
  Sparkles,
  Layers,
  ShieldCheck,
  ArrowRight
} from "lucide-react";
import { Listing } from "@/types";
import { formatCurrency } from "@/lib/utils";

interface ProductCardProps {
  listing: Listing;
  onEnquire: (listing: Listing) => void;
}

export default function ProductCard({ listing, onEnquire }: ProductCardProps) {
  const [isFavorite, setIsFavorite] = useState(false);

  // Category specific accent color for subtle badge highlights
  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case "PETS": return "bg-emerald-50 text-petora-primary border-emerald-100";
      case "AQUATICS": return "bg-sky-50 text-petora-aqua border-sky-100";
      case "BIRDS": return "bg-amber-50 text-petora-highlight border-amber-100";
      case "PLANTS": return "bg-green-50 text-petora-secondary border-green-100";
      default: return "bg-gray-50 text-gray-700 border-gray-100";
    }
  };

  return (
    <div className="group bg-white rounded-3xl border border-gray-100/90 hover:border-petora-secondary/40 transition-all duration-300 hover:shadow-[0_20px_45px_-12px_rgba(11,93,59,0.12)] flex flex-col overflow-hidden relative">
      
      {/* Media Container with 4:3 Ratio */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-50">
        <Link href={`/listings/${listing.id}`} className="block w-full h-full">
          <img
            src={listing.images[0] || "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=600&q=80"}
            alt={listing.title}
            className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-500 ease-out"
            loading="lazy"
          />
        </Link>

        {/* Top Floating Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10 pointer-events-none">
          {listing.isFeatured && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gradient-to-r from-petora-highlight to-amber-500 text-white text-[10px] font-bold tracking-wide shadow-sm">
              <Sparkles className="w-2.5 h-2.5" />
              <span>Featured</span>
            </span>
          )}
          {listing.isWholesale && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-petora-primary text-white text-[10px] font-semibold tracking-wide shadow-sm">
              <Layers className="w-2.5 h-2.5" />
              <span>Wholesale (MOQ: {listing.minimumOrderQuantity})</span>
            </span>
          )}
        </div>

        {/* Floating Favorite Heart Button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setIsFavorite(!isFavorite);
          }}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full backdrop-blur-md flex items-center justify-center transition-all duration-200 z-10 ${
            isFavorite 
              ? "bg-red-50 text-red-500 shadow-md scale-105" 
              : "bg-white/85 hover:bg-white text-gray-700 hover:text-red-500 shadow-sm"
          }`}
          aria-label="Save to favorites"
        >
          <Heart className={`w-4 h-4 transition-transform active:scale-75 ${isFavorite ? "fill-red-500 text-red-500" : ""}`} />
        </button>

        {/* Subcategory Tag */}
        <div className="absolute bottom-2.5 left-3">
          <span className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border backdrop-blur-md shadow-2xs ${getCategoryColor(listing.category)}`}>
            {listing.subcategoryName}
          </span>
        </div>

        {/* Direct Contact Unlock Tag Pill */}
        <div className="absolute bottom-2.5 right-3 opacity-90 group-hover:opacity-100 transition-opacity">
          <span className="px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md text-white text-[10px] font-medium flex items-center gap-1">
            <PhoneCall className="w-2.5 h-2.5 text-petora-lime" />
            <span>Direct Unlock</span>
          </span>
        </div>
      </div>

      {/* Card Details Body */}
      <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between gap-3">
        <div className="space-y-1.5">
          {/* Seller Name & Location */}
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span className="inline-flex items-center gap-1 font-semibold text-gray-800 truncate max-w-[170px]">
              {listing.sellerBusinessName}
              {listing.sellerVerified && (
                <span title="Verified Breeder / Seller">
                  <BadgeCheck className="w-3.5 h-3.5 text-petora-secondary flex-shrink-0" />
                </span>
              )}
            </span>
            <span className="flex items-center gap-1 text-[11px] text-gray-500">
              <MapPin className="w-3 h-3 text-gray-400" />
              <span>{listing.city}</span>
            </span>
          </div>

          {/* Listing Title */}
          <Link href={`/listings/${listing.id}`} className="block group-hover:text-petora-primary transition-colors">
            <h3 className="font-display font-bold text-[15px] sm:text-base text-gray-900 leading-snug line-clamp-2">
              {listing.title}
            </h3>
          </Link>

          {/* Key Attributes Pills */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {Object.entries(listing.attributes).slice(0, 2).map(([key, value]) => (
              <span key={key} className="text-[11px] px-2 py-0.5 rounded-md bg-gray-50 text-gray-600 border border-gray-100 font-medium">
                {value}
              </span>
            ))}
            <span className="text-[11px] px-2 py-0.5 rounded-md bg-emerald-50/70 text-petora-primary border border-emerald-100/50 font-medium flex items-center gap-0.5">
              <ShieldCheck className="w-2.5 h-2.5" />
              Health Checked
            </span>
          </div>
        </div>

        {/* Pricing & Direct Enquiry Trigger */}
        <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-1">
              <span className="font-display font-black text-lg text-petora-primary">
                {formatCurrency(listing.price)}
              </span>
              <span className="text-[11px] text-gray-400 font-medium">/{listing.unitOfMeasure}</span>
            </div>
            {listing.isNegotiable && (
              <span className="text-[10px] text-petora-secondary font-bold uppercase tracking-wider block">
                Negotiable
              </span>
            )}
          </div>

          {/* Enquire Button */}
          <button
            onClick={() => onEnquire(listing)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-petora-primary hover:bg-petora-forest-dark text-white font-bold text-xs tracking-wide transition-all shadow-sm hover:shadow group/btn"
          >
            <span>Enquire</span>
            <ArrowRight className="w-3 h-3 group-hover/btn:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
}
