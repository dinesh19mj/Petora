"use client";

import React, { useState, use } from "react";
import Link from "next/link";
import { 
  MapPin, 
  BadgeCheck, 
  Lock, 
  MessageSquareCheck, 
  Heart, 
  Share2, 
  ShieldCheck, 
  Truck, 
  Clock, 
  Sparkles,
  Layers,
  ChevronLeft
} from "lucide-react";
import EnquiryModal from "@/components/marketplace/EnquiryModal";
import { MOCK_LISTINGS } from "@/lib/mockData";
import { formatCurrency } from "@/lib/utils";
import toast from "react-hot-toast";

export default function ListingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const listing = MOCK_LISTINGS.find((l) => l.id === resolvedParams.id) || MOCK_LISTINGS[0];
  
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);

  return (
    <div className="min-h-screen bg-background py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Link href="/explore" className="hover:text-petora-forest flex items-center gap-1 font-semibold">
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Marketplace</span>
          </Link>
          <span>/</span>
          <Link href={`/categories/${listing.category.toLowerCase()}`} className="hover:text-petora-forest">
            {listing.category}
          </Link>
          <span>/</span>
          <span className="text-foreground truncate max-w-xs">{listing.title}</span>
        </div>

        {/* Main Grid: Gallery (Left) & Key Purchase Card (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          
          {/* Left Column: Media Gallery & Full Description */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Active Image Container */}
            <div className="relative aspect-[4/3] rounded-3xl overflow-hidden bg-petora-offwhite border border-border shadow-sm">
              <img
                src={listing.images[activeImageIndex] || listing.images[0]}
                alt={listing.title}
                className="w-full h-full object-cover"
              />
              {listing.isFeatured && (
                <div className="absolute top-4 left-4 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-petora-gold text-white text-xs font-bold shadow-md">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Featured Listing</span>
                </div>
              )}
            </div>

            {/* Thumbnail Row */}
            {listing.images.length > 1 && (
              <div className="flex items-center gap-3">
                {listing.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`relative w-20 h-20 rounded-2xl overflow-hidden border-2 transition-all ${
                      activeImageIndex === idx
                        ? "border-petora-forest shadow-md scale-105"
                        : "border-border opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Detailed Description */}
            <div className="bg-card p-6 sm:p-8 rounded-3xl border border-border space-y-4">
              <h3 className="font-serif font-bold text-xl text-petora-forest">
                Description & Lineage Details
              </h3>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed whitespace-pre-line">
                {listing.description}
              </p>
            </div>

            {/* Category Dynamic Attributes Table */}
            <div className="bg-card p-6 sm:p-8 rounded-3xl border border-border space-y-4">
              <h3 className="font-serif font-bold text-xl text-petora-forest">
                Specifications & Provenance
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Object.entries(listing.attributes).map(([key, value]) => (
                  <div key={key} className="p-3 rounded-2xl bg-petora-offwhite/80 border border-border/70 flex justify-between items-center text-xs">
                    <span className="font-medium text-muted-foreground uppercase tracking-wider">
                      {key.replace(/([A-Z])/g, " $1")}
                    </span>
                    <span className="font-bold text-foreground">
                      {value}
                    </span>
                  </div>
                ))}
                <div className="p-3 rounded-2xl bg-petora-offwhite/80 border border-border/70 flex justify-between items-center text-xs">
                  <span className="font-medium text-muted-foreground uppercase tracking-wider">
                    Available Stock
                  </span>
                  <span className="font-bold text-foreground">
                    {listing.availableQuantity} {listing.unitOfMeasure}
                  </span>
                </div>
                <div className="p-3 rounded-2xl bg-petora-offwhite/80 border border-border/70 flex justify-between items-center text-xs">
                  <span className="font-medium text-muted-foreground uppercase tracking-wider">
                    Wholesale Option
                  </span>
                  <span className="font-bold text-foreground">
                    {listing.isWholesale ? `Yes (MOQ: ${listing.minimumOrderQuantity})` : "Retail Only"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Pricing, Seller Profile & Direct Lead Unlock Action */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Primary Action Card */}
            <div className="bg-card p-6 sm:p-8 rounded-3xl border border-border shadow-card space-y-6 sticky top-28">
              
              {/* Header Info */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="px-2.5 py-1 rounded-full bg-petora-offwhite font-bold text-petora-forest uppercase tracking-wider">
                    {listing.subcategoryName}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{listing.city}, {listing.state}</span>
                  </span>
                </div>

                <h1 className="font-serif font-black text-2xl sm:text-3xl text-foreground leading-tight">
                  {listing.title}
                </h1>
              </div>

              {/* Price Banner */}
              <div className="p-4 rounded-2xl bg-petora-offwhite border border-border/80 flex items-center justify-between">
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-serif font-black text-3xl text-petora-forest">
                      {formatCurrency(listing.price)}
                    </span>
                    <span className="text-xs text-muted-foreground font-semibold">
                      / {listing.unitOfMeasure}
                    </span>
                  </div>
                  {listing.isNegotiable && (
                    <span className="text-xs text-petora-leaf font-bold uppercase tracking-wider">
                      Price Negotiable
                    </span>
                  )}
                </div>

                {listing.isWholesale && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-petora-forest text-white text-xs font-semibold">
                    <Layers className="w-3 h-3" />
                    <span>MOQ: {listing.minimumOrderQuantity}</span>
                  </span>
                )}
              </div>

              {/* Seller Trust Banner */}
              <div className="p-4 rounded-2xl bg-card border border-border flex items-center justify-between">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5 font-bold text-sm text-foreground">
                    <span>{listing.sellerBusinessName}</span>
                    {listing.sellerVerified && (
                      <span title="Verified Ethical Seller">
                        <BadgeCheck className="w-4 h-4 text-petora-leaf" />
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground block">
                    Verified Breeder / Commercial Nursery
                  </span>
                </div>
                <Link
                  href="/seller/storefront"
                  className="text-xs font-bold text-petora-forest hover:underline"
                >
                  View Storefront
                </Link>
              </div>

              {/* Contact Locked Notice */}
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-900 space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold text-amber-800">
                  <Lock className="w-4 h-4 text-amber-600" />
                  <span>Direct Seller Contacts are Protected</span>
                </div>
                <p className="leading-relaxed">
                  Seller&apos;s direct phone number and WhatsApp channel will unlock immediately once you submit your enquiry below.
                </p>
              </div>

              {/* Primary Call to Action: Enquire Now */}
              <div className="space-y-3">
                <button
                  onClick={() => setIsEnquiryOpen(true)}
                  className="w-full py-4 rounded-2xl bg-petora-forest hover:bg-petora-forest-light text-white font-bold text-base tracking-wide shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
                >
                  <MessageSquareCheck className="w-5 h-5" />
                  <span>Enquire Now to Unlock Contact</span>
                </button>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      setIsFavorite(!isFavorite);
                      toast.success(isFavorite ? "Removed from saved" : "Saved to favorites");
                    }}
                    className={`flex-1 py-3 rounded-2xl border text-xs font-bold flex items-center justify-center gap-2 transition-colors ${
                      isFavorite 
                        ? "border-red-200 bg-red-50 text-red-600" 
                        : "border-border hover:bg-petora-offwhite text-foreground"
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isFavorite ? "fill-red-600 text-red-600" : ""}`} />
                    <span>{isFavorite ? "Saved" : "Save Listing"}</span>
                  </button>

                  <button
                    onClick={() => {
                      if (navigator.share) {
                        navigator.share({ title: listing.title, url: window.location.href });
                      } else {
                        navigator.clipboard.writeText(window.location.href);
                        toast.success("Link copied to clipboard!");
                      }
                    }}
                    className="p-3 rounded-2xl border border-border hover:bg-petora-offwhite text-foreground transition-colors"
                    title="Share listing"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Pet Transport Notice */}
              <div className="pt-4 border-t border-border flex items-center gap-3 text-xs text-muted-foreground">
                <Truck className="w-4 h-4 text-petora-forest flex-shrink-0" />
                <span>Need specialized transport? Inter-city AC delivery partners are available.</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enquiry Modal */}
      <EnquiryModal
        listing={listing}
        isOpen={isEnquiryOpen}
        onClose={() => setIsEnquiryOpen(false)}
      />
    </div>
  );
}

