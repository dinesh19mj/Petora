"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Settings2,
  IndianRupee,
  FileClock,
  Save,
  Plus,
  CheckCircle2,
  Infinity as InfinityIcon,
  Megaphone,
  Eye,
  MousePointerClick,
  UserCheck,
  XCircle
} from "lucide-react";
import { MobileAdminMonetization, MonetizationTab } from "@/components/admin/MobileAdminMonetization";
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
  fetchAdminPlans,
  patchAdminPlan,
  fetchAdminDailyPrices,
  createAdminDailyPrice,
  fetchMonetizationAuditLogs,
  fetchAdminSellerSubscriptions,
  approveAdminSellerSubscription,
  rejectAdminSellerSubscription,
  formatMinorCurrency,
  AdminPlanDto,
  DailyListingPriceDto,
  AuditLogDto,
  PlanStatus,
  AdminSellerSubscriptionDto
} from "@/lib/api/monetization";
import { extractApiErrorMessage } from "@/lib/api/auth";
import toast from "react-hot-toast";

export default function AdminMonetizationPage() {
  const [tab, setTab] = useState<MonetizationTab>("APPROVALS");
  const [plans, setPlans] = useState<AdminPlanDto[]>([]);
  const [dailyPrices, setDailyPrices] = useState<DailyListingPriceDto[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogDto[]>([]);
  const [sellerSubs, setSellerSubs] = useState<AdminSellerSubscriptionDto[]>([]);
  const [noteBySubId, setNoteBySubId] = useState<Record<number, string>>({});
  const [busySubId, setBusySubId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<number | null>(null);

  // Hero Ads dynamic config + moderation state
  const [adConfig, setAdConfig] = useState<AdSlotConfigDto | null>(null);
  const [adminAds, setAdminAds] = useState<AdvertisementDto[]>([]);
  const [adMaxDaily, setAdMaxDaily] = useState("5");
  const [adPriceRupees, setAdPriceRupees] = useState("299");
  const [adTaxPct, setAdTaxPct] = useState("0");
  const [adMinDays, setAdMinDays] = useState("1");
  const [adMaxDays, setAdMaxDays] = useState("30");
  const [adSellerCap, setAdSellerCap] = useState("1");
  const [adRotationSec, setAdRotationSec] = useState("5");
  const [adRequireApproval, setAdRequireApproval] = useState(false);
  const [savingAdConfig, setSavingAdConfig] = useState(false);
  const [busyAdUuid, setBusyAdUuid] = useState<string | null>(null);

  // New daily price form
  const [newDailyRupees, setNewDailyRupees] = useState("2");
  const [newMinDays, setNewMinDays] = useState("1");
  const [newMaxDays, setNewMaxDays] = useState("90");
  const [newTaxPct, setNewTaxPct] = useState("0");
  const [newReason, setNewReason] = useState("");
  const [creatingDaily, setCreatingDaily] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [p, d, a, cfg, adsList, subsList] = await Promise.all([
        fetchAdminPlans(),
        fetchAdminDailyPrices(),
        fetchMonetizationAuditLogs(),
        fetchAdminAdConfig().catch(() => null),
        fetchAdminAds().catch(() => []),
        fetchAdminSellerSubscriptions().catch(() => []),
      ]);
      setPlans(p);
      setDailyPrices(d);
      setAuditLogs(a);
      setAdminAds(adsList);
      setSellerSubs(subsList);
      if (cfg) {
        setAdConfig(cfg);
        setAdMaxDaily(String(cfg.maxDailyAds));
        setAdPriceRupees(String(cfg.pricePerDayMinor / 100));
        setAdTaxPct(String(cfg.taxRateBps / 100));
        setAdMinDays(String(cfg.minBookingDays));
        setAdMaxDays(String(cfg.maxBookingDays));
        setAdSellerCap(String(cfg.maxAdsPerSellerPerDay));
        setAdRotationSec(String(cfg.rotationIntervalSec));
        setAdRequireApproval(Boolean(cfg.requireAdminApproval));
      }
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Platform Administrator access required."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const updateLocalPlan = (id: number, patch: Partial<AdminPlanDto>) => {
    setPlans((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const handleSavePlan = async (plan: AdminPlanDto) => {
    setSavingId(plan.id);
    try {
      const updated = await patchAdminPlan(plan.id, {
        name: plan.name,
        description: plan.description,
        status: plan.status,
        priceAmountMinor: plan.priceAmountMinor,
        entitlementType: plan.entitlementType,
        listingDayAllowance: plan.entitlementType === "UNLIMITED" ? null : plan.listingDayAllowance,
        maxActiveListings: plan.maxActiveListings,
        minListingDurationDays: plan.minListingDurationDays,
        maxListingDurationDays: plan.maxListingDurationDays,
        taxRateBps: plan.taxRateBps,
        rolloverPolicy: plan.rolloverPolicy,
        upgradePolicy: plan.upgradePolicy,
        reason: `Admin updated ${plan.code} configuration`,
      });
      setPlans((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      toast.success(`${updated.name} saved (v${updated.currentVersion})!`);
      fetchMonetizationAuditLogs().then(setAuditLogs).catch(() => {});
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Could not update plan."));
    } finally {
      setSavingId(null);
    }
  };

  const handleCreateDailyPrice = async (e: React.FormEvent) => {
    e.preventDefault();
    const rupees = Number(newDailyRupees);
    if (Number.isNaN(rupees) || rupees < 0) {
      toast.error("Enter a valid daily price in INR.");
      return;
    }
    setCreatingDaily(true);
    try {
      await createAdminDailyPrice({
        priceAmountMinor: Math.round(rupees * 100),
        currency: "INR",
        minimumDurationDays: Number(newMinDays) || 1,
        maximumDurationDays: Number(newMaxDays) || 90,
        taxRateBps: Math.round((Number(newTaxPct) || 0) * 100),
        status: "ACTIVE",
        reason: newReason.trim() || "Updated daily listing price",
      });
      toast.success(`New daily price ₹${rupees}/day published!`);
      setNewReason("");
      await loadAll();
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Could not publish daily price."));
    } finally {
      setCreatingDaily(false);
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
        maxAdsPerSellerPerDay: Number(adSellerCap) || 1,
        rotationIntervalSec: Number(adRotationSec) || 5,
        requireAdminApproval: adRequireApproval,
      });
      setAdConfig(updated);
      toast.success(
        `Hero Ads updated: max ${updated.maxDailyAds}/day @ ${formatMinorCurrency(updated.pricePerDayMinor, updated.currency)}/day!`
      );
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Could not update Hero Ad configuration."));
    } finally {
      setSavingAdConfig(false);
    }
  };

  const handleAdminAdStatus = async (adUuid: string, status: AdStatus) => {
    setBusyAdUuid(adUuid);
    try {
      const updated = await updateAdminAdStatus(adUuid, status);
      setAdminAds((prev) => prev.map((a) => (a.adUuid === updated.adUuid ? updated : a)));
      toast.success(`Ad marked ${updated.status}.`);
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Could not update ad status."));
    } finally {
      setBusyAdUuid(null);
    }
  };

  const handleApproveSub = async (id: number) => {
    setBusySubId(id);
    try {
      const updated = await approveAdminSellerSubscription(id, noteBySubId[id]?.trim() || undefined);
      setSellerSubs((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      toast.success(`Approved ${updated.planName} for seller!`);
      fetchMonetizationAuditLogs().then(setAuditLogs).catch(() => {});
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Could not approve seller plan."));
    } finally {
      setBusySubId(null);
    }
  };

  const handleRejectSub = async (id: number) => {
    setBusySubId(id);
    try {
      const updated = await rejectAdminSellerSubscription(id, noteBySubId[id]?.trim() || undefined);
      setSellerSubs((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      toast.success(`Rejected ${updated.planName} request.`);
      fetchMonetizationAuditLogs().then(setAuditLogs).catch(() => {});
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Could not reject seller plan."));
    } finally {
      setBusySubId(null);
    }
  };

  const pendingApprovalsCount = sellerSubs.filter(
    (s) => s.status === "PENDING_APPROVAL" || s.status === "PENDING_PAYMENT"
  ).length;

  const previewDailyMinor = Math.max(0, Math.round((Number(newDailyRupees) || 0) * 100));

  return (
    <div className="min-h-screen bg-[#F6F8F3] pb-24">
      {/* ==================== MOBILE VIEW (REDESIGNED) ==================== */}
      <MobileAdminMonetization
        tab={tab}
        setTab={setTab}
        loading={loading}
        onRefresh={loadAll}
        sellerSubs={sellerSubs}
        noteBySubId={noteBySubId}
        setNoteBySubId={setNoteBySubId}
        busySubId={busySubId}
        onApproveSub={handleApproveSub}
        onRejectSub={handleRejectSub}
        plans={plans}
        savingId={savingId}
        updateLocalPlan={updateLocalPlan}
        onSavePlan={handleSavePlan}
        dailyPrices={dailyPrices}
        newDailyRupees={newDailyRupees}
        setNewDailyRupees={setNewDailyRupees}
        newMinDays={newMinDays}
        setNewMinDays={setNewMinDays}
        newMaxDays={newMaxDays}
        setNewMaxDays={setNewMaxDays}
        newTaxPct={newTaxPct}
        setNewTaxPct={setNewTaxPct}
        newReason={newReason}
        setNewReason={setNewReason}
        creatingDaily={creatingDaily}
        onCreateDailyPrice={handleCreateDailyPrice}
        adConfig={adConfig}
        adminAds={adminAds}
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
        adSellerCap={adSellerCap}
        setAdSellerCap={setAdSellerCap}
        adRotationSec={adRotationSec}
        setAdRotationSec={setAdRotationSec}
        adRequireApproval={adRequireApproval}
        setAdRequireApproval={setAdRequireApproval}
        savingAdConfig={savingAdConfig}
        onSaveAdConfig={handleSaveAdConfig}
        busyAdUuid={busyAdUuid}
        onAdminAdStatus={handleAdminAdStatus}
        auditLogs={auditLogs}
      />

      {/* ==================== DESKTOP VIEW ==================== */}
      <div className="hidden md:block">
      <div className="sticky top-16 sm:top-20 z-30 bg-[#F6F8F3]/95 backdrop-blur-md border-b border-[#E2EBE0]">
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Link
              href="/admin/dashboard"
              className="w-8 h-8 rounded-full bg-white border border-[#DCE8D8] flex items-center justify-center text-gray-700"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="font-display font-black text-base text-[#062B1A]">
                Admin Monetization Console
              </h1>
              <p className="text-[11px] text-gray-500 font-semibold">
                Seller plan approvals, dynamic pricing, listing-day quotas &amp; audit trail
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 bg-white p-1 rounded-2xl border border-[#DCE8D8]">
            {(
              [
                { id: "APPROVALS", label: `Approvals${pendingApprovalsCount ? ` (${pendingApprovalsCount})` : ""}`, icon: UserCheck },
                { id: "PLANS", label: "Plans", icon: Settings2 },
                { id: "DAILY", label: "Daily Price", icon: IndianRupee },
                { id: "ADS", label: "Spotlight Ads", icon: Megaphone },
                { id: "AUDIT", label: "Audit Logs", icon: FileClock },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                    tab === item.id
                      ? "bg-[#062B1A] text-[#B5F456]"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 pt-5 space-y-5">
        {loading ? (
          <div className="h-48 rounded-[26px] bg-white border border-[#DCE8D8] animate-pulse" />
        ) : tab === "APPROVALS" ? (
          <div className="bg-white rounded-[26px] border border-[#DCE8D8] p-5 space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display font-black text-base text-[#062B1A]">
                  Seller Plan Approval Queue
                </h2>
                <p className="text-xs text-gray-500 font-semibold">
                  Review and approve seller subscription plans selected on `/seller/subscription`.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-black">
                {pendingApprovalsCount} Pending
              </span>
            </div>

            {sellerSubs.length === 0 ? (
              <p className="text-xs text-gray-500 py-8 text-center">
                No seller plan requests submitted yet.
              </p>
            ) : (
              <div className="space-y-3">
                {sellerSubs.map((sub) => {
                  const isPending =
                    sub.status === "PENDING_APPROVAL" || sub.status === "PENDING_PAYMENT";
                  return (
                    <div
                      key={sub.id}
                      className="p-4 rounded-2xl bg-[#FAFDF9] border border-[#E6EFE4] space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#EBF7F0] text-[#0C4E33] text-xs font-black">
                            {sub.planCode}
                          </span>
                          <span className="font-display font-black text-sm text-[#062B1A]">
                            {sub.planName}
                          </span>
                          <span className="text-xs font-bold text-[#0C4E33]">
                            {formatMinorCurrency(sub.priceAmountMinor, sub.currency)}
                          </span>
                          <span className="text-xs font-semibold text-gray-500">
                            • {sub.sellerPhone || `Seller #${sub.businessId.slice(0, 8)}`}
                          </span>
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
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

                      {isPending ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={noteBySubId[sub.id] ?? ""}
                            onChange={(e) =>
                              setNoteBySubId((prev) => ({ ...prev, [sub.id]: e.target.value }))
                            }
                            placeholder="Optional admin approval/rejection note..."
                            className="flex-1 px-3 py-2 rounded-xl bg-white border border-[#DCE8D8] text-xs font-medium"
                          />
                          <button
                            type="button"
                            disabled={busySubId === sub.id}
                            onClick={() => handleApproveSub(sub.id)}
                            className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[#062B1A] text-[#B5F456] font-display font-black text-xs cursor-pointer disabled:opacity-50"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Approve &amp; Activate</span>
                          </button>
                          <button
                            type="button"
                            disabled={busySubId === sub.id}
                            onClick={() => handleRejectSub(sub.id)}
                            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 font-extrabold text-xs cursor-pointer disabled:opacity-50"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                        </div>
                      ) : (
                        sub.adminNotes && (
                          <p className="text-xs text-gray-600 font-semibold">
                            Note: {sub.adminNotes}
                          </p>
                        )
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : tab === "PLANS" ? (
          <div className="space-y-4">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className="bg-white rounded-[26px] border border-[#DCE8D8] p-5 space-y-4 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#EBF7F0] text-[#0C4E33] text-xs font-black">
                      {plan.code}
                    </span>
                    <span className="text-xs font-bold text-gray-400">v{plan.currentVersion}</span>
                  </div>

                  <select
                    value={plan.status}
                    onChange={(e) => updateLocalPlan(plan.id, { status: e.target.value as PlanStatus })}
                    className="px-3 py-1.5 rounded-xl border border-[#DCE8D8] bg-[#FAFDF9] text-xs font-extrabold text-gray-900"
                  >
                    <option value="DRAFT">DRAFT (Hidden)</option>
                    <option value="ACTIVE">ACTIVE (Public)</option>
                    <option value="INACTIVE">INACTIVE</option>
                    <option value="ARCHIVED">ARCHIVED</option>
                  </select>
                </div>

                <div className="grid sm:grid-cols-4 gap-3">
                  <div>
                    <label className="text-[10px] font-extrabold uppercase text-gray-500">
                      Plan Name
                    </label>
                    <input
                      type="text"
                      value={plan.name}
                      onChange={(e) => updateLocalPlan(plan.id, { name: e.target.value })}
                      className="mt-1 w-full px-3 py-2 rounded-xl border border-[#DCE8D8] text-xs font-bold"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-extrabold uppercase text-gray-500">
                      Monthly Price (₹ INR)
                    </label>
                    <input
                      type="number"
                      min="0"
                      placeholder="Set ₹ price"
                      value={plan.priceAmountMinor != null ? plan.priceAmountMinor / 100 : ""}
                      onChange={(e) =>
                        updateLocalPlan(plan.id, {
                          priceAmountMinor:
                            e.target.value === "" ? null : Math.round(Number(e.target.value) * 100),
                        })
                      }
                      className="mt-1 w-full px-3 py-2 rounded-xl border border-[#DCE8D8] text-xs font-bold"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-extrabold uppercase text-gray-500">
                      Entitlement Mode
                    </label>
                    <select
                      value={plan.entitlementType}
                      onChange={(e) =>
                        updateLocalPlan(plan.id, {
                          entitlementType: e.target.value as "LIMITED" | "UNLIMITED",
                        })
                      }
                      className="mt-1 w-full px-3 py-2 rounded-xl border border-[#DCE8D8] text-xs font-bold bg-white"
                    >
                      <option value="LIMITED">LIMITED (Listing-Days)</option>
                      <option value="UNLIMITED">UNLIMITED</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-extrabold uppercase text-gray-500">
                      Listing-Day Allowance
                    </label>
                    {plan.entitlementType === "UNLIMITED" ? (
                      <div className="mt-1 px-3 py-2 rounded-xl bg-[#EBF7F0] text-[#0C4E33] text-xs font-black flex items-center gap-1.5">
                        <InfinityIcon className="w-4 h-4" /> Unlimited
                      </div>
                    ) : (
                      <input
                        type="number"
                        min="1"
                        placeholder="e.g. 150"
                        value={plan.listingDayAllowance ?? ""}
                        onChange={(e) =>
                          updateLocalPlan(plan.id, {
                            listingDayAllowance:
                              e.target.value === "" ? null : Number(e.target.value),
                          })
                        }
                        className="mt-1 w-full px-3 py-2 rounded-xl border border-[#DCE8D8] text-xs font-bold"
                      />
                    )}
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[10px] font-extrabold uppercase text-gray-500">
                      Max Active Listings Cap
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={plan.maxActiveListings ?? ""}
                      onChange={(e) =>
                        updateLocalPlan(plan.id, {
                          maxActiveListings: e.target.value === "" ? null : Number(e.target.value),
                        })
                      }
                      className="mt-1 w-full px-3 py-2 rounded-xl border border-[#DCE8D8] text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-extrabold uppercase text-gray-500">
                      Rollover Policy
                    </label>
                    <select
                      value={plan.rolloverPolicy}
                      onChange={(e) =>
                        updateLocalPlan(plan.id, {
                          rolloverPolicy: e.target.value as AdminPlanDto["rolloverPolicy"],
                        })
                      }
                      className="mt-1 w-full px-3 py-2 rounded-xl border border-[#DCE8D8] text-xs font-bold bg-white"
                    >
                      <option value="EXPIRE_UNUSED">Expire Unused</option>
                      <option value="ROLLOVER_FULL">Rollover Full</option>
                      <option value="ROLLOVER_CAPPED">Rollover Capped</option>
                    </select>
                  </div>
                  <div className="flex items-end">
                    <button
                      type="button"
                      disabled={savingId === plan.id}
                      onClick={() => handleSavePlan(plan)}
                      className="w-full py-2.5 px-4 rounded-xl bg-[#062B1A] text-[#B5F456] font-display font-black text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-transform disabled:opacity-60"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{savingId === plan.id ? "Saving..." : "Save & Publish Version"}</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : tab === "DAILY" ? (
          <div className="space-y-5">
            {/* Daily Price Editor + Live Preview */}
            <form
              onSubmit={handleCreateDailyPrice}
              className="bg-white rounded-[26px] border border-[#DCE8D8] p-5 space-y-4"
            >
              <h2 className="font-display font-black text-sm text-[#062B1A]">
                Publish New Pay-Per-Day Price Version
              </h2>
              <div className="grid sm:grid-cols-4 gap-3">
                <div>
                  <label className="text-[10px] font-extrabold uppercase text-gray-500">
                    Daily Price (₹ INR)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={newDailyRupees}
                    onChange={(e) => setNewDailyRupees(e.target.value)}
                    className="mt-1 w-full px-3 py-2 rounded-xl border border-[#DCE8D8] text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-extrabold uppercase text-gray-500">
                    Min Days
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={newMinDays}
                    onChange={(e) => setNewMinDays(e.target.value)}
                    className="mt-1 w-full px-3 py-2 rounded-xl border border-[#DCE8D8] text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-extrabold uppercase text-gray-500">
                    Max Days
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={newMaxDays}
                    onChange={(e) => setNewMaxDays(e.target.value)}
                    className="mt-1 w-full px-3 py-2 rounded-xl border border-[#DCE8D8] text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-extrabold uppercase text-gray-500">
                    Tax (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="28"
                    value={newTaxPct}
                    onChange={(e) => setNewTaxPct(e.target.value)}
                    className="mt-1 w-full px-3 py-2 rounded-xl border border-[#DCE8D8] text-xs font-bold"
                  />
                </div>
              </div>

              {/* Live Impact Preview */}
              <div className="rounded-2xl bg-[#F5FAF4] border border-[#DCE8D8] p-3.5 space-y-1.5">
                <div className="text-[10.5px] font-black uppercase text-[#0C4E33]">
                  Live Preview (New Listings Only — Existing Paid Listings Unchanged)
                </div>
                <div className="flex flex-wrap gap-3 text-xs font-bold text-gray-700">
                  <span>5 days = <strong>{formatMinorCurrency(previewDailyMinor * 5)}</strong></span>
                  <span>•</span>
                  <span>10 days = <strong>{formatMinorCurrency(previewDailyMinor * 10)}</strong></span>
                  <span>•</span>
                  <span>30 days = <strong>{formatMinorCurrency(previewDailyMinor * 30)}</strong></span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="text"
                  placeholder="Reason for pricing change (logged in audit trail)"
                  value={newReason}
                  onChange={(e) => setNewReason(e.target.value)}
                  className="flex-1 min-w-[200px] px-3 py-2.5 rounded-xl border border-[#DCE8D8] text-xs font-semibold"
                />
                <button
                  type="submit"
                  disabled={creatingDaily}
                  className="px-5 py-2.5 rounded-xl bg-[#062B1A] text-[#B5F456] font-display font-black text-xs inline-flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{creatingDaily ? "Publishing..." : "Publish Daily Rate"}</span>
                </button>
              </div>
            </form>

            {/* Historical Price Versions */}
            <div className="bg-white rounded-[26px] border border-[#DCE8D8] p-5 space-y-3">
              <h3 className="font-display font-black text-sm text-[#062B1A]">
                Daily Price Versions
              </h3>
              <div className="space-y-2">
                {dailyPrices.map((dp) => (
                  <div
                    key={dp.id}
                    className="flex items-center justify-between px-4 py-3 rounded-2xl bg-[#FAFDF9] border border-[#E6EFE4] text-xs"
                  >
                    <div>
                      <span className="font-black text-[#062B1A]">
                        v{dp.version} — {formatMinorCurrency(dp.priceAmountMinor, dp.currency)} / day
                      </span>
                      <span className="ml-2 text-gray-500 font-semibold">
                        ({dp.minimumDurationDays}–{dp.maximumDurationDays} days)
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EBF7F0] text-[#0C4E33] text-[10px] font-black">
                      <CheckCircle2 className="w-3 h-3" /> {dp.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : tab === "ADS" ? (
          <div className="space-y-5">
            {/* Dynamic Hero Ad Limit & Pricing Form */}
            <form
              onSubmit={handleSaveAdConfig}
              className="bg-white rounded-[26px] border border-[#DCE8D8] p-5 space-y-4 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display font-black text-base text-[#062B1A]">
                    Spotlight Advertisement Settings
                  </h2>
                  <p className="text-xs text-gray-500 font-semibold">
                    Changes take effect immediately on the Seller Ad Calendar and Home Hero Carousel.
                  </p>
                </div>
                {adConfig && (
                  <span className="px-3 py-1 rounded-full bg-[#EBF7F0] border border-[#CBE5D3] text-xs font-black text-[#0C4E33]">
                    Live: {adConfig.maxDailyAds} ads/day •{" "}
                    {formatMinorCurrency(adConfig.pricePerDayMinor, adConfig.currency)}/day
                  </span>
                )}
              </div>

              <div className="grid sm:grid-cols-4 gap-3.5">
                <label className="space-y-1 text-xs">
                  <span className="font-extrabold text-[#062B1A]">Daily Ad Limit (Max/Day)</span>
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
                  <span className="font-extrabold text-[#062B1A]">Price per Ad-Day (₹)</span>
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
                  <span className="font-extrabold text-[#062B1A]">Per-Seller Daily Cap</span>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={adSellerCap}
                    onChange={(e) => setAdSellerCap(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#DCE8D8] bg-[#FAFDF9] font-bold"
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
                  <span className="font-extrabold text-[#062B1A]">Min Booking Days</span>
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
                  <span className="font-extrabold text-[#062B1A]">Max Booking Days</span>
                  <input
                    type="number"
                    min={1}
                    max={90}
                    value={adMaxDays}
                    onChange={(e) => setAdMaxDays(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#DCE8D8] bg-[#FAFDF9] font-bold"
                  />
                </label>

                <label className="space-y-1 text-xs">
                  <span className="font-extrabold text-[#062B1A]">Rotation Interval (sec)</span>
                  <input
                    type="number"
                    min={2}
                    max={30}
                    value={adRotationSec}
                    onChange={(e) => setAdRotationSec(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#DCE8D8] bg-[#FAFDF9] font-bold"
                  />
                </label>

                <label className="flex items-center gap-2.5 pt-5 text-xs font-extrabold text-[#062B1A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={adRequireApproval}
                    onChange={(e) => setAdRequireApproval(e.target.checked)}
                    className="w-4 h-4 accent-[#062B1A] rounded"
                  />
                  <span>Require Admin Approval</span>
                </label>
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  disabled={savingAdConfig}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#062B1A] text-[#B5F456] font-display font-black text-xs shadow-xs disabled:opacity-60 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{savingAdConfig ? "Saving..." : "Save Ad Settings"}</span>
                </button>
              </div>
            </form>

            {/* Booked Hero Ads Moderation List */}
            <div className="bg-white rounded-[26px] border border-[#DCE8D8] p-5 space-y-3 shadow-xs">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-black text-sm text-[#062B1A]">
                  Booked Hero Advertisements ({adminAds.length})
                </h3>
              </div>

              {adminAds.length === 0 ? (
                <p className="text-xs text-gray-500 py-4 text-center">
                  No hero advertisements booked yet.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {adminAds.map((ad) => (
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
                            onClick={() => handleAdminAdStatus(ad.adUuid, "ACTIVE")}
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-extrabold text-[11px] cursor-pointer disabled:opacity-50"
                          >
                            Approve / Live
                          </button>
                        )}
                        {ad.status === "ACTIVE" && (
                          <button
                            type="button"
                            disabled={busyAdUuid === ad.adUuid}
                            onClick={() => handleAdminAdStatus(ad.adUuid, "PAUSED")}
                            className="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 font-extrabold text-[11px] cursor-pointer disabled:opacity-50"
                          >
                            Pause
                          </button>
                        )}
                        {ad.status !== "REJECTED" && ad.status !== "CANCELLED" && ad.status !== "COMPLETED" && (
                          <button
                            type="button"
                            disabled={busyAdUuid === ad.adUuid}
                            onClick={() => handleAdminAdStatus(ad.adUuid, "REJECTED")}
                            className="px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 font-extrabold text-[11px] cursor-pointer disabled:opacity-50"
                          >
                            Reject
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-[26px] border border-[#DCE8D8] p-5 space-y-3">
            <h2 className="font-display font-black text-sm text-[#062B1A]">
              Monetization Audit Trail
            </h2>
            {auditLogs.length === 0 ? (
              <p className="text-xs text-gray-500">No configuration changes recorded yet.</p>
            ) : (
              <div className="space-y-2">
                {auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="px-4 py-3 rounded-2xl bg-[#FAFDF9] border border-[#E6EFE4] text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-black text-[#062B1A]">
                        {log.entityType} #{log.entityId} • {log.action}
                        {log.configVersion ? ` (v${log.configVersion})` : ""}
                      </span>
                      <span className="text-[10px] text-gray-500 font-semibold">
                        {new Date(log.createdAt).toLocaleString("en-IN")}
                      </span>
                    </div>
                    {log.reason && <p className="text-gray-600 font-semibold">{log.reason}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      </div>
    </div>
  );
}
