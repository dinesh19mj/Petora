"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Crown,
  Infinity as InfinityIcon,
  MapPin,
  ShieldCheck,
  Sparkles,
  X,
  CheckCircle2
} from "lucide-react";
import { fetchListingRawById, ListingResponseDto } from "@/lib/api/listings";
import {
  fetchSellerUsage,
  fetchActiveDailyPrice,
  createDailyPriceQuote,
  publishListingWithMonetization,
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

export default function PublishListingDurationPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const listingIdParam = params?.id;

  const today = useMemo(() => startOfDay(new Date()), []);
  const [viewMonth, setViewMonth] = useState<Date>(
    () => new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [endDate, setEndDate] = useState<Date>(() => addDays(today, 10));

  const [listing, setListing] = useState<ListingResponseDto | null>(null);
  const [loadingListing, setLoadingListing] = useState(true);
  const [sellerUsage, setSellerUsage] = useState<SubscriptionUsageDto | null>(null);
  const [monetizationType, setMonetizationType] = useState<MonetizationType>("PAY_PER_DAY");
  const [dailyPriceRule, setDailyPriceRule] = useState<PublicDailyPriceDto | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pendingPaymentOrder, setPendingPaymentOrder] = useState<PaymentOrderDto | null>(null);
  const [isVerifyingPayment, setIsVerifyingPayment] = useState(false);

  const minDays = dailyPriceRule?.minimumDurationDays ?? 1;
  const maxDays = dailyPriceRule?.maximumDurationDays ?? 90;
  const durationDays = Math.max(1, diffInDays(today, endDate));
  const maxSelectableDate = useMemo(() => addDays(today, maxDays), [today, maxDays]);
  const minSelectableDate = useMemo(() => addDays(today, minDays), [today, minDays]);

  const previewBaseMinor = dailyPriceRule ? durationDays * dailyPriceRule.dailyPriceMinor : 0;
  const previewTaxMinor =
    dailyPriceRule && dailyPriceRule.taxRateBps > 0
      ? Math.round((previewBaseMinor * dailyPriceRule.taxRateBps) / 10000)
      : 0;
  const previewTotalMinor = previewBaseMinor + previewTaxMinor;

  useEffect(() => {
    if (!listingIdParam) return;
    let active = true;
    setLoadingListing(true);
    Promise.all([
      fetchListingRawById(listingIdParam).catch(() => null),
      fetchSellerUsage().catch(() => null),
      fetchActiveDailyPrice().catch(() => null),
    ])
      .then(([item, usage, priceRule]) => {
        if (!active) return;
        setListing(item);
        setSellerUsage(usage);
        setDailyPriceRule(priceRule);
        if (usage?.hasActiveSubscription) {
          setMonetizationType("SUBSCRIPTION");
        } else {
          setMonetizationType("PAY_PER_DAY");
        }
      })
      .finally(() => {
        if (active) setLoadingListing(false);
      });
    return () => {
      active = false;
    };
  }, [listingIdParam]);

  // Build calendar cells for current viewMonth
  const calendarCells = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: Array<Date | null> = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push(null);
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(new Date(year, month, d));
    }
    return cells;
  }, [viewMonth]);

  const handleSelectDate = (date: Date) => {
    const days = diffInDays(today, date);
    if (days < minDays || days > maxDays) return;
    setEndDate(date);
  };

  const handleQuickPreset = (days: number) => {
    const clamped = Math.max(minDays, Math.min(maxDays, days));
    const target = addDays(today, clamped);
    setEndDate(target);
    setViewMonth(new Date(target.getFullYear(), target.getMonth(), 1));
  };

  const canGoPrevMonth =
    viewMonth.getFullYear() > today.getFullYear() ||
    viewMonth.getMonth() > today.getMonth();

  const canGoNextMonth =
    viewMonth.getFullYear() < maxSelectableDate.getFullYear() ||
    (viewMonth.getFullYear() === maxSelectableDate.getFullYear() &&
      viewMonth.getMonth() < maxSelectableDate.getMonth());

  const handleConfirmPublish = async () => {
    const numericId = listing?.id ?? Number(listingIdParam);
    if (!numericId || Number.isNaN(numericId)) {
      toast.error("Invalid listing ID.");
      return;
    }

    setIsSubmitting(true);
    try {
      let quoteId: string | undefined;
      if (monetizationType === "PAY_PER_DAY") {
        // Generate authoritative server-side quote ONLY when seller confirms Pay & Publish
        const freshQuote = await createDailyPriceQuote({ durationDays });
        quoteId = freshQuote.quoteId;
      }

      const res = await publishListingWithMonetization(numericId, {
        monetizationType,
        durationDays,
        quoteId,
        idempotencyKey: `PUB_${numericId}_${Date.now()}`,
      });

      if (res.paymentOrder && res.status === "PENDING_PAYMENT") {
        setPendingPaymentOrder(res.paymentOrder);
      } else {
        const expText = res.expiresAt
          ? new Date(res.expiresAt).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
            })
          : "";
        toast.success(
          `Listing published live for ${res.durationDays} days${expText ? ` (until ${expText})` : ""}!`
        );
        router.push("/explore");
      }
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Could not publish listing."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyPayment = async () => {
    if (!pendingPaymentOrder) return;
    setIsVerifyingPayment(true);
    try {
      const res = await verifyPaymentOrder({
        paymentOrderId: pendingPaymentOrder.id,
        provider: pendingPaymentOrder.sandboxMode ? "SANDBOX" : pendingPaymentOrder.provider,
        providerOrderId: pendingPaymentOrder.providerOrderId,
        providerPaymentId: `pay_ppd_${Date.now()}`,
        signature: pendingPaymentOrder.sandboxMode ? "SANDBOX_VERIFIED" : "",
      });
      setPendingPaymentOrder(null);
      const expText = res.expiresAt
        ? new Date(res.expiresAt).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
          })
        : "";
      toast.success(
        `Payment verified! Your listing is now live${expText ? ` until ${expText}` : ""}!`
      );
      router.push("/explore");
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Payment verification failed."));
    } finally {
      setIsVerifyingPayment(false);
    }
  };

  const insufficientQuota =
    monetizationType === "SUBSCRIPTION" &&
    sellerUsage?.hasActiveSubscription &&
    !sellerUsage.unlimited &&
    (sellerUsage.remainingListingDays ?? 0) < durationDays;

  const formatShortDate = (d: Date) =>
    d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

  return (
    <div className="min-h-screen bg-[#F6F8F3] pb-40 lg:pb-16">
      {/* Sticky Top Header */}
      <div className="sticky top-16 sm:top-20 z-30 bg-[#F6F8F3]/95 backdrop-blur-md border-b border-[#E2EBE0]">
        <div className="max-w-xl mx-auto px-3.5 sm:px-6 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href="/seller/listings/new"
              className="w-8 h-8 rounded-full bg-white border border-[#DCE8D8] text-gray-700 hover:text-[#0C4E33] flex items-center justify-center shrink-0"
              aria-label="Back to Listing Form"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="min-w-0">
              <h1 className="font-display font-black text-sm text-[#062B1A] leading-none truncate">
                Choose Listing Duration
              </h1>
              <p className="text-[10px] text-gray-500 font-semibold mt-0.5 truncate">
                Step 2 of 2 • Select end date on calendar
              </p>
            </div>
          </div>

          <span className="px-2.5 py-1 rounded-full bg-[#E3F2D4] text-[#062B1A] text-[10px] font-black shrink-0">
            {durationDays} {durationDays === 1 ? "day" : "days"}
          </span>
        </div>
      </div>

      <div className="max-w-xl mx-auto px-3.5 sm:px-6 pt-4 space-y-4">
        {/* Compact Draft Listing Preview Strip */}
        {loadingListing ? (
          <div className="h-20 rounded-[24px] bg-white border border-[#E2EBE0] animate-pulse" />
        ) : listing ? (
          <div className="bg-white rounded-[24px] border border-[#E2EBE0] p-3 flex items-center gap-3 shadow-2xs">
            <div className="w-14 h-14 rounded-2xl overflow-hidden bg-[#EFF7EC] border border-[#DCE8D8] shrink-0">
              {listing.images?.[0] && (
                <img
                  src={listing.images[0]}
                  alt={listing.title}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[9px] font-black uppercase">
                  Ready to Publish
                </span>
              </div>
              <h2 className="font-display font-black text-xs text-gray-900 truncate mt-1">
                {listing.title}
              </h2>
              <div className="flex items-center gap-2 text-[10.5px] text-gray-500 font-semibold mt-0.5">
                <span className="font-extrabold text-[#0C4E33]">
                  {formatCurrency(Number(listing.price))} / {listing.unitOfMeasure}
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-0.5 truncate">
                  <MapPin className="w-3 h-3 text-[#0C4E33] shrink-0" />
                  {listing.city}
                </span>
              </div>
            </div>
          </div>
        ) : null}

        {/* INTERACTIVE CALENDAR DURATION CARD */}
        <div className="bg-white rounded-[28px] border border-[#E2EBE0] p-4 shadow-[0_8px_24px_-12px_rgba(7,53,31,0.08)] space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-xl bg-[#EBF7F0] text-[#0C4E33] flex items-center justify-center shrink-0">
                <Calendar className="w-3.5 h-3.5 stroke-[2.4]" />
              </div>
              <div>
                <h2 className="font-display font-extrabold text-xs text-gray-900 leading-none">
                  Select Listing End Date
                </h2>
                <p className="text-[10px] text-gray-400 mt-0.5">
                  Tap any date ({minDays}–{maxDays} days from today)
                </p>
              </div>
            </div>

            {/* Quick Duration Presets */}
            <div className="flex items-center gap-1">
              {[7, 15, 30].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => handleQuickPreset(d)}
                  className={`px-2 py-1 rounded-full text-[10px] font-extrabold border transition-all active:scale-95 ${
                    durationDays === d
                      ? "bg-[#062B1A] text-[#B5F456] border-[#062B1A]"
                      : "bg-[#FAFDF9] text-gray-600 border-[#DCE8D8]"
                  }`}
                >
                  {d}d
                </button>
              ))}
            </div>
          </div>

          {/* Start → End Summary Pill */}
          <div className="grid grid-cols-2 gap-2 p-2.5 rounded-2xl bg-[#F5FAF4] border border-[#DCE8D8]">
            <div>
              <div className="text-[9.5px] font-bold uppercase tracking-wider text-gray-400">
                Starts Today
              </div>
              <div className="font-display font-black text-xs text-[#062B1A] mt-0.5">
                {formatShortDate(today)}
              </div>
            </div>
            <div className="border-l border-[#DCE8D8] pl-3">
              <div className="text-[9.5px] font-bold uppercase tracking-wider text-gray-400">
                Expires On ({durationDays}d)
              </div>
              <div className="font-display font-black text-xs text-[#0C4E33] mt-0.5">
                {formatShortDate(endDate)}
              </div>
            </div>
          </div>

          {/* Calendar Month Header */}
          <div className="flex items-center justify-between px-1">
            <button
              type="button"
              disabled={!canGoPrevMonth}
              onClick={() =>
                setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1))
              }
              className="w-8 h-8 rounded-full bg-[#F5FAF4] border border-[#DCE8D8] text-[#062B1A] flex items-center justify-center disabled:opacity-30 active:scale-90 transition-all"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="font-display font-black text-sm text-[#062B1A]">
              {viewMonth.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
            </div>
            <button
              type="button"
              disabled={!canGoNextMonth}
              onClick={() =>
                setViewMonth(new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1))
              }
              className="w-8 h-8 rounded-full bg-[#F5FAF4] border border-[#DCE8D8] text-[#062B1A] flex items-center justify-center disabled:opacity-30 active:scale-90 transition-all"
              aria-label="Next month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Weekday Labels */}
          <div className="grid grid-cols-7 gap-1 text-center">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400 py-1"
              >
                {day}
              </div>
            ))}

            {/* Calendar Day Grid */}
            {calendarCells.map((cell, idx) => {
              if (!cell) {
                return <div key={`empty-${idx}`} className="h-10" />;
              }

              const isTodayCell = isSameDay(cell, today);
              const isEndCell = isSameDay(cell, endDate);
              const inRange = cell > today && cell < endDate;
              const isSelectable = cell >= minSelectableDate && cell <= maxSelectableDate;

              return (
                <button
                  key={cell.toISOString()}
                  type="button"
                  disabled={!isSelectable}
                  onClick={() => handleSelectDate(cell)}
                  className={`h-10 rounded-xl text-xs font-extrabold flex flex-col items-center justify-center transition-all relative ${
                    isEndCell
                      ? "bg-[#062B1A] text-[#B5F456] shadow-md scale-[1.03]"
                      : isTodayCell
                      ? "bg-[#0C4E33] text-white"
                      : inRange
                      ? "bg-[#E3F2D4] text-[#062B1A]"
                      : isSelectable
                      ? "bg-[#FAFDF9] text-gray-800 hover:bg-[#EBF7F0] hover:text-[#062B1A] active:scale-95"
                      : "text-gray-300 cursor-not-allowed"
                  }`}
                >
                  <span>{cell.getDate()}</span>
                  {isTodayCell && (
                    <span className="text-[7px] font-black uppercase leading-none text-[#B5F456]">
                      Start
                    </span>
                  )}
                  {isEndCell && (
                    <span className="text-[7px] font-black uppercase leading-none text-[#B5F456]">
                      End
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* MONETIZATION METHOD CARD */}
        <div className="bg-white rounded-[28px] border border-[#E2EBE0] p-4 shadow-[0_8px_24px_-12px_rgba(7,53,31,0.08)] space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-extrabold text-xs text-gray-900">
              Payment / Quota Method
            </h2>
            <Link
              href="/seller/subscription"
              className="text-[10.5px] font-extrabold text-[#0C4E33] underline"
            >
              View Plans
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {/* Subscription Option */}
            <button
              type="button"
              disabled={!sellerUsage?.hasActiveSubscription}
              onClick={() => setMonetizationType("SUBSCRIPTION")}
              className={`p-3.5 rounded-2xl border text-left transition-all ${
                monetizationType === "SUBSCRIPTION"
                  ? "border-2 border-[#0C4E33] bg-[#EBF7F0]"
                  : "border-[#DCE8D8] bg-[#FAFDF9]"
              } disabled:opacity-55`}
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-black text-[#062B1A]">
                  <Crown className="w-3.5 h-3.5 text-[#0C4E33]" />
                  {sellerUsage?.hasActiveSubscription
                    ? sellerUsage.planName || "Subscription"
                    : "Subscription Plan"}
                </span>
                {sellerUsage?.unlimited && <InfinityIcon className="w-4 h-4 text-[#0C4E33]" />}
              </div>
              <p className="text-[10.5px] text-gray-600 font-semibold mt-1">
                {!sellerUsage?.hasActiveSubscription
                  ? "No active plan — subscribe anytime"
                  : sellerUsage.unlimited
                  ? "Unlimited listing-days included"
                  : `${sellerUsage.remainingListingDays ?? 0} listing-days left • ${durationDays}d deducted`}
              </p>
            </button>

            {/* Pay Per Day Option */}
            <button
              type="button"
              onClick={() => setMonetizationType("PAY_PER_DAY")}
              className={`p-3.5 rounded-2xl border text-left transition-all ${
                monetizationType === "PAY_PER_DAY"
                  ? "border-2 border-[#0C4E33] bg-[#EBF7F0]"
                  : "border-[#DCE8D8] bg-[#FAFDF9]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-black text-[#062B1A]">
                  <CreditCard className="w-3.5 h-3.5 text-amber-600" />
                  Pay Per Day
                </span>
                <span className="text-sm font-black text-[#0C4E33]">
                  {dailyPriceRule
                    ? formatMinorCurrency(previewTotalMinor, dailyPriceRule.currency)
                    : "—"}
                </span>
              </div>
              <p className="text-[10.5px] text-gray-600 font-semibold mt-1">
                {dailyPriceRule
                  ? `${formatMinorCurrency(dailyPriceRule.dailyPriceMinor, dailyPriceRule.currency)} × ${durationDays} days = ${formatMinorCurrency(previewTotalMinor, dailyPriceRule.currency)}`
                  : "Pay only for your selected calendar days"}
              </p>
            </button>
          </div>

          {insufficientQuota && (
            <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 space-y-2">
              <div className="font-extrabold">
                Remaining: {sellerUsage?.remainingListingDays ?? 0} listing-days • Selected:{" "}
                {durationDays} days
              </div>
              <div className="flex flex-wrap gap-2">
                {(sellerUsage?.remainingListingDays ?? 0) > 0 && (
                  <button
                    type="button"
                    onClick={() => handleQuickPreset(sellerUsage?.remainingListingDays ?? 1)}
                    className="px-2.5 py-1 rounded-lg bg-white border border-amber-300 font-bold text-[10.5px]"
                  >
                    Fit to {sellerUsage?.remainingListingDays}d
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setMonetizationType("PAY_PER_DAY")}
                  className="px-2.5 py-1 rounded-lg bg-[#062B1A] text-[#B5F456] font-bold text-[10.5px]"
                >
                  Use Pay Per Day
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Desktop Action Button */}
        <button
          type="button"
          disabled={isSubmitting || insufficientQuota}
          onClick={handleConfirmPublish}
          className="hidden lg:flex w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#062B1A] via-[#0C4E33] to-[#126840] hover:brightness-110 active:scale-[0.98] text-[#B5F456] font-display font-black text-sm shadow-[0_10px_25px_-6px_rgba(6,43,26,0.45)] items-center justify-center gap-2 transition-all disabled:opacity-55 cursor-pointer"
        >
          {isSubmitting ? (
            <span className="text-white">Processing...</span>
          ) : monetizationType === "PAY_PER_DAY" && dailyPriceRule ? (
            <>
              <CreditCard className="w-4 h-4" />
              <span>
                Pay {formatMinorCurrency(previewTotalMinor, dailyPriceRule.currency)} &amp; Publish Live
              </span>
              <ArrowRight className="w-4 h-4" />
            </>
          ) : (
            <>
              <CheckCircle2 className="w-4 h-4" />
              <span>Confirm &amp; Publish Live ({durationDays} Days)</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>

      {/* Sticky Mobile Bottom CTA */}
      <div className="lg:hidden fixed bottom-[82px] inset-x-3 max-w-[390px] mx-auto z-40">
        <div className="bg-[#062B1A]/95 backdrop-blur-xl rounded-[24px] p-2.5 pl-4 border border-white/15 shadow-[0_14px_34px_rgba(6,43,26,0.45)] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[9.5px] font-bold uppercase tracking-wider text-white/60 leading-none">
              {durationDays} Days • Until {endDate.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
            </div>
            <div className="font-display font-black text-sm text-white truncate mt-1">
              {monetizationType === "PAY_PER_DAY"
                ? dailyPriceRule
                  ? formatMinorCurrency(previewTotalMinor, dailyPriceRule.currency)
                  : "—"
                : sellerUsage?.unlimited
                ? "Unlimited Plan"
                : `${durationDays} listing-days`}
            </div>
          </div>

          <button
            type="button"
            disabled={isSubmitting || insufficientQuota}
            onClick={handleConfirmPublish}
            className="px-4 py-3 rounded-[18px] bg-[#B5F456] hover:bg-[#c5f873] text-[#062B1A] font-display font-black text-xs flex items-center gap-1.5 shadow-md active:scale-95 transition-all shrink-0 disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {isSubmitting
                ? "Saving..."
                : monetizationType === "PAY_PER_DAY"
                ? "Pay & Publish"
                : "Publish Live"}
            </span>
          </button>
        </div>
      </div>

      {/* Pay-Per-Day Payment Verification Modal */}
      {pendingPaymentOrder && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-4">
          <div className="bg-white rounded-[28px] max-w-md w-full p-5 space-y-4 shadow-2xl border border-[#DCE8D8]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[#0C4E33]" />
                <h3 className="font-display font-black text-base text-[#062B1A]">
                  Complete Payment
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPendingPaymentOrder(null)}
                className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#F5FAF4] border border-[#DCE8D8] p-4 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500 font-semibold">Listing Period</span>
                <span className="font-extrabold text-gray-900">
                  {pendingPaymentOrder.durationDays} days (until {formatShortDate(endDate)})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 font-semibold">Daily Rate</span>
                <span className="font-bold">
                  {formatMinorCurrency(pendingPaymentOrder.dailyPriceMinor, pendingPaymentOrder.currency)} / day
                </span>
              </div>
              {pendingPaymentOrder.taxAmountMinor > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-500 font-semibold">Tax</span>
                  <span className="font-bold">
                    {formatMinorCurrency(pendingPaymentOrder.taxAmountMinor, pendingPaymentOrder.currency)}
                  </span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-[#DCE8D8] text-sm font-black text-[#062B1A]">
                <span>Total Payable</span>
                <span>
                  {formatMinorCurrency(pendingPaymentOrder.totalAmountMinor, pendingPaymentOrder.currency)}
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={isVerifyingPayment}
              onClick={handleVerifyPayment}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#062B1A] to-[#0C4E33] text-[#B5F456] font-display font-black text-xs flex items-center justify-center gap-2 active:scale-95 transition-transform disabled:opacity-60"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>
                {isVerifyingPayment
                  ? "Verifying & Publishing..."
                  : `Pay ${formatMinorCurrency(pendingPaymentOrder.totalAmountMinor, pendingPaymentOrder.currency)} & Publish`}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
