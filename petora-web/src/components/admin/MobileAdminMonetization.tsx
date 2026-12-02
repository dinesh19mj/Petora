"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  RefreshCw,
  IndianRupee,
  Settings2,
  Megaphone,
  FileClock,
  Save,
  Plus,
  CheckCircle2,
  XCircle,
  PauseCircle,
  Infinity as InfinityIcon,
  Eye,
  MousePointerClick,
  Sparkles,
  UserCheck,
  Phone,
  SlidersHorizontal,
  X,
  Clock,
  ShieldCheck,
} from "lucide-react";
import { AdSlotConfigDto, AdvertisementDto, AdStatus } from "@/lib/api/ads";
import {
  formatMinorCurrency,
  AdminPlanDto,
  DailyListingPriceDto,
  AuditLogDto,
  PlanStatus,
  AdminSellerSubscriptionDto,
} from "@/lib/api/monetization";

export type MonetizationTab = "APPROVALS" | "PLANS" | "DAILY" | "ADS" | "AUDIT";

interface MobileAdminMonetizationProps {
  tab: MonetizationTab;
  setTab: (tab: MonetizationTab) => void;
  loading: boolean;
  onRefresh: () => void;
  // Seller plan approvals
  sellerSubs: AdminSellerSubscriptionDto[];
  noteBySubId: Record<number, string>;
  setNoteBySubId: React.Dispatch<React.SetStateAction<Record<number, string>>>;
  busySubId: number | null;
  onApproveSub: (id: number) => void;
  onRejectSub: (id: number) => void;
  // Plans
  plans: AdminPlanDto[];
  savingId: number | null;
  updateLocalPlan: (id: number, patch: Partial<AdminPlanDto>) => void;
  onSavePlan: (plan: AdminPlanDto) => void;
  // Daily price
  dailyPrices: DailyListingPriceDto[];
  newDailyRupees: string;
  setNewDailyRupees: (v: string) => void;
  newMinDays: string;
  setNewMinDays: (v: string) => void;
  newMaxDays: string;
  setNewMaxDays: (v: string) => void;
  newTaxPct: string;
  setNewTaxPct: (v: string) => void;
  newReason: string;
  setNewReason: (v: string) => void;
  creatingDaily: boolean;
  onCreateDailyPrice: (e: React.FormEvent) => void;
  // Spotlight Ads
  adConfig: AdSlotConfigDto | null;
  adminAds: AdvertisementDto[];
  adMaxDaily: string;
  setAdMaxDaily: (v: string) => void;
  adPriceRupees: string;
  setAdPriceRupees: (v: string) => void;
  adTaxPct: string;
  setAdTaxPct: (v: string) => void;
  adMinDays: string;
  setAdMinDays: (v: string) => void;
  adMaxDays: string;
  setAdMaxDays: (v: string) => void;
  adSellerCap: string;
  setAdSellerCap: (v: string) => void;
  adRotationSec: string;
  setAdRotationSec: (v: string) => void;
  adRequireApproval: boolean;
  setAdRequireApproval: (v: boolean) => void;
  savingAdConfig: boolean;
  onSaveAdConfig: (e: React.FormEvent) => void;
  busyAdUuid: string | null;
  onAdminAdStatus: (adUuid: string, status: AdStatus) => void;
  // Audit
  auditLogs: AuditLogDto[];
}

export function MobileAdminMonetization({
  tab,
  setTab,
  loading,
  onRefresh,
  sellerSubs,
  noteBySubId,
  setNoteBySubId,
  busySubId,
  onApproveSub,
  onRejectSub,
  plans,
  savingId,
  updateLocalPlan,
  onSavePlan,
  dailyPrices,
  newDailyRupees,
  setNewDailyRupees,
  newMinDays,
  setNewMinDays,
  newMaxDays,
  setNewMaxDays,
  newTaxPct,
  setNewTaxPct,
  newReason,
  setNewReason,
  creatingDaily,
  onCreateDailyPrice,
  adConfig,
  adminAds,
  adMaxDaily,
  setAdMaxDaily,
  adPriceRupees,
  setAdPriceRupees,
  adTaxPct,
  setAdTaxPct,
  adMinDays,
  setAdMinDays,
  adMaxDays,
  setAdMaxDays,
  adSellerCap,
  setAdSellerCap,
  adRotationSec,
  setAdRotationSec,
  adRequireApproval,
  setAdRequireApproval,
  savingAdConfig,
  onSaveAdConfig,
  busyAdUuid,
  onAdminAdStatus,
  auditLogs,
}: MobileAdminMonetizationProps) {
  const [approvalFilter, setApprovalFilter] = useState<"PENDING" | "ACTIVE" | "REJECTED" | "ALL">("PENDING");
  const [expandedPlanId, setExpandedPlanId] = useState<number | null>(null);
  const [adConfigOpen, setAdConfigOpen] = useState(false);

  const pendingApprovalsCount = useMemo(
    () =>
      sellerSubs.filter(
        (s) => s.status === "PENDING_APPROVAL" || s.status === "PENDING_PAYMENT"
      ).length,
    [sellerSubs]
  );

  const activePlansCount = useMemo(
    () => plans.filter((p) => p.status === "ACTIVE").length,
    [plans]
  );

  const activeDailyPrice = useMemo(
    () => dailyPrices.find((d) => d.status === "ACTIVE") ?? dailyPrices[0] ?? null,
    [dailyPrices]
  );

  const filteredSubs = useMemo(() => {
    if (approvalFilter === "ALL") return sellerSubs;
    if (approvalFilter === "PENDING") {
      return sellerSubs.filter(
        (s) => s.status === "PENDING_APPROVAL" || s.status === "PENDING_PAYMENT"
      );
    }
    if (approvalFilter === "ACTIVE") {
      return sellerSubs.filter((s) => s.status === "ACTIVE" || s.status === "GRACE_PERIOD");
    }
    return sellerSubs.filter((s) => s.status === "REJECTED" || s.status === "CANCELLED");
  }, [sellerSubs, approvalFilter]);

  const previewDailyMinor = Math.max(0, Math.round((Number(newDailyRupees) || 0) * 100));

  return (
    <div className="md:hidden min-h-screen bg-[#F4F7F2] pb-28">
      {/* Curved Deep Emerald Monetization Studio Header */}
      <div className="relative overflow-hidden rounded-b-[32px] bg-gradient-to-br from-[#041E13] via-[#083823] to-[#115937] px-4 pt-3.5 pb-5 text-white shadow-[0_20px_44px_-18px_rgba(4,30,19,0.65)]">
        <div className="pointer-events-none absolute -top-16 -right-14 w-52 h-52 rounded-full bg-[#B5F456]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-12 w-48 h-48 rounded-full bg-emerald-400/15 blur-3xl" />

        {/* Top Utility Row */}
        <div className="relative flex items-center justify-between gap-2">
          <Link
            href="/admin/dashboard"
            className="inline-flex items-center gap-1.5 pl-2 pr-3 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-md text-[11px] font-bold text-white/90 active:scale-95 transition-transform"
          >
            <ChevronLeft className="w-3.5 h-3.5 text-[#B5F456]" />
            <span>Dashboard</span>
          </Link>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            aria-label="Refresh monetization data"
            className="w-9 h-9 rounded-full bg-white/10 border border-white/15 backdrop-blur-md flex items-center justify-center text-white/90 active:scale-95 transition-transform disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>

        {/* Studio Title + Crest */}
        <div className="relative mt-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.14em] text-[#B5F456]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#B5F456] animate-pulse" />
              <span>Revenue &amp; Approvals</span>
            </div>
            <h1 className="font-display font-black text-[22px] leading-tight text-white tracking-tight mt-0.5 truncate">
              Monetization Studio
            </h1>
            <p className="text-[11.5px] text-white/65 font-medium mt-0.5">
              Approve seller plans, set pricing tiers &amp; daily rates
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#B5F456] to-[#7AD432] text-[#041E13] flex items-center justify-center shadow-[0_10px_24px_-6px_rgba(181,244,86,0.5)] shrink-0">
            <IndianRupee className="w-6 h-6" />
          </div>
        </div>

        {/* 3-Tile Frosted Executive Pulse Strip */}
        <div className="relative grid grid-cols-3 gap-2 mt-4">
          <button
            type="button"
            onClick={() => setTab("APPROVALS")}
            className={`rounded-[18px] p-3 text-left transition-all active:scale-95 ${
              tab === "APPROVALS"
                ? "bg-white text-[#062B1A] shadow-md ring-2 ring-[#B5F456]"
                : "bg-white/[0.09] border border-white/12 backdrop-blur-md text-white"
            }`}
          >
            <div className="flex items-center justify-between">
              <span
                className={`text-[9px] font-black uppercase tracking-wider ${
                  tab === "APPROVALS" ? "text-[#0C4E33]" : "text-white/70"
                }`}
              >
                Approvals
              </span>
              {pendingApprovalsCount > 0 && (
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              )}
            </div>
            <div className="font-display font-black text-xl leading-none mt-1.5 tabular-nums">
              {pendingApprovalsCount}
            </div>
            <div
              className={`text-[9.5px] font-semibold mt-1 truncate ${
                tab === "APPROVALS" ? "text-gray-500" : "text-white/60"
              }`}
            >
              Pending
            </div>
          </button>

          <button
            type="button"
            onClick={() => setTab("PLANS")}
            className={`rounded-[18px] p-3 text-left transition-all active:scale-95 ${
              tab === "PLANS"
                ? "bg-white text-[#062B1A] shadow-md ring-2 ring-[#B5F456]"
                : "bg-white/[0.09] border border-white/12 backdrop-blur-md text-white"
            }`}
          >
            <span
              className={`text-[9px] font-black uppercase tracking-wider block ${
                tab === "PLANS" ? "text-[#0C4E33]" : "text-white/70"
              }`}
            >
              Plans
            </span>
            <div className="font-display font-black text-xl leading-none mt-1.5 tabular-nums">
              {activePlansCount}
            </div>
            <div
              className={`text-[9.5px] font-semibold mt-1 truncate ${
                tab === "PLANS" ? "text-gray-500" : "text-white/60"
              }`}
            >
              {plans.length} total
            </div>
          </button>

          <button
            type="button"
            onClick={() => setTab("DAILY")}
            className={`rounded-[18px] p-3 text-left transition-all active:scale-95 ${
              tab === "DAILY"
                ? "bg-white text-[#062B1A] shadow-md ring-2 ring-[#B5F456]"
                : "bg-white/[0.09] border border-white/12 backdrop-blur-md text-white"
            }`}
          >
            <span
              className={`text-[9px] font-black uppercase tracking-wider block ${
                tab === "DAILY" ? "text-[#0C4E33]" : "text-white/70"
              }`}
            >
              Daily Rate
            </span>
            <div className="font-display font-black text-lg leading-none mt-1.5 tabular-nums truncate">
              {activeDailyPrice
                ? formatMinorCurrency(activeDailyPrice.priceAmountMinor, activeDailyPrice.currency)
                : "—"}
            </div>
            <div
              className={`text-[9.5px] font-semibold mt-1 truncate ${
                tab === "DAILY" ? "text-gray-500" : "text-white/60"
              }`}
            >
              Per day
            </div>
          </button>
        </div>
      </div>

      {/* Horizontal Pill Navigation */}
      <div className="px-4 pt-4">
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
          {(
            [
              { id: "APPROVALS", label: "Plan Approvals", icon: UserCheck, count: pendingApprovalsCount },
              { id: "PLANS", label: "Plans", icon: Settings2, count: plans.length },
              { id: "DAILY", label: "Daily Rate", icon: IndianRupee, count: dailyPrices.length },
              { id: "ADS", label: "Spotlight Ads", icon: Megaphone, count: adminAds.length },
              { id: "AUDIT", label: "Audit", icon: FileClock, count: auditLogs.length },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-extrabold whitespace-nowrap transition-all active:scale-95 ${
                  active
                    ? "bg-[#062B1A] text-[#B5F456] shadow-[0_8px_20px_-8px_rgba(6,43,26,0.55)]"
                    : "bg-white text-gray-600 border border-[#E0EAE0]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
                {item.count > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[9.5px] font-black leading-none ${
                      active
                        ? "bg-[#B5F456]/20 text-[#B5F456]"
                        : item.id === "APPROVALS" && pendingApprovalsCount > 0
                        ? "bg-amber-100 text-amber-800"
                        : "bg-[#F1F6F0] text-[#0C4E33]"
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Section Content */}
      <div className="px-4 pt-3 space-y-3.5">
        {loading ? (
          <div className="space-y-3">
            <div className="h-32 rounded-[24px] bg-white border border-[#E2EBE0] animate-pulse" />
            <div className="h-32 rounded-[24px] bg-white border border-[#E2EBE0] animate-pulse" />
          </div>
        ) : tab === "APPROVALS" ? (
          /* ==================== TAB 1: SELLER PLAN APPROVALS ==================== */
          <div className="space-y-3">
            <div className="flex items-center justify-between px-0.5">
              <div>
                <h2 className="font-display font-black text-[15px] text-[#062B1A]">
                  Seller Plan Approvals
                </h2>
                <p className="text-[11px] font-medium text-gray-500">
                  Approve or reject plans selected by sellers
                </p>
              </div>
            </div>

            {/* Status Filter Chips */}
            <div className="grid grid-cols-4 gap-1.5 bg-white p-1 rounded-2xl border border-[#E0EAE0]">
              {(
                [
                  { id: "PENDING", label: `Pending (${pendingApprovalsCount})` },
                  { id: "ACTIVE", label: "Active" },
                  { id: "REJECTED", label: "Rejected" },
                  { id: "ALL", label: "All" },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setApprovalFilter(f.id)}
                  className={`py-1.5 px-1 rounded-xl text-[10.5px] font-extrabold transition-all ${
                    approvalFilter === f.id
                      ? "bg-[#062B1A] text-[#B5F456]"
                      : "text-gray-500"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {filteredSubs.length === 0 ? (
              <div className="bg-white rounded-[26px] border border-[#E2EBE0] p-7 text-center shadow-[0_8px_28px_-16px_rgba(6,43,26,0.12)]">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#EBF7EC] to-[#D9F2DC] text-[#0C4E33] flex items-center justify-center mx-auto">
                  <ShieldCheck className="w-7 h-7" />
                </div>
                <h3 className="font-display font-black text-sm text-[#062B1A] mt-3">
                  {approvalFilter === "PENDING"
                    ? "No pending plan requests"
                    : "No seller plans in this view"}
                </h3>
                <p className="text-xs text-gray-500 mt-1 max-w-[240px] mx-auto leading-relaxed">
                  When a seller selects a subscription plan, it will appear here for your approval before activation.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredSubs.map((sub) => {
                  const isPending =
                    sub.status === "PENDING_APPROVAL" || sub.status === "PENDING_PAYMENT";
                  const stripeColor =
                    sub.status === "ACTIVE"
                      ? "bg-emerald-500"
                      : sub.status === "REJECTED" || sub.status === "CANCELLED"
                      ? "bg-rose-500"
                      : "bg-amber-400";

                  return (
                    <div
                      key={sub.id}
                      className="relative overflow-hidden bg-white rounded-[24px] border border-[#E2EBE0] p-4 pl-5 shadow-[0_8px_24px_-14px_rgba(6,43,26,0.14)] space-y-3"
                    >
                      <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${stripeColor}`} />

                      {/* Header Row */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="px-2 py-0.5 rounded-full bg-[#EBF7F0] text-[#0C4E33] text-[10px] font-black uppercase">
                              {sub.planCode}
                            </span>
                            <span className="font-display font-black text-sm text-[#062B1A] truncate">
                              {sub.planName}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 text-[10.5px] font-semibold text-gray-500">
                            <Clock className="w-3 h-3 text-gray-400" />
                            <span>
                              {new Date(sub.createdAt).toLocaleDateString("en-IN", {
                                day: "2-digit",
                                month: "short",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>
                        </div>

                        <span
                          className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wide shrink-0 ${
                            sub.status === "ACTIVE"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : sub.status === "REJECTED"
                              ? "bg-rose-50 text-rose-600 border border-rose-200"
                              : "bg-amber-50 text-amber-800 border border-amber-200"
                          }`}
                        >
                          {sub.status.replace(/_/g, " ")}
                        </span>
                      </div>

                      {/* Seller & Plan Value Strip */}
                      <div className="rounded-2xl bg-[#F6FAF5] border border-[#E4EFE2] p-3 flex items-center justify-between gap-2">
                        <div className="min-w-0 space-y-0.5">
                          <div className="inline-flex items-center gap-1 text-xs font-extrabold text-[#062B1A]">
                            <Phone className="w-3 h-3 text-[#0C4E33]" />
                            <span className="truncate">
                              {sub.sellerPhone || `Seller #${sub.businessId.slice(0, 8)}`}
                            </span>
                          </div>
                          <div className="text-[10.5px] font-semibold text-gray-500">
                            {sub.entitlementType === "UNLIMITED"
                              ? "Unlimited listing-days"
                              : `${sub.listingDayAllowance ?? 0} listing-days / cycle`}
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="font-display font-black text-base text-[#0C4E33] tabular-nums">
                            {formatMinorCurrency(sub.priceAmountMinor, sub.currency)}
                          </div>
                          <div className="text-[9.5px] font-bold text-gray-400 uppercase">
                            Req #{sub.id}
                          </div>
                        </div>
                      </div>

                      {isPending ? (
                        <div className="space-y-2.5">
                          <input
                            type="text"
                            value={noteBySubId[sub.id] ?? ""}
                            onChange={(e) =>
                              setNoteBySubId((prev) => ({ ...prev, [sub.id]: e.target.value }))
                            }
                            placeholder="Optional approval / rejection note..."
                            className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F7FAF6] border border-[#DCE8D8] text-xs font-medium text-[#062B1A] placeholder:text-gray-400 focus:outline-none focus:border-[#0C4E33] focus:bg-white"
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              disabled={busySubId === sub.id}
                              onClick={() => onApproveSub(sub.id)}
                              className="py-2.5 px-3 rounded-full bg-[#062B1A] text-[#B5F456] font-display font-black text-xs flex items-center justify-center gap-1.5 shadow-xs active:scale-95 disabled:opacity-50"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>{busySubId === sub.id ? "Working..." : "Approve Plan"}</span>
                            </button>
                            <button
                              type="button"
                              disabled={busySubId === sub.id}
                              onClick={() => onRejectSub(sub.id)}
                              className="py-2.5 px-3 rounded-full bg-rose-50 border border-rose-200 text-rose-600 font-display font-black text-xs flex items-center justify-center gap-1.5 active:scale-95 disabled:opacity-50"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Reject</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        sub.adminNotes && (
                          <div className="text-[11px] font-semibold text-gray-600 bg-[#F7FAF6] px-3 py-2 rounded-xl border border-[#E6EFE4]">
                            Note: {sub.adminNotes}
                          </div>
                        )
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : tab === "PLANS" ? (
          /* ==================== TAB 2: SUBSCRIPTION PLANS ==================== */
          <div className="space-y-3">
            <div className="px-0.5">
              <h2 className="font-display font-black text-[15px] text-[#062B1A]">
                Subscription Tiers
              </h2>
              <p className="text-[11px] font-medium text-gray-500">
                Tap any plan to configure pricing, quotas &amp; policies
              </p>
            </div>

            {plans.map((plan) => {
              const isExpanded = expandedPlanId === plan.id;
              return (
                <div
                  key={plan.id}
                  className="overflow-hidden bg-white rounded-[24px] border border-[#E2EBE0] shadow-[0_8px_24px_-14px_rgba(6,43,26,0.12)]"
                >
                  {/* Collapsed Showcase Summary */}
                  <div className="p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="px-2 py-0.5 rounded-full bg-[#EBF7F0] text-[#0C4E33] text-[10px] font-black">
                          {plan.code}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
                            plan.status === "ACTIVE"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-amber-50 text-amber-700 border border-amber-200"
                          }`}
                        >
                          {plan.status}
                        </span>
                        <span className="text-[10px] font-bold text-gray-400">
                          v{plan.currentVersion}
                        </span>
                      </div>
                      <div className="font-display font-black text-base text-[#062B1A] truncate">
                        {plan.name}
                      </div>
                      <div className="text-[11px] font-semibold text-gray-500">
                        {plan.entitlementType === "UNLIMITED"
                          ? "Unlimited listing-days"
                          : `${plan.listingDayAllowance ?? 0} listing-days`}{" "}
                        • Max {plan.maxActiveListings ?? "∞"} active
                      </div>
                    </div>

                    <div className="text-right shrink-0 space-y-1.5">
                      <div className="font-display font-black text-lg text-[#0C4E33] tabular-nums">
                        {formatMinorCurrency(plan.priceAmountMinor, plan.currency)}
                      </div>
                      <button
                        type="button"
                        onClick={() => setExpandedPlanId(isExpanded ? null : plan.id)}
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10.5px] font-extrabold transition-all active:scale-95 ${
                          isExpanded
                            ? "bg-gray-100 text-gray-700"
                            : "bg-[#062B1A] text-[#B5F456]"
                        }`}
                      >
                        {isExpanded ? (
                          <>
                            <X className="w-3 h-3" />
                            <span>Done</span>
                          </>
                        ) : (
                          <>
                            <SlidersHorizontal className="w-3 h-3" />
                            <span>Edit</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Expanded Configuration Form */}
                  {isExpanded && (
                    <div className="px-4 pb-4 pt-3 border-t border-[#EDF3EB] bg-[#FAFDF9] space-y-3">
                      <div className="grid grid-cols-2 gap-2.5">
                        <label className="space-y-1">
                          <span className="text-[10px] font-extrabold uppercase text-gray-500">
                            Plan Name
                          </span>
                          <input
                            type="text"
                            value={plan.name}
                            onChange={(e) => updateLocalPlan(plan.id, { name: e.target.value })}
                            className="w-full px-3 py-2.5 rounded-2xl border border-[#DCE8D8] bg-white text-xs font-bold text-[#062B1A]"
                          />
                        </label>

                        <label className="space-y-1">
                          <span className="text-[10px] font-extrabold uppercase text-gray-500">
                            Status
                          </span>
                          <select
                            value={plan.status}
                            onChange={(e) =>
                              updateLocalPlan(plan.id, { status: e.target.value as PlanStatus })
                            }
                            className="w-full px-3 py-2.5 rounded-2xl border border-[#DCE8D8] bg-white text-xs font-extrabold text-[#062B1A]"
                          >
                            <option value="DRAFT">DRAFT</option>
                            <option value="ACTIVE">ACTIVE</option>
                            <option value="INACTIVE">INACTIVE</option>
                            <option value="ARCHIVED">ARCHIVED</option>
                          </select>
                        </label>

                        <label className="space-y-1">
                          <span className="text-[10px] font-extrabold uppercase text-gray-500">
                            Monthly Price (₹)
                          </span>
                          <input
                            type="number"
                            min="0"
                            placeholder="₹ price"
                            value={plan.priceAmountMinor != null ? plan.priceAmountMinor / 100 : ""}
                            onChange={(e) =>
                              updateLocalPlan(plan.id, {
                                priceAmountMinor:
                                  e.target.value === ""
                                    ? null
                                    : Math.round(Number(e.target.value) * 100),
                              })
                            }
                            className="w-full px-3 py-2.5 rounded-2xl border border-[#DCE8D8] bg-white text-xs font-black text-[#062B1A]"
                          />
                        </label>

                        <label className="space-y-1">
                          <span className="text-[10px] font-extrabold uppercase text-gray-500">
                            Mode
                          </span>
                          <select
                            value={plan.entitlementType}
                            onChange={(e) =>
                              updateLocalPlan(plan.id, {
                                entitlementType: e.target.value as "LIMITED" | "UNLIMITED",
                              })
                            }
                            className="w-full px-3 py-2.5 rounded-2xl border border-[#DCE8D8] bg-white text-xs font-bold text-[#062B1A]"
                          >
                            <option value="LIMITED">LIMITED</option>
                            <option value="UNLIMITED">UNLIMITED</option>
                          </select>
                        </label>

                        <label className="space-y-1">
                          <span className="text-[10px] font-extrabold uppercase text-gray-500">
                            Listing-Days
                          </span>
                          {plan.entitlementType === "UNLIMITED" ? (
                            <div className="px-3 py-2.5 rounded-2xl bg-[#EBF7F0] text-[#0C4E33] text-xs font-black flex items-center gap-1.5">
                              <InfinityIcon className="w-4 h-4" /> Unlimited
                            </div>
                          ) : (
                            <input
                              type="number"
                              min="1"
                              value={plan.listingDayAllowance ?? ""}
                              onChange={(e) =>
                                updateLocalPlan(plan.id, {
                                  listingDayAllowance:
                                    e.target.value === "" ? null : Number(e.target.value),
                                })
                              }
                              className="w-full px-3 py-2.5 rounded-2xl border border-[#DCE8D8] bg-white text-xs font-bold text-[#062B1A]"
                            />
                          )}
                        </label>

                        <label className="space-y-1">
                          <span className="text-[10px] font-extrabold uppercase text-gray-500">
                            Max Active Cap
                          </span>
                          <input
                            type="number"
                            min="1"
                            value={plan.maxActiveListings ?? ""}
                            onChange={(e) =>
                              updateLocalPlan(plan.id, {
                                maxActiveListings:
                                  e.target.value === "" ? null : Number(e.target.value),
                              })
                            }
                            className="w-full px-3 py-2.5 rounded-2xl border border-[#DCE8D8] bg-white text-xs font-bold text-[#062B1A]"
                          />
                        </label>
                      </div>

                      <label className="space-y-1 block">
                        <span className="text-[10px] font-extrabold uppercase text-gray-500">
                          Rollover Policy
                        </span>
                        <select
                          value={plan.rolloverPolicy}
                          onChange={(e) =>
                            updateLocalPlan(plan.id, {
                              rolloverPolicy: e.target.value as AdminPlanDto["rolloverPolicy"],
                            })
                          }
                          className="w-full px-3 py-2.5 rounded-2xl border border-[#DCE8D8] bg-white text-xs font-bold text-[#062B1A]"
                        >
                          <option value="EXPIRE_UNUSED">Expire Unused</option>
                          <option value="ROLLOVER_FULL">Rollover Full</option>
                          <option value="ROLLOVER_CAPPED">Rollover Capped</option>
                        </select>
                      </label>

                      <button
                        type="button"
                        disabled={savingId === plan.id}
                        onClick={() => onSavePlan(plan)}
                        className="w-full py-3 rounded-full bg-[#062B1A] text-[#B5F456] font-display font-black text-xs flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.99] disabled:opacity-60"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>
                          {savingId === plan.id ? "Publishing..." : "Save & Publish Version"}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : tab === "DAILY" ? (
          /* ==================== TAB 3: PAY-PER-DAY RATE ==================== */
          <div className="space-y-3.5">
            {/* Dark Emerald Live Preview Simulator */}
            <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#062B1A] to-[#115937] p-4 text-white shadow-[0_12px_28px_-14px_rgba(6,43,26,0.55)]">
              <div className="pointer-events-none absolute -right-8 -top-8 w-32 h-32 rounded-full bg-[#B5F456]/20 blur-2xl" />
              <div className="relative text-[10px] font-black uppercase tracking-[0.12em] text-[#B5F456]">
                Live Cost Simulator
              </div>
              <div className="relative grid grid-cols-3 gap-2 mt-2.5">
                {[5, 10, 30].map((d) => (
                  <div
                    key={d}
                    className="rounded-2xl bg-white/10 border border-white/15 px-2.5 py-2 text-center"
                  >
                    <div className="text-[10px] font-bold text-white/70">{d} Days</div>
                    <div className="font-display font-black text-sm text-[#B5F456] mt-0.5 tabular-nums">
                      {formatMinorCurrency(previewDailyMinor * d)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Publish New Rate Form */}
            <form
              onSubmit={onCreateDailyPrice}
              className="bg-white rounded-[24px] border border-[#E2EBE0] p-4 space-y-3 shadow-[0_8px_24px_-14px_rgba(6,43,26,0.12)]"
            >
              <h2 className="font-display font-black text-sm text-[#062B1A]">
                Publish New Daily Rate
              </h2>
              <div className="grid grid-cols-2 gap-2.5">
                <label className="space-y-1">
                  <span className="text-[10px] font-extrabold uppercase text-gray-500">
                    Price / Day (₹)
                  </span>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={newDailyRupees}
                    onChange={(e) => setNewDailyRupees(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-2xl border border-[#DCE8D8] bg-[#F7FAF6] text-xs font-black text-[#062B1A]"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[10px] font-extrabold uppercase text-gray-500">
                    Tax (%)
                  </span>
                  <input
                    type="number"
                    min="0"
                    max="28"
                    value={newTaxPct}
                    onChange={(e) => setNewTaxPct(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-2xl border border-[#DCE8D8] bg-[#F7FAF6] text-xs font-bold text-[#062B1A]"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[10px] font-extrabold uppercase text-gray-500">
                    Min Days
                  </span>
                  <input
                    type="number"
                    min="1"
                    value={newMinDays}
                    onChange={(e) => setNewMinDays(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-2xl border border-[#DCE8D8] bg-[#F7FAF6] text-xs font-bold text-[#062B1A]"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[10px] font-extrabold uppercase text-gray-500">
                    Max Days
                  </span>
                  <input
                    type="number"
                    min="1"
                    value={newMaxDays}
                    onChange={(e) => setNewMaxDays(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-2xl border border-[#DCE8D8] bg-[#F7FAF6] text-xs font-bold text-[#062B1A]"
                  />
                </label>
              </div>

              <input
                type="text"
                placeholder="Reason for pricing update (logged in audit)..."
                value={newReason}
                onChange={(e) => setNewReason(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl border border-[#DCE8D8] bg-[#F7FAF6] text-xs font-medium text-[#062B1A]"
              />

              <button
                type="submit"
                disabled={creatingDaily}
                className="w-full py-3 rounded-full bg-[#062B1A] text-[#B5F456] font-display font-black text-xs flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.99] disabled:opacity-60"
              >
                <Plus className="w-4 h-4" />
                <span>{creatingDaily ? "Publishing..." : "Publish Daily Rate"}</span>
              </button>
            </form>

            {/* Rate History */}
            <div className="space-y-2">
              <h3 className="font-display font-black text-xs uppercase tracking-wider text-gray-500 px-1">
                Version History
              </h3>
              {dailyPrices.map((dp) => (
                <div
                  key={dp.id}
                  className="bg-white rounded-2xl border border-[#E2EBE0] px-4 py-3 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-display font-black text-sm text-[#062B1A]">
                      v{dp.version} • {formatMinorCurrency(dp.priceAmountMinor, dp.currency)}/day
                    </div>
                    <div className="text-[10.5px] font-semibold text-gray-500">
                      {dp.minimumDurationDays}–{dp.maximumDurationDays} days allowed
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[9.5px] font-black uppercase ${
                      dp.status === "ACTIVE"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {dp.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : tab === "ADS" ? (
          /* ==================== TAB 4: SPOTLIGHT ADS ==================== */
          <div className="space-y-3.5">
            <div className="overflow-hidden rounded-[26px] bg-gradient-to-br from-[#ECF7EA] via-[#F5FBF4] to-white border border-[#D4E7D1] shadow-[0_8px_24px_-14px_rgba(6,43,26,0.12)]">
              <div className="p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-xl bg-[#062B1A] text-[#B5F456] flex items-center justify-center">
                      <Sparkles className="w-4 h-4" />
                    </span>
                    <div>
                      <h2 className="font-display font-black text-sm text-[#062B1A] leading-tight">
                        Spotlight Slot Config
                      </h2>
                      <p className="text-[10.5px] font-medium text-gray-500">
                        Live on Home &amp; Seller Ads
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAdConfigOpen((v) => !v)}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-extrabold active:scale-95 ${
                      adConfigOpen ? "bg-gray-200 text-gray-700" : "bg-[#062B1A] text-[#B5F456]"
                    }`}
                  >
                    {adConfigOpen ? <X className="w-3.5 h-3.5" /> : <SlidersHorizontal className="w-3.5 h-3.5" />}
                    <span>{adConfigOpen ? "Close" : "Edit"}</span>
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-2xl bg-white border border-[#DCE8D8] px-2.5 py-2 text-center">
                    <div className="text-[9.5px] font-black uppercase text-gray-400">Max/Day</div>
                    <div className="font-display font-black text-base text-[#062B1A] tabular-nums">
                      {adConfig?.maxDailyAds ?? adMaxDaily}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-white border border-[#DCE8D8] px-2.5 py-2 text-center">
                    <div className="text-[9.5px] font-black uppercase text-gray-400">Rate/Day</div>
                    <div className="font-display font-black text-base text-[#0C4E33] tabular-nums">
                      {adConfig
                        ? formatMinorCurrency(adConfig.pricePerDayMinor, adConfig.currency)
                        : `₹${adPriceRupees}`}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-white border border-[#DCE8D8] px-2.5 py-2 text-center">
                    <div className="text-[9.5px] font-black uppercase text-gray-400">Rotation</div>
                    <div className="font-display font-black text-base text-[#062B1A] tabular-nums">
                      {adConfig?.rotationIntervalSec ?? adRotationSec}s
                    </div>
                  </div>
                </div>
              </div>

              {adConfigOpen && (
                <form
                  onSubmit={onSaveAdConfig}
                  className="px-4 pb-4 pt-3 bg-white border-t border-[#E2EBE0] space-y-3"
                >
                  <div className="grid grid-cols-2 gap-2.5">
                    <label className="space-y-1">
                      <span className="text-[10px] font-extrabold uppercase text-gray-500">
                        Max / Day
                      </span>
                      <input
                        type="number"
                        min={1}
                        max={50}
                        value={adMaxDaily}
                        onChange={(e) => setAdMaxDaily(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-2xl border border-[#DCE8D8] bg-[#F7FAF6] text-xs font-black text-[#062B1A]"
                        required
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[10px] font-extrabold uppercase text-gray-500">
                        Price / Day (₹)
                      </span>
                      <input
                        type="number"
                        min={1}
                        step="0.01"
                        value={adPriceRupees}
                        onChange={(e) => setAdPriceRupees(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-2xl border border-[#DCE8D8] bg-[#F7FAF6] text-xs font-black text-[#062B1A]"
                        required
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[10px] font-extrabold uppercase text-gray-500">
                        Seller Cap
                      </span>
                      <input
                        type="number"
                        min={1}
                        max={50}
                        value={adSellerCap}
                        onChange={(e) => setAdSellerCap(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-2xl border border-[#DCE8D8] bg-[#F7FAF6] text-xs font-bold"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[10px] font-extrabold uppercase text-gray-500">
                        Tax (%)
                      </span>
                      <input
                        type="number"
                        min={0}
                        max={50}
                        step="0.1"
                        value={adTaxPct}
                        onChange={(e) => setAdTaxPct(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-2xl border border-[#DCE8D8] bg-[#F7FAF6] text-xs font-bold"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[10px] font-extrabold uppercase text-gray-500">
                        Min Days
                      </span>
                      <input
                        type="number"
                        min={1}
                        max={90}
                        value={adMinDays}
                        onChange={(e) => setAdMinDays(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-2xl border border-[#DCE8D8] bg-[#F7FAF6] text-xs font-bold"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[10px] font-extrabold uppercase text-gray-500">
                        Max Days
                      </span>
                      <input
                        type="number"
                        min={1}
                        max={90}
                        value={adMaxDays}
                        onChange={(e) => setAdMaxDays(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-2xl border border-[#DCE8D8] bg-[#F7FAF6] text-xs font-bold"
                      />
                    </label>
                    <label className="space-y-1 col-span-2">
                      <span className="text-[10px] font-extrabold uppercase text-gray-500">
                        Rotation Interval (sec)
                      </span>
                      <input
                        type="number"
                        min={2}
                        max={30}
                        value={adRotationSec}
                        onChange={(e) => setAdRotationSec(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-2xl border border-[#DCE8D8] bg-[#F7FAF6] text-xs font-bold"
                      />
                    </label>
                  </div>

                  <button
                    type="button"
                    onClick={() => setAdRequireApproval(!adRequireApproval)}
                    className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-[#F7FAF6] border border-[#E2EBE0]"
                  >
                    <span className="text-xs font-extrabold text-[#062B1A]">
                      Require Admin Approval
                    </span>
                    <span
                      className={`w-10 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                        adRequireApproval ? "bg-[#062B1A] justify-end" : "bg-gray-300 justify-start"
                      }`}
                    >
                      <span className="w-5 h-5 rounded-full bg-white shadow-sm" />
                    </span>
                  </button>

                  <button
                    type="submit"
                    disabled={savingAdConfig}
                    className="w-full py-3 rounded-full bg-[#062B1A] text-[#B5F456] font-display font-black text-xs flex items-center justify-center gap-1.5 active:scale-[0.99] disabled:opacity-60"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{savingAdConfig ? "Saving..." : "Save Ad Settings"}</span>
                  </button>
                </form>
              )}
            </div>

            {adminAds.length === 0 ? (
              <div className="bg-white rounded-[26px] border border-[#E2EBE0] p-7 text-center">
                <Megaphone className="w-7 h-7 text-[#0C4E33] mx-auto" />
                <p className="font-display font-black text-sm text-[#062B1A] mt-2">
                  No Spotlight Ads booked yet
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {adminAds.map((ad) => (
                  <div
                    key={ad.adUuid}
                    className="overflow-hidden bg-white rounded-[24px] border border-[#E2EBE0] shadow-[0_8px_24px_-14px_rgba(6,43,26,0.14)]"
                  >
                    <div className="relative h-32 w-full bg-[#062B1A]">
                      <img
                        src={ad.imageUrl}
                        alt={ad.headline}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-[#062B1A]/85 text-[#B5F456] text-[9.5px] font-black uppercase">
                        {ad.status.replace(/_/g, " ")}
                      </span>
                      <span className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full bg-white/95 text-[#062B1A] text-[10.5px] font-black">
                        {formatMinorCurrency(ad.totalAmountMinor, ad.currency)}
                      </span>
                      <div className="absolute bottom-2.5 left-3 right-3 text-white">
                        <div className="font-display font-black text-sm truncate">
                          {ad.headline}
                        </div>
                        <div className="text-[10.5px] text-white/80 truncate">
                          {ad.sellerBusinessName} • {ad.startDate} → {ad.endDate} ({ad.totalDays}d)
                        </div>
                      </div>
                    </div>
                    <div className="p-3.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3 text-[11px] font-bold text-gray-500">
                        <span className="inline-flex items-center gap-1">
                          <Eye className="w-3.5 h-3.5" /> {ad.impressionsCount}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[#0C4E33]">
                          <MousePointerClick className="w-3.5 h-3.5" /> {ad.clicksCount}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {(ad.status === "PENDING_APPROVAL" || ad.status === "PAUSED") && (
                          <button
                            type="button"
                            disabled={busyAdUuid === ad.adUuid}
                            onClick={() => onAdminAdStatus(ad.adUuid, "ACTIVE")}
                            className="px-3 py-1.5 rounded-full bg-emerald-600 text-white font-extrabold text-[11px] active:scale-95 disabled:opacity-50"
                          >
                            Approve
                          </button>
                        )}
                        {ad.status === "ACTIVE" && (
                          <button
                            type="button"
                            disabled={busyAdUuid === ad.adUuid}
                            onClick={() => onAdminAdStatus(ad.adUuid, "PAUSED")}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 font-extrabold text-[11px] active:scale-95 disabled:opacity-50"
                          >
                            <PauseCircle className="w-3.5 h-3.5" />
                            <span>Pause</span>
                          </button>
                        )}
                        {ad.status !== "REJECTED" &&
                          ad.status !== "CANCELLED" &&
                          ad.status !== "COMPLETED" && (
                            <button
                              type="button"
                              disabled={busyAdUuid === ad.adUuid}
                              onClick={() => onAdminAdStatus(ad.adUuid, "REJECTED")}
                              className="px-3 py-1.5 rounded-full bg-rose-50 border border-rose-200 text-rose-600 font-extrabold text-[11px] active:scale-95 disabled:opacity-50"
                            >
                              Reject
                            </button>
                          )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* ==================== TAB 5: AUDIT TIMELINE ==================== */
          <div className="space-y-3">
            <h2 className="font-display font-black text-[15px] text-[#062B1A] px-0.5">
              Monetization Audit Trail
            </h2>
            {auditLogs.length === 0 ? (
              <div className="bg-white rounded-[26px] border border-[#E2EBE0] p-7 text-center text-xs font-semibold text-gray-500">
                No configuration or approval changes recorded yet.
              </div>
            ) : (
              <div className="relative pl-4 space-y-2.5 before:content-[''] before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-0.5 before:bg-[#D5E6D3]">
                {auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="relative bg-white rounded-2xl border border-[#E2EBE0] p-3.5 space-y-1 shadow-2xs"
                  >
                    <span className="absolute -left-[13px] top-4 w-2.5 h-2.5 rounded-full bg-[#0C4E33] ring-4 ring-[#F4F7F2]" />
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display font-black text-xs text-[#062B1A]">
                        {log.entityType} #{log.entityId} • {log.action}
                        {log.configVersion ? ` (v${log.configVersion})` : ""}
                      </span>
                      <span className="text-[9.5px] font-semibold text-gray-400 shrink-0">
                        {new Date(log.createdAt).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                        })}
                      </span>
                    </div>
                    {log.reason && (
                      <p className="text-[11px] text-gray-600 font-medium leading-relaxed">
                        {log.reason}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
