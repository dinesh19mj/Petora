"use client";

import React, { useState } from "react";
import { 
  CreditCard, 
  CheckCircle2, 
  Sparkles, 
  ShieldCheck, 
  Zap, 
  Clock, 
  ArrowRight
} from "lucide-react";
import { MOCK_SUBSCRIPTION_PLANS } from "@/lib/mockData";
import { formatCurrency } from "@/lib/utils";
import toast from "react-hot-toast";

export default function SellerSubscriptionsPage() {
  const [activePlanCode, setActivePlanCode] = useState<string>("PRO");
  const [billingPeriod, setBillingPeriod] = useState<"MONTHLY" | "ANNUAL">("MONTHLY");

  const currentUsage = {
    usedListings: 18,
    maxListings: 50,
    featuredSlotsUsed: 2,
    featuredSlotsMax: 5,
    expiresAt: "2026-12-10T00:00:00Z",
  };

  const handleUpgrade = (planCode: string) => {
    setActivePlanCode(planCode);
    toast.success(`Subscription upgraded to ${planCode} Plan!`);
  };

  return (
    <div className="min-h-screen bg-background py-8 sm:py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header */}
        <div className="pb-6 border-b border-border space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-petora-gold">
            <CreditCard className="w-3.5 h-3.5" />
            <span>Seller Plan & Quota Engine</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-black text-petora-forest">
            Listing Subscriptions & Entitlements
          </h1>
          <p className="text-sm text-muted-foreground max-w-2xl">
            Petora listing plans allow you to publish active livestock/botanical listings, unlock analytics, and manage incoming buyer leads.
          </p>
        </div>

        {/* Current Active Plan Status Bar */}
        <div className="bg-card p-6 sm:p-8 rounded-3xl border border-border shadow-card space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Current Active Subscription
              </span>
              <div className="flex items-center gap-2">
                <h3 className="font-serif font-black text-2xl text-petora-forest">
                  {activePlanCode} Plan
                </h3>
                <span className="px-3 py-1 rounded-full bg-petora-leaf/10 text-petora-leaf font-bold text-xs uppercase tracking-wide">
                  Active
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                Next billing cycle on <strong className="text-foreground">Dec 10, 2026</strong>. Historical leads and records remain accessible even if paused.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-petora-offwhite border border-border text-xs space-y-2 min-w-[240px]">
              <div className="flex justify-between font-bold text-foreground">
                <span>Listing Quota Consumption</span>
                <span>{currentUsage.usedListings} / {currentUsage.maxListings}</span>
              </div>
              <div className="w-full bg-border rounded-full h-2 overflow-hidden">
                <div
                  className="bg-petora-forest h-2 rounded-full transition-all"
                  style={{ width: `${(currentUsage.usedListings / currentUsage.maxListings) * 100}%` }}
                />
              </div>
              <span className="text-[11px] text-muted-foreground block text-right">
                {currentUsage.maxListings - currentUsage.usedListings} listings remaining
              </span>
            </div>
          </div>
        </div>

        {/* Available Plans Grid */}
        <div className="space-y-6">
          <div className="text-center space-y-1">
            <h2 className="font-serif font-bold text-2xl text-foreground">
              Select or Upgrade Your Seller Tier
            </h2>
            <p className="text-xs text-muted-foreground">
              Instant activation • No long-term lock-in • Unused quota rolls over upon annual renewal
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {MOCK_SUBSCRIPTION_PLANS.map((plan) => {
              const isCurrent = activePlanCode === plan.code;
              return (
                <div
                  key={plan.id}
                  className={`p-6 sm:p-8 rounded-3xl border-2 transition-all flex flex-col justify-between gap-6 ${
                    isCurrent
                      ? "border-petora-forest bg-petora-forest/5 shadow-elevated"
                      : "border-border bg-card hover:border-border/80 shadow-subtle"
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs uppercase tracking-wider text-petora-forest">
                        {plan.name}
                      </span>
                      {isCurrent && (
                        <span className="px-2.5 py-0.5 rounded-full bg-petora-forest text-white text-[10px] font-bold uppercase">
                          Current Tier
                        </span>
                      )}
                    </div>

                    <div className="flex items-baseline gap-1.5">
                      <span className="font-serif font-black text-3xl text-foreground">
                        {formatCurrency(plan.price)}
                      </span>
                      <span className="text-xs text-muted-foreground font-semibold">
                        / month
                      </span>
                    </div>

                    <div className="p-3 rounded-2xl bg-petora-offwhite border border-border/80 text-xs font-bold text-petora-forest">
                      Up to {plan.maxActiveListings} active catalog listings
                    </div>

                    <ul className="space-y-2 text-xs text-muted-foreground">
                      {plan.features.map((feature, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-petora-leaf flex-shrink-0 mt-0.5" />
                          <span className="leading-tight">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    onClick={() => handleUpgrade(plan.code)}
                    disabled={isCurrent}
                    className={`w-full py-3.5 rounded-xl font-bold text-xs tracking-wider uppercase transition-all shadow-sm ${
                      isCurrent
                        ? "bg-petora-offwhite text-muted-foreground border border-border cursor-default"
                        : "bg-petora-forest hover:bg-petora-forest-light text-white shadow-md hover:shadow"
                    }`}
                  >
                    {isCurrent ? "Active Plan" : `Upgrade to ${plan.code}`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

