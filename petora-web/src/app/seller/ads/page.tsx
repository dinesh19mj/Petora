"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Eye,
  ImagePlus,
  Link2,
  Megaphone,
  MousePointerClick,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Store,
  Trash2,
  X
} from "lucide-react";
import {
  fetchAdAvailability,
  bookAdvertisement,
  fetchMyAds,
  cancelMyAd,
  verifyAdPaymentOrder,
  AdAvailabilityResponseDto,
  AdPaymentOrderDto,
  AdvertisementDto,
  AdTargetType,
  DailySlotAvailabilityDto
} from "@/lib/api/ads";
import { formatMinorCurrency } from "@/lib/api/monetization";
import { fetchMyListingsRaw, ListingResponseDto } from "@/lib/api/listings";
import { extractApiErrorMessage } from "@/lib/api/auth";
import { optimizeImageFile } from "@/lib/mediaOptimizer";
import { useAuthStore } from "@/stores/authStore";
import toast from "react-hot-toast";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function addDays(base: Date, days: number): Date {
  const next = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  next.setDate(next.getDate() + days);
  return next;
}

function diffDaysInclusive(startIso: string, endIso: string): number {
  const s = parseIsoDate(startIso).getTime();
  const e = parseIsoDate(endIso).getTime();
  return Math.max(1, Math.round((e - s) / (24 * 60 * 60 * 1000)) + 1);
}

export default function SellerHeroAdsPage() {
  const { activeBusiness } = useAuthStore();
  const [tab, setTab] = useState<"BOOK" | "CAMPAIGNS">("BOOK");
  const [availability, setAvailability] = useState<AdAvailabilityResponseDto | null>(null);
  const [myAds, setMyAds] = useState<AdvertisementDto[]>([]);
  const [myListings, setMyListings] = useState<ListingResponseDto[]>([]);
  const [loading, setLoading] = useState(true);

  // Creative form state
  const [headline, setHeadline] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [ctaLabel, setCtaLabel] = useState("View Offer");
  const [imageUrl, setImageUrl] = useState("");
  const [targetType, setTargetType] = useState<AdTargetType>("LISTING");
  const [targetListingUuid, setTargetListingUuid] = useState("");
  const [targetUrl, setTargetUrl] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Multi-date picker state (tap any available dates — consecutive or non-consecutive)
  const todayIso = useMemo(() => toIsoDate(new Date()), []);
  const [selectedDates, setSelectedDates] = useState<string[]>([]);
  const [calendarMonth, setCalendarMonth] = useState<Date>(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  // Checkout / Payment modal state
  const [submitting, setSubmitting] = useState(false);
  const [pendingOrder, setPendingOrder] = useState<AdPaymentOrderDto | null>(null);
  const [pendingAd, setPendingAd] = useState<AdvertisementDto | null>(null);
  const [verifying, setVerifying] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const from = toIsoDate(new Date());
      const to = toIsoDate(addDays(new Date(), 89));
      const [avail, ads, listings] = await Promise.all([
        fetchAdAvailability(from, to).catch(() => null),
        fetchMyAds().catch(() => []),
        fetchMyListingsRaw().catch(() => []),
      ]);
      setAvailability(avail);
      setMyAds(ads);
      setMyListings(listings);

      // Keep only still-bookable dates if availability refreshed
      if (avail) {
        const map = new Map(avail.days.map((d) => [d.date, d]));
        setSelectedDates((prev) =>
          prev.filter((iso) => {
            const info = map.get(iso);
            return Boolean(info && !info.soldOut);
          })
        );
      }

      const firstActive = listings.find((l) => l.status === "ACTIVE") || listings[0];
      if (firstActive && !targetListingUuid) {
        setTargetListingUuid(firstActive.listingUuid);
        if (!imageUrl && firstActive.images?.[0]) {
          setImageUrl(firstActive.images[0]);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const availabilityByDate = useMemo(() => {
    const map = new Map<string, DailySlotAvailabilityDto>();
    availability?.days.forEach((d) => map.set(d.date, d));
    return map;
  }, [availability]);

  const config = availability?.config ?? null;
  const selectedDateSet = useMemo(() => new Set(selectedDates), [selectedDates]);

  const isDateBookable = (iso: string): boolean => {
    if (iso < todayIso) return false;
    const info = availabilityByDate.get(iso);
    if (!info) return false;
    if (info.soldOut) return false;
    return true;
  };

  const handleDateClick = (iso: string) => {
    if (!isDateBookable(iso)) return;
    setSelectedDates((prev) => {
      if (prev.includes(iso)) {
        return prev.filter((d) => d !== iso);
      }
      if (config && prev.length >= config.maxBookingDays) {
        toast.error(`Maximum ${config.maxBookingDays} days can be selected per booking.`);
        return prev;
      }
      return [...prev, iso].sort();
    });
  };

  const removeSelectedDate = (iso: string) => {
    setSelectedDates((prev) => prev.filter((d) => d !== iso));
  };

  const clearSelectedDates = () => {
    setSelectedDates([]);
  };

  const totalDays = selectedDates.length;
  const baseMinor = config ? config.pricePerDayMinor * totalDays : 0;
  const taxMinor =
    config && config.taxRateBps > 0 ? Math.round((baseMinor * config.taxRateBps) / 10000) : 0;
  const totalMinor = baseMinor + taxMinor;

  const canGoPrevMonth = useMemo(() => {
    const now = new Date();
    return (
      calendarMonth.getFullYear() > now.getFullYear() ||
      calendarMonth.getMonth() > now.getMonth()
    );
  }, [calendarMonth]);

  const canGoNextMonth = useMemo(() => {
    if (!availability?.toDate) return true;
    const maxDate = parseIsoDate(availability.toDate);
    return (
      calendarMonth.getFullYear() < maxDate.getFullYear() ||
      (calendarMonth.getFullYear() === maxDate.getFullYear() &&
        calendarMonth.getMonth() < maxDate.getMonth())
    );
  }, [calendarMonth, availability?.toDate]);

  const calendarCells = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<Date | null> = [];
    for (let i = 0; i < firstWeekday; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
    return cells;
  }, [calendarMonth]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload a valid image (JPG, PNG, WEBP).");
      return;
    }
    try {
      const optimized = await optimizeImageFile(file, {
        maxDimension: 1200,
        targetMaxBytes: 220 * 1024,
        initialQuality: 0.84,
        minQuality: 0.72,
      });
      setImageUrl(optimized.dataUrl);
      toast.success("Ad banner image uploaded!");
    } catch {
      toast.error("Could not process image. Please try another file.");
    }
  };

  const handleBookAd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!headline.trim()) {
      toast.error("Enter a headline for your ad.");
      return;
    }
    if (!subtitle.trim()) {
      toast.error("Enter a short tagline/subtitle.");
      return;
    }
    if (!imageUrl.trim()) {
      toast.error("Upload an image for your Spotlight Ad.");
      return;
    }
    if (targetType === "LISTING" && !targetListingUuid) {
      toast.error("Select a listing to promote or switch to Custom Link.");
      return;
    }
    if (targetType === "EXTERNAL_URL" && !targetUrl.trim()) {
      toast.error("Enter a destination URL.");
      return;
    }
    if (selectedDates.length === 0) {
      toast.error("Select at least one available date on the calendar.");
      return;
    }
    if (config && selectedDates.length < config.minBookingDays) {
      toast.error(`Please select at least ${config.minBookingDays} day(s).`);
      return;
    }
    if (selectedDates.some((iso) => !isDateBookable(iso))) {
      toast.error("One or more selected dates are no longer available. Please refresh.");
      return;
    }

    const sortedDates = [...selectedDates].sort();
    setSubmitting(true);
    try {
      const res = await bookAdvertisement({
        placementCode: "HERO_BANNER",
        headline: headline.trim(),
        subtitle: subtitle.trim(),
        ctaLabel: ctaLabel.trim() || "View Offer",
        imageUrl: imageUrl.trim(),
        targetType,
        targetListingUuid: targetType === "LISTING" ? targetListingUuid : undefined,
        targetUrl: targetType === "EXTERNAL_URL" ? targetUrl.trim() : undefined,
        sellerBusinessName: activeBusiness?.businessName,
        startDate: sortedDates[0],
        endDate: sortedDates[sortedDates.length - 1],
        selectedDates: sortedDates,
        idempotencyKey: `HERO_AD_${Date.now()}`,
      });
      setPendingAd(res.advertisement);
      setPendingOrder(res.paymentOrder);
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Could not reserve Spotlight Ad slot."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyPayment = async () => {
    if (!pendingOrder) return;
    setVerifying(true);
    try {
      await verifyAdPaymentOrder({
        adPaymentOrderId: pendingOrder.id,
        provider: pendingOrder.sandboxMode ? "SANDBOX" : pendingOrder.provider,
        providerOrderId: pendingOrder.providerOrderId,
        providerPaymentId: `pay_ad_${Date.now()}`,
        signature: pendingOrder.sandboxMode ? "SANDBOX_VERIFIED" : "",
      });
      toast.success(
        config?.requireAdminApproval
          ? "Payment verified! Your ad is queued for quick admin approval."
          : "Payment verified! Your Hero Ad is now live/scheduled!"
      );
      setPendingOrder(null);
      setPendingAd(null);
      setHeadline("");
      setSubtitle("");
      setSelectedDates([]);
      setTab("CAMPAIGNS");
      await loadAll();
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Payment verification failed."));
    } finally {
      setVerifying(false);
    }
  };

  const handleCancelAd = async (adUuid: string) => {
    if (!window.confirm("Cancel this ad campaign and release its reserved dates?")) return;
    try {
      await cancelMyAd(adUuid);
      toast.success("Ad cancelled and daily slots released.");
      await loadAll();
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Could not cancel advertisement."));
    }
  };

  const formatNiceDate = (iso: string) => {
    try {
      return parseIsoDate(iso).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return iso;
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8F3] pb-32 lg:pb-16">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        className="hidden"
      />

      {/* ============================================================
          MOBILE VIEW (< lg) — NATIVE-APP HERO AD STUDIO
         ============================================================ */}
      <div className="block lg:hidden">
        {/* Compact Sticky App Header */}
        <div className="sticky top-16 sm:top-20 z-30 bg-[#F6F8F3]/95 backdrop-blur-md border-b border-[#E2EBE0]">
          <div className="max-w-xl mx-auto px-3.5 py-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <Link
                href="/seller/dashboard"
                className="w-8 h-8 rounded-full bg-white border border-[#DCE8D8] text-gray-700 flex items-center justify-center shadow-2xs active:scale-90 transition-transform shrink-0"
                aria-label="Back to Dashboard"
              >
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <div className="min-w-0">
                <h1 className="font-display font-black text-sm text-[#062B1A] leading-none truncate">
                  Spotlight Ads
                </h1>
                <p className="text-[10px] text-gray-500 font-bold mt-0.5 truncate">
                  {config
                    ? `${formatMinorCurrency(config.pricePerDayMinor, config.currency)}/day • Max ${config.maxDailyAds}/day`
                    : "Sponsor the Home Hero Card"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={loadAll}
              disabled={loading}
              className="w-8 h-8 rounded-full bg-white border border-[#DCE8D8] text-gray-600 flex items-center justify-center active:scale-90 transition-transform shrink-0"
              aria-label="Refresh"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>

        <div className="max-w-xl mx-auto px-3.5 pt-3.5 space-y-3.5">
          {/* Native Full-Width Segmented Tab Switcher */}
          <div className="bg-white p-1 rounded-[20px] border border-[#DCE8D8] grid grid-cols-2 gap-1 shadow-2xs">
            <button
              type="button"
              onClick={() => setTab("BOOK")}
              className={`py-2.5 rounded-[15px] font-display font-black text-xs flex items-center justify-center gap-1.5 transition-all ${
                tab === "BOOK"
                  ? "bg-[#062B1A] text-[#B5F456] shadow-xs"
                  : "text-gray-600"
              }`}
            >
              <Megaphone className="w-3.5 h-3.5" />
              <span>Book Ad</span>
            </button>
            <button
              type="button"
              onClick={() => setTab("CAMPAIGNS")}
              className={`py-2.5 rounded-[15px] font-display font-black text-xs flex items-center justify-center gap-1.5 transition-all ${
                tab === "CAMPAIGNS"
                  ? "bg-[#062B1A] text-[#B5F456] shadow-xs"
                  : "text-gray-600"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>My Ads ({myAds.length})</span>
            </button>
          </div>

          {tab === "BOOK" ? (
            <form id="mobile-hero-ad-form" onSubmit={handleBookAd} className="space-y-3.5">
              {/* 1. LIVE INTERACTIVE HERO PREVIEW AT THE VERY TOP */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between px-1">
                  <span className="text-[10.5px] font-black uppercase tracking-wider text-[#062B1A] flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5 text-[#0C4E33]" />
                    Live Home Card Preview
                  </span>
                  <span className="text-[10px] font-bold text-gray-400">
                    Tap photo to upload
                  </span>
                </div>

                <div className="bg-gradient-to-b from-[#07351F] via-[#0C4E33] to-[#126840] text-white p-3.5 rounded-[26px] shadow-[0_14px_30px_-10px_rgba(7,53,31,0.45)] ring-1 ring-inset ring-white/15 relative overflow-hidden">
                  <div className="absolute -top-10 -right-10 w-32 h-32 bg-[#B5F456]/20 rounded-full blur-2xl pointer-events-none" />
                  <div className="flex items-center justify-between gap-3 relative z-10">
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#B5F456]/20 border border-[#B5F456]/40 text-[9px] font-black uppercase tracking-wider text-[#B5F456]">
                        <Megaphone className="w-2.5 h-2.5" />
                        Sponsored
                      </span>
                      <div className="font-display text-[16px] font-black text-white leading-[1.18] line-clamp-2">
                        {headline.trim() || "Your Headline Here"}
                      </div>
                      <p className="text-[10.5px] text-white/85 leading-snug line-clamp-2">
                        {subtitle.trim() || "Short tagline about your pets, birds, or store offer."}
                      </p>
                      <div className="pt-0.5">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#B5F456] text-[#062B1A] text-[9.5px] font-black">
                          <span>{ctaLabel.trim() || "View Offer"}</span>
                          <ArrowRight className="w-2.5 h-2.5" />
                        </span>
                      </div>
                    </div>

                    {/* Tap-to-upload Interactive Showcase Frame */}
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="relative w-[124px] h-[96px] rounded-[20px] p-1 border-2 border-[#B5F456]/60 bg-black/30 shadow-md overflow-hidden shrink-0 active:scale-95 transition-transform"
                      aria-label="Upload ad banner photo"
                    >
                      <img
                        src={imageUrl || "/showcase/betta-fish.jpg"}
                        alt="Ad Preview"
                        className="w-full h-full object-cover rounded-[15px]"
                      />
                      <span className="absolute bottom-1.5 right-1.5 w-7 h-7 rounded-full bg-[#062B1A]/90 text-[#B5F456] border border-white/60 flex items-center justify-center shadow-sm">
                        <Camera className="w-3.5 h-3.5" />
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* 2. AD DETAILS CARD */}
              <div className="bg-white rounded-[24px] border border-[#DCE8D8] p-4 space-y-3 shadow-2xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-[#062B1A] text-[#B5F456] font-display font-black text-[11px] flex items-center justify-center">
                      1
                    </span>
                    <h2 className="font-display font-black text-sm text-[#062B1A]">
                      Ad Details
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EEF7EC] text-[#0C4E33] text-[10.5px] font-black"
                  >
                    <ImagePlus className="w-3 h-3" />
                    <span>{imageUrl ? "Change Photo" : "Add Photo"}</span>
                  </button>
                </div>

                <div className="space-y-2.5">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-extrabold text-[#062B1A]">Headline *</label>
                      <span className="text-[10px] font-bold text-gray-400">{headline.length}/60</span>
                    </div>
                    <input
                      type="text"
                      maxLength={60}
                      value={headline}
                      onChange={(e) => setHeadline(e.target.value)}
                      placeholder="e.g., Exotic Red Dragon Betta Pair"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FBF7] border border-[#DCE8D8] text-xs font-bold text-gray-900 focus:outline-none focus:border-[#0C4E33] focus:bg-white"
                      required
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-extrabold text-[#062B1A]">Subtitle *</label>
                      <span className="text-[10px] font-bold text-gray-400">{subtitle.length}/120</span>
                    </div>
                    <textarea
                      rows={2}
                      maxLength={120}
                      value={subtitle}
                      onChange={(e) => setSubtitle(e.target.value)}
                      placeholder="e.g., Show-grade Bettas with pan-India live delivery."
                      className="w-full px-3.5 py-2 rounded-xl bg-[#F8FBF7] border border-[#DCE8D8] text-xs font-medium text-gray-900 focus:outline-none focus:border-[#0C4E33] focus:bg-white resize-none"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[11px] font-extrabold text-[#062B1A] block mb-1">
                        CTA Button
                      </label>
                      <input
                        type="text"
                        maxLength={28}
                        value={ctaLabel}
                        onChange={(e) => setCtaLabel(e.target.value)}
                        placeholder="View Offer"
                        className="w-full px-3 py-2 rounded-xl bg-[#F8FBF7] border border-[#DCE8D8] text-xs font-bold text-gray-900 focus:outline-none focus:border-[#0C4E33]"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-extrabold text-[#062B1A] block mb-1">
                        Tap Opens
                      </label>
                      <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F4F9F3] border border-[#DCE8D8]">
                        <button
                          type="button"
                          onClick={() => setTargetType("LISTING")}
                          className={`py-1.5 rounded-lg text-[10.5px] font-black transition-all ${
                            targetType === "LISTING"
                              ? "bg-[#062B1A] text-[#B5F456]"
                              : "text-gray-600"
                          }`}
                        >
                          Listing
                        </button>
                        <button
                          type="button"
                          onClick={() => setTargetType("EXTERNAL_URL")}
                          className={`py-1.5 rounded-lg text-[10.5px] font-black transition-all ${
                            targetType === "EXTERNAL_URL"
                              ? "bg-[#062B1A] text-[#B5F456]"
                              : "text-gray-600"
                          }`}
                        >
                          Link
                        </button>
                      </div>
                    </div>
                  </div>

                  {targetType === "LISTING" ? (
                    myListings.length === 0 ? (
                      <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] font-semibold text-amber-800">
                        No listings yet.{" "}
                        <Link href="/seller/listings/new" className="underline font-black">
                          Add listing
                        </Link>{" "}
                        or pick Link.
                      </div>
                    ) : (
                      <select
                        value={targetListingUuid}
                        onChange={(e) => {
                          setTargetListingUuid(e.target.value);
                          const chosen = myListings.find((l) => l.listingUuid === e.target.value);
                          if (chosen && !imageUrl && chosen.images?.[0]) {
                            setImageUrl(chosen.images[0]);
                          }
                        }}
                        className="w-full px-3 py-2.5 rounded-xl bg-[#F8FBF7] border border-[#DCE8D8] text-xs font-bold text-gray-900 focus:outline-none focus:border-[#0C4E33]"
                      >
                        <option value="">-- Choose your listing --</option>
                        {myListings.map((l) => (
                          <option key={l.id} value={l.listingUuid}>
                            {l.title} ({l.status}) — ₹{l.price}
                          </option>
                        ))}
                      </select>
                    )
                  ) : (
                    <input
                      type="text"
                      value={targetUrl}
                      onChange={(e) => setTargetUrl(e.target.value)}
                      placeholder="/explore?category=AQUATICS or https://..."
                      className="w-full px-3 py-2.5 rounded-xl bg-[#F8FBF7] border border-[#DCE8D8] text-xs font-semibold text-gray-900 focus:outline-none focus:border-[#0C4E33]"
                    />
                  )}
                </div>
              </div>

              {/* 3. TOUCH-FIRST MULTI-DATE AVAILABILITY CALENDAR CARD */}
              <div className="bg-white rounded-[24px] border border-[#DCE8D8] p-4 space-y-3 shadow-2xs">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-[#062B1A] text-[#B5F456] font-display font-black text-[11px] flex items-center justify-center">
                      2
                    </span>
                    <div>
                      <h2 className="font-display font-black text-sm text-[#062B1A] leading-tight">
                        Select Ad Dates
                      </h2>
                      <p className="text-[10px] text-gray-500 font-semibold">
                        Tap any dates to select •{" "}
                        {config ? `Max ${config.maxDailyAds} ads/day` : "Loading slots..."}
                      </p>
                    </div>
                  </div>
                  {selectedDates.length > 0 && (
                    <button
                      type="button"
                      onClick={clearSelectedDates}
                      className="text-[10.5px] font-extrabold text-rose-600 px-2 py-1 rounded-lg bg-rose-50"
                    >
                      Clear
                    </button>
                  )}
                </div>

                {/* Selected Dates Chips */}
                {selectedDates.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-1.5 p-2.5 rounded-2xl bg-[#F4FAF3] border border-[#DCE8D8]">
                    {selectedDates.map((iso) => (
                      <button
                        key={`m-chip-${iso}`}
                        type="button"
                        onClick={() => removeSelectedDate(iso)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#062B1A] text-[#B5F456] text-[10px] font-black"
                      >
                        <span>
                          {parseIsoDate(iso).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                          })}
                        </span>
                        <X className="w-2.5 h-2.5" />
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="px-3 py-2 rounded-2xl bg-[#FAFDF9] border border-dashed border-[#DCE8D8] text-[11px] font-semibold text-gray-500 text-center">
                    Tap one or more available dates below
                  </div>
                )}

                {/* Month Navigation */}
                <div className="flex items-center justify-between pt-0.5">
                  <button
                    type="button"
                    disabled={!canGoPrevMonth}
                    onClick={() =>
                      setCalendarMonth(
                        new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1)
                      )
                    }
                    className="w-8 h-8 rounded-full bg-[#F5FAF4] border border-[#DCE8D8] flex items-center justify-center active:scale-90 disabled:opacity-35"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="font-display font-black text-xs text-[#062B1A]">
                    {calendarMonth.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
                  </span>
                  <button
                    type="button"
                    disabled={!canGoNextMonth}
                    onClick={() =>
                      setCalendarMonth(
                        new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1)
                      )
                    }
                    className="w-8 h-8 rounded-full bg-[#F5FAF4] border border-[#DCE8D8] flex items-center justify-center active:scale-90 disabled:opacity-35"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Compact 7-Column Grid */}
                <div className="grid grid-cols-7 gap-1 text-center">
                  {WEEKDAYS.map((w) => (
                    <div key={w} className="text-[9.5px] font-black uppercase text-gray-400 py-0.5">
                      {w}
                    </div>
                  ))}
                  {calendarCells.map((cell, idx) => {
                    if (!cell) return <div key={`m-empty-${idx}`} className="h-11" />;
                    const iso = toIsoDate(cell);
                    const info = availabilityByDate.get(iso);
                    const bookable = isDateBookable(iso);
                    const isSelected = selectedDateSet.has(iso);

                    return (
                      <button
                        key={`m-${iso}`}
                        type="button"
                        disabled={!bookable}
                        onClick={() => handleDateClick(iso)}
                        className={`h-11 rounded-xl flex flex-col items-center justify-center border transition-all active:scale-95 ${
                          isSelected
                            ? "bg-[#062B1A] text-[#B5F456] border-[#062B1A] shadow-xs"
                            : bookable
                            ? "bg-[#FAFDF9] text-gray-900 border-[#E6EFE4]"
                            : "bg-gray-50 text-gray-300 border-transparent"
                        }`}
                      >
                        <span className="text-[11.5px] font-black leading-none">{cell.getDate()}</span>
                        {info && iso >= todayIso && (
                          <span
                            className={`text-[8.5px] font-bold mt-0.5 leading-none ${
                              isSelected
                                ? "text-[#B5F456]/90"
                                : info.soldOut
                                ? "text-rose-500"
                                : info.remainingSlots <= 1
                                ? "text-amber-600"
                                : "text-emerald-700"
                            }`}
                          >
                            {info.soldOut ? "Full" : `${info.remainingSlots} left`}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Compact Legend */}
                <div className="flex items-center justify-between text-[9.5px] font-bold text-gray-500 pt-0.5">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" /> Slots Left
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-amber-500" /> Last Slot
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-rose-500" /> Full
                  </span>
                </div>
              </div>

              {/* Mobile Floating Bottom Checkout Dock */}
              <div className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-white/95 backdrop-blur-md border-t border-[#DCE8D8] px-4 py-3 shadow-[0_-10px_28px_-12px_rgba(6,43,26,0.18)]">
                <div className="max-w-xl mx-auto flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400">
                      Total ({totalDays} {totalDays === 1 ? "day" : "days"})
                    </div>
                    <div className="font-display font-black text-lg text-[#062B1A] leading-tight">
                      {config ? formatMinorCurrency(totalMinor, config.currency) : "—"}
                      {config && (
                        <span className="text-[10.5px] font-semibold text-gray-400 ml-1">
                          ({formatMinorCurrency(config.pricePerDayMinor, config.currency)}/d)
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || !config || totalDays === 0}
                    className="px-5 py-3 rounded-full bg-gradient-to-r from-[#062B1A] to-[#0C4E33] text-[#B5F456] font-display font-black text-xs inline-flex items-center gap-1.5 shadow-md active:scale-95 transition-transform disabled:opacity-50 shrink-0"
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>{submitting ? "Reserving..." : "Reserve & Pay"}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </form>
          ) : (
            /* MOBILE TAB 2: MY AD CAMPAIGNS */
            <div className="space-y-3">
              {myAds.length === 0 ? (
                <div className="bg-white rounded-[26px] border border-[#DCE8D8] p-8 text-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#EEF7EC] text-[#0C4E33] flex items-center justify-center mx-auto">
                    <Megaphone className="w-6 h-6" />
                  </div>
                  <div className="font-display font-black text-sm text-[#062B1A]">
                    No Hero Ads booked yet
                  </div>
                  <p className="text-xs text-gray-500">
                    Promote your best pets or store right inside the Home Hero Card.
                  </p>
                  <button
                    type="button"
                    onClick={() => setTab("BOOK")}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#062B1A] text-[#B5F456] font-display font-black text-xs"
                  >
                    <Megaphone className="w-3.5 h-3.5" />
                    <span>Book First Hero Ad</span>
                  </button>
                </div>
              ) : (
                myAds.map((ad) => (
                  <div
                    key={`m-ad-${ad.adUuid}`}
                    className="bg-white rounded-[22px] border border-[#DCE8D8] p-3.5 space-y-2.5 shadow-2xs"
                  >
                    <div className="flex gap-3">
                      <img
                        src={ad.imageUrl}
                        alt={ad.headline}
                        className="w-20 h-16 rounded-2xl object-cover border border-[#E2EBE0] shrink-0"
                      />
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[9.5px] font-black uppercase ${
                              ad.status === "ACTIVE"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : ad.status === "SCHEDULED"
                                ? "bg-sky-50 text-sky-700 border border-sky-200"
                                : ad.status === "PENDING_APPROVAL" || ad.status === "PENDING_PAYMENT"
                                ? "bg-amber-50 text-amber-700 border border-amber-200"
                                : "bg-rose-50 text-rose-700 border border-rose-200"
                            }`}
                          >
                            {ad.status.replace(/_/g, " ")}
                          </span>
                          <span className="font-display font-black text-xs text-[#062B1A]">
                            {formatMinorCurrency(ad.totalAmountMinor, ad.currency)}
                          </span>
                        </div>

                        <div className="font-display font-bold text-xs text-gray-900 line-clamp-1">
                          {ad.headline}
                        </div>

                        <div className="text-[10.5px] text-gray-500 font-semibold">
                          {formatNiceDate(ad.startDate)} → {formatNiceDate(ad.endDate)} ({ad.totalDays}d)
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-[#F0F5EE] flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3 text-[11px] font-bold text-gray-600">
                        <span className="inline-flex items-center gap-1">
                          <Eye className="w-3.5 h-3.5 text-gray-400" /> {ad.impressionsCount} views
                        </span>
                        <span className="inline-flex items-center gap-1 text-[#0C4E33]">
                          <MousePointerClick className="w-3.5 h-3.5" /> {ad.clicksCount} clicks
                        </span>
                      </div>

                      {(ad.status === "PENDING_PAYMENT" ||
                        ad.status === "PENDING_APPROVAL" ||
                        ad.status === "SCHEDULED") && (
                        <button
                          type="button"
                          onClick={() => handleCancelAd(ad.adUuid)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-[10.5px] font-extrabold"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Cancel</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* ============================================================
          DESKTOP VIEW (UNTOUCHED — lg: and above)
         ============================================================ */}
      <div className="hidden lg:block">
      {/* Sticky Top Header */}
      <div className="sticky top-16 sm:top-20 z-30 bg-[#F6F8F3]/95 backdrop-blur-md border-b border-[#E2EBE0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/seller/dashboard"
              className="w-9 h-9 rounded-full bg-white border border-[#DCE8D8] text-gray-700 hover:text-[#0C4E33] flex items-center justify-center shrink-0"
              aria-label="Back to Dashboard"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-display font-black text-base lg:text-xl text-[#062B1A] truncate">
                  Spotlight Ads
                </h1>
                {config && (
                  <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EBF7F0] border border-[#CBE5D3] text-[11px] font-black text-[#0C4E33]">
                    {formatMinorCurrency(config.pricePerDayMinor, config.currency)}/day • Max{" "}
                    {config.maxDailyAds} ads/day
                  </span>
                )}
              </div>
              <p className="text-[11px] lg:text-xs text-gray-500 font-semibold truncate">
                Promote your pets or store right inside the Petora Home Hero Card
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadAll}
              disabled={loading}
              className="p-2 rounded-xl bg-white border border-[#DCE8D8] text-gray-600 hover:text-[#062B1A]"
              aria-label="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 space-y-6">
        {/* Segmented Tab Switcher */}
        <div className="bg-white p-1.5 rounded-2xl border border-[#DCE8D8] inline-flex items-center gap-1 shadow-2xs">
          <button
            type="button"
            onClick={() => setTab("BOOK")}
            className={`px-4 py-2 rounded-xl font-display font-black text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
              tab === "BOOK"
                ? "bg-[#062B1A] text-[#B5F456] shadow-xs"
                : "text-gray-600 hover:text-[#062B1A]"
            }`}
          >
            <Megaphone className="w-3.5 h-3.5" />
            <span>Book Hero Ad</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("CAMPAIGNS")}
            className={`px-4 py-2 rounded-xl font-display font-black text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
              tab === "CAMPAIGNS"
                ? "bg-[#062B1A] text-[#B5F456] shadow-xs"
                : "text-gray-600 hover:text-[#062B1A]"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>My Campaigns ({myAds.length})</span>
          </button>
        </div>

        {tab === "BOOK" ? (
          <form onSubmit={handleBookAd} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT COLUMN (7 cols on desktop): Creative Form + Availability Calendar */}
            <div className="lg:col-span-7 space-y-5">
              {/* Step 1: Ad Creative */}
              <div className="bg-white rounded-[26px] border border-[#DCE8D8] p-5 sm:p-6 space-y-4 shadow-2xs">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-full bg-[#062B1A] text-[#B5F456] font-display font-black text-xs flex items-center justify-center">
                      1
                    </span>
                    <h2 className="font-display font-black text-base text-[#062B1A]">
                      Design Your Hero Ad
                    </h2>
                  </div>
                  <span className="text-[11px] font-bold text-gray-400">
                    Shown on Mobile &amp; Desktop Home
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2 space-y-1.5">
                    <label className="text-xs font-extrabold text-[#062B1A] flex justify-between">
                      <span>Headline *</span>
                      <span className="text-[10.5px] font-semibold text-gray-400">
                        {headline.length}/60
                      </span>
                    </label>
                    <input
                      type="text"
                      maxLength={60}
                      value={headline}
                      onChange={(e) => setHeadline(e.target.value)}
                      placeholder="e.g., Exotic Red Dragon Betta Pair"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FBF7] border border-[#DCE8D8] text-sm font-semibold text-gray-900 focus:outline-none focus:border-[#0C4E33] focus:bg-white"
                      required
                    />
                  </div>

                  <div className="sm:col-span-2 space-y-1.5">
                    <label className="text-xs font-extrabold text-[#062B1A] flex justify-between">
                      <span>Short Subtitle *</span>
                      <span className="text-[10.5px] font-semibold text-gray-400">
                        {subtitle.length}/120
                      </span>
                    </label>
                    <textarea
                      rows={2}
                      maxLength={120}
                      value={subtitle}
                      onChange={(e) => setSubtitle(e.target.value)}
                      placeholder="e.g., Healthy show-grade Bettas with pan-India live arrival guarantee."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FBF7] border border-[#DCE8D8] text-sm font-medium text-gray-900 focus:outline-none focus:border-[#0C4E33] focus:bg-white resize-none"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-extrabold text-[#062B1A]">Button Label</label>
                    <input
                      type="text"
                      maxLength={28}
                      value={ctaLabel}
                      onChange={(e) => setCtaLabel(e.target.value)}
                      placeholder="View Offer"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FBF7] border border-[#DCE8D8] text-xs font-bold text-gray-900 focus:outline-none focus:border-[#0C4E33] focus:bg-white"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-extrabold text-[#062B1A]">Ad Banner Photo *</label>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#EEF7EC] hover:bg-[#E2F2DF] border border-dashed border-[#0C4E33]/40 text-xs font-extrabold text-[#062B1A] flex items-center justify-center gap-2 cursor-pointer transition-colors"
                    >
                      <ImagePlus className="w-4 h-4 text-[#0C4E33]" />
                      <span>{imageUrl ? "Change Banner Photo" : "Upload Banner Photo"}</span>
                    </button>
                  </div>
                </div>

                {/* Target Link Selector */}
                <div className="pt-2 border-t border-[#EFF5EE] space-y-3">
                  <label className="text-xs font-extrabold text-[#062B1A] block">
                    Where should buyers go when they tap your ad?
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setTargetType("LISTING")}
                      className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                        targetType === "LISTING"
                          ? "border-2 border-[#0C4E33] bg-[#EBF7F0]"
                          : "border-[#DCE8D8] bg-[#FAFDF9]"
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-xs font-black text-[#062B1A]">
                        <Store className="w-3.5 h-3.5 text-[#0C4E33]" />
                        <span>My Petora Listing</span>
                      </div>
                      <p className="text-[10.5px] text-gray-500 mt-0.5">
                        Direct to product detail &amp; enquire
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setTargetType("EXTERNAL_URL")}
                      className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                        targetType === "EXTERNAL_URL"
                          ? "border-2 border-[#0C4E33] bg-[#EBF7F0]"
                          : "border-[#DCE8D8] bg-[#FAFDF9]"
                      }`}
                    >
                      <div className="flex items-center gap-1.5 text-xs font-black text-[#062B1A]">
                        <Link2 className="w-3.5 h-3.5 text-[#0C4E33]" />
                        <span>Custom Link</span>
                      </div>
                      <p className="text-[10.5px] text-gray-500 mt-0.5">
                        Category page or store URL
                      </p>
                    </button>
                  </div>

                  {targetType === "LISTING" ? (
                    myListings.length === 0 ? (
                      <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-800">
                        You don&apos;t have any listings yet.{" "}
                        <Link href="/seller/listings/new" className="underline font-black">
                          Create a listing
                        </Link>{" "}
                        or choose Custom Link.
                      </div>
                    ) : (
                      <select
                        value={targetListingUuid}
                        onChange={(e) => {
                          setTargetListingUuid(e.target.value);
                          const chosen = myListings.find((l) => l.listingUuid === e.target.value);
                          if (chosen && !imageUrl && chosen.images?.[0]) {
                            setImageUrl(chosen.images[0]);
                          }
                        }}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FBF7] border border-[#DCE8D8] text-xs font-bold text-gray-900 focus:outline-none focus:border-[#0C4E33]"
                      >
                        <option value="">-- Select a listing --</option>
                        {myListings.map((l) => (
                          <option key={l.id} value={l.listingUuid}>
                            {l.title} ({l.status}) — ₹{l.price}
                          </option>
                        ))}
                      </select>
                    )
                  ) : (
                    <input
                      type="text"
                      value={targetUrl}
                      onChange={(e) => setTargetUrl(e.target.value)}
                      placeholder="/explore?category=AQUATICS or https://..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FBF7] border border-[#DCE8D8] text-xs font-semibold text-gray-900 focus:outline-none focus:border-[#0C4E33]"
                    />
                  )}
                </div>
              </div>

              {/* Step 2: Interactive Daily Slot Calendar */}
              <div className="bg-white rounded-[26px] border border-[#DCE8D8] p-5 sm:p-6 space-y-4 shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-full bg-[#062B1A] text-[#B5F456] font-display font-black text-xs flex items-center justify-center">
                      2
                    </span>
                    <div>
                      <h2 className="font-display font-black text-base text-[#062B1A]">
                        Pick Your Ad Dates
                      </h2>
                      <p className="text-[11px] text-gray-500 font-semibold">
                        Click any dates to select multiple days •{" "}
                        {config ? (
                          <>
                            Live daily limit: max <strong>{config.maxDailyAds}</strong> ads/day
                          </>
                        ) : (
                          "Loading availability..."
                        )}
                      </p>
                    </div>
                  </div>

                  {selectedDates.length > 0 && (
                    <button
                      type="button"
                      onClick={clearSelectedDates}
                      className="text-xs font-extrabold text-rose-600 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 cursor-pointer"
                    >
                      Clear ({selectedDates.length})
                    </button>
                  )}
                </div>

                {/* Selected Dates Chips */}
                {selectedDates.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 p-3 rounded-2xl bg-[#F4FAF3] border border-[#DCE8D8]">
                    {selectedDates.map((iso) => (
                      <button
                        key={`d-chip-${iso}`}
                        type="button"
                        onClick={() => removeSelectedDate(iso)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#062B1A] text-[#B5F456] text-[11px] font-black cursor-pointer hover:brightness-110"
                      >
                        <span>
                          {parseIsoDate(iso).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                          })}
                        </span>
                        <X className="w-3 h-3" />
                      </button>
                    ))}
                  </div>
                )}

                {/* Month Navigation */}
                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    disabled={!canGoPrevMonth}
                    onClick={() =>
                      setCalendarMonth(
                        new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1)
                      )
                    }
                    className="w-8 h-8 rounded-full bg-[#F5FAF4] border border-[#DCE8D8] flex items-center justify-center hover:bg-[#E7F3E5] cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="font-display font-black text-sm text-[#062B1A]">
                    {calendarMonth.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
                  </span>
                  <button
                    type="button"
                    disabled={!canGoNextMonth}
                    onClick={() =>
                      setCalendarMonth(
                        new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1)
                      )
                    }
                    className="w-8 h-8 rounded-full bg-[#F5FAF4] border border-[#DCE8D8] flex items-center justify-center hover:bg-[#E7F3E5] cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Calendar Grid */}
                <div className="grid grid-cols-7 gap-1.5 text-center">
                  {WEEKDAYS.map((w) => (
                    <div key={w} className="text-[10px] font-black uppercase text-gray-400 py-1">
                      {w}
                    </div>
                  ))}
                  {calendarCells.map((cell, idx) => {
                    if (!cell) return <div key={`empty-${idx}`} className="h-12" />;
                    const iso = toIsoDate(cell);
                    const info = availabilityByDate.get(iso);
                    const bookable = isDateBookable(iso);
                    const isSelected = selectedDateSet.has(iso);

                    return (
                      <button
                        key={iso}
                        type="button"
                        disabled={!bookable}
                        onClick={() => handleDateClick(iso)}
                        className={`h-12 rounded-xl flex flex-col items-center justify-center transition-all border ${
                          isSelected
                            ? "bg-[#062B1A] text-[#B5F456] border-[#062B1A] shadow-xs cursor-pointer"
                            : bookable
                            ? "bg-[#FAFDF9] text-gray-900 border-[#E6EFE4] hover:border-[#0C4E33] cursor-pointer"
                            : "bg-gray-50 text-gray-300 border-transparent cursor-not-allowed"
                        }`}
                      >
                        <span className="text-xs font-black leading-none">{cell.getDate()}</span>
                        {info && iso >= todayIso && (
                          <span
                            className={`text-[9px] font-bold mt-1 leading-none ${
                              isSelected
                                ? "text-[#B5F456]/90"
                                : info.soldOut
                                ? "text-rose-500"
                                : info.remainingSlots <= 1
                                ? "text-amber-600"
                                : "text-emerald-700"
                            }`}
                          >
                            {info.soldOut ? "Full" : `${info.remainingSlots} left`}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Legend */}
                <div className="flex flex-wrap items-center gap-4 pt-1 text-[10.5px] font-bold text-gray-500">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    Slots Left
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                    Last Slot
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                    Daily Limit Reached (Full)
                  </span>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN (5 cols on desktop): Sticky Live Hero Preview + Checkout Summary */}
            <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-36">
              {/* Live Hero Card Preview */}
              <div className="bg-white rounded-[26px] border border-[#DCE8D8] p-5 space-y-3 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wider text-[#062B1A] flex items-center gap-1.5">
                    <Eye className="w-4 h-4 text-[#0C4E33]" />
                    Live Hero Card Preview
                  </span>
                  <span className="text-[10.5px] font-bold text-gray-400">Home Screen</span>
                </div>

                {/* Exact Dark-Emerald Hero Card Preview */}
                <div className="bg-gradient-to-b from-[#07351F] via-[#0C4E33] to-[#126840] text-white p-4 rounded-[24px] shadow-[0_12px_28px_rgba(7,53,31,0.28)] relative overflow-hidden">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#B5F456]/20 border border-[#B5F456]/40 text-[9px] font-black uppercase tracking-wider text-[#B5F456]">
                        <Megaphone className="w-2.5 h-2.5" />
                        Sponsored
                      </span>
                      <div className="font-display text-[17px] font-black text-white leading-tight line-clamp-2">
                        {headline.trim() || "Your Ad Headline Appears Here"}
                      </div>
                      <p className="text-[11px] text-white/85 leading-relaxed line-clamp-2">
                        {subtitle.trim() ||
                          "Describe your special offer, rare breed, or storefront highlight."}
                      </p>
                      <div className="pt-0.5">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#B5F456] text-[#062B1A] text-[10px] font-black">
                          <span>{ctaLabel.trim() || "View Offer"}</span>
                          <ArrowRight className="w-3 h-3" />
                        </span>
                      </div>
                    </div>

                    <div className="w-[132px] h-[100px] rounded-[18px] p-1 border-2 border-[#B5F456]/50 bg-black/30 overflow-hidden shrink-0">
                      <img
                        src={imageUrl || "/showcase/betta-fish.jpg"}
                        alt="Ad Preview"
                        className="w-full h-full object-cover rounded-[14px]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Order & Dynamic Pricing Summary */}
              <div className="bg-white rounded-[26px] border border-[#DCE8D8] p-5 space-y-4 shadow-2xs">
                <h3 className="font-display font-black text-base text-[#062B1A] flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#0C4E33]" />
                  <span>Booking Summary</span>
                </h3>

                <div className="rounded-2xl bg-[#F6FAF5] border border-[#E2EBE0] p-4 space-y-2.5 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="text-gray-500 font-semibold shrink-0">Selected Dates</span>
                    <span className="font-extrabold text-[#062B1A] text-right">
                      {selectedDates.length === 0
                        ? "None selected"
                        : selectedDates.length === 1
                        ? formatNiceDate(selectedDates[0])
                        : `${formatNiceDate(selectedDates[0])} → ${formatNiceDate(
                            selectedDates[selectedDates.length - 1]
                          )}`}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500 font-semibold">Total Days</span>
                    <span className="font-extrabold text-[#062B1A]">
                      {totalDays} {totalDays === 1 ? "day" : "days"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500 font-semibold">Daily Rate</span>
                    <span className="font-extrabold text-[#062B1A]">
                      {config
                        ? `${formatMinorCurrency(config.pricePerDayMinor, config.currency)} × ${totalDays}d`
                        : "—"}
                    </span>
                  </div>
                  {taxMinor > 0 && config && (
                    <div className="flex justify-between">
                      <span className="text-gray-500 font-semibold">
                        Tax ({(config.taxRateBps / 100).toFixed(1)}%)
                      </span>
                      <span className="font-extrabold text-[#062B1A]">
                        {formatMinorCurrency(taxMinor, config.currency)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between pt-2.5 border-t border-[#DCE8D8] text-sm font-black text-[#062B1A]">
                    <span>Total Payable</span>
                    <span className="text-[#0C4E33]">
                      {config ? formatMinorCurrency(totalMinor, config.currency) : "—"}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting || !config || totalDays === 0}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#062B1A] to-[#0C4E33] hover:brightness-110 text-[#B5F456] font-display font-black text-xs flex items-center justify-center gap-2 shadow-md transition-all disabled:opacity-50 cursor-pointer"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>
                    {submitting
                      ? "Reserving Slot..."
                      : !config
                      ? "Loading Pricing..."
                      : totalDays === 0
                      ? "Select Dates to Continue"
                      : `Reserve & Pay ${formatMinorCurrency(totalMinor, config.currency)}`}
                  </span>
                </button>

                <p className="text-[10.5px] text-center text-gray-400 font-semibold">
                  {config?.requireAdminApproval
                    ? "Slots are locked immediately on payment and go live once approved by admin."
                    : "Slots are locked immediately and your ad goes live automatically on the start date."}
                </p>
              </div>
            </div>
          </form>
        ) : (
          /* TAB 2: MY AD CAMPAIGNS */
          <div className="bg-white rounded-[26px] border border-[#DCE8D8] overflow-hidden shadow-2xs">
            <div className="px-6 py-4 border-b border-[#E8F0E6] flex items-center justify-between">
              <div>
                <h2 className="font-display font-black text-base text-[#062B1A]">
                  My Hero Ad Campaigns
                </h2>
                <p className="text-xs text-gray-500 font-medium">
                  Track your scheduled &amp; active hero advertisements, impressions, and buyer clicks.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTab("BOOK")}
                className="px-4 py-2 rounded-xl bg-[#062B1A] text-[#B5F456] font-display font-black text-xs cursor-pointer"
              >
                + Book New Ad
              </button>
            </div>

            {myAds.length === 0 ? (
              <div className="py-14 text-center space-y-3">
                <Megaphone className="w-9 h-9 text-gray-300 mx-auto" />
                <div className="font-display font-black text-sm text-[#062B1A]">
                  No Hero Ads booked yet
                </div>
                <p className="text-xs text-gray-500 max-w-sm mx-auto">
                  Showcase your best pets or store right at the top of the Petora home page.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#EFF5EE]">
                {myAds.map((ad) => (
                  <div
                    key={ad.adUuid}
                    className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FAFDF9]"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <img
                        src={ad.imageUrl}
                        alt={ad.headline}
                        className="w-20 h-14 rounded-xl object-cover border border-[#E2EBE0] shrink-0"
                      />
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-display font-black text-sm text-[#062B1A] truncate">
                            {ad.headline}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                              ad.status === "ACTIVE"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : ad.status === "SCHEDULED"
                                ? "bg-sky-50 text-sky-700 border border-sky-200"
                                : ad.status === "PENDING_APPROVAL" || ad.status === "PENDING_PAYMENT"
                                ? "bg-amber-50 text-amber-700 border border-amber-200"
                                : ad.status === "REJECTED" || ad.status === "CANCELLED"
                                ? "bg-rose-50 text-rose-700 border border-rose-200"
                                : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {ad.status.replace(/_/g, " ")}
                          </span>
                        </div>
                        <div className="text-xs text-gray-500 font-semibold">
                          {formatNiceDate(ad.startDate)} → {formatNiceDate(ad.endDate)} ({ad.totalDays}d) •{" "}
                          <strong className="text-[#062B1A]">
                            {formatMinorCurrency(ad.totalAmountMinor, ad.currency)}
                          </strong>
                        </div>
                        {ad.adminNote && (
                          <div className="text-[11px] text-amber-700 font-semibold">
                            Admin note: {ad.adminNote}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                      <div className="flex items-center gap-3 text-xs font-bold text-gray-600">
                        <span className="inline-flex items-center gap-1" title="Impressions">
                          <Eye className="w-3.5 h-3.5 text-gray-400" />
                          {ad.impressionsCount}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[#0C4E33]" title="Clicks">
                          <MousePointerClick className="w-3.5 h-3.5" />
                          {ad.clicksCount}
                        </span>
                      </div>

                      {(ad.status === "PENDING_PAYMENT" ||
                        ad.status === "PENDING_APPROVAL" ||
                        ad.status === "SCHEDULED") && (
                        <button
                          type="button"
                          onClick={() => handleCancelAd(ad.adUuid)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 text-xs font-extrabold cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Cancel</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      </div>

      {/* Payment Verification Modal */}
      {pendingOrder && pendingAd && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4">
          <div className="bg-white rounded-t-[30px] sm:rounded-[28px] max-w-md w-full p-5 pb-7 sm:pb-5 space-y-4 shadow-2xl border-t sm:border border-[#DCE8D8]">
            <div className="w-10 h-1 rounded-full bg-gray-200 mx-auto sm:hidden" />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#EBF7F0] text-[#0C4E33] flex items-center justify-center">
                  <CreditCard className="w-4 h-4" />
                </div>
                <h3 className="font-display font-black text-base text-[#062B1A]">
                  Complete Ad Payment
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPendingOrder(null);
                  setPendingAd(null);
                }}
                className="w-8 h-8 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#F5FAF4] border border-[#DCE8D8] p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500 font-semibold">Campaign</span>
                <span className="font-extrabold text-gray-900 truncate max-w-[200px]">
                  {pendingAd.headline}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 font-semibold">Dates</span>
                <span className="font-bold text-gray-900">
                  {formatNiceDate(pendingAd.startDate)} → {formatNiceDate(pendingAd.endDate)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 font-semibold">Order ID</span>
                <span className="font-mono font-bold text-gray-900">
                  {pendingOrder.providerOrderId}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#DCE8D8] text-sm font-black text-[#062B1A]">
                <span>Total Payable</span>
                <span>
                  {formatMinorCurrency(pendingOrder.totalAmountMinor, pendingOrder.currency)}
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={verifying}
              onClick={handleVerifyPayment}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#062B1A] to-[#0C4E33] text-[#B5F456] font-display font-black text-xs flex items-center justify-center gap-2 shadow-md disabled:opacity-60 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>
                {verifying
                  ? "Verifying Payment..."
                  : `Pay & Activate ${formatMinorCurrency(pendingOrder.totalAmountMinor, pendingOrder.currency)}`}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
