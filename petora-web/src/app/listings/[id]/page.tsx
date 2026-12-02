"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  MapPin,
  BadgeCheck,
  Lock,
  MessageSquareCheck,
  Heart,
  Share2,
  Truck,
  Sparkles,
  Layers,
  ChevronLeft,
  ChevronRight,
  Eye,
  Video,
  CheckCircle2,
  Navigation,
  AlertCircle,
  Store,
  ArrowRight,
  Images,
  Maximize2,
  X
} from "lucide-react";
import EnquiryModal from "@/components/marketplace/EnquiryModal";
import { useAuthStore } from "@/stores/authStore";
import {
  fetchListingRawById,
  mapApiListingToUiListing,
  ListingResponseDto
} from "@/lib/api/listings";
import { Listing } from "@/types";
import { formatCurrency } from "@/lib/utils";
import toast from "react-hot-toast";

export default function ListingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const router = useRouter();
  const { user } = useAuthStore();

  const [rawListing, setRawListing] = useState<ListingResponseDto | null>(null);
  const [uiListing, setUiListing] = useState<Listing | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [mobileMediaMode, setMobileMediaMode] = useState<"PHOTO" | "VIDEO">("PHOTO");
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    fetchListingRawById(resolvedParams.id)
      .then((dto) => {
        if (!active) return;
        setRawListing(dto);
        setUiListing(dto ? mapApiListingToUiListing(dto) : null);
        setActiveImageIndex(0);
        setMobileMediaMode("PHOTO");
      })
      .catch(() => {
        if (active) {
          setRawListing(null);
          setUiListing(null);
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [resolvedParams.id]);

  const handleShare = () => {
    if (!rawListing) return;
    if (navigator.share) {
      navigator.share({ title: rawListing.title, url: window.location.href }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F6F8F3] py-6 sm:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 animate-pulse">
          <div className="h-4 w-48 bg-[#E3ECE0] rounded-full" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-4">
              <div className="aspect-[4/3] rounded-3xl bg-white border border-[#E2EBE0]" />
              <div className="h-36 rounded-3xl bg-white border border-[#E2EBE0]" />
            </div>
            <div className="lg:col-span-5">
              <div className="h-96 rounded-3xl bg-white border border-[#E2EBE0]" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!rawListing || !uiListing) {
    return (
      <div className="min-h-screen bg-[#F6F8F3] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-white rounded-[28px] border border-[#DCE8D8] p-8 text-center space-y-4 shadow-sm">
          <AlertCircle className="w-10 h-10 text-amber-500 mx-auto" />
          <h1 className="font-display font-black text-lg text-[#062B1A]">Listing not found</h1>
          <p className="text-xs text-gray-500">
            This listing may have expired or been removed by the seller.
          </p>
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-[#062B1A] text-[#B5F456] font-display font-black text-xs"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to Explore</span>
          </Link>
        </div>
      </div>
    );
  }

  const images =
    rawListing.images && rawListing.images.length > 0 ? rawListing.images : uiListing.images;

  const locationParts = [rawListing.city, rawListing.district, rawListing.state].filter(
    (v) => v && v.trim().length > 0
  );
  const fullLocation = locationParts.join(", ");
  const isOwnListing = Boolean(
    user?.uuid &&
      rawListing.sellerUserUuid &&
      user.uuid.toLowerCase() === rawListing.sellerUserUuid.toLowerCase()
  );

  return (
    <div className="min-h-screen bg-[#F6F8F3]">
      {/* ========================================================================= */}
      {/* MOBILE VIEW (block lg:hidden) — App-Native Compact Listing Detail         */}
      {/* ========================================================================= */}
      <div className="block lg:hidden pb-28 bg-[#F6F8F3] min-h-screen">
        {/* 1. Compact Mobile Top Action Bar (Outside Image) */}
        <div className="px-3.5 pt-2.5 pb-2 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => router.back()}
            className="w-8 h-8 rounded-full bg-white border border-[#DCE8D8] text-gray-800 flex items-center justify-center shadow-2xs active:scale-90 transition-transform"
            aria-label="Go back"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {rawListing.videoUrl ? (
            <div className="inline-flex items-center gap-1 p-0.5 rounded-full bg-white border border-[#DCE8D8] shadow-2xs">
              <button
                type="button"
                onClick={() => setMobileMediaMode("PHOTO")}
                className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold inline-flex items-center gap-1 transition-all ${
                  mobileMediaMode === "PHOTO"
                    ? "bg-[#062B1A] text-[#B5F456]"
                    : "text-gray-600"
                }`}
              >
                <Images className="w-3 h-3" />
                <span>Photos</span>
              </button>
              <button
                type="button"
                onClick={() => setMobileMediaMode("VIDEO")}
                className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold inline-flex items-center gap-1 transition-all ${
                  mobileMediaMode === "VIDEO"
                    ? "bg-[#062B1A] text-[#B5F456]"
                    : "text-gray-600"
                }`}
              >
                <Video className="w-3 h-3" />
                <span>Video</span>
              </button>
            </div>
          ) : (
            <span className="text-[11px] font-extrabold text-gray-500 truncate">
              {rawListing.subcategory || rawListing.categoryCode}
            </span>
          )}

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleShare}
              className="w-8 h-8 rounded-full bg-white border border-[#DCE8D8] text-gray-700 flex items-center justify-center shadow-2xs active:scale-90 transition-transform"
              aria-label="Share listing"
            >
              <Share2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsFavorite((f) => !f);
                toast.success(isFavorite ? "Removed from saved" : "Saved to favorites");
              }}
              className={`w-8 h-8 rounded-full border flex items-center justify-center shadow-2xs active:scale-90 transition-all ${
                isFavorite
                  ? "bg-rose-500 border-rose-400 text-white"
                  : "bg-white border-[#DCE8D8] text-gray-700"
              }`}
              aria-label="Save listing"
            >
              <Heart className={`w-3.5 h-3.5 ${isFavorite ? "fill-white text-white" : ""}`} />
            </button>
          </div>
        </div>

        {/* 2. Adaptive Full-Fit Media Frame (Handles Both Portrait & Landscape Cleanly) */}
        <div className="px-3.5 space-y-2">
          <div className="relative w-full h-[230px] sm:h-[260px] rounded-[22px] bg-[#0C2217] border border-[#DCE8D8] overflow-hidden flex items-center justify-center shadow-2xs">
            {mobileMediaMode === "VIDEO" && rawListing.videoUrl ? (
              <video
                src={rawListing.videoUrl}
                controls
                playsInline
                autoPlay
                className="w-full h-full object-contain bg-black"
              />
            ) : (
              <>
                {/* Ambient Color-Matched Blurred Backdrop (eliminates awkward bars on portrait/wide photos) */}
                <img
                  src={images[activeImageIndex] || images[0]}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover scale-125 blur-2xl opacity-55 brightness-75 pointer-events-none select-none"
                />

                {/* Crisp Full-Fit Foreground Image (Zero Cropping) */}
                <button
                  type="button"
                  onClick={() => setIsLightboxOpen(true)}
                  className="relative z-10 w-full h-full flex items-center justify-center cursor-zoom-in"
                  aria-label="View full screen image"
                >
                  <img
                    src={images[activeImageIndex] || images[0]}
                    alt={rawListing.title}
                    className="max-w-full max-h-full object-contain drop-shadow-[0_6px_18px_rgba(0,0,0,0.35)]"
                  />
                </button>

                {/* Tap-to-Expand Hint */}
                <button
                  type="button"
                  onClick={() => setIsLightboxOpen(true)}
                  className="absolute bottom-2 left-2 z-20 w-7 h-7 rounded-full bg-black/50 backdrop-blur-md text-white flex items-center justify-center active:scale-90 transition-transform"
                  aria-label="Expand image"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </>
            )}

            {mobileMediaMode === "PHOTO" && images.length > 1 && (
              <span className="absolute bottom-2 right-2 z-20 px-2 py-0.5 rounded-full bg-black/55 backdrop-blur-md text-white text-[9.5px] font-bold">
                {activeImageIndex + 1} / {images.length}
              </span>
            )}
          </div>

          {/* Compact Thumbnail Strip */}
          {images.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-0.5">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setMobileMediaMode("PHOTO");
                    setActiveImageIndex(idx);
                  }}
                  className={`w-12 h-12 rounded-xl overflow-hidden border-2 shrink-0 bg-white transition-all ${
                    mobileMediaMode === "PHOTO" && activeImageIndex === idx
                      ? "border-[#0C4E33] shadow-2xs"
                      : "border-[#DCE8D8] opacity-70"
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 3. Details Content Stack */}
        <div className="px-3.5 pt-3 space-y-3">

          {/* Primary Title, Price & Location Card */}
          <div className="bg-white rounded-[24px] border border-[#E2EBE0] p-4 shadow-[0_6px_20px_-10px_rgba(6,43,26,0.1)] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-[#EBF7F0] text-[#0C4E33] text-[10px] font-black uppercase tracking-wider truncate">
                {rawListing.subcategory || rawListing.categoryCode}
              </span>
              <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-gray-400 shrink-0">
                <Eye className="w-3 h-3" />
                {rawListing.viewsCount ?? 0} views
              </span>
            </div>

            <h1 className="font-display font-black text-[18px] text-gray-900 leading-snug">
              {rawListing.title}
            </h1>

            <div className="flex items-center justify-between gap-2 pt-0.5">
              <div className="flex items-baseline gap-1">
                <span className="font-display font-black text-2xl text-[#062B1A] leading-none">
                  {formatCurrency(Number(rawListing.price))}
                </span>
                {rawListing.unitOfMeasure && (
                  <span className="text-[11px] font-semibold text-gray-400">
                    / {rawListing.unitOfMeasure}
                  </span>
                )}
              </div>

              <span className="px-2.5 py-1 rounded-full bg-[#F2F8F0] border border-[#D8E9D4] text-[#0C4E33] text-[10px] font-extrabold">
                {rawListing.availableQuantity} in stock
              </span>
            </div>

            {/* Location + Optional Maps Pin */}
            <div className="pt-2 border-t border-[#F0F5EE] flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-600 truncate">
                <MapPin className="w-3.5 h-3.5 text-[#0C4E33] shrink-0" />
                <span className="truncate">{fullLocation}</span>
              </span>

              {rawListing.latitude != null && rawListing.longitude != null && (
                <a
                  href={`https://www.google.com/maps?q=${rawListing.latitude},${rawListing.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EBF7F0] text-[#0C4E33] text-[10px] font-extrabold shrink-0"
                >
                  <Navigation className="w-3 h-3" />
                  <span>Map</span>
                </a>
              )}
            </div>
          </div>

          {/* Verified Seller Strip */}
          <div className="bg-gradient-to-r from-[#062B1A] via-[#0B472E] to-[#0E593A] rounded-[22px] p-3.5 text-white flex items-center justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#B5F456] text-[#062B1A] flex items-center justify-center shrink-0">
                <Store className="w-5 h-5 stroke-[2.3]" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1 font-display font-black text-xs text-white">
                  <span className="truncate">{rawListing.sellerBusinessName}</span>
                  {rawListing.isVerifiedSeller && (
                    <BadgeCheck className="w-3.5 h-3.5 text-[#B5F456] shrink-0" />
                  )}
                </div>
                <div className="text-[10px] text-white/75 font-medium truncate mt-0.5">
                  {isOwnListing
                    ? "Your storefront listing"
                    : "Phone & WhatsApp unlock on enquiry"}
                </div>
              </div>
            </div>
            {isOwnListing ? (
              <Link
                href="/seller/listings"
                className="px-3 py-1.5 rounded-xl bg-[#B5F456] text-[#062B1A] text-[10.5px] font-black shrink-0 active:scale-95 transition-transform"
              >
                Manage
              </Link>
            ) : (
              <div className="w-8 h-8 rounded-full bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                <Lock className="w-3.5 h-3.5 text-[#B5F456]" />
              </div>
            )}
          </div>

          {/* Trust Highlights */}
          {rawListing.tags && rawListing.tags.length > 0 && (
            <div className="bg-white rounded-[22px] border border-[#E2EBE0] p-3.5 space-y-2">
              <h2 className="font-display font-black text-xs text-[#062B1A]">Highlights</h2>
              <div className="flex flex-wrap gap-1.5">
                {rawListing.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EBF7F0] text-[#0C4E33] text-[10.5px] font-bold"
                  >
                    <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                    <span>{tag}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Description */}
          <div className="bg-white rounded-[22px] border border-[#E2EBE0] p-4 space-y-1.5">
            <h2 className="font-display font-black text-xs text-[#062B1A]">About this Listing</h2>
            <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-line">
              {rawListing.description || "No additional description provided by the seller."}
            </p>
          </div>

          {/* Compact 2x2 Specs Grid */}
          <div className="bg-white rounded-[22px] border border-[#E2EBE0] p-4 space-y-2.5">
            <h2 className="font-display font-black text-xs text-[#062B1A]">Quick Details</h2>
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2.5 rounded-2xl bg-[#F6FAF5] border border-[#E2EBE0]">
                <div className="text-[9.5px] font-bold uppercase text-gray-400">Category</div>
                <div className="text-xs font-extrabold text-gray-900 mt-0.5 truncate">
                  {rawListing.categoryCode}
                </div>
              </div>
              <div className="p-2.5 rounded-2xl bg-[#F6FAF5] border border-[#E2EBE0]">
                <div className="text-[9.5px] font-bold uppercase text-gray-400">Type</div>
                <div className="text-xs font-extrabold text-gray-900 mt-0.5 truncate">
                  {rawListing.subcategory || "Standard"}
                </div>
              </div>
              <div className="p-2.5 rounded-2xl bg-[#F6FAF5] border border-[#E2EBE0]">
                <div className="text-[9.5px] font-bold uppercase text-gray-400">Availability</div>
                <div className="text-xs font-extrabold text-gray-900 mt-0.5 truncate">
                  {rawListing.availableQuantity} {rawListing.unitOfMeasure}
                </div>
              </div>
              <div className="p-2.5 rounded-2xl bg-[#F6FAF5] border border-[#E2EBE0]">
                <div className="text-[9.5px] font-bold uppercase text-gray-400">Order Mode</div>
                <div className="text-xs font-extrabold text-gray-900 mt-0.5 truncate">
                  {rawListing.minimumOrderQuantity > 1
                    ? `MOQ ${rawListing.minimumOrderQuantity}`
                    : "Single / Retail"}
                </div>
              </div>
            </div>
          </div>

          {/* Transport Micro-Strip */}
          <div className="px-3.5 py-3 rounded-2xl bg-[#EEF6EC] border border-[#DCEAD8] flex items-center gap-2.5 text-[11px] text-gray-700 font-medium">
            <Truck className="w-4 h-4 text-[#0C4E33] shrink-0" />
            <span>Inter-city AC pet transport partners available on request.</span>
          </div>
        </div>

        {/* 3. Floating Mobile CTA Pill Dock (Hidden for the Seller's Own Listing) */}
        {!isOwnListing && (
          <div className="fixed bottom-4 inset-x-3.5 max-w-[390px] mx-auto z-40">
            <div className="bg-[#062B1A]/95 backdrop-blur-xl rounded-[24px] p-2 pl-4 border border-white/15 shadow-[0_14px_34px_rgba(6,43,26,0.45)] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[9px] font-bold uppercase tracking-wider text-white/60 leading-none">
                  Price
                </div>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="font-display font-black text-base text-white leading-none">
                    {formatCurrency(Number(rawListing.price))}
                  </span>
                  {rawListing.unitOfMeasure && (
                    <span className="text-[10px] font-semibold text-white/65">
                      /{rawListing.unitOfMeasure}
                    </span>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsEnquiryOpen(true)}
                className="px-4 py-3 rounded-[18px] bg-[#B5F456] hover:bg-[#c5f873] text-[#062B1A] font-display font-black text-xs shadow-md active:scale-95 transition-all flex items-center justify-center gap-1.5 shrink-0"
              >
                <MessageSquareCheck className="w-4 h-4 shrink-0" />
                <span>Enquire Now</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0 stroke-[2.6]" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* DESKTOP VIEW (hidden lg:block) — Untouched Clean Desktop Layout           */}
      {/* ========================================================================= */}
      <div className="hidden lg:block py-10 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Breadcrumb Navigation */}
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Link
              href="/explore"
              className="hover:text-[#0C4E33] flex items-center gap-1 font-bold shrink-0"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Marketplace</span>
            </Link>
            <span>/</span>
            <Link
              href={`/explore?category=${rawListing.categoryCode}`}
              className="hover:text-[#0C4E33] font-semibold shrink-0"
            >
              {rawListing.categoryCode}
            </Link>
            <span>/</span>
            <span className="text-gray-900 font-semibold truncate">{rawListing.title}</span>
          </div>

          <div className="grid grid-cols-12 gap-10">
            {/* Left Column */}
            <div className="col-span-7 space-y-5">
              <div className="relative aspect-[4/3] rounded-[26px] overflow-hidden bg-white border border-[#E2EBE0] shadow-xs">
                <img
                  src={images[activeImageIndex] || images[0]}
                  alt={rawListing.title}
                  className="w-full h-full object-cover"
                />
                {rawListing.isFeatured && (
                  <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-500 text-white text-xs font-bold shadow-md">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Featured</span>
                  </div>
                )}
              </div>

              {images.length > 1 && (
                <div className="flex items-center gap-2.5 overflow-x-auto scrollbar-none pb-1">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveImageIndex(idx)}
                      className={`relative w-20 h-20 rounded-2xl overflow-hidden border-2 shrink-0 transition-all ${
                        activeImageIndex === idx
                          ? "border-[#0C4E33] shadow-sm scale-[1.03]"
                          : "border-[#DCE8D8] opacity-75 hover:opacity-100"
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              {rawListing.videoUrl && (
                <div className="bg-white p-5 rounded-[26px] border border-[#E2EBE0] space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                      <Video className="w-4 h-4" />
                    </div>
                    <h3 className="font-display font-black text-sm text-[#062B1A]">
                      Live Video Preview
                    </h3>
                  </div>
                  <div className="rounded-2xl overflow-hidden bg-black border border-[#DCE8D8]">
                    <video
                      src={rawListing.videoUrl}
                      controls
                      playsInline
                      className="w-full max-h-72 object-contain bg-black"
                    />
                  </div>
                </div>
              )}

              {rawListing.tags && rawListing.tags.length > 0 && (
                <div className="bg-white p-6 rounded-[26px] border border-[#E2EBE0] space-y-3">
                  <h3 className="font-display font-black text-sm text-[#062B1A]">Highlights</h3>
                  <div className="flex flex-wrap gap-2">
                    {rawListing.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#EBF7F0] border border-[#CBE7D5] text-[#0C4E33] text-xs font-bold"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{tag}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-white p-6 rounded-[26px] border border-[#E2EBE0] space-y-2.5">
                <h3 className="font-display font-black text-base text-[#062B1A]">
                  Description &amp; Details
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
                  {rawListing.description || "No additional description provided by the seller."}
                </p>
              </div>

              <div className="bg-white p-6 rounded-[26px] border border-[#E2EBE0] space-y-3.5">
                <h3 className="font-display font-black text-base text-[#062B1A]">
                  Specifications &amp; Location
                </h3>
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="p-3 rounded-2xl bg-[#F6FAF5] border border-[#E2EBE0] flex justify-between items-center text-xs">
                    <span className="font-semibold text-gray-500">Category</span>
                    <span className="font-extrabold text-gray-900">{rawListing.categoryCode}</span>
                  </div>
                  {rawListing.subcategory && (
                    <div className="p-3 rounded-2xl bg-[#F6FAF5] border border-[#E2EBE0] flex justify-between items-center text-xs">
                      <span className="font-semibold text-gray-500">Subcategory</span>
                      <span className="font-extrabold text-gray-900">{rawListing.subcategory}</span>
                    </div>
                  )}
                  <div className="p-3 rounded-2xl bg-[#F6FAF5] border border-[#E2EBE0] flex justify-between items-center text-xs">
                    <span className="font-semibold text-gray-500">Available Stock</span>
                    <span className="font-extrabold text-gray-900">
                      {rawListing.availableQuantity} {rawListing.unitOfMeasure}
                    </span>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#F6FAF5] border border-[#E2EBE0] flex justify-between items-center text-xs">
                    <span className="font-semibold text-gray-500">Order Type</span>
                    <span className="font-extrabold text-gray-900">
                      {rawListing.minimumOrderQuantity > 1
                        ? `Wholesale (MOQ: ${rawListing.minimumOrderQuantity})`
                        : "Retail / Single"}
                    </span>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#F6FAF5] border border-[#E2EBE0] flex justify-between items-center text-xs col-span-2">
                    <span className="font-semibold text-gray-500">Location</span>
                    <span className="font-extrabold text-gray-900 text-right">{fullLocation}</span>
                  </div>
                </div>

                {rawListing.latitude != null && rawListing.longitude != null && (
                  <a
                    href={`https://www.google.com/maps?q=${rawListing.latitude},${rawListing.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EBF7F0] border border-[#CBE7D5] text-[#0C4E33] text-xs font-extrabold hover:bg-[#DCF0E4] transition-colors"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Open Pickup Pin in Google Maps</span>
                  </a>
                )}
              </div>
            </div>

            {/* Right Column */}
            <div className="col-span-5">
              <div className="bg-white p-6 rounded-[28px] border border-[#E2EBE0] shadow-xs space-y-5 sticky top-24">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="px-2.5 py-1 rounded-full bg-[#EBF7F0] font-extrabold text-[#0C4E33] uppercase tracking-wider text-[10.5px]">
                      {rawListing.subcategory || rawListing.categoryCode}
                    </span>
                    <span className="inline-flex items-center gap-1 text-gray-500 font-semibold">
                      <Eye className="w-3.5 h-3.5" />
                      <span>{rawListing.viewsCount ?? 0} views</span>
                    </span>
                  </div>

                  <h1 className="font-display font-black text-2xl text-gray-900 leading-snug">
                    {rawListing.title}
                  </h1>

                  <div className="flex items-center gap-1 text-xs text-gray-500 font-semibold">
                    <MapPin className="w-3.5 h-3.5 text-[#0C4E33] shrink-0" />
                    <span>{fullLocation}</span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#F5FAF4] border border-[#DCE8D8] flex items-center justify-between">
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-display font-black text-3xl text-[#062B1A]">
                      {formatCurrency(Number(rawListing.price))}
                    </span>
                    {rawListing.unitOfMeasure && (
                      <span className="text-xs text-gray-500 font-semibold">
                        / {rawListing.unitOfMeasure}
                      </span>
                    )}
                  </div>

                  {rawListing.minimumOrderQuantity > 1 && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#062B1A] text-[#B5F456] text-[10.5px] font-black">
                      <Layers className="w-3 h-3" />
                      <span>MOQ: {rawListing.minimumOrderQuantity}</span>
                    </span>
                  )}
                </div>

                <div className="p-3.5 rounded-2xl bg-[#FAFDF9] border border-[#E2EBE0] flex items-center justify-between gap-2">
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-1.5 font-display font-black text-sm text-gray-900">
                      <span className="truncate">{rawListing.sellerBusinessName}</span>
                      {rawListing.isVerifiedSeller && (
                        <BadgeCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                      )}
                    </div>
                    <span className="text-[11px] text-gray-500 font-semibold block">
                      Verified Petora Seller
                    </span>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#EBF7F0] text-[#0C4E33] text-[10px] font-extrabold shrink-0">
                    {rawListing.status}
                  </span>
                </div>

                {isOwnListing ? (
                  <div className="space-y-2.5">
                    <div className="p-3.5 rounded-2xl bg-[#EBF7F0] border border-[#CBE7D5] text-xs text-[#062B1A] font-bold">
                      This is your published listing. Buyers see an Enquire button here to contact you.
                    </div>
                    <Link
                      href="/seller/listings"
                      className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#062B1A] via-[#0C4E33] to-[#126840] hover:brightness-110 text-[#B5F456] font-display font-black text-sm shadow-md transition-all flex items-center justify-center gap-2"
                    >
                      <span>Manage in My Listings</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                ) : (
                  <>
                    <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200/70 text-xs text-amber-900 space-y-1">
                      <div className="flex items-center gap-1.5 font-extrabold text-amber-800">
                        <Lock className="w-3.5 h-3.5 text-amber-600" />
                        <span>Direct Seller Contacts are Protected</span>
                      </div>
                      <p className="text-[11px] leading-relaxed">
                        Seller&apos;s phone number and WhatsApp unlock immediately once you submit an enquiry.
                      </p>
                    </div>

                    <div className="space-y-2.5">
                      <button
                        type="button"
                        onClick={() => setIsEnquiryOpen(true)}
                        className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#062B1A] via-[#0C4E33] to-[#126840] hover:brightness-110 active:scale-[0.98] text-[#B5F456] font-display font-black text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <MessageSquareCheck className="w-4.5 h-4.5" />
                        <span>Enquire Now to Unlock Contact</span>
                      </button>

                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => {
                            setIsFavorite(!isFavorite);
                            toast.success(isFavorite ? "Removed from saved" : "Saved to favorites");
                          }}
                          className={`flex-1 py-2.5 rounded-2xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                            isFavorite
                              ? "border-rose-200 bg-rose-50 text-rose-600"
                              : "border-[#DCE8D8] hover:bg-[#F5FAF4] text-gray-700"
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${isFavorite ? "fill-rose-600 text-rose-600" : ""}`} />
                          <span>{isFavorite ? "Saved" : "Save Listing"}</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleShare}
                          className="p-2.5 rounded-2xl border border-[#DCE8D8] hover:bg-[#F5FAF4] text-gray-700 transition-colors"
                          title="Share listing"
                        >
                          <Share2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </>
                )}

                <div className="pt-3 border-t border-[#EEF4EC] flex items-center gap-2.5 text-[11px] text-gray-500 font-medium">
                  <Truck className="w-4 h-4 text-[#0C4E33] flex-shrink-0" />
                  <span>Need specialized transport? Inter-city pet delivery partners are available.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Image Lightbox (Portrait & Landscape Friendly) */}
      {isLightboxOpen && (
        <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-sm flex flex-col justify-between p-4">
          <div className="flex items-center justify-between text-white">
            <span className="text-xs font-bold text-white/80">
              {activeImageIndex + 1} / {images.length}
            </span>
            <button
              type="button"
              onClick={() => setIsLightboxOpen(false)}
              className="w-9 h-9 rounded-full bg-white/15 text-white flex items-center justify-center active:scale-90"
              aria-label="Close fullscreen"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="relative flex-1 flex items-center justify-center my-3 overflow-hidden">
            <img
              src={images[activeImageIndex] || images[0]}
              alt={rawListing.title}
              className="max-w-full max-h-[78vh] object-contain rounded-xl"
            />

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActiveImageIndex((i) => (i - 1 + images.length) % images.length)
                  }
                  className="absolute left-1 w-9 h-9 rounded-full bg-white/15 backdrop-blur-md text-white flex items-center justify-center active:scale-90"
                  aria-label="Previous photo"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveImageIndex((i) => (i + 1) % images.length)}
                  className="absolute right-1 w-9 h-9 rounded-full bg-white/15 backdrop-blur-md text-white flex items-center justify-center active:scale-90"
                  aria-label="Next photo"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex items-center justify-center gap-2 overflow-x-auto scrollbar-none pb-1">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  className={`w-12 h-12 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                    activeImageIndex === idx
                      ? "border-[#B5F456] opacity-100"
                      : "border-white/20 opacity-55"
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Live Enquiry Modal */}
      <EnquiryModal
        listing={uiListing}
        isOpen={isEnquiryOpen}
        onClose={() => setIsEnquiryOpen(false)}
      />
    </div>
  );
}
