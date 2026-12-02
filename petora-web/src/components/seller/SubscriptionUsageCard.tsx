"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Crown,
  Sparkles,
  Calendar,
  ArrowUpRight,
  CreditCard,
  Infinity as InfinityIcon,
  PlusCircle,
  History
} from "lucide-react";
import {
  fetchSellerUsage,
  formatMinorCurrency,
  SubscriptionUsageDto
} from "@/lib/api/monetization";

export function SubscriptionUsageCard() {
  const [usage, setUsage] = useState<SubscriptionUsageDto | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchSellerUsage()
      .then((res) => {
        if (active) setUsage(res);
      })
      .catch(() => {
        // Silently degrade if backend not yet restarted
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="bg-white rounded-[26px] border border-[#E2EBE0] p-4 animate-pulse space-y-3">
        <div className="h-4 w-32 bg-[#EAF2E8] rounded-full" />
        <div className="h-2.5 w-full bg-[#EAF2E8] rounded-full" />
        <div className="h-8 w-44 bg-[#EAF2E8] rounded-xl" />
      </div>
    );
  }

  if (!usage) return null;

  const formatDate = (iso: string | null) => {
    if (!iso) return "—";
    try {
      return new Date(iso).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return "—";
    }
  };

  // 1. BUSINESS PLAN (UNLIMITED)
  if (usage.hasActiveSubscription && usage.unlimited) {
    return (
      <div className="bg-gradient-to-br from-[#062B1A] via-[#0B432B] to-[#0E593A] rounded-[26px] p-4 sm:p-5 text-white shadow-[0_14px_34px_-12px_rgba(6,43,26,0.4)] space-y-3.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#B5F456]/20 border border-[#B5F456]/40 text-[10px] font-black uppercase tracking-wider text-[#B5F456]">
              <Crown className="w-3 h-3" />
              {usage.planName || "BUSINESS PLAN"}
            </span>
            <div className="flex items-center gap-1.5 mt-2">
              <InfinityIcon className="w-5 h-5 text-[#B5F456]" />
              <span className="font-display font-black text-base">Unlimited listing-days</span>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-white/10 text-[10px] font-extrabold text-white/90">
            {usage.currentActiveListings} Active
          </span>
        </div>

        <div className="flex items-center justify-between text-[11px] text-white/80 bg-white/10 rounded-2xl px-3.5 py-2.5">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-[#B5F456]" />
            Subscription renews / expires
          </span>
          <span className="font-extrabold text-white">{formatDate(usage.cycleEnd)}</span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/seller/subscription"
            className="flex-1 py-2.5 rounded-xl bg-[#B5F456] text-[#062B1A] font-display font-black text-xs text-center active:scale-95 transition-transform"
          >
            Manage Subscription
          </Link>
        </div>
      </div>
    );
  }

  // 2. STARTER / PRO PLAN (LIMITED LISTING-DAY ALLOWANCE)
  if (usage.hasActiveSubscription) {
    const total = usage.totalAllowance || 0;
    const used = usage.usedListingDays + usage.reservedListingDays;
    const remaining = usage.remainingListingDays ?? Math.max(0, total - used);
    const percentUsed = total > 0 ? Math.min(100, Math.round((used / total) * 100)) : 0;

    return (
      <div className="bg-white rounded-[26px] border border-[#DCE8D8] p-4 sm:p-5 shadow-[0_8px_24px_-12px_rgba(6,43,26,0.1)] space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EBF7F0] text-[#0C4E33] text-[10px] font-black uppercase tracking-wider">
              <Sparkles className="w-3 h-3" />
              {usage.planName || "SUBSCRIPTION PLAN"}
            </span>
            <p className="text-xs font-bold text-gray-500 mt-1">
              {total} listing-days per billing cycle
            </p>
          </div>
          <span className="text-right">
            <div className="font-display font-black text-lg text-[#062B1A] leading-none">
              {remaining}
            </div>
            <div className="text-[10px] font-bold text-emerald-700">days left</div>
          </span>
        </div>

        {/* Usage Progress Bar */}
        <div className="space-y-1.5">
          <div className="w-full h-2.5 rounded-full bg-[#E8F1E6] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                percentUsed >= 85
                  ? "bg-gradient-to-r from-amber-500 to-rose-500"
                  : "bg-gradient-to-r from-[#0C4E33] via-[#16A34A] to-[#B5F456]"
              }`}
              style={{ width: `${percentUsed}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[10.5px] font-bold text-gray-500">
            <span>
              Used: <strong className="text-gray-900">{used}</strong> ({percentUsed}%)
            </span>
            <span>
              Next reset: <strong className="text-[#062B1A]">{formatDate(usage.nextRenewalDate || usage.cycleEnd)}</strong>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-0.5">
          <Link
            href="/seller/subscription"
            className="py-2.5 px-3 rounded-xl bg-[#062B1A] text-[#B5F456] font-display font-extrabold text-[11px] flex items-center justify-center gap-1 active:scale-95 transition-transform"
          >
            <span>Upgrade Plan</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/seller/subscription#history"
            className="py-2.5 px-3 rounded-xl bg-[#F4F9F3] border border-[#DCE8D8] text-[#062B1A] font-display font-extrabold text-[11px] flex items-center justify-center gap-1 active:scale-95 transition-transform"
          >
            <History className="w-3.5 h-3.5" />
            <span>Usage History</span>
          </Link>
        </div>
      </div>
    );
  }

  // 3. PAY-PER-DAY SELLER (NO ACTIVE SUBSCRIPTION)
  return (
    <div className="bg-white rounded-[26px] border border-[#DCE8D8] p-4 sm:p-5 shadow-[0_8px_24px_-12px_rgba(6,43,26,0.1)] space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200/70 text-amber-800 text-[10px] font-black uppercase tracking-wider">
            <CreditCard className="w-3 h-3" />
            PAY-PER-DAY
          </span>
          <p className="text-[11px] text-gray-500 font-semibold mt-1">
            Pay only for the days your listings stay live
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-2xl bg-[#F6FAF5] border border-[#E2EBE0] p-2.5 text-center">
          <div className="font-display font-black text-base text-[#062B1A]">
            {usage.activePaidListings}
          </div>
          <div className="text-[9.5px] font-bold text-gray-500 mt-0.5">Active Paid</div>
        </div>
        <div className="rounded-2xl bg-[#F6FAF5] border border-[#E2EBE0] p-2.5 text-center">
          <div className="font-display font-black text-base text-[#062B1A]">
            {usage.activePaidDays}
          </div>
          <div className="text-[9.5px] font-bold text-gray-500 mt-0.5">Paid Days</div>
        </div>
        <div className="rounded-2xl bg-[#F6FAF5] border border-[#E2EBE0] p-2.5 text-center">
          <div className="font-display font-black text-base text-[#0C4E33]">
            {formatMinorCurrency(usage.totalPaidAmountMinor, usage.currency)}
          </div>
          <div className="text-[9.5px] font-bold text-gray-500 mt-0.5">Total Paid</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Link
          href="/seller/listings/new"
          className="py-2.5 px-3 rounded-xl bg-[#F4F9F3] border border-[#DCE8D8] text-[#062B1A] font-display font-extrabold text-[11px] flex items-center justify-center gap-1 active:scale-95 transition-transform"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>Create Listing</span>
        </Link>
        <Link
          href="/seller/subscription"
          className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#062B1A] to-[#0C4E33] text-[#B5F456] font-display font-extrabold text-[11px] flex items-center justify-center gap-1 active:scale-95 transition-transform"
        >
          <Crown className="w-3.5 h-3.5" />
          <span>Subscribe</span>
        </Link>
      </div>
    </div>
  );
}
