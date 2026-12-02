"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Crown,
  Sparkles,
  ShieldCheck,
  History,
  CreditCard,
  Infinity as InfinityIcon,
  Calendar,
  X,
  Plus,
  Zap,
  Receipt,
  Layers,
  ChevronRight,
  RefreshCw
} from "lucide-react";
import {
  fetchPublicPlans,
  fetchActiveDailyPrice,
  fetchSellerUsage,
  fetchSellerSubscriptionHistory,
  checkoutSubscription,
  upgradeSubscription,
  downgradeSubscription,
  cancelSubscription,
  verifyPaymentOrder,
  formatMinorCurrency,
  PublicPlanDto,
  PublicDailyPriceDto,
  SubscriptionUsageDto,
  SubscriptionHistoryDto,
  PaymentOrderDto
} from "@/lib/api/monetization";
import { extractApiErrorMessage } from "@/lib/api/auth";
import toast from "react-hot-toast";

export default function SellerSubscriptionPage() {
  const [plans, setPlans] = useState<PublicPlanDto[]>([]);
  const [usage, setUsage] = useState<SubscriptionUsageDto | null>(null);
  const [history, setHistory] = useState<SubscriptionHistoryDto | null>(null);
  const [dailyRateQuote, setDailyRateQuote] = useState<PublicDailyPriceDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"PLANS" | "HISTORY">("PLANS");
  const [historyFilter, setHistoryFilter] = useState<"LEDGER" | "PAYMENTS">("LEDGER");
  const [busyPlanId, setBusyPlanId] = useState<number | null>(null);
  const [pendingOrder, setPendingOrder] = useState<PaymentOrderDto | null>(null);
  const [verifying, setVerifying] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [p, u, h, q] = await Promise.all([
        fetchPublicPlans().catch(() => []),
        fetchSellerUsage().catch(() => null),
        fetchSellerSubscriptionHistory().catch(() => null),
        fetchActiveDailyPrice().catch(() => null),
      ]);
      setPlans(p);
      setUsage(u);
      setHistory(h);
      setDailyRateQuote(q);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    if (typeof window !== "undefined" && window.location.hash === "#history") {
      setActiveTab("HISTORY");
    }
  }, []);

  const handleSelectPlan = async (plan: PublicPlanDto) => {
    setBusyPlanId(plan.id);
    try {
      const idemKey = `WEB_SUB_${plan.id}_${Date.now()}`;
      let order: PaymentOrderDto;
      if (usage?.hasActiveSubscription) {
        if (usage.planCode === plan.code) {
          toast("You are already on this plan.");
          return;
        }
        order = await upgradeSubscription({ targetPlanId: plan.id, idempotencyKey: idemKey });
      } else {
        order = await checkoutSubscription({
          planId: plan.id,
          autoRenew: true,
          idempotencyKey: idemKey,
        });
      }

      if (order.status === "VERIFIED") {
        toast.success(`${plan.name} plan submitted! Waiting for admin approval.`);
        await loadAll();
      } else {
        setPendingOrder(order);
      }
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Could not start subscription checkout."));
    } finally {
      setBusyPlanId(null);
    }
  };

  const handleScheduleDowngrade = async (plan: PublicPlanDto) => {
    setBusyPlanId(plan.id);
    try {
      await downgradeSubscription(plan.id);
      toast.success(`Switch to ${plan.name} scheduled for your next billing cycle.`);
      await loadAll();
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Could not schedule plan switch."));
    } finally {
      setBusyPlanId(null);
    }
  };

  const handleCancel = async () => {
    try {
      await cancelSubscription(true, "Seller requested cancellation at period end");
      toast.success("Auto-renewal off. Your active listings remain live until expiry.");
      await loadAll();
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Could not cancel subscription."));
    }
  };

  const handleConfirmPayment = async () => {
    if (!pendingOrder) return;
    setVerifying(true);
    try {
      await verifyPaymentOrder({
        paymentOrderId: pendingOrder.id,
        provider: pendingOrder.sandboxMode ? "SANDBOX" : pendingOrder.provider,
        providerOrderId: pendingOrder.providerOrderId,
        providerPaymentId: `pay_petora_${Date.now()}`,
        signature: pendingOrder.sandboxMode ? "SANDBOX_VERIFIED" : "",
      });
      toast.success("Payment verified! Your selected plan is now pending admin approval.");
      setPendingOrder(null);
      await loadAll();
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Payment verification failed."));
    } finally {
      setVerifying(false);
    }
  };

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

  const totalAllowance = usage?.totalAllowance ?? 0;
  const usedDays = (usage?.usedListingDays ?? 0) + (usage?.reservedListingDays ?? 0);
  const remainingDays = usage?.remainingListingDays ?? Math.max(0, totalAllowance - usedDays);
  const usedPct = totalAllowance > 0 ? Math.min(100, Math.round((usedDays / totalAllowance) * 100)) : 0;

  return (
    <div className="min-h-screen bg-[#F6F8F3] pb-32 lg:pb-16">
      {/* ============================================================
          MOBILE VIEW (UNTOUCHED — < lg)
         ============================================================ */}
      <div className="block lg:hidden">
      {/* ============================================================
          STICKY MOBILE-FIRST APP HEADER
         ============================================================ */}
      <div className="sticky top-16 sm:top-20 z-30 bg-[#F6F8F3]/95 backdrop-blur-md border-b border-[#E2EBE0]/80">
        <div className="max-w-xl lg:max-w-4xl mx-auto px-3.5 sm:px-6 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href="/seller/dashboard"
              className="w-8 h-8 rounded-full bg-white border border-[#DCE8D8] text-gray-700 hover:text-[#0C4E33] flex items-center justify-center shadow-2xs active:scale-90 transition-all shrink-0"
              aria-label="Back to Dashboard"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="min-w-0">
              <h1 className="font-display font-black text-sm sm:text-base text-[#062B1A] leading-none truncate">
                Plans &amp; Quota
              </h1>
              <p className="text-[10px] sm:text-[11px] text-gray-500 font-semibold mt-0.5 truncate">
                Subscription days &amp; pay-per-day billing
              </p>
            </div>
          </div>

          <Link
            href="/seller/listings/new"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#062B1A] text-[#B5F456] text-[10.5px] font-black shadow-xs active:scale-95 transition-transform shrink-0"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.8]" />
            <span>New Listing</span>
          </Link>
        </div>
      </div>

      <div className="max-w-xl lg:max-w-4xl mx-auto px-3.5 sm:px-6 pt-4 space-y-4">
        {/* ============================================================
            HERO SELLER PASS / LIVE QUOTA CARD
           ============================================================ */}
        <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#062B1A] via-[#0B472E] to-[#0E593A] p-4 sm:p-6 text-white shadow-[0_18px_38px_-14px_rgba(6,43,26,0.55)] ring-1 ring-inset ring-white/15">
          {/* Ambient Glows */}
          <div className="absolute -top-14 -right-12 w-40 h-40 rounded-full bg-[#B5F456]/20 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-10 w-36 h-36 rounded-full bg-[#04A3E7]/15 blur-3xl pointer-events-none" />

          <div className="relative space-y-4">
            {/* Top Badge Row */}
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/12 backdrop-blur-md border border-white/15 text-[10px] font-black uppercase tracking-wider text-[#B5F456]">
                {usage?.hasActiveSubscription ? (
                  <>
                    <Crown className="w-3.5 h-3.5" />
                    <span>{usage.planName} Plan</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-3.5 h-3.5" />
                    <span>Pay-Per-Day Mode</span>
                  </>
                )}
              </span>

              {usage?.hasActiveSubscription ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-400/20 border border-emerald-300/30 text-[10px] font-extrabold text-emerald-100">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#B5F456] animate-pulse" />
                  ACTIVE
                </span>
              ) : (
                <span className="text-[10px] font-bold text-white/70">No monthly lock-in</span>
              )}
            </div>

            {/* Body: Unlimited vs Limited vs Pay-Per-Day */}
            {usage?.hasActiveSubscription && usage.unlimited ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-11 h-11 rounded-2xl bg-[#B5F456]/20 border border-[#B5F456]/35 flex items-center justify-center text-[#B5F456] shrink-0">
                    <InfinityIcon className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="font-display font-black text-xl leading-tight">
                      Unlimited Listing-Days
                    </div>
                    <p className="text-[11px] text-white/75 font-medium mt-0.5">
                      {usage.currentActiveListings} active listings live right now
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 rounded-2xl bg-white/10 border border-white/10 px-3.5 py-2.5 text-[11px]">
                  <span className="inline-flex items-center gap-1.5 text-white/75 font-semibold">
                    <Calendar className="w-3.5 h-3.5 text-[#B5F456]" />
                    Renews / Expires
                  </span>
                  <span className="font-extrabold text-white">
                    {formatDate(usage.nextRenewalDate || usage.cycleEnd)}
                  </span>
                </div>
              </div>
            ) : usage?.hasActiveSubscription ? (
              <div className="space-y-3">
                <div className="flex items-end justify-between gap-2">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-white/65">
                      Remaining Balance
                    </div>
                    <div className="flex items-baseline gap-1.5 mt-0.5">
                      <span className="font-display font-black text-3xl text-[#B5F456] leading-none">
                        {remainingDays}
                      </span>
                      <span className="text-xs font-bold text-white/80">
                        / {totalAllowance} listing-days
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-white/65 font-semibold">Used</div>
                    <div className="font-display font-black text-sm text-white">
                      {usedDays}d ({usedPct}%)
                    </div>
                  </div>
                </div>

                {/* Glowing Lime Progress Bar */}
                <div className="w-full h-2.5 rounded-full bg-white/15 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      usedPct >= 85
                        ? "bg-gradient-to-r from-amber-400 to-rose-400"
                        : "bg-gradient-to-r from-[#B5F456] to-emerald-300"
                    }`}
                    style={{ width: `${Math.max(4, usedPct)}%` }}
                  />
                </div>

                <div className="flex items-center justify-between gap-2 rounded-2xl bg-white/10 border border-white/10 px-3.5 py-2 text-[10.5px]">
                  <span className="text-white/75 font-semibold">
                    Cycle #{usage.cycleNumber ?? 1}
                  </span>
                  <span className="font-extrabold text-white">
                    Resets {formatDate(usage.nextRenewalDate || usage.cycleEnd)}
                  </span>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <div className="font-display font-black text-lg leading-snug">
                    Pay Only for Active Days
                  </div>
                  <p className="text-[11px] text-white/75 font-medium mt-0.5">
                    Pick any end date on the calendar when publishing, or subscribe below for monthly listing-day bundles.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-2xl bg-white/10 border border-white/10 p-2.5 text-center">
                    <div className="font-display font-black text-base text-[#B5F456]">
                      {usage?.activePaidListings ?? 0}
                    </div>
                    <div className="text-[9.5px] font-bold text-white/70 mt-0.5">Active Paid</div>
                  </div>
                  <div className="rounded-2xl bg-white/10 border border-white/10 p-2.5 text-center">
                    <div className="font-display font-black text-base text-white">
                      {usage?.activePaidDays ?? 0}d
                    </div>
                    <div className="text-[9.5px] font-bold text-white/70 mt-0.5">Paid Days</div>
                  </div>
                  <div className="rounded-2xl bg-white/10 border border-white/10 p-2.5 text-center">
                    <div className="font-display font-black text-base text-white">
                      {formatMinorCurrency(usage?.totalPaidAmountMinor ?? 0, usage?.currency || "INR")}
                    </div>
                    <div className="text-[9.5px] font-bold text-white/70 mt-0.5">Total Paid</div>
                  </div>
                </div>
              </div>
            )}

            {/* Cancel action row when subscribed */}
            {usage?.hasActiveSubscription && (
              <div className="flex items-center justify-end pt-0.5">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="text-[10.5px] font-bold text-white/65 hover:text-rose-200 underline underline-offset-2 transition-colors"
                >
                  Disable auto-renewal
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ============================================================
            NATIVE-STYLE SEGMENTED TAB BAR (PLANS vs HISTORY)
           ============================================================ */}
        <div className="bg-white p-1.5 rounded-[22px] border border-[#DCE8D8] grid grid-cols-2 gap-1 shadow-2xs">
          <button
            type="button"
            onClick={() => setActiveTab("PLANS")}
            className={`py-2.5 rounded-[16px] font-display font-black text-xs flex items-center justify-center gap-1.5 transition-all ${
              activeTab === "PLANS"
                ? "bg-[#062B1A] text-[#B5F456] shadow-xs"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Subscription Plans</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("HISTORY")}
            className={`py-2.5 rounded-[16px] font-display font-black text-xs flex items-center justify-center gap-1.5 transition-all ${
              activeTab === "HISTORY"
                ? "bg-[#062B1A] text-[#B5F456] shadow-xs"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Quota &amp; Payments</span>
          </button>
        </div>

        {/* ============================================================
            TAB 1: PLANS VIEW
           ============================================================ */}
        {activeTab === "PLANS" ? (
          <div className="space-y-3.5">
            {/* Micro Formula Strip */}
            <div className="px-3.5 py-2.5 rounded-2xl bg-[#EEF7EC] border border-[#D8E9D4] flex items-center gap-2 text-[11px] font-bold text-[#062B1A]">
              <Sparkles className="w-4 h-4 text-[#0C4E33] shrink-0" />
              <span>
                <strong>1 listing-day</strong> = 1 listing live for 1 day. Mix any number of listings &amp; durations.
              </span>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-56 rounded-[26px] bg-white border border-[#E2EBE0] animate-pulse"
                  />
                ))}
              </div>
            ) : plans.length === 0 ? (
              <div className="bg-white rounded-[26px] border border-[#DCE8D8] p-5 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
                  <Zap className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <div className="font-display font-black text-sm text-[#062B1A]">
                    Monthly Plans Launching Soon
                  </div>
                  <p className="text-xs text-gray-500 leading-relaxed max-w-sm mx-auto">
                    You can publish listings immediately with flexible Pay-Per-Day pricing — choose your exact days on the calendar.
                  </p>
                </div>
                <Link
                  href="/seller/listings/new"
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-2xl bg-gradient-to-r from-[#062B1A] to-[#0C4E33] text-[#B5F456] font-display font-black text-xs shadow-sm active:scale-95 transition-transform"
                >
                  <span>Publish with Pay-Per-Day</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
                {plans.map((plan) => {
                  const isCurrent = usage?.hasActiveSubscription && usage.planCode === plan.code;
                  const isUnlimited = plan.entitlementType === "UNLIMITED";
                  return (
                    <div
                      key={plan.id}
                      className={`rounded-[26px] p-4 sm:p-5 flex flex-col justify-between gap-4 border transition-all ${
                        isUnlimited
                          ? "bg-gradient-to-b from-[#062B1A] to-[#0E5235] text-white border-[#062B1A] shadow-[0_14px_30px_-10px_rgba(6,43,26,0.45)]"
                          : isCurrent
                          ? "bg-white border-2 border-[#0C4E33] shadow-sm"
                          : "bg-white border-[#DCE8D8]"
                      }`}
                    >
                      <div className="space-y-3">
                        {/* Header row */}
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                              isUnlimited
                                ? "bg-[#B5F456]/20 text-[#B5F456]"
                                : "bg-[#EBF7F0] text-[#0C4E33]"
                            }`}
                          >
                            {plan.name}
                          </span>
                          {isCurrent ? (
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500 text-white text-[9.5px] font-black uppercase">
                              Current
                            </span>
                          ) : !plan.available ? (
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[9.5px] font-black uppercase ${
                                isUnlimited
                                  ? "bg-white/15 text-amber-200"
                                  : "bg-amber-50 text-amber-700 border border-amber-200"
                              }`}
                            >
                              Coming Soon
                            </span>
                          ) : isUnlimited ? (
                            <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[#B5F456] text-[9.5px] font-black uppercase">
                              Best Value
                            </span>
                          ) : null}
                        </div>

                        {/* Price + Allowance */}
                        <div className="flex items-baseline justify-between gap-2">
                          <div>
                            <span className="font-display font-black text-2xl">
                              {plan.priceAmountMinor != null
                                ? formatMinorCurrency(plan.priceAmountMinor, plan.currency)
                                : "Price TBD"}
                            </span>
                            {plan.priceAmountMinor != null && (
                              <span
                                className={`text-[11px] font-semibold ${
                                  isUnlimited ? "text-white/70" : "text-gray-400"
                                }`}
                              >
                                {" "}
                                / {plan.billingPeriodCount} {plan.billingPeriodUnit.toLowerCase()}
                              </span>
                            )}
                          </div>
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[10.5px] font-black ${
                              isUnlimited
                                ? "bg-white/12 text-[#B5F456]"
                                : "bg-[#F4FAF3] text-[#062B1A] border border-[#DCE8D8]"
                            }`}
                          >
                            {isUnlimited ? (
                              <>
                                <InfinityIcon className="w-3.5 h-3.5" />
                                <span>Unlimited</span>
                              </>
                            ) : plan.listingDayAllowance != null ? (
                              <span>{plan.listingDayAllowance} days/mo</span>
                            ) : (
                              <span>Configurable</span>
                            )}
                          </span>
                        </div>

                        <p
                          className={`text-[11.5px] leading-relaxed ${
                            isUnlimited ? "text-white/80" : "text-gray-500"
                          }`}
                        >
                          {plan.description}
                        </p>

                        {/* Dynamic Limits Strip from DB */}
                        <div
                          className={`flex flex-wrap items-center gap-1.5 text-[10px] font-bold ${
                            isUnlimited ? "text-white/75" : "text-gray-500"
                          }`}
                        >
                          {plan.maxActiveListings != null && (
                            <span
                              className={`px-2 py-0.5 rounded-lg ${
                                isUnlimited ? "bg-white/10" : "bg-[#F5FAF4] border border-[#E2EBE0]"
                              }`}
                            >
                              Up to {plan.maxActiveListings} active listings
                            </span>
                          )}
                          <span
                            className={`px-2 py-0.5 rounded-lg ${
                              isUnlimited ? "bg-white/10" : "bg-[#F5FAF4] border border-[#E2EBE0]"
                            }`}
                          >
                            {plan.minListingDurationDays}–{plan.maxListingDurationDays}d per listing
                          </span>
                        </div>

                        {/* Compact Feature List */}
                        {plan.features.length > 0 && (
                          <ul className="space-y-1.5 pt-1">
                            {plan.features.map((f) => (
                              <li key={f.key} className="flex items-start gap-2 text-[11.5px]">
                                <Check
                                  className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                                    isUnlimited ? "text-[#B5F456]" : "text-emerald-600"
                                  }`}
                                />
                                <span className={isUnlimited ? "text-white/90" : "text-gray-700"}>
                                  {f.value}
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      {/* CTA */}
                      <div className="space-y-1.5 pt-1">
                        <button
                          type="button"
                          disabled={isCurrent || !plan.available || busyPlanId === plan.id}
                          onClick={() => handleSelectPlan(plan)}
                          className={`w-full py-3 rounded-2xl font-display font-black text-xs flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all disabled:opacity-50 ${
                            isUnlimited
                              ? "bg-[#B5F456] text-[#062B1A]"
                              : "bg-[#062B1A] text-[#B5F456]"
                          }`}
                        >
                          <span>
                            {isCurrent
                              ? "Active Plan"
                              : !plan.available
                              ? "Pricing Pending Setup"
                              : busyPlanId === plan.id
                              ? "Creating Order..."
                              : usage?.hasActiveSubscription
                              ? `Upgrade to ${plan.name}`
                              : `Choose ${plan.name}`}
                          </span>
                          {!isCurrent && plan.available && <ArrowRight className="w-3.5 h-3.5" />}
                        </button>

                        {usage?.hasActiveSubscription && !isCurrent && plan.available && (
                          <button
                            type="button"
                            disabled={busyPlanId === plan.id}
                            onClick={() => handleScheduleDowngrade(plan)}
                            className={`w-full py-1 text-[10.5px] font-bold underline ${
                              isUnlimited ? "text-white/70" : "text-gray-500"
                            }`}
                          >
                            Switch at next billing cycle
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Pay-Per-Day Quick Card */}
            <div className="bg-white rounded-[26px] border border-[#DCE8D8] p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200/70 text-amber-600 flex items-center justify-center shrink-0">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="font-display font-black text-xs text-[#062B1A]">
                    Pay-Per-Day{" "}
                    {dailyRateQuote && (
                      <span className="text-[#0C4E33]">
                        • {formatMinorCurrency(dailyRateQuote.dailyPriceMinor, dailyRateQuote.currency)}/day
                      </span>
                    )}
                  </div>
                  <p className="text-[10.5px] text-gray-500 font-semibold truncate">
                    {dailyRateQuote
                      ? `${dailyRateQuote.minimumDurationDays}–${dailyRateQuote.maximumDurationDays} days • No subscription required`
                      : "No subscription needed — pay per active day"}
                  </p>
                </div>
              </div>
              <Link
                href="/seller/listings/new"
                className="px-3.5 py-2 rounded-xl bg-[#F4F9F3] border border-[#DCE8D8] text-[#062B1A] font-display font-black text-[11px] shrink-0 active:scale-95 transition-transform"
              >
                Publish →
              </Link>
            </div>
          </div>
        ) : (
          /* ============================================================
             TAB 2: QUOTA LEDGER & PAYMENT HISTORY
             ============================================================ */
          <div id="history" className="bg-white rounded-[26px] border border-[#DCE8D8] p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setHistoryFilter("LEDGER")}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-extrabold transition-all ${
                    historyFilter === "LEDGER"
                      ? "bg-[#062B1A] text-[#B5F456]"
                      : "bg-[#F5FAF4] text-gray-600"
                  }`}
                >
                  Quota Ledger ({history?.ledgerEntries.length ?? 0})
                </button>
                <button
                  type="button"
                  onClick={() => setHistoryFilter("PAYMENTS")}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-extrabold transition-all ${
                    historyFilter === "PAYMENTS"
                      ? "bg-[#062B1A] text-[#B5F456]"
                      : "bg-[#F5FAF4] text-gray-600"
                  }`}
                >
                  Payments ({history?.paymentOrders.length ?? 0})
                </button>
              </div>
            </div>

            {historyFilter === "LEDGER" ? (
              !history || history.ledgerEntries.length === 0 ? (
                <div className="py-8 text-center space-y-1.5">
                  <History className="w-6 h-6 text-gray-300 mx-auto" />
                  <p className="text-xs font-bold text-gray-500">No listing-day activity yet</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {history.ledgerEntries.slice(0, 20).map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-2xl bg-[#FAFDF9] border border-[#E6EFE4]"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-gray-900 truncate">
                          {entry.description || entry.transactionType}
                        </div>
                        <div className="text-[10px] text-gray-500 font-semibold mt-0.5">
                          {entry.transactionType} • {formatDate(entry.createdAt)}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div
                          className={`font-display font-black text-xs ${
                            entry.quantity > 0
                              ? "text-emerald-700"
                              : entry.quantity < 0
                              ? "text-rose-600"
                              : "text-gray-600"
                          }`}
                        >
                          {entry.quantity > 0 ? `+${entry.quantity}d` : `${entry.quantity}d`}
                        </div>
                        <div className="text-[9.5px] font-bold text-gray-400">
                          Bal: {entry.balanceAfter}d
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )
            ) : !history || history.paymentOrders.length === 0 ? (
              <div className="py-8 text-center space-y-1.5">
                <Receipt className="w-6 h-6 text-gray-300 mx-auto" />
                <p className="text-xs font-bold text-gray-500">No payment orders yet</p>
              </div>
            ) : (
              <div className="space-y-2">
                {history.paymentOrders.slice(0, 20).map((ord) => (
                  <div
                    key={ord.id}
                    className="flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-2xl bg-[#FAFDF9] border border-[#E6EFE4]"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-gray-900 truncate">
                        {ord.orderType === "PAY_PER_DAY"
                          ? `Pay-Per-Day (${ord.durationDays ?? 0}d)`
                          : ord.orderType.replace(/_/g, " ")}
                      </div>
                      <div className="text-[10px] text-gray-500 font-semibold mt-0.5">
                        {formatDate(ord.createdAt)}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-display font-black text-xs text-[#062B1A]">
                        {formatMinorCurrency(ord.totalAmountMinor, ord.currency)}
                      </div>
                      <span
                        className={`inline-block mt-0.5 px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
                          ord.status === "VERIFIED"
                            ? "bg-emerald-50 text-emerald-700"
                            : ord.status === "FAILED"
                            ? "bg-rose-50 text-rose-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {ord.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      </div>

      {/* ============================================================
          DESKTOP VIEW (lg: and above) — EXECUTIVE BILLING & QUOTA STUDIO
         ============================================================ */}
      <div className="hidden lg:block">
        <div className="max-w-7xl mx-auto px-8 pt-7 pb-12 space-y-7">
          {/* Top Breadcrumb & Quick Actions Bar */}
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
                <span className="text-[#062B1A] font-extrabold">Plans &amp; Quota</span>
              </div>
              <h1 className="font-display font-black text-2xl text-[#062B1A] tracking-tight">
                Subscription Plans &amp; Listing-Day Quota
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
                href="/seller/listings"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-[#DCE8D8] text-xs font-extrabold text-[#062B1A] hover:border-[#0C4E33]/40 hover:bg-[#F5FAF4] shadow-2xs transition-all"
              >
                <Layers className="w-3.5 h-3.5 text-[#0C4E33]" />
                <span>My Listings</span>
              </Link>
              <Link
                href="/seller/listings/new"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#062B1A] hover:bg-[#0B3E27] text-[#B5F456] text-xs font-black shadow-sm transition-all"
              >
                <Plus className="w-4 h-4 stroke-[2.8]" />
                <span>New Listing</span>
              </Link>
            </div>
          </div>

          {/* Executive Hero Banner: Current Plan & Live Quota Telemetry */}
          <div className="relative overflow-hidden rounded-[30px] bg-gradient-to-br from-[#062B1A] via-[#0B472E] to-[#0E593A] p-8 text-white shadow-[0_24px_48px_-18px_rgba(6,43,26,0.55)] ring-1 ring-inset ring-white/15">
            <div className="absolute -top-20 -right-16 w-72 h-72 rounded-full bg-[#B5F456]/15 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 left-1/3 w-64 h-64 rounded-full bg-[#04A3E7]/15 blur-3xl pointer-events-none" />

            <div className="relative grid grid-cols-12 gap-8 items-center">
              {/* Left Summary Column */}
              <div className="col-span-7 space-y-5">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/12 backdrop-blur-md border border-white/15 text-[11px] font-black uppercase tracking-wider text-[#B5F456]">
                    {usage?.hasActiveSubscription ? (
                      <>
                        <Crown className="w-3.5 h-3.5" />
                        <span>{usage.planName} Plan</span>
                      </>
                    ) : (
                      <>
                        <Zap className="w-3.5 h-3.5" />
                        <span>Pay-Per-Day Mode</span>
                      </>
                    )}
                  </span>

                  {usage?.hasActiveSubscription ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-400/20 border border-emerald-300/30 text-[11px] font-extrabold text-emerald-100">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#B5F456] animate-pulse" />
                      ACTIVE SUBSCRIPTION
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/10 text-[11px] font-bold text-white/80">
                      No monthly lock-in
                    </span>
                  )}
                </div>

                {usage?.hasActiveSubscription && usage.unlimited ? (
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-3.5">
                      <div className="w-14 h-14 rounded-2xl bg-[#B5F456]/20 border border-[#B5F456]/35 flex items-center justify-center text-[#B5F456] shrink-0">
                        <InfinityIcon className="w-7 h-7" />
                      </div>
                      <div>
                        <h2 className="font-display font-black text-3xl leading-tight">
                          Unlimited Listing-Days
                        </h2>
                        <p className="text-sm text-white/75 font-medium mt-0.5">
                          Publish and extend listings freely with no daily quota cap.
                        </p>
                      </div>
                    </div>
                  </div>
                ) : usage?.hasActiveSubscription ? (
                  <div className="space-y-3.5">
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-display font-black text-5xl text-[#B5F456] leading-none tabular-nums">
                        {remainingDays}
                      </span>
                      <span className="text-base font-bold text-white/80">
                        / {totalAllowance} listing-days remaining
                      </span>
                    </div>

                    <div className="max-w-lg space-y-1.5">
                      <div className="w-full h-3 rounded-full bg-white/15 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            usedPct >= 85
                              ? "bg-gradient-to-r from-amber-400 to-rose-400"
                              : "bg-gradient-to-r from-[#B5F456] to-emerald-300"
                          }`}
                          style={{ width: `${Math.max(4, usedPct)}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-xs font-semibold text-white/70">
                        <span>{usedDays} days used ({usedPct}%)</span>
                        <span>Resets {formatDate(usage.nextRenewalDate || usage.cycleEnd)}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <h2 className="font-display font-black text-3xl leading-tight">
                      Pay Only for the Days You Publish
                    </h2>
                    <p className="text-sm text-white/75 font-medium max-w-xl leading-relaxed">
                      Pick any end date on the calendar when publishing a listing, or upgrade to a monthly subscription below for bundled listing-days and lower per-day costs.
                    </p>
                  </div>
                )}

                <div className="flex items-center gap-4 pt-1">
                  <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 border border-white/10 text-xs font-semibold text-white/90">
                    <Sparkles className="w-3.5 h-3.5 text-[#B5F456]" />
                    <span>
                      <strong>1 listing-day</strong> = 1 listing live for 1 day
                    </span>
                  </div>
                  {usage?.hasActiveSubscription && (
                    <button
                      type="button"
                      onClick={handleCancel}
                      className="text-xs font-bold text-white/65 hover:text-rose-200 underline underline-offset-4 transition-colors"
                    >
                      Disable auto-renewal
                    </button>
                  )}
                </div>
              </div>

              {/* Right Telemetry 2x2 Grid */}
              <div className="col-span-5 grid grid-cols-2 gap-3.5">
                {usage?.hasActiveSubscription ? (
                  <>
                    <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/12 p-4">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-white/65">
                        Active Listings
                      </div>
                      <div className="font-display font-black text-2xl text-white mt-1 tabular-nums">
                        {usage.currentActiveListings ?? 0}
                      </div>
                      <div className="text-[11px] text-white/60 font-medium mt-0.5">
                        Currently live
                      </div>
                    </div>

                    <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/12 p-4">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-white/65">
                        {usage.unlimited ? "Quota Type" : "Used Quota"}
                      </div>
                      <div className="font-display font-black text-2xl text-[#B5F456] mt-1 tabular-nums">
                        {usage.unlimited ? "Unlimited" : `${usedDays}d`}
                      </div>
                      <div className="text-[11px] text-white/60 font-medium mt-0.5">
                        {usage.unlimited ? "No daily limit" : `${usedPct}% of cycle`}
                      </div>
                    </div>

                    <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/12 p-4">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-white/65">
                        Billing Cycle
                      </div>
                      <div className="font-display font-black text-2xl text-white mt-1 tabular-nums">
                        #{usage.cycleNumber ?? 1}
                      </div>
                      <div className="text-[11px] text-white/60 font-medium mt-0.5">
                        Current cycle
                      </div>
                    </div>

                    <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/12 p-4">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-white/65 flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-[#B5F456]" />
                        <span>Renews / Resets</span>
                      </div>
                      <div className="font-display font-black text-lg text-white mt-1.5">
                        {formatDate(usage.nextRenewalDate || usage.cycleEnd)}
                      </div>
                      <div className="text-[11px] text-white/60 font-medium mt-0.5">
                        Period boundary
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/12 p-4">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-white/65">
                        Active Paid
                      </div>
                      <div className="font-display font-black text-2xl text-[#B5F456] mt-1 tabular-nums">
                        {usage?.activePaidListings ?? 0}
                      </div>
                      <div className="text-[11px] text-white/60 font-medium mt-0.5">
                        Live listings
                      </div>
                    </div>

                    <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/12 p-4">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-white/65">
                        Paid Days
                      </div>
                      <div className="font-display font-black text-2xl text-white mt-1 tabular-nums">
                        {usage?.activePaidDays ?? 0}d
                      </div>
                      <div className="text-[11px] text-white/60 font-medium mt-0.5">
                        Active duration
                      </div>
                    </div>

                    <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/12 p-4">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-white/65">
                        Total Paid
                      </div>
                      <div className="font-display font-black text-2xl text-white mt-1 tabular-nums">
                        {formatMinorCurrency(usage?.totalPaidAmountMinor ?? 0, usage?.currency || "INR")}
                      </div>
                      <div className="text-[11px] text-white/60 font-medium mt-0.5">
                        Pay-per-day spend
                      </div>
                    </div>

                    <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/12 p-4">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-white/65">
                        Daily Rate
                      </div>
                      <div className="font-display font-black text-2xl text-[#B5F456] mt-1 tabular-nums">
                        {dailyRateQuote
                          ? formatMinorCurrency(dailyRateQuote.dailyPriceMinor, dailyRateQuote.currency)
                          : "—"}
                      </div>
                      <div className="text-[11px] text-white/60 font-medium mt-0.5">
                        {dailyRateQuote
                          ? `${dailyRateQuote.minimumDurationDays}–${dailyRateQuote.maximumDurationDays}d per listing`
                          : "Per listing-day"}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Desktop Navigation Tabs Bar */}
          <div className="flex items-center justify-between gap-4 border-b border-[#DCE8D8]">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setActiveTab("PLANS")}
                className={`relative px-5 py-3.5 font-display font-black text-sm flex items-center gap-2 transition-colors ${
                  activeTab === "PLANS"
                    ? "text-[#062B1A]"
                    : "text-gray-500 hover:text-[#062B1A]"
                }`}
              >
                <Layers className="w-4 h-4" />
                <span>Subscription Plans</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-black ${
                    activeTab === "PLANS"
                      ? "bg-[#062B1A] text-[#B5F456]"
                      : "bg-[#E9F2E7] text-gray-600"
                  }`}
                >
                  {plans.length}
                </span>
                {activeTab === "PLANS" && (
                  <span className="absolute bottom-0 left-3 right-3 h-[3px] rounded-t-full bg-[#062B1A]" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab("HISTORY");
                  setHistoryFilter("LEDGER");
                }}
                className={`relative px-5 py-3.5 font-display font-black text-sm flex items-center gap-2 transition-colors ${
                  activeTab === "HISTORY" && historyFilter === "LEDGER"
                    ? "text-[#062B1A]"
                    : "text-gray-500 hover:text-[#062B1A]"
                }`}
              >
                <History className="w-4 h-4" />
                <span>Quota Ledger</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-black ${
                    activeTab === "HISTORY" && historyFilter === "LEDGER"
                      ? "bg-[#062B1A] text-[#B5F456]"
                      : "bg-[#E9F2E7] text-gray-600"
                  }`}
                >
                  {history?.ledgerEntries.length ?? 0}
                </span>
                {activeTab === "HISTORY" && historyFilter === "LEDGER" && (
                  <span className="absolute bottom-0 left-3 right-3 h-[3px] rounded-t-full bg-[#062B1A]" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab("HISTORY");
                  setHistoryFilter("PAYMENTS");
                }}
                className={`relative px-5 py-3.5 font-display font-black text-sm flex items-center gap-2 transition-colors ${
                  activeTab === "HISTORY" && historyFilter === "PAYMENTS"
                    ? "text-[#062B1A]"
                    : "text-gray-500 hover:text-[#062B1A]"
                }`}
              >
                <Receipt className="w-4 h-4" />
                <span>Payment Orders</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-black ${
                    activeTab === "HISTORY" && historyFilter === "PAYMENTS"
                      ? "bg-[#062B1A] text-[#B5F456]"
                      : "bg-[#E9F2E7] text-gray-600"
                  }`}
                >
                  {history?.paymentOrders.length ?? 0}
                </span>
                {activeTab === "HISTORY" && historyFilter === "PAYMENTS" && (
                  <span className="absolute bottom-0 left-3 right-3 h-[3px] rounded-t-full bg-[#062B1A]" />
                )}
              </button>
            </div>

            <div className="text-xs font-semibold text-gray-500">
              All plan pricing &amp; limits are synced live from Petora Billing
            </div>
          </div>

          {/* Desktop Tab Content */}
          {activeTab === "PLANS" ? (
            <div className="space-y-6">
              {loading ? (
                <div className="grid grid-cols-3 gap-6">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="h-[420px] rounded-[28px] bg-white border border-[#E2EBE0] animate-pulse"
                    />
                  ))}
                </div>
              ) : plans.length === 0 ? (
                <div className="bg-white rounded-[28px] border border-[#DCE8D8] p-12 text-center space-y-4">
                  <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
                    <Zap className="w-7 h-7" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-display font-black text-xl text-[#062B1A]">
                      Monthly Plans Launching Soon
                    </h3>
                    <p className="text-sm text-gray-500 leading-relaxed max-w-md mx-auto">
                      You can publish listings immediately with flexible Pay-Per-Day pricing — choose your exact days on the calendar.
                    </p>
                  </div>
                  <Link
                    href="/seller/listings/new"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#062B1A] to-[#0C4E33] text-[#B5F456] font-display font-black text-sm shadow-sm hover:shadow-md transition-all"
                  >
                    <span>Publish with Pay-Per-Day</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-6 items-stretch">
                  {plans.map((plan) => {
                    const isCurrent = usage?.hasActiveSubscription && usage.planCode === plan.code;
                    const isUnlimited = plan.entitlementType === "UNLIMITED";
                    return (
                      <div
                        key={plan.id}
                        className={`relative overflow-hidden rounded-[28px] p-7 flex flex-col justify-between gap-6 border transition-all duration-200 ${
                          isUnlimited
                            ? "bg-gradient-to-b from-[#062B1A] via-[#0A3E28] to-[#0E5235] text-white border-[#062B1A] shadow-[0_20px_44px_-16px_rgba(6,43,26,0.5)] hover:-translate-y-0.5"
                            : isCurrent
                            ? "bg-white border-2 border-[#0C4E33] shadow-[0_14px_32px_-16px_rgba(12,78,51,0.28)]"
                            : "bg-white border-[#DCE8D8] hover:border-[#0C4E33]/40 hover:shadow-[0_16px_36px_-18px_rgba(6,43,26,0.16)] hover:-translate-y-0.5"
                        }`}
                      >
                        {isUnlimited && (
                          <div className="absolute -top-12 -right-12 w-40 h-40 rounded-full bg-[#B5F456]/15 blur-3xl pointer-events-none" />
                        )}

                        <div className="relative space-y-5">
                          {/* Plan Badge & Status */}
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider ${
                                isUnlimited
                                  ? "bg-[#B5F456]/20 text-[#B5F456]"
                                  : "bg-[#EBF7F0] text-[#0C4E33]"
                              }`}
                            >
                              {plan.name}
                            </span>

                            {isCurrent ? (
                              <span className="px-3 py-1 rounded-full bg-emerald-500 text-white text-[10.5px] font-black uppercase tracking-wide">
                                Active Plan
                              </span>
                            ) : !plan.available ? (
                              <span
                                className={`px-3 py-1 rounded-full text-[10.5px] font-black uppercase ${
                                  isUnlimited
                                    ? "bg-white/15 text-amber-200"
                                    : "bg-amber-50 text-amber-700 border border-amber-200"
                                }`}
                              >
                                Coming Soon
                              </span>
                            ) : isUnlimited ? (
                              <span className="px-3 py-1 rounded-full bg-white/15 text-[#B5F456] text-[10.5px] font-black uppercase tracking-wide">
                                Best Value
                              </span>
                            ) : null}
                          </div>

                          {/* Price Block */}
                          <div className="space-y-2.5">
                            <div className="flex items-baseline gap-1.5">
                              <span className="font-display font-black text-4xl tracking-tight tabular-nums">
                                {plan.priceAmountMinor != null
                                  ? formatMinorCurrency(plan.priceAmountMinor, plan.currency)
                                  : "Price TBD"}
                              </span>
                              {plan.priceAmountMinor != null && (
                                <span
                                  className={`text-xs font-semibold ${
                                    isUnlimited ? "text-white/70" : "text-gray-400"
                                  }`}
                                >
                                  / {plan.billingPeriodCount} {plan.billingPeriodUnit.toLowerCase()}
                                </span>
                              )}
                            </div>

                            <div>
                              <span
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black ${
                                  isUnlimited
                                    ? "bg-white/12 text-[#B5F456] border border-white/10"
                                    : "bg-[#F4FAF3] text-[#062B1A] border border-[#DCE8D8]"
                                }`}
                              >
                                {isUnlimited ? (
                                  <>
                                    <InfinityIcon className="w-4 h-4" />
                                    <span>Unlimited listing-days</span>
                                  </>
                                ) : plan.listingDayAllowance != null ? (
                                  <span>{plan.listingDayAllowance} listing-days / cycle</span>
                                ) : (
                                  <span>Configurable quota</span>
                                )}
                              </span>
                            </div>
                          </div>

                          <p
                            className={`text-xs leading-relaxed ${
                              isUnlimited ? "text-white/80" : "text-gray-500"
                            }`}
                          >
                            {plan.description}
                          </p>

                          {/* Dynamic Limits Chips */}
                          <div
                            className={`flex flex-wrap items-center gap-2 pt-1 text-[11px] font-bold ${
                              isUnlimited ? "text-white/80" : "text-gray-600"
                            }`}
                          >
                            {plan.maxActiveListings != null && (
                              <span
                                className={`px-2.5 py-1 rounded-lg ${
                                  isUnlimited
                                    ? "bg-white/10 border border-white/10"
                                    : "bg-[#F5FAF4] border border-[#E2EBE0]"
                                }`}
                              >
                                Up to {plan.maxActiveListings} active listings
                              </span>
                            )}
                            <span
                              className={`px-2.5 py-1 rounded-lg ${
                                isUnlimited
                                  ? "bg-white/10 border border-white/10"
                                  : "bg-[#F5FAF4] border border-[#E2EBE0]"
                              }`}
                            >
                              {plan.minListingDurationDays}–{plan.maxListingDurationDays}d per listing
                            </span>
                          </div>

                          {/* Divider + Features */}
                          {plan.features.length > 0 && (
                            <div
                              className={`pt-4 border-t ${
                                isUnlimited ? "border-white/12" : "border-[#E8F0E6]"
                              }`}
                            >
                              <ul className="space-y-2.5">
                                {plan.features.map((f) => (
                                  <li key={f.key} className="flex items-start gap-2.5 text-xs">
                                    <span
                                      className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                                        isUnlimited
                                          ? "bg-[#B5F456]/20 text-[#B5F456]"
                                          : "bg-emerald-50 text-emerald-600"
                                      }`}
                                    >
                                      <Check className="w-3 h-3 stroke-[2.8]" />
                                    </span>
                                    <span
                                      className={
                                        isUnlimited ? "text-white/90 font-medium" : "text-gray-700 font-medium"
                                      }
                                    >
                                      {f.value}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>

                        {/* CTA Footer */}
                        <div className="relative space-y-2 pt-2">
                          <button
                            type="button"
                            disabled={isCurrent || !plan.available || busyPlanId === plan.id}
                            onClick={() => handleSelectPlan(plan)}
                            className={`w-full py-3.5 rounded-2xl font-display font-black text-xs flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed ${
                              isUnlimited
                                ? "bg-[#B5F456] hover:bg-[#c5fa72] text-[#062B1A] shadow-sm"
                                : "bg-[#062B1A] hover:bg-[#0B3E27] text-[#B5F456] shadow-xs"
                            }`}
                          >
                            <span>
                              {isCurrent
                                ? "Current Active Plan"
                                : !plan.available
                                ? "Pricing Pending Setup"
                                : busyPlanId === plan.id
                                ? "Creating Order..."
                                : usage?.hasActiveSubscription
                                ? `Upgrade to ${plan.name}`
                                : `Choose ${plan.name}`}
                            </span>
                            {!isCurrent && plan.available && <ArrowRight className="w-4 h-4" />}
                          </button>

                          {usage?.hasActiveSubscription && !isCurrent && plan.available && (
                            <button
                              type="button"
                              disabled={busyPlanId === plan.id}
                              onClick={() => handleScheduleDowngrade(plan)}
                              className={`w-full py-1.5 text-xs font-bold underline underline-offset-4 transition-colors ${
                                isUnlimited
                                  ? "text-white/70 hover:text-white"
                                  : "text-gray-500 hover:text-[#062B1A]"
                              }`}
                            >
                              Schedule switch at next billing cycle
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Pay-Per-Day Alternative Horizontal Banner */}
              <div className="bg-white rounded-[26px] border border-[#DCE8D8] p-6 flex items-center justify-between gap-6 shadow-2xs">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200/70 text-amber-600 flex items-center justify-center shrink-0">
                    <CreditCard className="w-6 h-6" />
                  </div>
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h3 className="font-display font-black text-base text-[#062B1A]">
                        Flexible Pay-Per-Day Publishing
                      </h3>
                      {dailyRateQuote && (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#EBF7F0] text-[#0C4E33] text-xs font-black">
                          {formatMinorCurrency(dailyRateQuote.dailyPriceMinor, dailyRateQuote.currency)} / day
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 font-medium">
                      {dailyRateQuote
                        ? `No monthly subscription needed — pick any duration between ${dailyRateQuote.minimumDurationDays} and ${dailyRateQuote.maximumDurationDays} days directly on the publish calendar.`
                        : "No monthly subscription needed — pay only for the exact active days you choose when publishing a listing."}
                    </p>
                  </div>
                </div>
                <Link
                  href="/seller/listings/new"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#F4F9F3] hover:bg-[#E7F3E5] border border-[#DCE8D8] text-[#062B1A] font-display font-black text-xs shrink-0 transition-colors"
                >
                  <span>Publish with Pay-Per-Day</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ) : historyFilter === "LEDGER" ? (
            /* Desktop Quota Ledger Table */
            <div className="bg-white rounded-[28px] border border-[#DCE8D8] overflow-hidden shadow-2xs">
              <div className="px-6 py-4 border-b border-[#E8F0E6] flex items-center justify-between">
                <div>
                  <h2 className="font-display font-black text-base text-[#062B1A]">
                    Listing-Day Quota Ledger
                  </h2>
                  <p className="text-xs text-gray-500 font-medium">
                    Real-time record of every quota credit, publish deduction, renewal, and refund.
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#F4F9F3] border border-[#DCE8D8] text-xs font-extrabold text-[#062B1A]">
                  {history?.ledgerEntries.length ?? 0} entries
                </span>
              </div>

              {!history || history.ledgerEntries.length === 0 ? (
                <div className="py-16 text-center space-y-2">
                  <History className="w-8 h-8 text-gray-300 mx-auto" />
                  <p className="text-sm font-extrabold text-gray-600">No listing-day activity yet</p>
                  <p className="text-xs text-gray-400">
                    Your quota credits and listing publish deductions will appear here.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#F9FCF8] border-b border-[#E8F0E6] text-[11px] font-black uppercase tracking-wider text-gray-500">
                        <th className="px-6 py-3.5">Activity</th>
                        <th className="px-6 py-3.5">Transaction Type</th>
                        <th className="px-6 py-3.5">Date</th>
                        <th className="px-6 py-3.5 text-right">Days Change</th>
                        <th className="px-6 py-3.5 text-right">Balance After</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFF5EE] text-xs">
                      {history.ledgerEntries.slice(0, 50).map((entry) => (
                        <tr key={entry.id} className="hover:bg-[#FAFDF9] transition-colors">
                          <td className="px-6 py-4 font-extrabold text-[#062B1A]">
                            {entry.description || entry.transactionType}
                          </td>
                          <td className="px-6 py-4">
                            <span className="inline-flex px-2.5 py-1 rounded-lg bg-[#F4F9F3] border border-[#E2EBE0] text-[10.5px] font-bold text-gray-600">
                              {entry.transactionType}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-gray-500 font-semibold">
                            {formatDate(entry.createdAt)}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <span
                              className={`inline-flex px-2.5 py-1 rounded-full font-display font-black tabular-nums ${
                                entry.quantity > 0
                                  ? "bg-emerald-50 text-emerald-700"
                                  : entry.quantity < 0
                                  ? "bg-rose-50 text-rose-600"
                                  : "bg-gray-100 text-gray-600"
                              }`}
                            >
                              {entry.quantity > 0 ? `+${entry.quantity}d` : `${entry.quantity}d`}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right font-display font-black text-[#062B1A] tabular-nums">
                            {entry.balanceAfter}d
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : (
            /* Desktop Payment Orders Table */
            <div className="bg-white rounded-[28px] border border-[#DCE8D8] overflow-hidden shadow-2xs">
              <div className="px-6 py-4 border-b border-[#E8F0E6] flex items-center justify-between">
                <div>
                  <h2 className="font-display font-black text-base text-[#062B1A]">
                    Payment Orders &amp; Invoices
                  </h2>
                  <p className="text-xs text-gray-500 font-medium">
                    History of subscription checkouts, upgrades, and pay-per-day listing orders.
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#F4F9F3] border border-[#DCE8D8] text-xs font-extrabold text-[#062B1A]">
                  {history?.paymentOrders.length ?? 0} orders
                </span>
              </div>

              {!history || history.paymentOrders.length === 0 ? (
                <div className="py-16 text-center space-y-2">
                  <Receipt className="w-8 h-8 text-gray-300 mx-auto" />
                  <p className="text-sm font-extrabold text-gray-600">No payment orders yet</p>
                  <p className="text-xs text-gray-400">
                    Subscription and pay-per-day payment orders will appear here once created.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#F9FCF8] border-b border-[#E8F0E6] text-[11px] font-black uppercase tracking-wider text-gray-500">
                        <th className="px-6 py-3.5">Order Type</th>
                        <th className="px-6 py-3.5">Reference</th>
                        <th className="px-6 py-3.5">Date</th>
                        <th className="px-6 py-3.5 text-right">Amount</th>
                        <th className="px-6 py-3.5 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFF5EE] text-xs">
                      {history.paymentOrders.slice(0, 50).map((ord) => (
                        <tr key={ord.id} className="hover:bg-[#FAFDF9] transition-colors">
                          <td className="px-6 py-4 font-extrabold text-[#062B1A]">
                            {ord.orderType === "PAY_PER_DAY"
                              ? `Pay-Per-Day (${ord.durationDays ?? 0} days)`
                              : ord.orderType.replace(/_/g, " ")}
                          </td>
                          <td className="px-6 py-4 font-mono text-[11px] text-gray-500">
                            {ord.providerOrderId || `#${ord.id}`}
                          </td>
                          <td className="px-6 py-4 text-gray-500 font-semibold">
                            {formatDate(ord.createdAt)}
                          </td>
                          <td className="px-6 py-4 text-right font-display font-black text-[#062B1A] tabular-nums">
                            {formatMinorCurrency(ord.totalAmountMinor, ord.currency)}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <span
                              className={`inline-flex px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                                ord.status === "VERIFIED"
                                  ? "bg-emerald-50 text-emerald-700"
                                  : ord.status === "FAILED"
                                  ? "bg-rose-50 text-rose-700"
                                  : "bg-amber-50 text-amber-700"
                              }`}
                            >
                              {ord.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ============================================================
          MOBILE BOTTOM-SHEET PAYMENT VERIFICATION MODAL
         ============================================================ */}
      {pendingOrder && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4">
          <div className="bg-white rounded-t-[30px] sm:rounded-[28px] max-w-md w-full p-5 pb-7 sm:pb-5 space-y-4 shadow-2xl border-t sm:border border-[#DCE8D8]">
            {/* Mobile Drag Handle */}
            <div className="w-10 h-1 rounded-full bg-gray-200 mx-auto sm:hidden" />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#EBF7F0] text-[#0C4E33] flex items-center justify-center">
                  <CreditCard className="w-4 h-4" />
                </div>
                <h3 className="font-display font-black text-base text-[#062B1A]">
                  Complete Payment
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPendingOrder(null)}
                className="w-8 h-8 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center active:scale-90"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#F5FAF4] border border-[#DCE8D8] p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500 font-semibold">Order ID</span>
                <span className="font-mono font-bold text-gray-900">{pendingOrder.providerOrderId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 font-semibold">Base Amount</span>
                <span className="font-bold">
                  {formatMinorCurrency(pendingOrder.baseAmountMinor, pendingOrder.currency)}
                </span>
              </div>
              {pendingOrder.taxAmountMinor > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-500 font-semibold">Tax</span>
                  <span className="font-bold">
                    {formatMinorCurrency(pendingOrder.taxAmountMinor, pendingOrder.currency)}
                  </span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-[#DCE8D8] text-sm font-black text-[#062B1A]">
                <span>Total Payable</span>
                <span>{formatMinorCurrency(pendingOrder.totalAmountMinor, pendingOrder.currency)}</span>
              </div>
            </div>

            <button
              type="button"
              disabled={verifying}
              onClick={handleConfirmPayment}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#062B1A] to-[#0C4E33] text-[#B5F456] font-display font-black text-xs flex items-center justify-center gap-2 active:scale-[0.98] transition-all disabled:opacity-60 shadow-md"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>
                {verifying
                  ? "Verifying Payment..."
                  : `Pay & Verify ${formatMinorCurrency(pendingOrder.totalAmountMinor, pendingOrder.currency)}`}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
