"use client";

import React, { useEffect, useMemo, useState } from "react";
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
  AlertTriangle
} from "lucide-react";
import { MobileAdminDashboard } from "@/components/admin/MobileAdminDashboard";
import {
  fetchAdminFraudReports,
  updateAdminFraudReportStatus,
  FraudReportDto
} from "@/lib/api/reports";
import {
  fetchAdminAdConfig,
  updateAdminAdConfig,
  fetchAdminAds,
  updateAdminAdStatus,
  AdSlotConfigDto,
  AdvertisementDto,
  AdStatus
} from "@/lib/api/ads";
import {
  fetchDeliveryPartners,
  adminVerifyDeliveryPartner,
  DeliveryPartnerDto
} from "@/lib/api/delivery";
import {
  fetchAdminPlans,
  fetchAdminDailyPrices,
  formatMinorCurrency,
  AdminPlanDto,
  DailyListingPriceDto
} from "@/lib/api/monetization";
import { extractApiErrorMessage } from "@/lib/api/auth";
import { useAuthStore } from "@/stores/authStore";
import toast from "react-hot-toast";

type AdminTab = "REPORTS" | "ADS" | "DELIVERY" | "MONETIZATION";

export function AdminDashboardView() {
  const { user, logout } = useAuthStore();
  const [activeTab, setActiveTab] = useState<AdminTab>("REPORTS");
  const [loading, setLoading] = useState(true);

  // Live Admin Datasets
  const [reports, setReports] = useState<FraudReportDto[]>([]);
  const [adConfig, setAdConfig] = useState<AdSlotConfigDto | null>(null);
  const [ads, setAds] = useState<AdvertisementDto[]>([]);
  const [partners, setPartners] = useState<DeliveryPartnerDto[]>([]);
  const [plans, setPlans] = useState<AdminPlanDto[]>([]);
  const [dailyPrices, setDailyPrices] = useState<DailyListingPriceDto[]>([]);

  // Report note inputs & busy IDs
  const [noteByReportId, setNoteByReportId] = useState<Record<number, string>>({});
  const [busyReportId, setBusyReportId] = useState<number | null>(null);
  const [busyAdUuid, setBusyAdUuid] = useState<string | null>(null);
  const [busyPartnerUuid, setBusyPartnerUuid] = useState<string | null>(null);

  // Spotlight Ads Dynamic Config Form
  const [adMaxDaily, setAdMaxDaily] = useState("5");
  const [adPriceRupees, setAdPriceRupees] = useState("299");
  const [adTaxPct, setAdTaxPct] = useState("0");
  const [adMinDays, setAdMinDays] = useState("1");
  const [adMaxDays, setAdMaxDays] = useState("30");
  const [adRotationSec, setAdRotationSec] = useState("5");
  const [adRequireApproval, setAdRequireApproval] = useState(false);
  const [savingAdConfig, setSavingAdConfig] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [r, cfg, adList, pList, pl, dp] = await Promise.all([
        fetchAdminFraudReports().catch(() => []),
        fetchAdminAdConfig().catch(() => null),
        fetchAdminAds().catch(() => []),
        fetchDeliveryPartners().catch(() => []),
        fetchAdminPlans().catch(() => []),
        fetchAdminDailyPrices().catch(() => []),
      ]);
      setReports(r);
      setAds(adList);
      setPartners(pList);
      setPlans(pl);
      setDailyPrices(dp);
      if (cfg) {
        setAdConfig(cfg);
        setAdMaxDaily(String(cfg.maxDailyAds));
        setAdPriceRupees(String(cfg.pricePerDayMinor / 100));
        setAdTaxPct(String(cfg.taxRateBps / 100));
        setAdMinDays(String(cfg.minBookingDays));
        setAdMaxDays(String(cfg.maxBookingDays));
        setAdRotationSec(String(cfg.rotationIntervalSec));
        setAdRequireApproval(Boolean(cfg.requireAdminApproval));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const openReportsCount = useMemo(
    () => reports.filter((r) => r.status === "OPEN" || r.status === "UNDER_REVIEW").length,
    [reports]
  );
  const activeAdsCount = useMemo(
    () => ads.filter((a) => a.status === "ACTIVE" || a.status === "SCHEDULED").length,
    [ads]
  );
  const verifiedPartnersCount = useMemo(
    () => partners.filter((p) => p.isVerified).length,
    [partners]
  );
  const activePlansCount = useMemo(
    () => plans.filter((p) => p.status === "ACTIVE").length,
    [plans]
  );

  const handleLogout = () => {
    logout();
    toast.success("Signed out of Admin Console.");
    window.location.href = "/";
  };

  const handleReportAction = async (
    reportId: number,
    status: "UNDER_REVIEW" | "BLOCKED_ACTION_TAKEN" | "DISMISSED"
  ) => {
    setBusyReportId(reportId);
    try {
      const updated = await updateAdminFraudReportStatus(
        reportId,
        status,
        noteByReportId[reportId]?.trim() || undefined
      );
      setReports((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      toast.success(`Report ${updated.reportCode} updated to ${status.replace(/_/g, " ")}.`);
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Could not update report status."));
    } finally {
      setBusyReportId(null);
    }
  };

  const handleSaveAdConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    const rupees = Number(adPriceRupees);
    const maxDaily = Number(adMaxDaily);
    if (Number.isNaN(rupees) || rupees < 1) {
      toast.error("Enter a valid ad price per day (at least ₹1).");
      return;
    }
    if (Number.isNaN(maxDaily) || maxDaily < 1 || maxDaily > 50) {
      toast.error("Daily ad limit must be between 1 and 50.");
      return;
    }
    setSavingAdConfig(true);
    try {
      const updated = await updateAdminAdConfig({
        placementCode: "HERO_BANNER",
        maxDailyAds: maxDaily,
        pricePerDayMinor: Math.round(rupees * 100),
        currency: "INR",
        taxRateBps: Math.round((Number(adTaxPct) || 0) * 100),
        minBookingDays: Number(adMinDays) || 1,
        maxBookingDays: Number(adMaxDays) || 30,
        rotationIntervalSec: Number(adRotationSec) || 5,
        requireAdminApproval: adRequireApproval,
      });
      setAdConfig(updated);
      toast.success(
        `Spotlight Ads updated: max ${updated.maxDailyAds}/day @ ${formatMinorCurrency(
          updated.pricePerDayMinor,
          updated.currency
        )}/day`
      );
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Could not save Spotlight Ad settings."));
    } finally {
      setSavingAdConfig(false);
    }
  };

  const handleAdStatus = async (adUuid: string, status: AdStatus) => {
    setBusyAdUuid(adUuid);
    try {
      const updated = await updateAdminAdStatus(adUuid, status);
      setAds((prev) => prev.map((a) => (a.adUuid === updated.adUuid ? updated : a)));
      toast.success(`Ad updated to ${updated.status}.`);
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Could not update ad status."));
    } finally {
      setBusyAdUuid(null);
    }
  };

  const handleTogglePartnerVerify = async (partner: DeliveryPartnerDto) => {
    setBusyPartnerUuid(partner.partnerUuid);
    try {
      const updated = await adminVerifyDeliveryPartner(partner.partnerUuid, {
        isVerified: !partner.isVerified,
      });
      setPartners((prev) =>
        prev.map((p) => (p.partnerUuid === updated.partnerUuid ? updated : p))
      );
      toast.success(
        updated.isVerified
          ? `${updated.partnerName} marked Verified!`
          : `Verification removed for ${updated.partnerName}.`
      );
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Could not update partner verification."));
    } finally {
      setBusyPartnerUuid(null);
    }
  };

  const handleTogglePartnerStatus = async (partner: DeliveryPartnerDto) => {
    const nextStatus = partner.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
    setBusyPartnerUuid(partner.partnerUuid);
    try {
      const updated = await adminVerifyDeliveryPartner(partner.partnerUuid, {
        status: nextStatus,
      });
      setPartners((prev) =>
        prev.map((p) => (p.partnerUuid === updated.partnerUuid ? updated : p))
      );
      toast.success(`${updated.partnerName} is now ${updated.status}.`);
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Could not update partner status."));
    } finally {
      setBusyPartnerUuid(null);
    }
  };

  const activeDailyPrice = dailyPrices.find((d) => d.status === "ACTIVE") ?? dailyPrices[0] ?? null;
  const adminFirstName = (user?.fullName || "Admin").trim().split(/\s+/)[0];

  return (
    <div className="min-h-screen bg-[#F6F8F3] pb-28 md:pb-16">
      {/* ==================== MOBILE VIEW (REDESIGNED) ==================== */}
      <MobileAdminDashboard
        adminFirstName={adminFirstName}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        loading={loading}
        onRefresh={loadAll}
        onLogout={handleLogout}
        reports={reports}
        openReportsCount={openReportsCount}
        adConfig={adConfig}
        ads={ads}
        activeAdsCount={activeAdsCount}
        partners={partners}
        verifiedPartnersCount={verifiedPartnersCount}
        plans={plans}
        activePlansCount={activePlansCount}
        activeDailyPrice={activeDailyPrice}
        noteByReportId={noteByReportId}
        setNoteByReportId={setNoteByReportId}
        busyReportId={busyReportId}
        onReportAction={handleReportAction}
        adMaxDaily={adMaxDaily}
        setAdMaxDaily={setAdMaxDaily}
        adPriceRupees={adPriceRupees}
        setAdPriceRupees={setAdPriceRupees}
        adTaxPct={adTaxPct}
        setAdTaxPct={setAdTaxPct}
        adMinDays={adMinDays}
        setAdMinDays={setAdMinDays}
        adMaxDays={adMaxDays}
        setAdMaxDays={setAdMaxDays}
        adRotationSec={adRotationSec}
        setAdRotationSec={setAdRotationSec}
        adRequireApproval={adRequireApproval}
        setAdRequireApproval={setAdRequireApproval}
        savingAdConfig={savingAdConfig}
        onSaveAdConfig={handleSaveAdConfig}
        busyAdUuid={busyAdUuid}
        onAdStatus={handleAdStatus}
        busyPartnerUuid={busyPartnerUuid}
        onTogglePartnerVerify={handleTogglePartnerVerify}
        onTogglePartnerStatus={handleTogglePartnerStatus}
      />

      {/* ==================== DESKTOP VIEW (UNCHANGED) ==================== */}
      <div className="hidden md:block max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-7 space-y-6">
        {/* Executive Admin Hero Banner */}
        <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#062B1A] via-[#0B472E] to-[#126840] p-5 sm:p-7 text-white shadow-[0_18px_40px_-14px_rgba(6,43,26,0.5)] ring-1 ring-inset ring-white/15">
          <div className="absolute -top-16 -right-12 w-56 h-56 rounded-full bg-[#B5F456]/20 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-16 left-1/3 w-48 h-48 rounded-full bg-[#04A3E7]/15 blur-3xl pointer-events-none" />

          <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#B5F456]/20 border border-[#B5F456]/40 text-[10.5px] font-black uppercase tracking-wider text-[#B5F456]">
                <Crown className="w-3.5 h-3.5" />
                <span>Platform Admin Control Center</span>
              </div>
              <h1 className="font-display font-black text-2xl sm:text-3xl text-white tracking-tight">
                Welcome, {user?.fullName || "Petora Admin"}
              </h1>
              <p className="text-xs sm:text-sm text-white/80 font-medium">
                Manage fraud reports, dynamic Spotlight Ad limits &amp; pricing, delivery partner verification, and subscription plans from one place.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={loadAll}
                disabled={loading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/12 hover:bg-white/20 border border-white/15 text-xs font-extrabold text-white cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
                <span>Refresh</span>
              </button>
              <Link
                href="/admin/monetization"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#B5F456] hover:bg-[#c5fa72] text-[#062B1A] font-display font-black text-xs shadow-sm"
              >
                <Settings2 className="w-3.5 h-3.5" />
                <span>Monetization Console</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-300/30 text-rose-100 text-xs font-extrabold cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>

        {/* 4 Live Admin KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => setActiveTab("REPORTS")}
            className={`text-left bg-white rounded-[22px] border p-4 shadow-2xs transition-all cursor-pointer ${
              activeTab === "REPORTS" ? "border-2 border-rose-400" : "border-[#DCE8D8]"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] font-black uppercase tracking-wider text-gray-400">
                Fraud Reports
              </span>
              <span className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                <ShieldAlert className="w-4 h-4" />
              </span>
            </div>
            <div className="font-display font-black text-2xl sm:text-3xl text-[#062B1A] mt-1 tabular-nums">
              {openReportsCount}
            </div>
            <div className="text-[11px] font-semibold text-gray-500 mt-0.5">
              Open • {reports.length} total
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("ADS")}
            className={`text-left bg-white rounded-[22px] border p-4 shadow-2xs transition-all cursor-pointer ${
              activeTab === "ADS" ? "border-2 border-[#0C4E33]" : "border-[#DCE8D8]"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] font-black uppercase tracking-wider text-gray-400">
                Spotlight Ads
              </span>
              <span className="w-8 h-8 rounded-xl bg-[#EEF7EC] text-[#0C4E33] flex items-center justify-center">
                <Megaphone className="w-4 h-4" />
              </span>
            </div>
            <div className="font-display font-black text-2xl sm:text-3xl text-[#062B1A] mt-1 tabular-nums">
              {activeAdsCount}
            </div>
            <div className="text-[11px] font-semibold text-gray-500 mt-0.5 truncate">
              {adConfig
                ? `${adConfig.maxDailyAds}/day • ${formatMinorCurrency(
                    adConfig.pricePerDayMinor,
                    adConfig.currency
                  )}/d`
                : `${ads.length} total`}
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("DELIVERY")}
            className={`text-left bg-white rounded-[22px] border p-4 shadow-2xs transition-all cursor-pointer ${
              activeTab === "DELIVERY" ? "border-2 border-[#0C4E33]" : "border-[#DCE8D8]"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] font-black uppercase tracking-wider text-gray-400">
                Delivery Partners
              </span>
              <span className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Truck className="w-4 h-4" />
              </span>
            </div>
            <div className="font-display font-black text-2xl sm:text-3xl text-[#062B1A] mt-1 tabular-nums">
              {partners.length}
            </div>
            <div className="text-[11px] font-semibold text-gray-500 mt-0.5">
              {verifiedPartnersCount} verified
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("MONETIZATION")}
            className={`text-left bg-white rounded-[22px] border p-4 shadow-2xs transition-all cursor-pointer ${
              activeTab === "MONETIZATION" ? "border-2 border-[#0C4E33]" : "border-[#DCE8D8]"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] font-black uppercase tracking-wider text-gray-400">
                Active Plans
              </span>
              <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <CreditCard className="w-4 h-4" />
              </span>
            </div>
            <div className="font-display font-black text-2xl sm:text-3xl text-[#062B1A] mt-1 tabular-nums">
              {activePlansCount}
            </div>
            <div className="text-[11px] font-semibold text-gray-500 mt-0.5 truncate">
              {activeDailyPrice
                ? `Daily: ${formatMinorCurrency(
                    activeDailyPrice.priceAmountMinor,
                    activeDailyPrice.currency
                  )}/d`
                : `${plans.length} configured`}
            </div>
          </button>
        </div>

        {/* Admin Navigation Tabs */}
        <div className="bg-white p-1.5 rounded-2xl border border-[#DCE8D8] flex items-center gap-1 overflow-x-auto scrollbar-none shadow-2xs">
          {(
            [
              { id: "REPORTS", label: `Fraud Reports (${reports.length})`, icon: ShieldAlert },
              { id: "ADS", label: `Spotlight Ads (${ads.length})`, icon: Megaphone },
              { id: "DELIVERY", label: `Delivery Partners (${partners.length})`, icon: Truck },
              { id: "MONETIZATION", label: `Plans & Pricing (${plans.length})`, icon: CreditCard },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`px-4 py-2.5 rounded-xl font-display font-black text-xs flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                  activeTab === t.id
                    ? "bg-[#062B1A] text-[#B5F456] shadow-xs"
                    : "text-gray-600 hover:text-[#062B1A]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: FRAUD & USER REPORTS MODERATION */}
        {activeTab === "REPORTS" && (
          <div className="bg-white rounded-[26px] border border-[#DCE8D8] p-5 space-y-4 shadow-2xs">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display font-black text-base text-[#062B1A]">
                  Fraud &amp; Abuse Reports Queue
                </h2>
                <p className="text-xs text-gray-500 font-medium">
                  Review user/seller fraud reports, inspect evidence screenshots, and record blocking actions.
                </p>
              </div>
            </div>

            {loading ? (
              <div className="h-32 rounded-2xl bg-[#F6FAF5] animate-pulse" />
            ) : reports.length === 0 ? (
              <div className="py-12 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
                <p className="text-sm font-extrabold text-[#062B1A]">No fraud reports submitted</p>
              </div>
            ) : (
              <div className="space-y-3">
                {reports.map((rep) => (
                  <div
                    key={rep.id}
                    className="p-4 rounded-2xl bg-[#FAFDF9] border border-[#E6EFE4] space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-xs font-black text-[#062B1A]">
                            {rep.reportCode}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[10px] font-black uppercase">
                            {rep.targetType}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-black uppercase">
                            {rep.category.replace(/_/g, " ")}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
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
                        <div className="text-xs font-extrabold text-[#062B1A]">
                          Target: {rep.targetIdentifier}
                          {rep.targetPhone ? ` • ${rep.targetPhone}` : ""}
                        </div>
                        {rep.listingReference && (
                          <div className="text-[11px] font-semibold text-gray-500">
                            Listing Ref: {rep.listingReference}
                          </div>
                        )}
                      </div>
                      <span className="text-[11px] font-semibold text-gray-400">
                        {new Date(rep.createdAt).toLocaleString("en-IN")}
                      </span>
                    </div>

                    <p className="text-xs text-gray-700 leading-relaxed bg-white p-3 rounded-xl border border-[#E6EFE4]">
                      {rep.description}
                    </p>

                    {rep.evidenceImage && (
                      <a
                        href={rep.evidenceImage}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 p-2 rounded-xl bg-white border border-[#DCE8D8] text-xs font-bold text-[#0C4E33]"
                      >
                        <img
                          src={rep.evidenceImage}
                          alt="Evidence"
                          className="w-14 h-14 rounded-lg object-cover"
                        />
                        <span>View Evidence Screenshot</span>
                      </a>
                    )}

                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-1">
                      <input
                        type="text"
                        value={noteByReportId[rep.id] ?? rep.adminNotes ?? ""}
                        onChange={(e) =>
                          setNoteByReportId((prev) => ({ ...prev, [rep.id]: e.target.value }))
                        }
                        placeholder="Add admin review note / action taken..."
                        className="flex-1 px-3 py-2 rounded-xl bg-white border border-[#DCE8D8] text-xs font-medium focus:outline-none focus:border-[#0C4E33]"
                      />
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          disabled={busyReportId === rep.id}
                          onClick={() => handleReportAction(rep.id, "UNDER_REVIEW")}
                          className="px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-[11px] font-extrabold cursor-pointer disabled:opacity-50"
                        >
                          Under Review
                        </button>
                        <button
                          type="button"
                          disabled={busyReportId === rep.id}
                          onClick={() => handleReportAction(rep.id, "BLOCKED_ACTION_TAKEN")}
                          className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-extrabold cursor-pointer disabled:opacity-50"
                        >
                          Block / Action Taken
                        </button>
                        <button
                          type="button"
                          disabled={busyReportId === rep.id}
                          onClick={() => handleReportAction(rep.id, "DISMISSED")}
                          className="px-3 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-[11px] font-extrabold cursor-pointer disabled:opacity-50"
                        >
                          Dismiss
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: SPOTLIGHT ADS DYNAMIC CONFIG & MODERATION */}
        {activeTab === "ADS" && (
          <div className="space-y-5">
            <form
              onSubmit={handleSaveAdConfig}
              className="bg-white rounded-[26px] border border-[#DCE8D8] p-5 space-y-4 shadow-2xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display font-black text-base text-[#062B1A]">
                    Spotlight Ads — Dynamic Limit &amp; Price
                  </h2>
                  <p className="text-xs text-gray-500 font-medium">
                    Updates apply immediately on `/seller/ads` and the Home Hero Ad slot.
                  </p>
                </div>
                {adConfig && (
                  <span className="px-3 py-1 rounded-full bg-[#EBF7F0] border border-[#CBE5D3] text-xs font-black text-[#0C4E33]">
                    Live: {adConfig.maxDailyAds} ads/day •{" "}
                    {formatMinorCurrency(adConfig.pricePerDayMinor, adConfig.currency)}/day
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                <label className="space-y-1 text-xs">
                  <span className="font-extrabold text-[#062B1A]">Daily Ad Limit</span>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={adMaxDaily}
                    onChange={(e) => setAdMaxDaily(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#DCE8D8] bg-[#FAFDF9] font-black text-[#062B1A]"
                    required
                  />
                </label>

                <label className="space-y-1 text-xs">
                  <span className="font-extrabold text-[#062B1A]">Price / Day (₹)</span>
                  <input
                    type="number"
                    min={1}
                    step="0.01"
                    value={adPriceRupees}
                    onChange={(e) => setAdPriceRupees(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#DCE8D8] bg-[#FAFDF9] font-black text-[#062B1A]"
                    required
                  />
                </label>

                <label className="space-y-1 text-xs">
                  <span className="font-extrabold text-[#062B1A]">Tax (%)</span>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    step="0.1"
                    value={adTaxPct}
                    onChange={(e) => setAdTaxPct(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#DCE8D8] bg-[#FAFDF9] font-bold"
                  />
                </label>

                <label className="space-y-1 text-xs">
                  <span className="font-extrabold text-[#062B1A]">Rotation (sec)</span>
                  <input
                    type="number"
                    min={2}
                    max={30}
                    value={adRotationSec}
                    onChange={(e) => setAdRotationSec(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#DCE8D8] bg-[#FAFDF9] font-bold"
                  />
                </label>

                <label className="space-y-1 text-xs">
                  <span className="font-extrabold text-[#062B1A]">Min Days</span>
                  <input
                    type="number"
                    min={1}
                    max={90}
                    value={adMinDays}
                    onChange={(e) => setAdMinDays(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#DCE8D8] bg-[#FAFDF9] font-bold"
                  />
                </label>

                <label className="space-y-1 text-xs">
                  <span className="font-extrabold text-[#062B1A]">Max Days</span>
                  <input
                    type="number"
                    min={1}
                    max={90}
                    value={adMaxDays}
                    onChange={(e) => setAdMaxDays(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#DCE8D8] bg-[#FAFDF9] font-bold"
                  />
                </label>

                <label className="col-span-2 flex items-center gap-2.5 pt-4 text-xs font-extrabold text-[#062B1A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={adRequireApproval}
                    onChange={(e) => setAdRequireApproval(e.target.checked)}
                    className="w-4 h-4 accent-[#062B1A]"
                  />
                  <span>Require Admin Approval before going live</span>
                </label>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={savingAdConfig}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#062B1A] text-[#B5F456] font-display font-black text-xs shadow-xs disabled:opacity-60 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{savingAdConfig ? "Saving..." : "Save Spotlight Settings"}</span>
                </button>
              </div>
            </form>

            {/* Booked Ads Moderation */}
            <div className="bg-white rounded-[26px] border border-[#DCE8D8] p-5 space-y-3 shadow-2xs">
              <h3 className="font-display font-black text-sm text-[#062B1A]">
                All Booked Spotlight Ads ({ads.length})
              </h3>
              {ads.length === 0 ? (
                <p className="text-xs text-gray-500 py-6 text-center">No ads booked yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {ads.map((ad) => (
                    <div
                      key={ad.adUuid}
                      className="p-3.5 rounded-2xl bg-[#FAFDF9] border border-[#E6EFE4] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={ad.imageUrl}
                          alt={ad.headline}
                          className="w-16 h-12 rounded-xl object-cover border border-[#DCE8D8] shrink-0"
                        />
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-display font-black text-[#062B1A] truncate">
                              {ad.headline}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-[#EBF7F0] text-[#0C4E33] text-[10px] font-black uppercase">
                              {ad.status.replace(/_/g, " ")}
                            </span>
                          </div>
                          <div className="text-[11px] text-gray-500 font-semibold">
                            {ad.sellerBusinessName} • {ad.startDate} → {ad.endDate} ({ad.totalDays}d) •{" "}
                            <strong className="text-[#062B1A]">
                              {formatMinorCurrency(ad.totalAmountMinor, ad.currency)}
                            </strong>
                          </div>
                          <div className="flex items-center gap-3 text-[10.5px] font-bold text-gray-500">
                            <span className="inline-flex items-center gap-1">
                              <Eye className="w-3 h-3" /> {ad.impressionsCount} views
                            </span>
                            <span className="inline-flex items-center gap-1 text-[#0C4E33]">
                              <MousePointerClick className="w-3 h-3" /> {ad.clicksCount} clicks
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {(ad.status === "PENDING_APPROVAL" || ad.status === "PAUSED") && (
                          <button
                            type="button"
                            disabled={busyAdUuid === ad.adUuid}
                            onClick={() => handleAdStatus(ad.adUuid, "ACTIVE")}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-extrabold text-[11px] cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Approve</span>
                          </button>
                        )}
                        {ad.status === "ACTIVE" && (
                          <button
                            type="button"
                            disabled={busyAdUuid === ad.adUuid}
                            onClick={() => handleAdStatus(ad.adUuid, "PAUSED")}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 font-extrabold text-[11px] cursor-pointer"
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
                              onClick={() => handleAdStatus(ad.adUuid, "REJECTED")}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 font-extrabold text-[11px] cursor-pointer"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Reject</span>
                            </button>
                          )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: DELIVERY PARTNERS VERIFICATION */}
        {activeTab === "DELIVERY" && (
          <div className="bg-white rounded-[26px] border border-[#DCE8D8] p-5 space-y-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display font-black text-base text-[#062B1A]">
                  Delivery Partners Directory
                </h2>
                <p className="text-xs text-gray-500 font-medium">
                  Grant the Verified badge to trusted couriers or suspend non-compliant partners.
                </p>
              </div>
              <Link
                href="/delivery"
                className="inline-flex items-center gap-1 text-xs font-extrabold text-[#0C4E33] hover:underline"
              >
                <span>Open Public Directory</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>

            {partners.length === 0 ? (
              <p className="text-xs text-gray-500 py-8 text-center">
                No delivery partners registered yet.
              </p>
            ) : (
              <div className="space-y-2.5">
                {partners.map((p) => (
                  <div
                    key={p.partnerUuid}
                    className="p-3.5 rounded-2xl bg-[#FAFDF9] border border-[#E6EFE4] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-display font-black text-sm text-[#062B1A]">
                          {p.partnerName}
                        </span>
                        {p.isVerified && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-black">
                            <BadgeCheck className="w-3 h-3" /> Verified
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 text-[10px] font-black uppercase">
                          {p.status}
                        </span>
                      </div>
                      <div className="text-[11px] text-gray-500 font-semibold">
                        {p.vehicleType} • {p.baseCity} • {p.contactPhone} • {p.contactClicksCount}{" "}
                        leads
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        disabled={busyPartnerUuid === p.partnerUuid}
                        onClick={() => handleTogglePartnerVerify(p)}
                        className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold cursor-pointer disabled:opacity-50 ${
                          p.isVerified
                            ? "bg-gray-100 text-gray-700"
                            : "bg-[#062B1A] text-[#B5F456]"
                        }`}
                      >
                        {p.isVerified ? "Unverify" : "Mark Verified"}
                      </button>
                      <button
                        type="button"
                        disabled={busyPartnerUuid === p.partnerUuid}
                        onClick={() => handleTogglePartnerStatus(p)}
                        className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold cursor-pointer disabled:opacity-50 ${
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

        {/* TAB 4: SUBSCRIPTION PLANS & MONETIZATION OVERVIEW */}
        {activeTab === "MONETIZATION" && (
          <div className="bg-white rounded-[26px] border border-[#DCE8D8] p-5 space-y-4 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display font-black text-base text-[#062B1A]">
                  Subscription Plans &amp; Pay-Per-Day Pricing
                </h2>
                <p className="text-xs text-gray-500 font-medium">
                  Live overview from PostgreSQL. Open the full editor to update plan versions or audit logs.
                </p>
              </div>
              <Link
                href="/admin/monetization"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#062B1A] text-[#B5F456] font-display font-black text-xs shadow-xs"
              >
                <Settings2 className="w-3.5 h-3.5" />
                <span>Edit Plans &amp; Daily Rates →</span>
              </Link>
            </div>

            {plans.length === 0 ? (
              <div className="py-8 text-center space-y-2">
                <AlertTriangle className="w-7 h-7 text-amber-500 mx-auto" />
                <p className="text-xs font-bold text-gray-500">No subscription plans configured yet.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {plans.map((plan) => (
                  <div
                    key={plan.id}
                    className="p-4 rounded-2xl bg-[#FAFDF9] border border-[#DCE8D8] space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display font-black text-sm text-[#062B1A]">
                        {plan.name}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                          plan.status === "ACTIVE"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}
                      >
                        {plan.status}
                      </span>
                    </div>
                    <div className="font-display font-black text-xl text-[#0C4E33]">
                      {plan.priceAmountMinor != null
                        ? formatMinorCurrency(plan.priceAmountMinor, plan.currency)
                        : "Price TBD"}
                    </div>
                    <div className="text-[11px] font-semibold text-gray-500">
                      {plan.entitlementType === "UNLIMITED"
                        ? "Unlimited listing-days"
                        : `${plan.listingDayAllowance ?? 0} listing-days / cycle`}{" "}
                      • v{plan.currentVersion}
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
