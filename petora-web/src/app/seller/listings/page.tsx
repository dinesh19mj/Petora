"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Crown,
  Eye,
  ExternalLink,
  Infinity as InfinityIcon,
  MapPin,
  Package,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
  Search,
  RefreshCw,
  LayoutGrid,
  List
} from "lucide-react";
import {
  fetchMyListingsRaw,
  deleteListing,
  ListingResponseDto
} from "@/lib/api/listings";
import {
  fetchSellerUsage,
  fetchActiveDailyPrice,
  createDailyPriceQuote,
  renewListingWithMonetization,
  verifyPaymentOrder,
  formatMinorCurrency,
  MonetizationType,
  SubscriptionUsageDto,
  PublicDailyPriceDto,
  PaymentOrderDto
} from "@/lib/api/monetization";
import { extractApiErrorMessage } from "@/lib/api/auth";
import { formatCurrency } from "@/lib/utils";
import toast from "react-hot-toast";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function addDays(base: Date, days: number): Date {
  const next = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  next.setDate(next.getDate() + days);
  return next;
}

function diffInDays(from: Date, to: Date): number {
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / msPerDay);
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export default function SellerListingsPage() {
  const [listings, setListings] = useState<ListingResponseDto[]>([]);
  const [usage, setUsage] = useState<SubscriptionUsageDto | null>(null);
  const [dailyPriceRule, setDailyPriceRule] = useState<PublicDailyPriceDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "DRAFT" | "EXPIRED">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [desktopView, setDesktopView] = useState<"TABLE" | "GRID">("TABLE");

  // Extend Date Modal state
  const [extendingListing, setExtendingListing] = useState<ListingResponseDto | null>(null);
  const [extendBaseDate, setExtendBaseDate] = useState<Date>(() => startOfDay(new Date()));
  const [extendEndDate, setExtendEndDate] = useState<Date>(() => addDays(startOfDay(new Date()), 7));
  const [calendarMonth, setCalendarMonth] = useState<Date>(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [monetizationType, setMonetizationType] = useState<MonetizationType>("PAY_PER_DAY");
  const [isSubmittingExtend, setIsSubmittingExtend] = useState(false);

  // Pay-Per-Day Verification Modal state
  const [pendingOrder, setPendingOrder] = useState<PaymentOrderDto | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [items, u, priceRule] = await Promise.all([
        fetchMyListingsRaw().catch(() => []),
        fetchSellerUsage().catch(() => null),
        fetchActiveDailyPrice().catch(() => null),
      ]);
      setListings(items);
      setUsage(u);
      setDailyPriceRule(priceRule);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const openExtendModal = (item: ListingResponseDto) => {
    const today = startOfDay(new Date());
    const currentExpiry = item.expiresAt ? startOfDay(new Date(item.expiresAt)) : today;
    const base = currentExpiry > today ? currentExpiry : today;
    const defaultTarget = addDays(base, 7);

    setExtendingListing(item);
    setExtendBaseDate(base);
    setExtendEndDate(defaultTarget);
    setCalendarMonth(new Date(defaultTarget.getFullYear(), defaultTarget.getMonth(), 1));
    setMonetizationType(usage?.hasActiveSubscription ? "SUBSCRIPTION" : "PAY_PER_DAY");
  };

  const minDays = dailyPriceRule?.minimumDurationDays ?? 1;
  const maxDays = dailyPriceRule?.maximumDurationDays ?? 90;
  const addedDays = Math.max(1, diffInDays(extendBaseDate, extendEndDate));
  const minSelectableDate = useMemo(() => addDays(extendBaseDate, minDays), [extendBaseDate, minDays]);
  const maxSelectableDate = useMemo(() => addDays(extendBaseDate, maxDays), [extendBaseDate, maxDays]);

  const previewBaseMinor = dailyPriceRule ? addedDays * dailyPriceRule.dailyPriceMinor : 0;
  const previewTaxMinor =
    dailyPriceRule && dailyPriceRule.taxRateBps > 0
      ? Math.round((previewBaseMinor * dailyPriceRule.taxRateBps) / 10000)
      : 0;
  const previewTotalMinor = previewBaseMinor + previewTaxMinor;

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

  const canGoPrevMonth =
    calendarMonth.getFullYear() > extendBaseDate.getFullYear() ||
    calendarMonth.getMonth() > extendBaseDate.getMonth();

  const canGoNextMonth =
    calendarMonth.getFullYear() < maxSelectableDate.getFullYear() ||
    (calendarMonth.getFullYear() === maxSelectableDate.getFullYear() &&
      calendarMonth.getMonth() < maxSelectableDate.getMonth());

  const handleQuickAddDays = (days: number) => {
    const clamped = Math.max(minDays, Math.min(maxDays, days));
    const target = addDays(extendBaseDate, clamped);
    setExtendEndDate(target);
    setCalendarMonth(new Date(target.getFullYear(), target.getMonth(), 1));
  };

  const handleConfirmExtend = async () => {
    if (!extendingListing) return;
    setIsSubmittingExtend(true);
    try {
      let quoteId: string | undefined;
      if (monetizationType === "PAY_PER_DAY") {
        const quote = await createDailyPriceQuote({ durationDays: addedDays });
        quoteId = quote.quoteId;
      }

      const res = await renewListingWithMonetization(extendingListing.id, {
        monetizationType,
        durationDays: addedDays,
        quoteId,
        idempotencyKey: `RENEW_${extendingListing.id}_${Date.now()}`,
      });

      if (res.paymentOrder && res.status === "PENDING_PAYMENT") {
        setPendingOrder(res.paymentOrder);
      } else {
        const expText = res.expiresAt
          ? new Date(res.expiresAt).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })
          : "";
        toast.success(`Listing extended by ${addedDays} days${expText ? ` (until ${expText})` : ""}!`);
        setExtendingListing(null);
        await loadAll();
      }
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Could not extend listing duration."));
    } finally {
      setIsSubmittingExtend(false);
    }
  };

  const handleVerifyExtendPayment = async () => {
    if (!pendingOrder) return;
    setIsVerifying(true);
    try {
      const res = await verifyPaymentOrder({
        paymentOrderId: pendingOrder.id,
        provider: pendingOrder.sandboxMode ? "SANDBOX" : pendingOrder.provider,
        providerOrderId: pendingOrder.providerOrderId,
        providerPaymentId: `pay_renew_${Date.now()}`,
        signature: pendingOrder.sandboxMode ? "SANDBOX_VERIFIED" : "",
      });
      const expText = res.expiresAt
        ? new Date(res.expiresAt).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
        : "";
      toast.success(`Payment verified! Extended${expText ? ` until ${expText}` : ""}!`);
      setPendingOrder(null);
      setExtendingListing(null);
      await loadAll();
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Payment verification failed."));
    } finally {
      setIsVerifying(false);
    }
  };

  const handleDelete = async (item: ListingResponseDto) => {
    if (!window.confirm(`Remove "${item.title}" from your listings?`)) return;
    try {
      await deleteListing(String(item.id));
      toast.success("Listing removed.");
      setListings((prev) => prev.filter((l) => l.id !== item.id));
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Could not delete listing."));
    }
  };

  const filteredListings = useMemo(() => {
    if (statusFilter === "ALL") return listings;
    if (statusFilter === "DRAFT") {
      return listings.filter((l) => l.status === "DRAFT" || l.status === "PENDING_PAYMENT");
    }
    return listings.filter((l) => l.status === statusFilter);
  }, [listings, statusFilter]);

  const counts = useMemo(
    () => ({
      ALL: listings.length,
      ACTIVE: listings.filter((l) => l.status === "ACTIVE").length,
      DRAFT: listings.filter((l) => l.status === "DRAFT" || l.status === "PENDING_PAYMENT").length,
      EXPIRED: listings.filter((l) => l.status === "EXPIRED").length,
    }),
    [listings]
  );

  const desktopFilteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return filteredListings;
    return filteredListings.filter(
      (l) =>
        l.title.toLowerCase().includes(q) ||
        (l.city || "").toLowerCase().includes(q) ||
        (l.categoryCode || "").toLowerCase().includes(q) ||
        (l.subcategory || "").toLowerCase().includes(q)
    );
  }, [filteredListings, searchQuery]);

  const totalViews = useMemo(
    () => listings.reduce((sum, l) => sum + (l.viewsCount ?? 0), 0),
    [listings]
  );

  const formatShortDate = (d: Date) =>
    d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

  const insufficientQuota =
    monetizationType === "SUBSCRIPTION" &&
    usage?.hasActiveSubscription &&
    !usage.unlimited &&
    (usage.remainingListingDays ?? 0) < addedDays;

  return (
    <div className="min-h-screen bg-[#F6F8F3] pb-32 lg:pb-16">
      {/* ============================================================
          MOBILE VIEW (UNTOUCHED — < lg)
         ============================================================ */}
      <div className="block lg:hidden">
        {/* Sticky Top Header */}
        <div className="sticky top-16 sm:top-20 z-30 bg-[#F6F8F3]/95 backdrop-blur-md border-b border-[#E2EBE0]">
          <div className="max-w-4xl mx-auto px-3.5 sm:px-6 py-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <Link
                href="/seller/dashboard"
                className="w-8 h-8 rounded-full bg-white border border-[#DCE8D8] text-gray-700 hover:text-[#0C4E33] flex items-center justify-center shrink-0"
                aria-label="Back to Dashboard"
              >
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <div className="min-w-0">
                <h1 className="font-display font-black text-sm sm:text-base text-[#062B1A] leading-none truncate">
                  My Listings
                </h1>
              </div>
            </div>

            <Link
              href="/seller/listings/new"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#062B1A] text-[#B5F456] text-[10.5px] font-black shadow-xs active:scale-95 transition-transform shrink-0"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.8]" />
              <span>Add Listing</span>
            </Link>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-3.5 sm:px-6 pt-4 space-y-4">
          {/* Status Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5">
            {(
              [
                { id: "ALL", label: "All" },
                { id: "ACTIVE", label: "Active" },
                { id: "DRAFT", label: "Draft / Unpaid" },
                { id: "EXPIRED", label: "Expired" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-full text-[11px] font-extrabold border whitespace-nowrap transition-all ${statusFilter === tab.id
                  ? "bg-[#062B1A] text-[#B5F456] border-[#062B1A]"
                  : "bg-white text-gray-600 border-[#DCE8D8]"
                  }`}
              >
                {tab.label} ({counts[tab.id]})
              </button>
            ))}
          </div>

          {/* Listings Feed */}
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-28 rounded-[22px] bg-white border border-[#E2EBE0] animate-pulse" />
              ))}
            </div>
          ) : filteredListings.length === 0 ? (
            <div className="bg-white rounded-[26px] border border-[#DCE8D8] p-8 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#EBF7F0] text-[#0C4E33] flex items-center justify-center mx-auto">
                <Package className="w-6 h-6" />
              </div>
              <div className="font-display font-black text-sm text-[#062B1A]">
                No listings in this view
              </div>
              <p className="text-xs text-gray-500">
                Add a product listing to start receiving buyer enquiries.
              </p>
              <Link
                href="/seller/listings/new"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#062B1A] text-[#B5F456] font-display font-black text-xs"
              >
                <Plus className="w-4 h-4" />
                <span>Create Listing</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredListings.map((item) => {
                const expiryDate = item.expiresAt ? new Date(item.expiresAt) : null;
                const daysLeft = expiryDate
                  ? Math.max(0, diffInDays(startOfDay(new Date()), startOfDay(expiryDate)))
                  : null;
                const isDraftOrUnpaid = item.status === "DRAFT" || item.status === "PENDING_PAYMENT";

                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-[22px] border border-[#E2EBE0] p-3 shadow-[0_4px_16px_-8px_rgba(6,43,26,0.08)] space-y-2.5"
                  >
                    <div className="flex gap-3">
                      {/* Thumbnail */}
                      <div className="w-20 h-20 rounded-2xl overflow-hidden bg-[#F3F7F2] border border-[#E6EFE4] shrink-0">
                        <img
                          src={item.images?.[0] || "/showcase/golden.jpg"}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[9.5px] font-black uppercase ${item.status === "ACTIVE"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : item.status === "EXPIRED"
                                ? "bg-rose-50 text-rose-700 border border-rose-200"
                                : "bg-amber-50 text-amber-700 border border-amber-200"
                              }`}
                          >
                            {item.status.replace(/_/g, " ")}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-gray-400">
                            <Eye className="w-3 h-3" /> {item.viewsCount ?? 0}
                          </span>
                        </div>

                        <h3 className="font-display font-bold text-xs sm:text-sm text-gray-900 line-clamp-1">
                          {item.title}
                        </h3>

                        <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-[10.5px]">
                          <span className="font-display font-black text-[#062B1A]">
                            {formatCurrency(Number(item.price))}
                            {item.unitOfMeasure ? ` / ${item.unitOfMeasure}` : ""}
                          </span>
                          <span className="text-gray-300">•</span>
                          <span className="inline-flex items-center gap-0.5 text-gray-500 font-medium">
                            <MapPin className="w-2.5 h-2.5 text-[#0C4E33]" />
                            {item.city}
                          </span>
                        </div>

                        {/* Expiry Info */}
                        {expiryDate && (
                          <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#0C4E33] pt-0.5">
                            <Calendar className="w-3 h-3 shrink-0" />
                            <span>
                              {item.status === "EXPIRED" ? "Expired" : "Expires"}{" "}
                              {formatShortDate(expiryDate)}
                              {item.status === "ACTIVE" && daysLeft !== null ? ` (${daysLeft}d left)` : ""}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div className="pt-2 border-t border-[#F0F5EE] flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <Link
                          href={`/listings/${item.listingUuid || item.id}`}
                          className="px-2.5 py-1.5 rounded-xl bg-[#F5FAF4] border border-[#DCE8D8] text-[#062B1A] text-[10.5px] font-bold inline-flex items-center gap-1"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>View</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          className="p-1.5 rounded-xl bg-rose-50 border border-rose-100 text-rose-600 hover:bg-rose-100"
                          aria-label="Delete listing"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {isDraftOrUnpaid ? (
                        <Link
                          href={`/seller/listings/${item.id}/publish`}
                          className="px-3.5 py-1.5 rounded-xl bg-[#062B1A] text-[#B5F456] font-display text-[11px] font-black inline-flex items-center gap-1.5 active:scale-95 transition-transform"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Choose Dates &amp; Publish</span>
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openExtendModal(item)}
                          className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#062B1A] to-[#0E593A] text-[#B5F456] font-display text-[11px] font-black inline-flex items-center gap-1.5 active:scale-95 transition-transform shadow-2xs"
                        >
                          <CalendarPlus className="w-3.5 h-3.5" />
                          <span>Extend Date</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ============================================================
          DESKTOP VIEW (lg: and above) — SELLER INVENTORY STUDIO
         ============================================================ */}
      <div className="hidden lg:block">
        <div className="max-w-7xl mx-auto px-8 pt-7 pb-12 space-y-6">
          {/* Breadcrumb & Primary Actions */}
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-gray-500">
                <Link
                  href="/seller/dashboard"
                  className="hover:text-[#0C4E33] transition-colors"
                >
                  Seller Dashboard
                </Link>
                <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
                <span className="text-[#062B1A] font-extrabold">My Listings</span>
              </div>
              <h1 className="font-display font-black text-2xl text-[#062B1A] tracking-tight">
                My Listings &amp; Inventory
              </h1>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={loadAll}
                disabled={loading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-[#DCE8D8] text-xs font-extrabold text-gray-700 hover:border-[#0C4E33]/40 hover:text-[#062B1A] shadow-2xs transition-all disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
                <span>Refresh</span>
              </button>
              <Link
                href="/seller/subscriptions"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#DCE8D8] text-xs font-extrabold text-[#062B1A] hover:border-[#0C4E33]/40 hover:bg-[#F5FAF4] shadow-2xs transition-all"
              >
                <Crown className="w-3.5 h-3.5 text-[#0C4E33]" />
                <span>
                  {usage?.hasActiveSubscription
                    ? usage.unlimited
                      ? `${usage.planName} • Unlimited`
                      : `${usage.planName} • ${usage.remainingListingDays ?? 0}d left`
                    : "Plans & Quota"}
                </span>
              </Link>
              <Link
                href="/seller/listings/new"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#062B1A] hover:bg-[#0B3E27] text-[#B5F456] text-xs font-black shadow-sm transition-all"
              >
                <Plus className="w-4 h-4 stroke-[2.8]" />
                <span>Add New Listing</span>
              </Link>
            </div>
          </div>

          {/* 4-Card Live Inventory KPI Strip */}
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-white rounded-[22px] border border-[#DCE8D8] p-5 shadow-2xs flex items-center justify-between">
              <div>
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-gray-400">
                  Total Listings
                </div>
                <div className="font-display font-black text-3xl text-[#062B1A] mt-1 tabular-nums">
                  {counts.ALL}
                </div>
                <div className="text-xs text-gray-500 font-medium mt-0.5">
                  Across all statuses
                </div>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-[#EEF7EC] text-[#0C4E33] flex items-center justify-center">
                <Package className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white rounded-[22px] border border-[#DCE8D8] p-5 shadow-2xs flex items-center justify-between">
              <div>
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>Active &amp; Live</span>
                </div>
                <div className="font-display font-black text-3xl text-emerald-700 mt-1 tabular-nums">
                  {counts.ACTIVE}
                </div>
                <div className="text-xs text-gray-500 font-medium mt-0.5">
                  Visible to buyers
                </div>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white rounded-[22px] border border-[#DCE8D8] p-5 shadow-2xs flex items-center justify-between">
              <div>
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-gray-400">
                  Draft / Expired
                </div>
                <div className="font-display font-black text-3xl text-[#062B1A] mt-1 tabular-nums">
                  {counts.DRAFT + counts.EXPIRED}
                </div>
                <div className="text-xs text-gray-500 font-medium mt-0.5">
                  {counts.DRAFT} draft • {counts.EXPIRED} expired
                </div>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Calendar className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-gradient-to-br from-[#062B1A] to-[#0E593A] rounded-[22px] p-5 text-white shadow-sm flex items-center justify-between">
              <div>
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-white/70">
                  Total Views
                </div>
                <div className="font-display font-black text-3xl text-[#B5F456] mt-1 tabular-nums">
                  {totalViews.toLocaleString("en-IN")}
                </div>
                <div className="text-xs text-white/75 font-medium mt-0.5">
                  Combined listing reach
                </div>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-white/12 text-[#B5F456] flex items-center justify-center">
                <Eye className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Filter Tabs + Search + View Switcher Toolbar */}
          <div className="bg-white rounded-[22px] border border-[#DCE8D8] p-3 flex items-center justify-between gap-4 shadow-2xs">
            <div className="flex items-center gap-1.5">
              {(
                [
                  { id: "ALL", label: "All Listings" },
                  { id: "ACTIVE", label: "Active" },
                  { id: "DRAFT", label: "Draft / Unpaid" },
                  { id: "EXPIRED", label: "Expired" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2 ${statusFilter === tab.id
                    ? "bg-[#062B1A] text-[#B5F456] shadow-xs"
                    : "text-gray-600 hover:bg-[#F5FAF4] hover:text-[#062B1A]"
                    }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[10.5px] font-black tabular-nums ${statusFilter === tab.id
                      ? "bg-white/15 text-[#B5F456]"
                      : "bg-[#EDF5EB] text-gray-600"
                      }`}
                  >
                    {counts[tab.id]}
                  </span>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2.5">
              <div className="relative w-72">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search title, city, or category..."
                  className="w-full pl-9 pr-8 py-2 rounded-xl bg-[#F7FAF6] border border-[#DCE8D8] text-xs font-semibold text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#0C4E33] focus:bg-white transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center p-1 rounded-xl bg-[#F4F9F3] border border-[#DCE8D8]">
                <button
                  type="button"
                  onClick={() => setDesktopView("TABLE")}
                  className={`p-1.5 rounded-lg transition-all ${desktopView === "TABLE"
                    ? "bg-[#062B1A] text-[#B5F456] shadow-2xs"
                    : "text-gray-500 hover:text-[#062B1A]"
                    }`}
                  title="Table View"
                  aria-label="Table View"
                >
                  <List className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDesktopView("GRID")}
                  className={`p-1.5 rounded-lg transition-all ${desktopView === "GRID"
                    ? "bg-[#062B1A] text-[#B5F456] shadow-2xs"
                    : "text-gray-500 hover:text-[#062B1A]"
                    }`}
                  title="Grid View"
                  aria-label="Grid View"
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Listings Content */}
          {loading ? (
            <div className="bg-white rounded-[26px] border border-[#DCE8D8] p-6 space-y-3">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-20 rounded-2xl bg-[#F6FAF5] border border-[#E6EFE4] animate-pulse"
                />
              ))}
            </div>
          ) : desktopFilteredListings.length === 0 ? (
            <div className="bg-white rounded-[28px] border border-[#DCE8D8] p-14 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-[#EBF7F0] text-[#0C4E33] flex items-center justify-center mx-auto">
                <Package className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h3 className="font-display font-black text-lg text-[#062B1A]">
                  {searchQuery ? "No matching listings found" : "No listings in this view"}
                </h3>
                <p className="text-sm text-gray-500 max-w-md mx-auto">
                  {searchQuery
                    ? `Try clearing your search "${searchQuery}" or switching status tabs.`
                    : "Create a product listing to showcase your pets, birds, aquatics, or supplies to buyers."}
                </p>
              </div>
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#F4F9F3] border border-[#DCE8D8] text-[#062B1A] font-display font-black text-xs hover:bg-[#E7F3E5]"
                >
                  Clear Search
                </button>
              ) : (
                <Link
                  href="/seller/listings/new"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#062B1A] text-[#B5F456] font-display font-black text-xs shadow-sm hover:bg-[#0B3E27] transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create First Listing</span>
                </Link>
              )}
            </div>
          ) : desktopView === "TABLE" ? (
            /* Executive Desktop Table View */
            <div className="bg-white rounded-[26px] border border-[#DCE8D8] overflow-hidden shadow-2xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F9FCF8] border-b border-[#E8F0E6] text-[11px] font-black uppercase tracking-wider text-gray-500">
                      <th className="px-6 py-4">Listing</th>
                      <th className="px-5 py-4">Price</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4">Views</th>
                      <th className="px-5 py-4">Expiry &amp; Duration</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFF5EE]">
                    {desktopFilteredListings.map((item) => {
                      const expiryDate = item.expiresAt ? new Date(item.expiresAt) : null;
                      const daysLeft = expiryDate
                        ? Math.max(0, diffInDays(startOfDay(new Date()), startOfDay(expiryDate)))
                        : null;
                      const isDraftOrUnpaid =
                        item.status === "DRAFT" || item.status === "PENDING_PAYMENT";

                      return (
                        <tr
                          key={item.id}
                          className="hover:bg-[#FAFDF9] transition-colors group"
                        >
                          {/* Listing Thumbnail + Title + Meta */}
                          <td className="px-6 py-4 max-w-sm">
                            <div className="flex items-center gap-3.5">
                              <div className="w-16 h-16 rounded-2xl overflow-hidden bg-[#F3F7F2] border border-[#E6EFE4] shrink-0">
                                <img
                                  src={item.images?.[0] || "/showcase/golden.jpg"}
                                  alt={item.title}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                              </div>
                              <div className="min-w-0 space-y-1">
                                <Link
                                  href={`/listings/${item.listingUuid || item.id}`}
                                  className="font-display font-bold text-sm text-[#062B1A] hover:text-[#0C4E33] line-clamp-1 transition-colors"
                                >
                                  {item.title}
                                </Link>
                                <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-xs text-gray-500 font-medium">
                                  {(item.subcategory || item.categoryCode) && (
                                    <span className="px-2 py-0.5 rounded-md bg-[#F4F9F3] border border-[#E6EFE4] text-[10.5px] font-bold text-[#0C4E33]">
                                      {item.subcategory || item.categoryCode}
                                    </span>
                                  )}
                                  {item.city && (
                                    <span className="inline-flex items-center gap-1 text-[11.5px]">
                                      <MapPin className="w-3 h-3 text-[#0C4E33]" />
                                      {item.city}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* Price */}
                          <td className="px-5 py-4 whitespace-nowrap">
                            <div className="font-display font-black text-sm text-[#062B1A] tabular-nums">
                              {formatCurrency(Number(item.price))}
                            </div>
                            {item.unitOfMeasure && (
                              <div className="text-[11px] text-gray-400 font-semibold">
                                per {item.unitOfMeasure}
                              </div>
                            )}
                          </td>

                          {/* Status */}
                          <td className="px-5 py-4 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10.5px] font-black uppercase ${item.status === "ACTIVE"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : item.status === "EXPIRED"
                                  ? "bg-rose-50 text-rose-700 border border-rose-200"
                                  : "bg-amber-50 text-amber-700 border border-amber-200"
                                }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${item.status === "ACTIVE"
                                  ? "bg-emerald-500"
                                  : item.status === "EXPIRED"
                                    ? "bg-rose-500"
                                    : "bg-amber-500"
                                  }`}
                              />
                              {item.status.replace(/_/g, " ")}
                            </span>
                          </td>

                          {/* Views */}
                          <td className="px-5 py-4 whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-gray-700 tabular-nums">
                              <Eye className="w-3.5 h-3.5 text-gray-400" />
                              <span>{item.viewsCount ?? 0}</span>
                            </div>
                          </td>

                          {/* Expiry */}
                          <td className="px-5 py-4 whitespace-nowrap">
                            {expiryDate ? (
                              <div className="space-y-0.5">
                                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#062B1A]">
                                  <Calendar className="w-3.5 h-3.5 text-[#0C4E33]" />
                                  <span>{formatShortDate(expiryDate)}</span>
                                </div>
                                <div>
                                  {item.status === "ACTIVE" && daysLeft !== null ? (
                                    <span
                                      className={`inline-block text-[10.5px] font-bold px-2 py-0.5 rounded-md ${daysLeft <= 3
                                        ? "bg-amber-50 text-amber-700"
                                        : "bg-[#EEF7EC] text-[#0C4E33]"
                                        }`}
                                    >
                                      {daysLeft}d remaining
                                    </span>
                                  ) : item.status === "EXPIRED" ? (
                                    <span className="text-[11px] font-bold text-rose-600">
                                      Expired — extend to relist
                                    </span>
                                  ) : null}
                                </div>
                              </div>
                            ) : (
                              <span className="text-xs font-semibold text-gray-400">
                                Not scheduled
                              </span>
                            )}
                          </td>

                          {/* Actions */}
                          <td className="px-6 py-4 whitespace-nowrap text-right">
                            <div className="inline-flex items-center justify-end gap-2">
                              {isDraftOrUnpaid ? (
                                <Link
                                  href={`/seller/listings/${item.id}/publish`}
                                  className="px-3.5 py-2 rounded-xl bg-[#062B1A] hover:bg-[#0B3E27] text-[#B5F456] font-display text-xs font-black inline-flex items-center gap-1.5 shadow-2xs transition-colors"
                                >
                                  <Sparkles className="w-3.5 h-3.5" />
                                  <span>Publish</span>
                                </Link>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => openExtendModal(item)}
                                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#062B1A] to-[#0E593A] hover:from-[#0A3A24] hover:to-[#116945] text-[#B5F456] font-display text-xs font-black inline-flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
                                >
                                  <CalendarPlus className="w-3.5 h-3.5" />
                                  <span>Extend Date</span>
                                </button>
                              )}

                              <Link
                                href={`/listings/${item.listingUuid || item.id}`}
                                className="p-2 rounded-xl bg-[#F5FAF4] hover:bg-[#E7F3E5] border border-[#DCE8D8] text-[#062B1A] transition-colors"
                                title="View Listing"
                                aria-label="View Listing"
                              >
                                <ExternalLink className="w-4 h-4" />
                              </Link>

                              <button
                                type="button"
                                onClick={() => handleDelete(item)}
                                className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-100 text-rose-600 transition-colors cursor-pointer"
                                title="Delete Listing"
                                aria-label="Delete listing"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            /* Visual 3-Column Desktop Grid View */
            <div className="grid grid-cols-3 gap-5">
              {desktopFilteredListings.map((item) => {
                const expiryDate = item.expiresAt ? new Date(item.expiresAt) : null;
                const daysLeft = expiryDate
                  ? Math.max(0, diffInDays(startOfDay(new Date()), startOfDay(expiryDate)))
                  : null;
                const isDraftOrUnpaid =
                  item.status === "DRAFT" || item.status === "PENDING_PAYMENT";

                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-[24px] border border-[#DCE8D8] overflow-hidden shadow-2xs hover:shadow-[0_14px_34px_-16px_rgba(6,43,26,0.2)] hover:-translate-y-0.5 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative h-44 bg-[#F3F7F2] overflow-hidden">
                        <img
                          src={item.images?.[0] || "/showcase/golden.jpg"}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-3 left-3">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase backdrop-blur-md shadow-xs ${item.status === "ACTIVE"
                              ? "bg-emerald-500/95 text-white"
                              : item.status === "EXPIRED"
                                ? "bg-rose-500/95 text-white"
                                : "bg-amber-500/95 text-white"
                              }`}
                          >
                            {item.status.replace(/_/g, " ")}
                          </span>
                        </div>
                        <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md text-white text-[11px] font-bold inline-flex items-center gap-1">
                          <Eye className="w-3 h-3" />
                          <span>{item.viewsCount ?? 0}</span>
                        </div>
                      </div>

                      <div className="p-4 space-y-2.5">
                        <div className="space-y-1">
                          <Link
                            href={`/listings/${item.listingUuid || item.id}`}
                            className="font-display font-bold text-base text-[#062B1A] hover:text-[#0C4E33] line-clamp-1"
                          >
                            {item.title}
                          </Link>
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-display font-black text-base text-[#062B1A] tabular-nums">
                              {formatCurrency(Number(item.price))}
                              {item.unitOfMeasure ? (
                                <span className="text-xs font-semibold text-gray-400">
                                  {" "}
                                  / {item.unitOfMeasure}
                                </span>
                              ) : null}
                            </span>
                            {item.city && (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500">
                                <MapPin className="w-3 h-3 text-[#0C4E33]" />
                                {item.city}
                              </span>
                            )}
                          </div>
                        </div>

                        {expiryDate && (
                          <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#F5FAF4] border border-[#E2EBE0] text-[11px] font-bold text-[#0C4E33]">
                            <span className="inline-flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5" />
                              {item.status === "EXPIRED" ? "Expired" : "Expires"}{" "}
                              {formatShortDate(expiryDate)}
                            </span>
                            {item.status === "ACTIVE" && daysLeft !== null && (
                              <span className="font-black text-[#062B1A]">{daysLeft}d left</span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="px-4 py-3 border-t border-[#EFF5EE] flex items-center justify-between gap-2 bg-[#FAFDF9]">
                      <div className="flex items-center gap-1.5">
                        <Link
                          href={`/listings/${item.listingUuid || item.id}`}
                          className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#F4F9F3] border border-[#DCE8D8] text-[#062B1A] text-xs font-bold inline-flex items-center gap-1"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>View</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-100 text-rose-600 cursor-pointer"
                          aria-label="Delete listing"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {isDraftOrUnpaid ? (
                        <Link
                          href={`/seller/listings/${item.id}/publish`}
                          className="px-3.5 py-2 rounded-xl bg-[#062B1A] text-[#B5F456] font-display text-xs font-black inline-flex items-center gap-1.5"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Publish</span>
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openExtendModal(item)}
                          className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#062B1A] to-[#0E593A] text-[#B5F456] font-display text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <CalendarPlus className="w-3.5 h-3.5" />
                          <span>Extend Date</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ============================================================
          EXTEND LISTING DATE MODAL (INTERACTIVE CALENDAR)
         ============================================================ */}
      {extendingListing && !pendingOrder && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4">
          <div className="bg-white rounded-t-[30px] sm:rounded-[28px] max-w-md w-full max-h-[90vh] overflow-y-auto p-4 sm:p-5 space-y-4 shadow-2xl border-t sm:border border-[#DCE8D8]">
            <div className="w-10 h-1 rounded-full bg-gray-200 mx-auto sm:hidden" />

            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="font-display font-black text-sm sm:text-base text-[#062B1A] truncate">
                  Extend Listing Date
                </h3>
                <p className="text-[11px] text-gray-500 font-semibold truncate mt-0.5">
                  {extendingListing.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setExtendingListing(null)}
                className="w-7 h-7 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Current → New Expiry Summary */}
            <div className="grid grid-cols-2 gap-2 p-2.5 rounded-2xl bg-[#F5FAF4] border border-[#DCE8D8]">
              <div>
                <div className="text-[9.5px] font-bold uppercase text-gray-400">
                  Extending From
                </div>
                <div className="font-display font-black text-xs text-[#062B1A] mt-0.5">
                  {formatShortDate(extendBaseDate)}
                </div>
              </div>
              <div className="border-l border-[#DCE8D8] pl-3">
                <div className="text-[9.5px] font-bold uppercase text-gray-400">
                  New Expiry (+{addedDays}d)
                </div>
                <div className="font-display font-black text-xs text-[#0C4E33] mt-0.5">
                  {formatShortDate(extendEndDate)}
                </div>
              </div>
            </div>

            {/* Quick Presets */}
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[10.5px] font-bold text-gray-500">Quick extend:</span>
              <div className="flex items-center gap-1">
                {[5, 10, 15, 30].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => handleQuickAddDays(d)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold border transition-all ${addedDays === d
                      ? "bg-[#062B1A] text-[#B5F456] border-[#062B1A]"
                      : "bg-[#FAFDF9] text-gray-700 border-[#DCE8D8]"
                      }`}
                  >
                    +{d}d
                  </button>
                ))}
              </div>
            </div>

            {/* Calendar Month Navigation */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  disabled={!canGoPrevMonth}
                  onClick={() =>
                    setCalendarMonth(
                      new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1)
                    )
                  }
                  className="w-7 h-7 rounded-full bg-[#F5FAF4] border border-[#DCE8D8] flex items-center justify-center disabled:opacity-30"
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
                  className="w-7 h-7 rounded-full bg-[#F5FAF4] border border-[#DCE8D8] flex items-center justify-center disabled:opacity-30"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-7 gap-1 text-center">
                {WEEKDAYS.map((w) => (
                  <div key={w} className="text-[9.5px] font-extrabold uppercase text-gray-400 py-0.5">
                    {w}
                  </div>
                ))}
                {calendarCells.map((cell, idx) => {
                  if (!cell) return <div key={`e-${idx}`} className="h-8" />;
                  const isBase = isSameDay(cell, extendBaseDate);
                  const isEnd = isSameDay(cell, extendEndDate);
                  const inRange = cell > extendBaseDate && cell < extendEndDate;
                  const isSelectable = cell >= minSelectableDate && cell <= maxSelectableDate;

                  return (
                    <button
                      key={cell.toISOString()}
                      type="button"
                      disabled={!isSelectable}
                      onClick={() => setExtendEndDate(cell)}
                      className={`h-8 rounded-lg text-[11px] font-extrabold transition-all ${isEnd
                        ? "bg-[#062B1A] text-[#B5F456] shadow-xs"
                        : isBase
                          ? "bg-[#0C4E33] text-white"
                          : inRange
                            ? "bg-[#E3F2D4] text-[#062B1A]"
                            : isSelectable
                              ? "bg-[#FAFDF9] text-gray-800 hover:bg-[#EBF7F0]"
                              : "text-gray-300 cursor-not-allowed"
                        }`}
                    >
                      {cell.getDate()}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Monetization Method */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={!usage?.hasActiveSubscription}
                onClick={() => setMonetizationType("SUBSCRIPTION")}
                className={`p-2.5 rounded-2xl border text-left transition-all ${monetizationType === "SUBSCRIPTION"
                  ? "border-2 border-[#0C4E33] bg-[#EBF7F0]"
                  : "border-[#DCE8D8] bg-[#FAFDF9]"
                  } disabled:opacity-50`}
              >
                <div className="flex items-center justify-between text-[11px] font-black text-[#062B1A]">
                  <span className="inline-flex items-center gap-1">
                    <Crown className="w-3 h-3 text-[#0C4E33]" />
                    {usage?.hasActiveSubscription ? usage.planName : "Plan"}
                  </span>
                  {usage?.unlimited && <InfinityIcon className="w-3.5 h-3.5 text-[#0C4E33]" />}
                </div>
                <p className="text-[10px] text-gray-600 font-semibold mt-0.5">
                  {!usage?.hasActiveSubscription
                    ? "No active plan"
                    : usage.unlimited
                      ? "Unlimited days"
                      : `${usage.remainingListingDays ?? 0}d left`}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setMonetizationType("PAY_PER_DAY")}
                className={`p-2.5 rounded-2xl border text-left transition-all ${monetizationType === "PAY_PER_DAY"
                  ? "border-2 border-[#0C4E33] bg-[#EBF7F0]"
                  : "border-[#DCE8D8] bg-[#FAFDF9]"
                  }`}
              >
                <div className="flex items-center justify-between text-[11px] font-black text-[#062B1A]">
                  <span className="inline-flex items-center gap-1">
                    <CreditCard className="w-3 h-3 text-amber-600" />
                    Pay Per Day
                  </span>
                  <span className="text-[#0C4E33]">
                    {dailyPriceRule
                      ? formatMinorCurrency(previewTotalMinor, dailyPriceRule.currency)
                      : "—"}
                  </span>
                </div>
                <p className="text-[10px] text-gray-600 font-semibold mt-0.5">
                  {dailyPriceRule
                    ? `${formatMinorCurrency(dailyPriceRule.dailyPriceMinor, dailyPriceRule.currency)} × ${addedDays}d`
                    : `${addedDays} days`}
                </p>
              </button>
            </div>

            {insufficientQuota && (
              <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[10.5px] font-bold text-amber-900 flex items-center justify-between gap-2">
                <span>Only {usage?.remainingListingDays ?? 0}d left in plan</span>
                <button
                  type="button"
                  onClick={() => setMonetizationType("PAY_PER_DAY")}
                  className="px-2.5 py-1 rounded-lg bg-[#062B1A] text-[#B5F456] text-[10px] font-extrabold shrink-0"
                >
                  Use Pay Per Day
                </button>
              </div>
            )}

            <button
              type="button"
              disabled={isSubmittingExtend || insufficientQuota}
              onClick={handleConfirmExtend}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#062B1A] to-[#0C4E33] text-[#B5F456] font-display font-black text-xs flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all disabled:opacity-50"
            >
              <CalendarPlus className="w-4 h-4" />
              <span>
                {isSubmittingExtend
                  ? "Processing..."
                  : monetizationType === "PAY_PER_DAY" && dailyPriceRule
                    ? `Pay ${formatMinorCurrency(previewTotalMinor, dailyPriceRule.currency)} & Extend +${addedDays}d`
                    : `Extend Listing by +${addedDays} Days`}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Pay-Per-Day Extension Payment Verification Modal */}
      {pendingOrder && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4">
          <div className="bg-white rounded-t-[30px] sm:rounded-[28px] max-w-md w-full p-5 space-y-4 shadow-2xl border-t sm:border border-[#DCE8D8]">
            <div className="w-10 h-1 rounded-full bg-gray-200 mx-auto sm:hidden" />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[#0C4E33]" />
                <h3 className="font-display font-black text-base text-[#062B1A]">
                  Verify Extension Payment
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPendingOrder(null)}
                className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#F5FAF4] border border-[#DCE8D8] p-4 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500 font-semibold">Extension</span>
                <span className="font-extrabold text-gray-900">
                  +{pendingOrder.durationDays} days (until {formatShortDate(extendEndDate)})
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
              disabled={isVerifying}
              onClick={handleVerifyExtendPayment}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#062B1A] to-[#0C4E33] text-[#B5F456] font-display font-black text-xs flex items-center justify-center gap-2 active:scale-[0.98] transition-all disabled:opacity-60"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>
                {isVerifying
                  ? "Verifying..."
                  : `Pay ${formatMinorCurrency(pendingOrder.totalAmountMinor, pendingOrder.currency)} & Extend`}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
