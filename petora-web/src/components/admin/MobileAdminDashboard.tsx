"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ShieldAlert,
  Megaphone,
  Truck,
  CreditCard,
  Crown,
  LogOut,
  RefreshCw,
  CheckCircle2,
  XCircle,
  PauseCircle,
  Eye,
  MousePointerClick,
  Save,
  BadgeCheck,
  ExternalLink,
  Settings2,
  AlertTriangle,
  ChevronLeft,
  SlidersHorizontal,
  Phone,
  MapPin,
  ArrowUpRight,
  Sparkles,
  X,
} from "lucide-react";
import { FraudReportDto } from "@/lib/api/reports";
import { AdSlotConfigDto, AdvertisementDto, AdStatus } from "@/lib/api/ads";
import { DeliveryPartnerDto } from "@/lib/api/delivery";
import {
  formatMinorCurrency,
  AdminPlanDto,
  DailyListingPriceDto,
} from "@/lib/api/monetization";

export type MobileAdminTab = "REPORTS" | "ADS" | "DELIVERY" | "MONETIZATION";

interface MobileAdminDashboardProps {
  adminFirstName: string;
  activeTab: MobileAdminTab;
  setActiveTab: (tab: MobileAdminTab) => void;
  loading: boolean;
  onRefresh: () => void;
  onLogout: () => void;
  // Data
  reports: FraudReportDto[];
  openReportsCount: number;
  adConfig: AdSlotConfigDto | null;
  ads: AdvertisementDto[];
  activeAdsCount: number;
  partners: DeliveryPartnerDto[];
  verifiedPartnersCount: number;
  plans: AdminPlanDto[];
  activePlansCount: number;
  activeDailyPrice: DailyListingPriceDto | null;
  // Report state & actions
  noteByReportId: Record<number, string>;
  setNoteByReportId: React.Dispatch<React.SetStateAction<Record<number, string>>>;
  busyReportId: number | null;
  onReportAction: (
    reportId: number,
    status: "UNDER_REVIEW" | "BLOCKED_ACTION_TAKEN" | "DISMISSED"
  ) => void;
  // Ad config state & actions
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
  adRotationSec: string;
  setAdRotationSec: (v: string) => void;
  adRequireApproval: boolean;
  setAdRequireApproval: (v: boolean) => void;
  savingAdConfig: boolean;
  onSaveAdConfig: (e: React.FormEvent) => void;
  busyAdUuid: string | null;
  onAdStatus: (adUuid: string, status: AdStatus) => void;
  // Delivery actions
  busyPartnerUuid: string | null;
  onTogglePartnerVerify: (partner: DeliveryPartnerDto) => void;
  onTogglePartnerStatus: (partner: DeliveryPartnerDto) => void;
}

export function MobileAdminDashboard({
  adminFirstName,
  activeTab,
  setActiveTab,
  loading,
  onRefresh,
  onLogout,
  reports,
  openReportsCount,
  adConfig,
  ads,
  activeAdsCount,
  partners,
  verifiedPartnersCount,
  plans,
  activePlansCount,
  activeDailyPrice,
  noteByReportId,
  setNoteByReportId,
  busyReportId,
  onReportAction,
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
  adRotationSec,
  setAdRotationSec,
  adRequireApproval,
  setAdRequireApproval,
  savingAdConfig,
  onSaveAdConfig,
  busyAdUuid,
  onAdStatus,
  busyPartnerUuid,
  onTogglePartnerVerify,
  onTogglePartnerStatus,
}: MobileAdminDashboardProps) {
  const [configDrawerOpen, setConfigDrawerOpen] = useState(false);

  const bentoItems = [
    {
      id: "REPORTS" as const,
      title: "Fraud Queue",
      value: openReportsCount,
      subtitle: `${reports.length} total`,
      icon: ShieldAlert,
      accentBg: "bg-rose-500/20 text-rose-300",
      activeIconBg: "bg-rose-50 text-rose-600",
      hasAlert: openReportsCount > 0,
    },
    {
      id: "ADS" as const,
      title: "Spotlight Ads",
      value: activeAdsCount,
      subtitle: adConfig
        ? `${adConfig.maxDailyAds}/day • ${formatMinorCurrency(
            adConfig.pricePerDayMinor,
            adConfig.currency
          )}`
        : `${ads.length} booked`,
      icon: Megaphone,
      accentBg: "bg-[#B5F456]/20 text-[#B5F456]",
      activeIconBg: "bg-[#EEF7EC] text-[#0C4E33]",
      hasAlert: false,
    },
    {
      id: "DELIVERY" as const,
      title: "Delivery Fleet",
      value: partners.length,
      subtitle: `${verifiedPartnersCount} verified`,
      icon: Truck,
      accentBg: "bg-amber-400/20 text-amber-300",
      activeIconBg: "bg-amber-50 text-amber-600",
      hasAlert: false,
    },
    {
      id: "MONETIZATION" as const,
      title: "Active Plans",
      value: activePlansCount,
      subtitle: activeDailyPrice
        ? `Daily ${formatMinorCurrency(
            activeDailyPrice.priceAmountMinor,
            activeDailyPrice.currency
          )}`
        : `${plans.length} configured`,
      icon: CreditCard,
      accentBg: "bg-emerald-400/20 text-emerald-300",
      activeIconBg: "bg-emerald-50 text-emerald-700",
      hasAlert: false,
    },
  ];

  return (
    <div className="md:hidden min-h-screen bg-[#F4F7F2] pb-28">
      {/* Curved Deep Emerald Executive Header */}
      <div className="relative overflow-hidden rounded-b-[32px] bg-gradient-to-br from-[#041E13] via-[#083823] to-[#115937] px-4 pt-3.5 pb-5 text-white shadow-[0_20px_44px_-18px_rgba(4,30,19,0.65)]">
        {/* Ambient Mesh Glows */}
        <div className="pointer-events-none absolute -top-16 -right-14 w-52 h-52 rounded-full bg-[#B5F456]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-12 w-48 h-48 rounded-full bg-emerald-400/15 blur-3xl" />

        {/* Top Utility Row */}
        <div className="relative flex items-center justify-between gap-2">
          <Link
            href="/account/profile"
            className="inline-flex items-center gap-1.5 pl-2 pr-3 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-md text-[11px] font-bold text-white/90 active:scale-95 transition-transform"
          >
            <ChevronLeft className="w-3.5 h-3.5 text-[#B5F456]" />
            <span>Profile</span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              aria-label="Refresh dashboard"
              className="w-9 h-9 rounded-full bg-white/10 border border-white/15 backdrop-blur-md flex items-center justify-center text-white/90 active:scale-95 transition-transform disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
            <button
              type="button"
              onClick={onLogout}
              aria-label="Sign out"
              className="w-9 h-9 rounded-full bg-rose-500/20 border border-rose-300/25 backdrop-blur-md flex items-center justify-center text-rose-200 active:scale-95 transition-transform"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Greeting + Crown Crest */}
        <div className="relative mt-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.14em] text-[#B5F456]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#B5F456] animate-pulse" />
              <span>Platform Command</span>
            </div>
            <h1 className="font-display font-black text-[22px] leading-tight text-white tracking-tight mt-0.5 truncate">
              Hello, {adminFirstName}
            </h1>
            <p className="text-[11.5px] text-white/65 font-medium mt-0.5">
              Real-time moderation, ads &amp; pricing control
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#B5F456] to-[#7AD432] text-[#041E13] flex items-center justify-center shadow-[0_10px_24px_-6px_rgba(181,244,86,0.5)] shrink-0">
            <Crown className="w-6 h-6" />
          </div>
        </div>

        {/* 2x2 Frosted Glass Bento KPI Grid */}
        <div className="relative grid grid-cols-2 gap-2.5 mt-4">
          {bentoItems.map((item) => {
            const Icon = item.icon;
            const isSelected = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`group relative rounded-[20px] p-3.5 text-left transition-all duration-200 active:scale-[0.97] ${
                  isSelected
                    ? "bg-white text-[#062B1A] shadow-[0_12px_28px_-8px_rgba(0,0,0,0.35)] ring-2 ring-[#B5F456]"
                    : "bg-white/[0.08] border border-white/12 backdrop-blur-md text-white hover:bg-white/[0.12]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors ${
                      isSelected ? item.activeIconBg : item.accentBg
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  {item.hasAlert ? (
                    <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[8.5px] font-black uppercase tracking-wider">
                      Action
                    </span>
                  ) : (
                    <span
                      className={`w-2 h-2 rounded-full transition-opacity ${
                        isSelected ? "bg-[#0C4E33] opacity-100" : "bg-white/25 opacity-60"
                      }`}
                    />
                  )}
                </div>

                <div className="mt-2.5">
                  <div className="font-display font-black text-2xl leading-none tabular-nums">
                    {item.value}
                  </div>
                  <div
                    className={`text-[11px] font-extrabold mt-1 ${
                      isSelected ? "text-[#062B1A]" : "text-white/90"
                    }`}
                  >
                    {item.title}
                  </div>
                  <div
                    className={`text-[10px] font-semibold truncate mt-0.5 ${
                      isSelected ? "text-gray-500" : "text-white/60"
                    }`}
                  >
                    {item.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Quick Monetization Console Pill */}
        <Link
          href="/admin/monetization"
          className="relative mt-3.5 flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl bg-white/[0.09] border border-white/15 backdrop-blur-md active:scale-[0.99] transition-transform"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#B5F456]/20 text-[#B5F456] flex items-center justify-center shrink-0">
              <Settings2 className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="font-display font-black text-xs text-white truncate">
                Monetization Console
              </div>
              <div className="text-[10px] text-white/65 font-medium truncate">
                Edit subscription plans &amp; pay-per-day rates
              </div>
            </div>
          </div>
          <span className="w-7 h-7 rounded-full bg-[#B5F456] text-[#041E13] flex items-center justify-center shrink-0">
            <ArrowUpRight className="w-4 h-4" />
          </span>
        </Link>
      </div>

      {/* Lightweight Pill Switcher */}
      <div className="px-4 pt-4">
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
          {(
            [
              { id: "REPORTS", label: "Fraud Queue", count: openReportsCount },
              { id: "ADS", label: "Spotlight Ads", count: ads.length },
              { id: "DELIVERY", label: "Delivery Fleet", count: partners.length },
              { id: "MONETIZATION", label: "Plans & Rates", count: plans.length },
            ] as const
          ).map((pill) => {
            const active = activeTab === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => setActiveTab(pill.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-extrabold whitespace-nowrap transition-all active:scale-95 ${
                  active
                    ? "bg-[#062B1A] text-[#B5F456] shadow-[0_8px_20px_-8px_rgba(6,43,26,0.55)]"
                    : "bg-white text-gray-600 border border-[#E0EAE0]"
                }`}
              >
                <span>{pill.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[9.5px] font-black leading-none ${
                    active ? "bg-[#B5F456]/20 text-[#B5F456]" : "bg-[#F1F6F0] text-[#0C4E33]"
                  }`}
                >
                  {pill.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Active Section Content */}
      <div className="px-4 pt-3 space-y-3.5">
        {/* ==================== TAB 1: FRAUD QUEUE ==================== */}
        {activeTab === "REPORTS" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between px-0.5">
              <div>
                <h2 className="font-display font-black text-[15px] text-[#062B1A]">
                  Fraud &amp; Abuse Queue
                </h2>
                <p className="text-[11px] font-medium text-gray-500">
                  Review reports &amp; take moderation actions
                </p>
              </div>
              {openReportsCount > 0 && (
                <span className="px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-600 text-[10px] font-black">
                  {openReportsCount} Open
                </span>
              )}
            </div>

            {loading ? (
              <div className="space-y-3">
                <div className="h-32 rounded-[24px] bg-white border border-[#E2EBE0] animate-pulse" />
                <div className="h-32 rounded-[24px] bg-white border border-[#E2EBE0] animate-pulse" />
              </div>
            ) : reports.length === 0 ? (
              <div className="bg-white rounded-[26px] border border-[#E2EBE0] p-7 text-center shadow-[0_8px_28px_-16px_rgba(6,43,26,0.12)]">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#EBF7EC] to-[#D9F2DC] text-[#0C4E33] flex items-center justify-center mx-auto shadow-inner">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h3 className="font-display font-black text-sm text-[#062B1A] mt-3">
                  Marketplace is clean
                </h3>
                <p className="text-xs text-gray-500 mt-1 max-w-[240px] mx-auto leading-relaxed">
                  No open fraud or abuse reports right now. Incoming submissions will appear here automatically.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {reports.map((rep) => {
                  const stripeColor =
                    rep.status === "BLOCKED_ACTION_TAKEN"
                      ? "bg-emerald-500"
                      : rep.status === "DISMISSED"
                      ? "bg-gray-300"
                      : "bg-rose-500";
                  return (
                    <div
                      key={rep.id}
                      className="relative overflow-hidden bg-white rounded-[24px] border border-[#E2EBE0] p-4 pl-5 shadow-[0_8px_24px_-14px_rgba(6,43,26,0.14)] space-y-3"
                    >
                      <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${stripeColor}`} />

                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1.5 min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-mono text-xs font-black text-[#062B1A]">
                              {rep.reportCode}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wide ${
                                rep.status === "BLOCKED_ACTION_TAKEN"
                                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                  : rep.status === "DISMISSED"
                                  ? "bg-gray-100 text-gray-600"
                                  : "bg-rose-600 text-white"
                              }`}
                            >
                              {rep.status.replace(/_/g, " ")}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 text-[9.5px] font-bold uppercase">
                              {rep.targetType}
                            </span>
                            <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 text-[9.5px] font-bold uppercase">
                              {rep.category.replace(/_/g, " ")}
                            </span>
                          </div>
                        </div>
                        <span className="text-[10px] font-semibold text-gray-400 shrink-0">
                          {new Date(rep.createdAt).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                          })}
                        </span>
                      </div>

                      <div>
                        <div className="text-xs font-extrabold text-[#062B1A]">
                          {rep.targetIdentifier}
                          {rep.targetPhone ? (
                            <span className="text-gray-500 font-semibold"> • {rep.targetPhone}</span>
                          ) : null}
                        </div>
                        {rep.listingReference && (
                          <div className="text-[10.5px] font-semibold text-gray-500 mt-0.5">
                            Listing Ref: {rep.listingReference}
                          </div>
                        )}
                      </div>

                      <p className="text-xs text-gray-700 leading-relaxed bg-[#F7FAF6] p-3 rounded-2xl border border-[#E6EFE4]">
                        {rep.description}
                      </p>

                      {rep.evidenceImage && (
                        <a
                          href={rep.evidenceImage}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-3 p-2 rounded-2xl bg-[#F7FAF6] border border-[#DCE8D8] text-xs font-bold text-[#0C4E33]"
                        >
                          <img
                            src={rep.evidenceImage}
                            alt="Evidence"
                            className="w-12 h-12 rounded-xl object-cover shrink-0"
                          />
                          <span className="flex-1 truncate">Inspect Evidence Screenshot</span>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0 mr-1" />
                        </a>
                      )}

                      <input
                        type="text"
                        value={noteByReportId[rep.id] ?? rep.adminNotes ?? ""}
                        onChange={(e) =>
                          setNoteByReportId((prev) => ({ ...prev, [rep.id]: e.target.value }))
                        }
                        placeholder="Add review note or action taken..."
                        className="w-full px-3.5 py-2.5 rounded-2xl bg-[#F7FAF6] border border-[#DCE8D8] text-xs font-medium text-[#062B1A] placeholder:text-gray-400 focus:outline-none focus:border-[#0C4E33] focus:bg-white transition-colors"
                      />

                      <div className="grid grid-cols-3 gap-2">
                        <button
                          type="button"
                          disabled={busyReportId === rep.id}
                          onClick={() => onReportAction(rep.id, "UNDER_REVIEW")}
                          className="py-2.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-extrabold active:scale-95 disabled:opacity-50"
                        >
                          Review
                        </button>
                        <button
                          type="button"
                          disabled={busyReportId === rep.id}
                          onClick={() => onReportAction(rep.id, "BLOCKED_ACTION_TAKEN")}
                          className="py-2.5 rounded-full bg-rose-600 text-white text-[11px] font-extrabold shadow-xs active:scale-95 disabled:opacity-50"
                        >
                          Block
                        </button>
                        <button
                          type="button"
                          disabled={busyReportId === rep.id}
                          onClick={() => onReportAction(rep.id, "DISMISSED")}
                          className="py-2.5 rounded-full bg-gray-100 text-gray-700 text-[11px] font-extrabold active:scale-95 disabled:opacity-50"
                        >
                          Dismiss
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB 2: SPOTLIGHT ADS ==================== */}
        {activeTab === "ADS" && (
          <div className="space-y-3.5">
            {/* Live Slot Settings Summary Card */}
            <div className="overflow-hidden rounded-[26px] bg-gradient-to-br from-[#ECF7EA] via-[#F5FBF4] to-white border border-[#D4E7D1] shadow-[0_8px_24px_-14px_rgba(6,43,26,0.12)]">
              <div className="p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-xl bg-[#062B1A] text-[#B5F456] flex items-center justify-center">
                      <Sparkles className="w-4 h-4" />
                    </span>
                    <div>
                      <h2 className="font-display font-black text-sm text-[#062B1A] leading-tight">
                        Hero Slot Pricing
                      </h2>
                      <p className="text-[10.5px] font-medium text-gray-500">
                        Live across Home &amp; Seller Ads
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setConfigDrawerOpen((v) => !v)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-extrabold transition-all active:scale-95 ${
                      configDrawerOpen
                        ? "bg-gray-200 text-gray-700"
                        : "bg-[#062B1A] text-[#B5F456]"
                    }`}
                  >
                    {configDrawerOpen ? (
                      <>
                        <X className="w-3.5 h-3.5" />
                        <span>Close</span>
                      </>
                    ) : (
                      <>
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </>
                    )}
                  </button>
                </div>

                {/* 3 Crisp Stat Pills */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-2xl bg-white/90 border border-[#DCE8D8] px-3 py-2.5 text-center">
                    <div className="text-[9.5px] font-black uppercase tracking-wider text-gray-400">
                      Max / Day
                    </div>
                    <div className="font-display font-black text-base text-[#062B1A] mt-0.5 tabular-nums">
                      {adConfig?.maxDailyAds ?? adMaxDaily}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-white/90 border border-[#DCE8D8] px-3 py-2.5 text-center">
                    <div className="text-[9.5px] font-black uppercase tracking-wider text-gray-400">
                      Rate / Day
                    </div>
                    <div className="font-display font-black text-base text-[#0C4E33] mt-0.5 tabular-nums">
                      {adConfig
                        ? formatMinorCurrency(adConfig.pricePerDayMinor, adConfig.currency)
                        : `₹${adPriceRupees}`}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-white/90 border border-[#DCE8D8] px-3 py-2.5 text-center">
                    <div className="text-[9.5px] font-black uppercase tracking-wider text-gray-400">
                      Rotation
                    </div>
                    <div className="font-display font-black text-base text-[#062B1A] mt-0.5 tabular-nums">
                      {adConfig?.rotationIntervalSec ?? adRotationSec}s
                    </div>
                  </div>
                </div>
              </div>

              {configDrawerOpen && (
                <form
                  onSubmit={onSaveAdConfig}
                  className="px-4 pb-4 pt-3 bg-white border-t border-[#E2EBE0] space-y-3"
                >
                  <div className="grid grid-cols-2 gap-2.5">
                    <label className="space-y-1">
                      <span className="text-[10.5px] font-extrabold text-[#062B1A]">
                        Daily Ad Limit
                      </span>
                      <input
                        type="number"
                        min={1}
                        max={50}
                        value={adMaxDaily}
                        onChange={(e) => setAdMaxDaily(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-2xl border border-[#DCE8D8] bg-[#F7FAF6] text-xs font-black text-[#062B1A] focus:outline-none focus:border-[#0C4E33]"
                        required
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[10.5px] font-extrabold text-[#062B1A]">
                        Price / Day (₹)
                      </span>
                      <input
                        type="number"
                        min={1}
                        step="0.01"
                        value={adPriceRupees}
                        onChange={(e) => setAdPriceRupees(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-2xl border border-[#DCE8D8] bg-[#F7FAF6] text-xs font-black text-[#062B1A] focus:outline-none focus:border-[#0C4E33]"
                        required
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[10.5px] font-extrabold text-[#062B1A]">Tax (%)</span>
                      <input
                        type="number"
                        min={0}
                        max={50}
                        step="0.1"
                        value={adTaxPct}
                        onChange={(e) => setAdTaxPct(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-2xl border border-[#DCE8D8] bg-[#F7FAF6] text-xs font-bold text-[#062B1A]"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[10.5px] font-extrabold text-[#062B1A]">
                        Rotation (sec)
                      </span>
                      <input
                        type="number"
                        min={2}
                        max={30}
                        value={adRotationSec}
                        onChange={(e) => setAdRotationSec(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-2xl border border-[#DCE8D8] bg-[#F7FAF6] text-xs font-bold text-[#062B1A]"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[10.5px] font-extrabold text-[#062B1A]">Min Days</span>
                      <input
                        type="number"
                        min={1}
                        max={90}
                        value={adMinDays}
                        onChange={(e) => setAdMinDays(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-2xl border border-[#DCE8D8] bg-[#F7FAF6] text-xs font-bold text-[#062B1A]"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[10.5px] font-extrabold text-[#062B1A]">Max Days</span>
                      <input
                        type="number"
                        min={1}
                        max={90}
                        value={adMaxDays}
                        onChange={(e) => setAdMaxDays(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-2xl border border-[#DCE8D8] bg-[#F7FAF6] text-xs font-bold text-[#062B1A]"
                      />
                    </label>
                  </div>

                  {/* Native-Style Toggle Row */}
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
                    className="w-full py-3 rounded-full bg-[#062B1A] text-[#B5F456] font-display font-black text-xs flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.99] disabled:opacity-60"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{savingAdConfig ? "Saving Changes..." : "Save Spotlight Settings"}</span>
                  </button>
                </form>
              )}
            </div>

            {/* Booked Ads Feed */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between px-0.5">
                <h3 className="font-display font-black text-[15px] text-[#062B1A]">
                  Booked Campaigns
                </h3>
                <span className="text-[11px] font-bold text-gray-500">{ads.length} total</span>
              </div>

              {ads.length === 0 ? (
                <div className="bg-white rounded-[26px] border border-[#E2EBE0] p-7 text-center shadow-[0_8px_28px_-16px_rgba(6,43,26,0.12)]">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#EBF7EC] to-[#D9F2DC] text-[#0C4E33] flex items-center justify-center mx-auto">
                    <Megaphone className="w-7 h-7" />
                  </div>
                  <h4 className="font-display font-black text-sm text-[#062B1A] mt-3">
                    No Spotlight Ads yet
                  </h4>
                  <p className="text-xs text-gray-500 mt-1 max-w-[230px] mx-auto leading-relaxed">
                    Seller hero banner campaigns will show up here for approval and tracking.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {ads.map((ad) => (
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
                        <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-[#062B1A]/85 backdrop-blur-md text-[#B5F456] text-[9.5px] font-black uppercase tracking-wider">
                          {ad.status.replace(/_/g, " ")}
                        </span>
                        <span className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full bg-white/95 text-[#062B1A] text-[10.5px] font-black shadow-xs">
                          {formatMinorCurrency(ad.totalAmountMinor, ad.currency)}
                        </span>
                        <div className="absolute bottom-2.5 left-3 right-3 text-white">
                          <div className="font-display font-black text-sm leading-tight truncate">
                            {ad.headline}
                          </div>
                          <div className="text-[10.5px] text-white/80 font-medium truncate">
                            {ad.sellerBusinessName} • {ad.startDate} → {ad.endDate} ({ad.totalDays}d)
                          </div>
                        </div>
                      </div>

                      <div className="p-3.5 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-3 text-[11px] font-bold text-gray-500">
                          <span className="inline-flex items-center gap-1">
                            <Eye className="w-3.5 h-3.5 text-gray-400" /> {ad.impressionsCount}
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
                              onClick={() => onAdStatus(ad.adUuid, "ACTIVE")}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-600 text-white font-extrabold text-[11px] active:scale-95 disabled:opacity-50"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Approve</span>
                            </button>
                          )}
                          {ad.status === "ACTIVE" && (
                            <button
                              type="button"
                              disabled={busyAdUuid === ad.adUuid}
                              onClick={() => onAdStatus(ad.adUuid, "PAUSED")}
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
                                onClick={() => onAdStatus(ad.adUuid, "REJECTED")}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-rose-50 border border-rose-200 text-rose-600 font-extrabold text-[11px] active:scale-95 disabled:opacity-50"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                <span>Reject</span>
                              </button>
                            )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== TAB 3: DELIVERY FLEET ==================== */}
        {activeTab === "DELIVERY" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between px-0.5">
              <div>
                <h2 className="font-display font-black text-[15px] text-[#062B1A]">
                  Delivery Fleet
                </h2>
                <p className="text-[11px] font-medium text-gray-500">
                  Verify trusted couriers or suspend partners
                </p>
              </div>
              <Link
                href="/delivery"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-[#DCE8D8] text-[11px] font-extrabold text-[#0C4E33]"
              >
                <span>Directory</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>

            {partners.length === 0 ? (
              <div className="bg-white rounded-[26px] border border-[#E2EBE0] p-7 text-center shadow-[0_8px_28px_-16px_rgba(6,43,26,0.12)]">
                <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
                  <Truck className="w-7 h-7" />
                </div>
                <h3 className="font-display font-black text-sm text-[#062B1A] mt-3">
                  No delivery partners yet
                </h3>
                <p className="text-xs text-gray-500 mt-1 max-w-[230px] mx-auto leading-relaxed">
                  Registered pet transport providers will appear here for badge verification.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {partners.map((p) => (
                  <div
                    key={p.partnerUuid}
                    className="bg-white rounded-[24px] border border-[#E2EBE0] p-4 space-y-3 shadow-[0_8px_24px_-14px_rgba(6,43,26,0.14)]"
                  >
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-2xl bg-[#EEF7EC] text-[#0C4E33] flex items-center justify-center shrink-0">
                          <Truck className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-display font-black text-sm text-[#062B1A] truncate">
                              {p.partnerName}
                            </span>
                            {p.isVerified && (
                              <BadgeCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                            )}
                          </div>
                          <div className="text-[11px] font-semibold text-gray-500 mt-0.5">
                            {p.vehicleType} •{" "}
                            <span className="text-[#0C4E33] font-bold">
                              {p.contactClicksCount} leads
                            </span>
                          </div>
                        </div>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[9.5px] font-black uppercase shrink-0 ${
                          p.status === "ACTIVE"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-rose-50 text-rose-600 border border-rose-200"
                        }`}
                      >
                        {p.status}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F5F9F4] text-[11px] font-semibold text-gray-600">
                        <MapPin className="w-3 h-3 text-[#0C4E33]" />
                        {p.baseCity}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F5F9F4] text-[11px] font-semibold text-gray-600">
                        <Phone className="w-3 h-3 text-[#0C4E33]" />
                        {p.contactPhone}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-0.5">
                      <button
                        type="button"
                        disabled={busyPartnerUuid === p.partnerUuid}
                        onClick={() => onTogglePartnerVerify(p)}
                        className={`py-2.5 rounded-full text-[11px] font-extrabold active:scale-95 disabled:opacity-50 ${
                          p.isVerified
                            ? "bg-gray-100 text-gray-700"
                            : "bg-[#062B1A] text-[#B5F456]"
                        }`}
                      >
                        {p.isVerified ? "Remove Badge" : "Mark Verified"}
                      </button>
                      <button
                        type="button"
                        disabled={busyPartnerUuid === p.partnerUuid}
                        onClick={() => onTogglePartnerStatus(p)}
                        className={`py-2.5 rounded-full text-[11px] font-extrabold active:scale-95 disabled:opacity-50 ${
                          p.status === "ACTIVE"
                            ? "bg-rose-50 border border-rose-200 text-rose-600"
                            : "bg-emerald-50 border border-emerald-200 text-emerald-700"
                        }`}
                      >
                        {p.status === "ACTIVE" ? "Suspend" : "Activate"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB 4: PLANS & RATES ==================== */}
        {activeTab === "MONETIZATION" && (
          <div className="space-y-3">
            {/* Pay-Per-Day Feature Card */}
            <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-r from-[#062B1A] to-[#0E5132] p-4 text-white flex items-center justify-between gap-3 shadow-[0_12px_28px_-14px_rgba(6,43,26,0.55)]">
              <div className="pointer-events-none absolute -right-6 -top-6 w-28 h-28 rounded-full bg-[#B5F456]/20 blur-2xl" />
              <div className="relative">
                <div className="text-[9.5px] font-black uppercase tracking-[0.12em] text-[#B5F456]">
                  Pay-Per-Day Rate
                </div>
                <div className="font-display font-black text-xl text-white mt-0.5 tabular-nums">
                  {activeDailyPrice
                    ? `${formatMinorCurrency(
                        activeDailyPrice.priceAmountMinor,
                        activeDailyPrice.currency
                      )} / day`
                    : "Not set"}
                </div>
              </div>
              <Link
                href="/admin/monetization"
                className="relative inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#B5F456] text-[#041E13] font-display font-black text-xs shrink-0 active:scale-95 transition-transform"
              >
                <span>Edit</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {plans.length === 0 ? (
              <div className="bg-white rounded-[26px] border border-[#E2EBE0] p-7 text-center shadow-[0_8px_28px_-16px_rgba(6,43,26,0.12)]">
                <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center mx-auto">
                  <AlertTriangle className="w-7 h-7" />
                </div>
                <h3 className="font-display font-black text-sm text-[#062B1A] mt-3">
                  No plans configured
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Set up seller subscription tiers in the Monetization Console.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {plans.map((plan) => (
                  <div
                    key={plan.id}
                    className="relative overflow-hidden bg-white rounded-[22px] border border-[#E2EBE0] p-4 pl-5 flex items-center justify-between gap-3 shadow-[0_8px_24px_-14px_rgba(6,43,26,0.12)]"
                  >
                    <div
                      className={`absolute left-0 top-0 bottom-0 w-1.5 ${
                        plan.status === "ACTIVE" ? "bg-[#0C4E33]" : "bg-amber-400"
                      }`}
                    />
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-display font-black text-sm text-[#062B1A] truncate">
                          {plan.name}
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
                      </div>
                      <div className="text-[11px] font-semibold text-gray-500">
                        {plan.entitlementType === "UNLIMITED"
                          ? "Unlimited listing-days"
                          : `${plan.listingDayAllowance ?? 0} listing-days / cycle`}{" "}
                        • v{plan.currentVersion}
                      </div>
                    </div>
                    <div className="font-display font-black text-lg text-[#0C4E33] shrink-0 tabular-nums">
                      {plan.priceAmountMinor != null
                        ? formatMinorCurrency(plan.priceAmountMinor, plan.currency)
                        : "TBD"}
                    </div>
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
