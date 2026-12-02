"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Camera,
  Check,
  Dog,
  Feather,
  FishSymbol,
  Leaf,
  Package,
  Plus,
  Minus,
  MapPin,
  Sparkles,
  IndianRupee,
  X,
  ImagePlus,
  BadgeCheck,
  ShieldCheck,
  Tag,
  Link2,
  Eye,
  ArrowRight,
  Star,
  ChevronDown,
  Video,
  Clock,
  LocateFixed
} from "lucide-react";
import { useAuthStore } from "@/stores/authStore";
import { createListing } from "@/lib/api/listings";
import {
  fetchCategories,
  getFallbackCategories,
  createSellerSubCategory,
  DynamicCategory
} from "@/lib/api/categories";
import {
  INDIA_STATES,
  getDistrictsForState,
  matchStateName,
  matchDistrictName
} from "@/lib/indiaLocations";
import {
  optimizeImageFile,
  optimizeVideoFile
} from "@/lib/mediaOptimizer";
import { extractApiErrorMessage } from "@/lib/api/auth";
import { formatCurrency } from "@/lib/utils";
import toast from "react-hot-toast";

const CATEGORY_STYLE_MAP: Record<
  string,
  { icon: React.ComponentType<{ className?: string }>; gradient: string; ring: string }
> = {
  PETS: {
    icon: Dog,
    gradient: "from-[#0C4E33] to-[#16A34A]",
    ring: "ring-[#0C4E33] bg-[#EBF7F0] text-[#062B1A]",
  },
  BIRDS: {
    icon: Feather,
    gradient: "from-amber-500 to-orange-500",
    ring: "ring-amber-500 bg-[#FFF6EB] text-amber-900",
  },
  AQUATICS: {
    icon: FishSymbol,
    gradient: "from-[#04A3E7] to-cyan-600",
    ring: "ring-[#04A3E7] bg-[#E5F6FD] text-sky-900",
  },
  PLANTS: {
    icon: Leaf,
    gradient: "from-emerald-600 to-green-500",
    ring: "ring-emerald-600 bg-[#EFF9F2] text-emerald-950",
  },
  FOOD_ACCESSORIES: {
    icon: Package,
    gradient: "from-slate-700 to-slate-900",
    ring: "ring-slate-700 bg-slate-100 text-slate-900",
  },
};

const UNIT_OPTIONS = ["puppy", "kitten", "pair", "piece", "pot", "pack"];

const CATEGORY_HIGHLIGHTS_MAP: Record<string, string[]> = {
  PETS: [
    "Vaccinated",
    "Dewormed",
    "KCI / Pedigree",
    "Home Raised",
    "Vet Checked",
    "Live Video Call",
  ],
  BIRDS: [
    "Hand-Reared",
    "DNA Tested",
    "Closed Ring",
    "Weaned & Tame",
    "PARIVESH Compliant",
    "Live Video Call",
  ],
  AQUATICS: [
    "Tank-Bred",
    "Quarantined",
    "Disease-Free",
    "Oxygen Packed",
    "Live Arrival Guarantee",
    "Live Video Call",
  ],
  PLANTS: [
    "Nursery Grown",
    "Pest-Free",
    "Tissue Cultured",
    "Rooted & Potted",
    "Safe Packaging",
    "Low Maintenance",
  ],
  FOOD_ACCESSORIES: [
    "100% Genuine",
    "Sealed Pack",
    "Vet Recommended",
    "Fresh Batch",
    "Bulk Available",
    "Fast Dispatch",
  ],
};

const DEFAULT_HIGHLIGHTS = [
  "Verified Quality",
  "Healthy & Active",
  "Live Video Call",
  "Safe Delivery",
  "Direct Seller",
];

const POPULAR_CITIES = [
  { city: "Bengaluru", state: "Karnataka" },
  { city: "Chennai", state: "Tamil Nadu" },
  { city: "Hyderabad", state: "Telangana" },
  { city: "Mumbai", state: "Maharashtra" },
  { city: "Kochi", state: "Kerala" },
  { city: "Delhi", state: "Delhi" },
];

export default function PublishListingPage() {
  const { user, activeBusiness } = useAuthStore();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);

  const [categories, setCategories] = useState<DynamicCategory[]>(() => getFallbackCategories());
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | undefined>(1);
  const [categoryCode, setCategoryCode] = useState("PETS");
  const [selectedSubCategoryId, setSelectedSubCategoryId] = useState<number | undefined>(undefined);
  const [title, setTitle] = useState("");
  const [subcategory, setSubcategory] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [unitOfMeasure, setUnitOfMeasure] = useState("puppy");
  const [availableQuantity, setAvailableQuantity] = useState(1);
  const [state, setState] = useState("Karnataka");
  const [district, setDistrict] = useState("Bengaluru Urban");
  const [city, setCity] = useState("Bengaluru");
  const [latitude, setLatitude] = useState<number | undefined>(undefined);
  const [longitude, setLongitude] = useState<number | undefined>(undefined);
  const [isLocating, setIsLocating] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const [isOptimizingImages, setIsOptimizingImages] = useState(false);
  const [videoDataUrl, setVideoDataUrl] = useState<string | null>(null);
  const [videoDuration, setVideoDuration] = useState<number | null>(null);
  const [videoProgress, setVideoProgress] = useState<number | null>(null);
  const [isCheckingVideo, setIsCheckingVideo] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>(["Live Video Call"]);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [showAddSubCategory, setShowAddSubCategory] = useState(false);
  const [newSubCategoryName, setNewSubCategoryName] = useState("");
  const [isAddingSubCategory, setIsAddingSubCategory] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    fetchCategories().then((list) => {
      if (active && list.length > 0) {
        setCategories(list);
        const first = list[0];
        setSelectedCategoryId(first.id);
        setCategoryCode(first.code);
        if (first.defaultUnit) setUnitOfMeasure(first.defaultUnit);
        if (first.subcategories.length > 0) {
          setSelectedSubCategoryId(first.subcategories[0].id);
          setSubcategory(first.subcategories[0].name);
        }
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const activeCategory = categories.find((c) => c.code === categoryCode) || categories[0];
  const categoryHighlights = CATEGORY_HIGHLIGHTS_MAP[categoryCode] || DEFAULT_HIGHLIGHTS;
  const availableDistricts = useMemo(() => getDistrictsForState(state), [state]);

  const handleStateChange = (newState: string) => {
    setState(newState);
    const nextDistricts = getDistrictsForState(newState);
    setDistrict(nextDistricts.length > 0 ? nextDistricts[0] : "");
  };

  const handleUseCurrentLocation = () => {
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      toast.error("Geolocation is not supported by your browser.");
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = Number(position.coords.latitude.toFixed(6));
        const lon = Number(position.coords.longitude.toFixed(6));
        setLatitude(lat);
        setLongitude(lon);

        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&addressdetails=1`
          );
          if (res.ok) {
            const data = await res.json();
            const addr = data?.address || {};
            const matchedState = matchStateName(addr.state);
            if (matchedState) {
              setState(matchedState);
              const rawDist = addr.state_district || addr.county || addr.city;
              const matchedDistrict = matchDistrictName(matchedState, rawDist);
              if (matchedDistrict) {
                setDistrict(matchedDistrict);
              } else {
                const fallbackDist = getDistrictsForState(matchedState)[0] || "";
                setDistrict(fallbackDist);
              }
            }
            const detectedCity =
              addr.city || addr.town || addr.village || addr.suburb || addr.county || "";
            if (detectedCity) {
              setCity(detectedCity);
            }
            toast.success("Current location detected & pinned!");
          } else {
            toast.success("GPS coordinates pinned! Please confirm your state & city.");
          }
        } catch {
          toast.success("GPS coordinates pinned! Please confirm your state & city.");
        } finally {
          setIsLocating(false);
        }
      },
      (err) => {
        setIsLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          toast.error("Location permission denied. Please allow GPS access or select manually.");
        } else {
          toast.error("Could not fetch current location. Please select manually.");
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Live readiness percentage for the studio progress bar
  const completionPercent = useMemo(() => {
    let score = 20; // Category pre-selected
    if (images.length > 0) score += 20;
    if (title.trim().length >= 3) score += 25;
    if (price && Number(price) >= 0) score += 20;
    if (city.trim().length >= 2) score += 15;
    return Math.min(100, score);
  }, [images.length, title, price, city]);

  const handleCategorySelect = (cat: DynamicCategory) => {
    setSelectedCategoryId(cat.id);
    setCategoryCode(cat.code);
    setShowAddSubCategory(false);
    setNewSubCategoryName("");
    const nextHighlights = CATEGORY_HIGHLIGHTS_MAP[cat.code] || DEFAULT_HIGHLIGHTS;
    setSelectedTags(nextHighlights.length > 0 ? [nextHighlights[0]] : []);
    if (cat.defaultUnit) {
      setUnitOfMeasure(cat.defaultUnit);
    }
    if (cat.subcategories && cat.subcategories.length > 0) {
      setSelectedSubCategoryId(cat.subcategories[0].id);
      setSubcategory(cat.subcategories[0].name);
    } else {
      setSelectedSubCategoryId(undefined);
      setSubcategory("");
    }
  };

  const handleAddSellerSubCategory = async () => {
    const trimmed = newSubCategoryName.trim();
    if (!trimmed) {
      toast.error("Please enter a subcategory name.");
      return;
    }
    if (!activeCategory) return;

    setIsAddingSubCategory(true);
    try {
      const created = await createSellerSubCategory(activeCategory.id, trimmed);
      setCategories((prev) =>
        prev.map((cat) =>
          cat.id === activeCategory.id
            ? { ...cat, subcategories: [...cat.subcategories, created] }
            : cat
        )
      );
      setSelectedSubCategoryId(created.id);
      setSubcategory(created.name);
      setNewSubCategoryName("");
      setShowAddSubCategory(false);
      toast.success(`Added "${created.name}" to your ${activeCategory.name} subcategories!`);
    } catch (error) {
      toast.error(extractApiErrorMessage(error, "Could not add subcategory."));
    } finally {
      setIsAddingSubCategory(false);
    }
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleImageFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (files.length === 0) return;

    if (images.length + files.length > 4) {
      toast.error("You can upload up to 4 images per listing.");
      return;
    }

    const validFiles = files.filter((file) => {
      if (!file.type.startsWith("image/")) {
        toast.error(`${file.name} is not an image.`);
        return false;
      }
      if (file.size > 15 * 1024 * 1024) {
        toast.error(`${file.name} exceeds 15MB.`);
        return false;
      }
      return true;
    });

    if (validFiles.length === 0) return;

    setIsOptimizingImages(true);
    try {
      const results = await Promise.all(
        validFiles.map((file) =>
          optimizeImageFile(file, {
            maxDimension: 1440,
            targetMaxBytes: 420 * 1024,
            initialQuality: 0.84,
            minQuality: 0.72,
          })
        )
      );

      const slotsLeft = Math.max(0, 4 - images.length);
      const accepted = results.slice(0, slotsLeft);

      setImages((prev) => [...prev, ...accepted.map((r) => r.dataUrl)].slice(0, 4));
    } catch {
      toast.error("Could not process selected photo(s). Please try again.");
    } finally {
      setIsOptimizingImages(false);
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    if (images.length >= 4) {
      toast.error("Maximum 4 images allowed.");
      return;
    }
    setImages((prev) => [...prev, trimmed]);
    setImageUrlInput("");
    setShowUrlInput(false);
  };

  const handleRemoveImage = (idx: number) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleVideoFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("video/")) {
      toast.error("Please select a valid video file (MP4, MOV, WEBM).");
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      toast.error("Video file must be smaller than 50MB.");
      return;
    }

    setIsCheckingVideo(true);
    setVideoProgress(0);
    try {
      const result = await optimizeVideoFile(file, {
        maxDurationSeconds: 30.5,
        maxDimension: 720,
        videoBitsPerSecond: 1_200_000,
        audioBitsPerSecond: 96_000,
        onProgress: (pct) => setVideoProgress(pct),
      });

      setVideoDataUrl(result.dataUrl);
      setVideoDuration(result.duration);
      toast.success(`Video added (${result.duration}s)!`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not process video. Please upload MP4 or WEBM."
      );
    } finally {
      setIsCheckingVideo(false);
      setVideoProgress(null);
    }
  };

  const handleRemoveVideo = () => {
    setVideoDataUrl(null);
    setVideoDuration(null);
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      toast.error("Please sign in with a seller account to publish a listing.");
      window.location.href = "/auth/login";
      return;
    }

    if (user.role !== "SELLER" && user.role !== "PLATFORM_ADMIN") {
      toast.error("Only seller accounts can publish listings.");
      window.location.href = "/seller/dashboard";
      return;
    }

    if (!title.trim()) {
      toast.error("Please enter a listing title.");
      return;
    }

    const numericPrice = Number(price);
    if (!price || Number.isNaN(numericPrice) || numericPrice < 0) {
      toast.error("Please enter a valid price.");
      return;
    }

    if (!city.trim()) {
      toast.error("Please enter your city.");
      return;
    }

    setIsSubmitting(true);
    try {
      const draftRes = await createListing({
        title: title.trim(),
        description: description.trim(),
        categoryId: selectedCategoryId,
        subCategoryId: selectedSubCategoryId,
        categoryCode,
        subcategory: subcategory.trim() || undefined,
        price: numericPrice,
        unitOfMeasure,
        availableQuantity,
        minimumOrderQuantity: 1,
        city: city.trim(),
        district: district.trim() || undefined,
        state: state.trim() || undefined,
        latitude,
        longitude,
        sellerBusinessName:
          activeBusiness?.businessName || user.fullName || "Verified Petora Seller",
        images: images.length > 0 ? images : undefined,
        videoUrl: videoDataUrl || undefined,
        tags: selectedTags,
        publishAsDraft: true,
      });

      const listingId = draftRes.data.id;
      window.location.href = `/seller/listings/${listingId}/publish`;
    } catch (error) {
      toast.error(
        extractApiErrorMessage(
          error,
          "Could not save listing. Please ensure PETORASERVICE (port 7073) is running."
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const sellerName = activeBusiness?.businessName || user?.fullName || "Your Storefront";

  return (
    <div className="min-h-screen bg-[#F6F8F3] pb-44 lg:pb-16">

      {/* ============================================================
          STICKY MOBILE STUDIO TOP BAR + COMPLETION METER
         ============================================================ */}
      <div className="sticky top-16 sm:top-20 z-30 bg-[#F6F8F3]/95 backdrop-blur-md border-b border-[#E2EBE0]/80">
        <div className="max-w-xl mx-auto px-3.5 sm:px-6 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href="/seller/dashboard"
              className="w-8 h-8 rounded-full bg-white border border-[#DCE8D8] text-gray-700 hover:text-[#0C4E33] flex items-center justify-center shadow-2xs active:scale-90 transition-all shrink-0"
              aria-label="Back to Dashboard"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="min-w-0">
              <h1 className="font-display font-black text-sm text-[#062B1A] leading-none truncate">
                New Listing
              </h1>
              <p className="text-[10px] text-gray-500 font-semibold mt-0.5 truncate">
                {sellerName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowPreview((p) => !p)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-extrabold border transition-all active:scale-95 ${showPreview
                  ? "bg-[#062B1A] text-[#B5F456] border-[#062B1A]"
                  : "bg-white text-[#0C4E33] border-[#DCE8D8]"
                }`}
            >
              <Eye className="w-3 h-3" />
              <span>{showPreview ? "Edit" : "Preview"}</span>
            </button>

            <span className="px-2 py-1 rounded-full bg-[#E3F2D4] text-[#062B1A] text-[10px] font-black">
              {completionPercent}%
            </span>
          </div>
        </div>

        {/* Thin Live Progress Bar */}
        <div className="w-full h-[3px] bg-[#E3ECE0]">
          <div
            className="h-full bg-gradient-to-r from-[#0C4E33] via-[#16A34A] to-[#B5F456] transition-all duration-500"
            style={{ width: `${completionPercent}%` }}
          />
        </div>
      </div>

      <div className="max-w-xl mx-auto px-3.5 sm:px-6 pt-4 space-y-4">

        {/* ============================================================
            LIVE BUYER PREVIEW MODE (Toggleable)
           ============================================================ */}
        {showPreview && (
          <div className="bg-white rounded-[28px] border-2 border-[#0C4E33]/25 p-4 shadow-[0_14px_36px_-12px_rgba(6,43,26,0.16)] space-y-3 animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[10.5px] font-extrabold uppercase tracking-wider text-[#0C4E33]">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                Live Buyer Card Preview
              </span>
              <span className="text-[10px] font-bold text-gray-400">How buyers see it</span>
            </div>

            <div className="rounded-[22px] overflow-hidden border border-[#E2EBE0] bg-[#FAFDF9]">
              <div className="relative aspect-[16/10] bg-gradient-to-br from-[#062B1A] to-[#0E593A] flex items-center justify-center overflow-hidden">
                {images[0] ? (
                  <img src={images[0]} alt="Cover preview" className="w-full h-full object-cover" />
                ) : (
                  <div className="text-center text-white/70 space-y-1">
                    <Camera className="w-7 h-7 mx-auto text-[#B5F456]" />
                    <div className="text-[11px] font-bold">Cover Photo Preview</div>
                  </div>
                )}
                <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-black/55 backdrop-blur-md text-[10px] font-extrabold text-[#B5F456]">
                  {activeCategory?.name || categoryCode}
                </span>
                <span className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-xl bg-white/95 text-[#062B1A] font-display font-black text-xs shadow-sm">
                  {price ? formatCurrency(Number(price)) : "₹0"}{" "}
                  <span className="text-[10px] font-semibold text-gray-500">/ {unitOfMeasure}</span>
                </span>
              </div>

              <div className="p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0C4E33] truncate">
                    <BadgeCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="truncate">{sellerName}</span>
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-[10.5px] font-extrabold text-amber-600">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" /> 4.9
                  </span>
                </div>

                <h3 className="font-display font-black text-sm text-gray-900 leading-snug line-clamp-2">
                  {title.trim() || "Your listing title will appear here"}
                </h3>

                <div className="flex items-center flex-wrap gap-1.5 text-[10px] text-gray-500 font-semibold">
                  <span className="inline-flex items-center gap-0.5">
                    <MapPin className="w-3 h-3 text-[#0C4E33]" />
                    {city || "City"}{state ? `, ${state}` : ""}
                  </span>
                  <span>•</span>
                  <span className="text-emerald-700 font-bold">
                    {availableQuantity} {unitOfMeasure} in stock
                  </span>
                </div>

                {selectedTags.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {selectedTags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded-full bg-[#EBF7F0] text-[#0C4E33] text-[9.5px] font-bold"
                      >
                        ✓ {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            MAIN FORM
           ============================================================ */}
        <form id="publish-listing-form" onSubmit={handlePublish} className="space-y-4">

          {/* 1. VISUAL PHOTO STUDIO CANVAS */}
          <div className="bg-white rounded-[28px] border border-[#E2EBE0] p-4 shadow-[0_8px_24px_-12px_rgba(7,53,31,0.08)] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-[#EBF7F0] text-[#0C4E33] flex items-center justify-center">
                  <Camera className="w-3.5 h-3.5 stroke-[2.4]" />
                </div>
                <div>
                  <h2 className="font-display font-extrabold text-xs text-gray-900 leading-none">
                    Photos
                  </h2>
                  <p className="text-[10px] text-gray-400 mt-0.5">First photo becomes the cover</p>
                </div>
              </div>

              <span className="text-[10px] font-extrabold text-[#062B1A] bg-[#E3F2D4] px-2.5 py-1 rounded-full">
                {images.length}/4
              </span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageFiles}
              className="hidden"
            />

            {/* Cover Upload Canvas (Empty State) OR Cover + Thumbnails */}
            {images.length === 0 ? (
              <button
                type="button"
                disabled={isOptimizingImages}
                onClick={() => fileInputRef.current?.click()}
                className="w-full aspect-[16/9] rounded-[22px] border-2 border-dashed border-[#B7D6B7] bg-gradient-to-br from-[#F5FAF4] via-[#EFF7EC] to-[#E6F2E2] hover:border-[#0C4E33] flex flex-col items-center justify-center gap-2 transition-all active:scale-[0.99] group cursor-pointer disabled:opacity-70"
              >
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#062B1A] to-[#0E593A] text-[#B5F456] flex items-center justify-center shadow-[0_8px_20px_-4px_rgba(6,43,26,0.35)] group-hover:scale-105 transition-transform">
                  <Camera className={`w-6 h-6 ${isOptimizingImages ? "animate-pulse" : ""}`} />
                </div>
                <div className="text-center">
                  <div className="font-display font-black text-xs text-[#062B1A]">
                    {isOptimizingImages ? "Processing photos..." : "Tap to upload photos"}
                  </div>
                  <div className="text-[10px] text-gray-500 mt-0.5">
                    Add up to 4 clear photos (JPG, PNG, WEBP)
                  </div>
                </div>
              </button>
            ) : (
              <div className="space-y-2.5">
                {/* Main Cover Image */}
                <div className="relative aspect-[16/9] rounded-[22px] overflow-hidden border border-[#DCE8D8] bg-gray-100">
                  <img src={images[0]} alt="Cover" className="w-full h-full object-cover" />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#062B1A]/85 backdrop-blur-md text-[9.5px] font-black text-[#B5F456] uppercase tracking-wider">
                    Cover Photo
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(0)}
                    className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-black/60 text-white flex items-center justify-center active:scale-90"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Secondary Thumbnails Strip */}
                <div className="flex items-center gap-2 overflow-x-auto pb-0.5 scrollbar-none">
                  {images.slice(1).map((img, i) => (
                    <div
                      key={i + 1}
                      className="relative w-16 h-16 rounded-2xl overflow-hidden border border-[#DCE8D8] shrink-0"
                    >
                      <img src={img} alt={`Photo ${i + 2}`} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(i + 1)}
                        className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/65 text-white flex items-center justify-center"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}

                  {images.length < 4 && (
                    <button
                      type="button"
                      disabled={isOptimizingImages}
                      onClick={() => fileInputRef.current?.click()}
                      className="w-16 h-16 rounded-2xl border-2 border-dashed border-[#B7D6B7] bg-[#F5FAF4] text-[#0C4E33] flex flex-col items-center justify-center gap-0.5 shrink-0 active:scale-95 disabled:opacity-60"
                    >
                      <Plus className="w-4 h-4 stroke-[2.6]" />
                      <span className="text-[9px] font-extrabold">
                        {isOptimizingImages ? "..." : "Add"}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 1B. SHORT VIDEO UPLOAD (MAX 30 SECONDS) */}
          <div className="bg-white rounded-[28px] border border-[#E2EBE0] p-4 shadow-[0_8px_24px_-12px_rgba(7,53,31,0.08)] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Video className="w-3.5 h-3.5 stroke-[2.4]" />
                </div>
                <div>
                  <h2 className="font-display font-extrabold text-xs text-gray-900 leading-none">
                    Short Video <span className="text-gray-400 font-semibold">(Optional)</span>
                  </h2>
                  <p className="text-[10px] text-gray-400 mt-0.5">
                    Boosts buyer trust — live motion preview
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFF6EB] border border-amber-200/80 text-[10px] font-extrabold text-amber-800 shrink-0">
                <Clock className="w-3 h-3 text-amber-600" />
                <span>Max 30s</span>
              </span>
            </div>

            <input
              ref={videoInputRef}
              type="file"
              accept="video/mp4,video/webm,video/quicktime,video/*"
              onChange={handleVideoFile}
              className="hidden"
            />

            {!videoDataUrl ? (
              <button
                type="button"
                disabled={isCheckingVideo}
                onClick={() => videoInputRef.current?.click()}
                className="w-full py-5 px-4 rounded-[22px] border-2 border-dashed border-[#DCE8D8] hover:border-[#0C4E33] bg-[#FAFDF9] hover:bg-[#F3F9F1] flex flex-col items-center justify-center gap-2.5 transition-all active:scale-[0.99] cursor-pointer disabled:opacity-80"
              >
                <div className="flex items-center justify-center gap-3 w-full">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-xs shrink-0">
                    <Video className={`w-5 h-5 ${isCheckingVideo ? "animate-pulse" : ""}`} />
                  </div>
                  <div className="text-left">
                    <div className="font-display font-extrabold text-xs text-gray-900">
                      {isCheckingVideo
                        ? videoProgress !== null && videoProgress > 0
                          ? `Processing video... ${videoProgress}%`
                          : "Processing video..."
                        : "Tap to upload a short video clip"}
                    </div>
                    <div className="text-[10px] text-gray-500 mt-0.5">
                      MP4, MOV or WEBM • Up to 30 seconds
                    </div>
                  </div>
                </div>
                {isCheckingVideo && videoProgress !== null && (
                  <div className="w-full max-w-xs h-1.5 rounded-full bg-[#E3ECE0] overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#0C4E33] via-[#16A34A] to-[#B5F456] transition-all duration-200"
                      style={{ width: `${Math.max(8, videoProgress)}%` }}
                    />
                  </div>
                )}
              </button>
            ) : (
              <div className="relative rounded-[22px] overflow-hidden border border-[#DCE8D8] bg-black">
                <video
                  src={videoDataUrl}
                  controls
                  playsInline
                  className="w-full max-h-56 object-contain bg-black"
                />
                {videoDuration !== null && (
                  <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-black/70 backdrop-blur-md text-[10px] font-black text-[#B5F456]">
                    <Clock className="w-3 h-3" />
                    <span>0:{String(videoDuration).padStart(2, "0")} / 0:30</span>
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleRemoveVideo}
                  className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-black/70 text-white flex items-center justify-center active:scale-90"
                  aria-label="Remove video"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* 2. DYNAMIC CATEGORY & SUBCATEGORY STUDIO */}
          <div className="bg-white rounded-[28px] border border-[#E2EBE0] p-4 shadow-[0_8px_24px_-12px_rgba(7,53,31,0.08)] space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-[#EBF7F0] text-[#0C4E33] flex items-center justify-center">
                  <Tag className="w-3.5 h-3.5 stroke-[2.4]" />
                </div>
                <h2 className="font-display font-extrabold text-xs text-gray-900">
                  Category &amp; Type <span className="text-rose-500">*</span>
                </h2>
              </div>
              <span className="text-[10px] font-bold text-[#0C4E33]">
                {activeCategory?.name}
              </span>
            </div>

            {/* Horizontal Swipeable Visual Category Cards */}
            <div className="flex items-center gap-2 overflow-x-auto py-1.5 scrollbar-none -mx-1 px-1.5">
              {categories.map((cat) => {
                const isSelected = categoryCode === cat.code;
                const style = CATEGORY_STYLE_MAP[cat.code] || {
                  icon: Tag,
                  gradient: "from-[#0C4E33] to-[#16A34A]",
                  ring: "ring-[#0C4E33] bg-[#EBF7F0] text-[#062B1A]",
                };
                const Icon = style.icon;
                return (
                  <button
                    key={cat.code}
                    type="button"
                    onClick={() => handleCategorySelect(cat)}
                    className={`flex flex-col items-center justify-center gap-1 min-w-[68px] py-2 px-1.5 rounded-xl transition-all shrink-0 active:scale-95 ${isSelected
                        ? `ring-2 ${style.ring} shadow-xs`
                        : "bg-[#FAFDF9] border border-[#E6EFE2] text-gray-600"
                      }`}
                  >
                    <div
                      className={`w-7 h-7 rounded-lg bg-gradient-to-br ${style.gradient} text-white flex items-center justify-center shadow-2xs`}
                    >
                      <Icon className="w-3.5 h-3.5 stroke-[2.3]" />
                    </div>
                    <span className="text-[10px] font-extrabold leading-tight text-center line-clamp-1">
                      {cat.name.split(" ")[0]}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Dynamic Subcategory Dropdown + Add New Seller Subcategory */}
            {activeCategory && (
              <div className="pt-2.5 border-t border-[#EEF3EC] space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-[10.5px] font-bold text-gray-500 uppercase tracking-wider">
                    Select Subcategory
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowAddSubCategory((prev) => !prev)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold transition-all active:scale-95 ${showAddSubCategory
                        ? "bg-gray-100 text-gray-600"
                        : "bg-[#EBF7F0] hover:bg-[#DCF0E4] text-[#0C4E33]"
                      }`}
                  >
                    {showAddSubCategory ? (
                      <>
                        <X className="w-3 h-3" />
                        <span>Cancel</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3 h-3 stroke-[2.6]" />
                        <span>Add New</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Styled Dropdown Select */}
                <div className="relative">
                  <select
                    value={selectedSubCategoryId ? String(selectedSubCategoryId) : ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (!val) {
                        setSelectedSubCategoryId(undefined);
                        setSubcategory("");
                        return;
                      }
                      const matched = activeCategory.subcategories.find(
                        (s) => String(s.id) === val
                      );
                      if (matched) {
                        setSelectedSubCategoryId(matched.id);
                        setSubcategory(matched.name);
                      }
                    }}
                    className="w-full appearance-none pl-3.5 pr-9 py-2.5 rounded-2xl border border-[#D5DFD1] bg-[#FAFDF9] text-xs font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0C4E33] focus:bg-white transition-all cursor-pointer"
                  >
                    <option value="">Choose a subcategory...</option>
                    {activeCategory.subcategories.map((sub) => (
                      <option key={sub.id} value={String(sub.id)}>
                        {sub.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#0C4E33] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                {/* Inline Add Custom Subcategory Form (Scoped to this Seller) */}
                {showAddSubCategory && (
                  <div className="p-2.5 rounded-2xl bg-[#F4F9F3] border border-[#CFE3CC] space-y-2 animate-in fade-in duration-150">
                    <div className="text-[10px] font-bold text-[#0C4E33]">
                      Add a custom subcategory for your store under {activeCategory.name}
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="e.g. Exotic Koi, Rare Bonsai..."
                        value={newSubCategoryName}
                        onChange={(e) => setNewSubCategoryName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddSellerSubCategory();
                          }
                        }}
                        className="flex-1 px-3 py-2 rounded-xl border border-[#D5DFD1] bg-white text-xs font-semibold text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0C4E33]"
                      />
                      <button
                        type="button"
                        disabled={isAddingSubCategory}
                        onClick={handleAddSellerSubCategory}
                        className="px-3.5 py-2 rounded-xl bg-[#062B1A] text-[#B5F456] text-xs font-extrabold shadow-2xs active:scale-95 disabled:opacity-50 shrink-0"
                      >
                        {isAddingSubCategory ? "Saving..." : "Save"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 3. TITLE, BREED & HIGHLIGHTS */}
          <div className="bg-white rounded-[28px] border border-[#E2EBE0] p-4 shadow-[0_8px_24px_-12px_rgba(7,53,31,0.08)] space-y-3.5">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Sparkles className="w-3.5 h-3.5 stroke-[2.4]" />
              </div>
              <h2 className="font-display font-extrabold text-xs text-gray-900">
                Title &amp; Highlights
              </h2>
            </div>

            <div>
              <label className="block text-[10.5px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                Listing Title <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. KCI Registered Golden Retriever Puppies"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-3 rounded-2xl border border-[#D5DFD1] bg-[#FAFDF9] text-xs sm:text-sm font-bold text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0C4E33] focus:bg-white transition-all"
              />
            </div>

            <div>
              <label className="block text-[10.5px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                Breed / Variety (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Champion Lineage, German Blue Diamond"
                value={subcategory}
                onChange={(e) => setSubcategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl border border-[#D5DFD1] bg-[#FAFDF9] text-xs font-semibold text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0C4E33] focus:bg-white transition-all"
              />
            </div>

            {/* Category-Specific Quick Trust Highlights */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-[10.5px] font-bold text-gray-500 uppercase tracking-wider">
                  Quick Trust Highlights
                </label>
                <span className="text-[10px] font-bold text-[#0C4E33]">
                  For {activeCategory?.name || categoryCode}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {categoryHighlights.map((tag) => {
                  const active = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      className={`px-2.5 py-1 rounded-full text-[10.5px] font-bold border transition-all active:scale-95 ${active
                          ? "bg-[#EBF7F0] text-[#0C4E33] border-[#0C4E33]/50"
                          : "bg-white text-gray-500 border-[#E2EBE0]"
                        }`}
                    >
                      {active ? "✓ " : "+ "}
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-[10.5px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                Description &amp; Care Notes
              </label>
              <textarea
                rows={3}
                placeholder="Share age, vaccination status, diet, pedigree, or care instructions..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl border border-[#D5DFD1] bg-[#FAFDF9] text-xs font-medium text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0C4E33] focus:bg-white resize-none transition-all"
              />
            </div>
          </div>

          {/* 4. FINTECH-STYLE PRICING & STOCK CARD */}
          <div className="bg-white rounded-[28px] border border-[#E2EBE0] p-4 shadow-[0_8px_24px_-12px_rgba(7,53,31,0.08)] space-y-3.5">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <IndianRupee className="w-3.5 h-3.5 stroke-[2.5]" />
              </div>
              <h2 className="font-display font-extrabold text-xs text-gray-900">
                Pricing &amp; Availability
              </h2>
            </div>

            {/* Prominent Price Input */}
            <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#F5FAF3] to-[#ECF5E9] border border-[#D7E8D2] flex items-center gap-2">
              <span className="font-display text-2xl font-black text-[#0C4E33]">₹</span>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                required
                placeholder="25,000"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full bg-transparent font-display text-2xl font-black text-[#062B1A] placeholder:text-gray-300 focus:outline-none"
              />
              <span className="text-[11px] font-extrabold text-[#0C4E33] bg-white px-2.5 py-1 rounded-xl border border-[#DCE8D8] shrink-0">
                / {unitOfMeasure}
              </span>
            </div>

            {/* Unit Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
              {UNIT_OPTIONS.map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => setUnitOfMeasure(u)}
                  className={`px-3 py-1 rounded-full text-[10.5px] font-bold border transition-all whitespace-nowrap shrink-0 ${unitOfMeasure === u
                      ? "bg-[#062B1A] text-[#B5F456] border-[#062B1A]"
                      : "bg-white text-gray-500 border-[#DCE8D8]"
                    }`}
                >
                  per {u}
                </button>
              ))}
            </div>

            {/* Quantity Stepper Row */}
            <div className="flex items-center justify-between pt-2 border-t border-[#EEF3EC]">
              <div>
                <div className="text-xs font-extrabold text-gray-900">Available Stock</div>
                <div className="text-[10px] text-gray-400">How many units are ready now</div>
              </div>
              <div className="flex items-center gap-2 p-1 rounded-2xl bg-[#F4F8F2] border border-[#DCE8D8]">
                <button
                  type="button"
                  onClick={() => setAvailableQuantity((q) => Math.max(1, q - 1))}
                  className="w-8 h-8 rounded-xl bg-white text-gray-700 flex items-center justify-center shadow-2xs active:scale-90"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="font-display font-black text-sm text-[#062B1A] w-8 text-center">
                  {availableQuantity}
                </span>
                <button
                  type="button"
                  onClick={() => setAvailableQuantity((q) => q + 1)}
                  className="w-8 h-8 rounded-xl bg-[#062B1A] text-[#B5F456] flex items-center justify-center shadow-2xs active:scale-90"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* 5. DETAILED LOCATION CARD (DYNAMIC STATE, DISTRICT, CITY + GPS GEO LOCATION) */}
          <div className="bg-white rounded-[28px] border border-[#E2EBE0] p-4 shadow-[0_8px_24px_-12px_rgba(7,53,31,0.08)] space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-sky-50 text-[#04A3E7] flex items-center justify-center shrink-0">
                  <MapPin className="w-3.5 h-3.5 stroke-[2.4]" />
                </div>
                <div>
                  <h2 className="font-display font-extrabold text-xs text-gray-900 leading-none">
                    Pickup / Location <span className="text-rose-500">*</span>
                  </h2>
                  <p className="text-[10px] text-gray-400 mt-0.5">State, district, city &amp; GPS pin</p>
                </div>
              </div>

              {/* Use Current Geo Location Button */}
              <button
                type="button"
                disabled={isLocating}
                onClick={handleUseCurrentLocation}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EBF7F0] hover:bg-[#DCF0E4] border border-[#0C4E33]/25 text-[#0C4E33] text-[10.5px] font-extrabold active:scale-95 transition-all shrink-0 disabled:opacity-60 cursor-pointer"
              >
                <LocateFixed className={`w-3.5 h-3.5 ${isLocating ? "animate-spin" : ""}`} />
                <span>{isLocating ? "Locating..." : "Use GPS"}</span>
              </button>
            </div>

            {/* Pinned Geo Coordinates Banner (when captured) */}
            {latitude !== undefined && longitude !== undefined && (
              <div className="px-3 py-2 rounded-2xl bg-[#EEF7F1] border border-[#CBE4D3] flex items-center justify-between gap-2 animate-in fade-in duration-150">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[10px] font-extrabold text-[#062B1A] leading-none">
                      Current Geo Location Pinned
                    </div>
                    <div className="text-[10px] font-mono text-gray-500 mt-0.5 truncate">
                      {latitude.toFixed(5)}, {longitude.toFixed(5)}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setLatitude(undefined);
                    setLongitude(undefined);
                  }}
                  className="p-1 rounded-full hover:bg-white/70 text-gray-500"
                  aria-label="Clear GPS location"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Dynamic State & District Cascading Dropdowns */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[10.5px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                  State <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <select
                    required
                    value={state}
                    onChange={(e) => handleStateChange(e.target.value)}
                    className="w-full appearance-none pl-3.5 pr-9 py-2.5 rounded-2xl border border-[#D5DFD1] bg-[#FAFDF9] text-xs font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0C4E33] focus:bg-white transition-all cursor-pointer"
                  >
                    <option value="">Select State...</option>
                    {INDIA_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#0C4E33] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="block text-[10.5px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                  District <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <select
                    required
                    disabled={!state || availableDistricts.length === 0}
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full appearance-none pl-3.5 pr-9 py-2.5 rounded-2xl border border-[#D5DFD1] bg-[#FAFDF9] text-xs font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0C4E33] focus:bg-white transition-all cursor-pointer disabled:opacity-50"
                  >
                    <option value="">
                      {state ? "Select District..." : "Choose state first"}
                    </option>
                    {availableDistricts.map((dist) => (
                      <option key={dist} value={dist}>
                        {dist}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#0C4E33] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* City / Town / Locality */}
            <div>
              <label className="block text-[10.5px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                City / Town / Area <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <MapPin className="w-3.5 h-3.5 text-[#0C4E33] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Indiranagar, Bengaluru"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-2xl border border-[#D5DFD1] bg-[#FAFDF9] text-xs font-bold text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0C4E33] focus:bg-white transition-all"
                />
              </div>
            </div>
          </div>

          {/* Welfare Compliance Micro-Notice */}
          <div className="px-3.5 py-3 rounded-2xl bg-[#EEF6EC] border border-[#DCEAD8] flex items-center gap-2.5 text-[11px] text-gray-700">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Listings follow Petora&apos;s <strong className="text-[#062B1A]">Ethical Welfare &amp; Zero-Commission Policy</strong>.
            </span>
          </div>

          {/* Desktop Inline Publish Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="hidden lg:flex w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#062B1A] via-[#0C4E33] to-[#126840] hover:brightness-110 active:scale-[0.98] text-[#B5F456] font-display font-black text-sm shadow-[0_10px_25px_-6px_rgba(6,43,26,0.45)] items-center justify-center gap-2 transition-all disabled:opacity-60 cursor-pointer"
          >
            {isSubmitting ? (
              <span className="inline-flex items-center gap-2 text-white">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Publishing Listing...
              </span>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Publish Listing Live</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

        </form>
      </div>

      {/* ============================================================
          FLOATING STICKY MOBILE PUBLISH BAR (Above MobileBottomNav)
         ============================================================ */}
      <div className="lg:hidden fixed bottom-[82px] inset-x-3 max-w-[390px] mx-auto z-40">
        <div className="bg-[#062B1A]/95 backdrop-blur-xl rounded-[24px] p-2.5 pl-4 border border-white/15 shadow-[0_14px_34px_rgba(6,43,26,0.45)] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[9.5px] font-bold uppercase tracking-wider text-white/60 leading-none">
              {activeCategory?.name || "Listing"}
            </div>
            <div className="font-display font-black text-sm text-white leading-tight mt-0.5 truncate">
              {price ? formatCurrency(Number(price)) : "Set Price"}{" "}
              <span className="text-[10px] font-semibold text-[#B5F456]">/ {unitOfMeasure}</span>
            </div>
          </div>

          <button
            type="submit"
            form="publish-listing-form"
            disabled={isSubmitting}
            className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#B5F456] to-[#9BE834] hover:brightness-105 active:scale-95 text-[#062B1A] font-display font-black text-xs shadow-[0_6px_16px_rgba(181,244,86,0.4)] flex items-center gap-1.5 shrink-0 disabled:opacity-60 transition-all"
          >
            {isSubmitting ? (
              <span>Publishing...</span>
            ) : (
              <>
                <span>Publish Live</span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[2.8]" />
              </>
            )}
          </button>
        </div>
      </div>

    </div>
  );
}
