"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Plus,
  Eye,
  MessageSquareCheck,
  PhoneCall,
  MessageCircle,
  CalendarCheck,
  TrendingUp,
  CheckCircle2,
  ArrowUpRight,
  Sparkles,
  CreditCard,
  FileSpreadsheet,
  Store,
  Phone,
  ShieldCheck,
  Clock,
  ChevronRight,
  Layers,
  MapPin,
  Star,
  Lock,
  ArrowRight,
  Compass,
  Crown,
  Megaphone
} from "lucide-react";
import MobileBottomNav from "@/components/layout/MobileBottomNav";
import { SubscriptionUsageCard } from "@/components/seller/SubscriptionUsageCard";
import { useAuthStore } from "@/stores/authStore";
import { upgradeToSeller, extractApiErrorMessage } from "@/lib/api/auth";
import {
  fetchSellerUsage,
  formatMinorCurrency,
  SubscriptionUsageDto
} from "@/lib/api/monetization";
import { fetchMyListingsRaw, ListingResponseDto } from "@/lib/api/listings";
import { fetchSellerEnquiries, recordEnquirySale } from "@/lib/api/enquiries";
import { formatCurrency, formatDate } from "@/lib/utils";
import toast from "react-hot-toast";

interface EnquiryRow {
  id: string;
  dbId?: number;
  listingTitle: string;
  customerName: string;
  customerPhone: string;
  quantity: number;
  contactMethod: string;
  status: "SUBMITTED" | "CONTACT_UNLOCKED" | "BOOKING_REQUESTED" | "COMPLETED";
  submittedAt: string;
  agreedPrice?: number;
  paymentReported?: boolean;
}

export default function SellerDashboardPage() {
  const { user, activeBusiness, setAuth } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const [upgradeBusinessName, setUpgradeBusinessName] = useState("");
  const [isUpgrading, setIsUpgrading] = useState(false);

  const [isRecordingPayment, setIsRecordingPayment] = useState(false);
  const [selectedEnquiry, setSelectedEnquiry] = useState<EnquiryRow | null>(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [transactionRef, setTransactionRef] = useState("");

  // Mobile leads tab filter
  const [mobileLeadFilter, setMobileLeadFilter] = useState<"ALL" | "ACTION" | "COMPLETED">("ALL");
  const [usage, setUsage] = useState<SubscriptionUsageDto | null>(null);
  const [myListings, setMyListings] = useState<ListingResponseDto[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryRow[]>([]);

  useEffect(() => {
    setMounted(true);
    let active = true;
    Promise.all([
      fetchSellerUsage().catch(() => null),
      fetchMyListingsRaw().catch(() => []),
      fetchSellerEnquiries().catch(() => []),
    ]).then(([usageRes, listingsRes, sellerEnqRes]) => {
      if (!active) return;
      setUsage(usageRes);
      setMyListings(listingsRes);
      setEnquiries(
        sellerEnqRes.map((e) => ({
          id: e.enquiryCode || `ENQ-${e.id}`,
          dbId: e.id,
          listingTitle: e.listingTitle,
          customerName: e.buyerName || "Petora Buyer",
          customerPhone: e.buyerPhone || "Verified Buyer",
          quantity: e.quantity || 1,
          contactMethod: e.preferredContact || "WHATSAPP",
          status: e.status,
          submittedAt: e.submittedAt || new Date().toISOString(),
          agreedPrice: e.agreedPrice != null ? Number(e.agreedPrice) : undefined,
          paymentReported: Boolean(e.paymentReported),
        }))
      );
    });
    return () => {
      active = false;
    };
  }, []);

  const handleRecordPaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEnquiry) return;

    const amountNum = Number(paymentAmount) || selectedEnquiry.agreedPrice || 0;
    try {
      if (selectedEnquiry.dbId) {
        await recordEnquirySale(selectedEnquiry.dbId, {
          agreedPrice: amountNum,
          paymentMethod,
          transactionRef: transactionRef.trim() || undefined,
        });
      }
      setEnquiries((prev) =>
        prev.map((item) =>
          item.id === selectedEnquiry.id
            ? { ...item, status: "COMPLETED", paymentReported: true, agreedPrice: amountNum }
            : item
        )
      );
      setIsRecordingPayment(false);
      toast.success(`External payment of ₹${amountNum} recorded (Seller-Reported).`);
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Could not record sale."));
    }
  };

  // Dynamic KPI Calculations from live listings & enquiries data:
  const activeListingsCount = myListings.filter((l) => l.status === "ACTIVE").length;
  const totalViews = myListings.reduce((sum, l) => sum + (l.viewsCount || 0), 0);
  const listingEnquiriesSum = myListings.reduce((sum, l) => sum + (l.enquiriesCount || 0), 0);
  const totalEnquiries = Math.max(listingEnquiriesSum, enquiries.length);
  const totalUnlocks = enquiries.filter((e) => e.status !== "SUBMITTED").length;
  const callClicks = enquiries.filter((e) => e.contactMethod === "PHONE").length;
  const whatsappClicks = enquiries.filter((e) => e.contactMethod === "WHATSAPP").length;
  const totalContactClicks = callClicks + whatsappClicks;
  const whatsappSharePct =
    totalContactClicks > 0 ? Math.round((whatsappClicks / totalContactClicks) * 100) : 0;
  const totalBookings = enquiries.filter(
    (e) => e.status === "BOOKING_REQUESTED" || e.status === "COMPLETED"
  ).length;
  const completedSales = enquiries.filter((e) => e.status === "COMPLETED").length;
  const reportedRevenue = enquiries
    .filter((e) => e.status === "COMPLETED")
    .reduce((sum, e) => sum + (e.agreedPrice || 0), 0);

  const enquiryConversionNum = totalViews > 0 ? (totalEnquiries / totalViews) * 100 : 0;
  const bookingConversionNum = totalEnquiries > 0 ? (totalBookings / totalEnquiries) * 100 : 0;
  const saleConversionNum = totalEnquiries > 0 ? (completedSales / totalEnquiries) * 100 : 0;

  const enquiryConversionRate = enquiryConversionNum.toFixed(1);
  const bookingConversionRate = bookingConversionNum.toFixed(1);
  const saleConversionRate = saleConversionNum.toFixed(1);

  // Filtered enquiries for mobile
  const filteredMobileEnquiries = enquiries.filter((item) => {
    if (mobileLeadFilter === "ACTION") return item.status !== "COMPLETED";
    if (mobileLeadFilter === "COMPLETED") return item.status === "COMPLETED";
    return true;
  });

  const isSeller = Boolean(user) && (user?.role === "SELLER" || user?.role === "PLATFORM_ADMIN");
  const sellerStoreName = activeBusiness?.businessName || user?.fullName || "My Petora Storefront";

  const handleUpgradeToSeller = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!upgradeBusinessName.trim()) {
      toast.error("Please enter your business or storefront name.");
      return;
    }

    setIsUpgrading(true);
    try {
      const res = await upgradeToSeller(upgradeBusinessName.trim());
      const authData = res.data;
      if (!authData?.accessToken) {
        throw new Error(res.message || "Upgrade failed. Please try again.");
      }

      if (typeof window !== "undefined" && authData.refreshToken) {
        localStorage.setItem("petora_refresh_token", authData.refreshToken);
      }

      const upgradedUser = {
        id: String(authData.userId),
        uuid: authData.userUuid,
        email: authData.email || "",
        phone: authData.phone || user?.phone || "",
        fullName: authData.fullName || user?.fullName || "Petora Seller",
        avatarUrl: user?.avatarUrl,
        role: "SELLER" as const,
        createdAt: user?.createdAt || new Date().toISOString(),
      };

      const resolvedBusinessName = authData.businessName || upgradeBusinessName.trim();
      const newBusiness = {
        id: `biz-${authData.userId}`,
        businessUuid: authData.userUuid,
        ownerUserUuid: authData.userUuid,
        businessName: resolvedBusinessName,
        slug: resolvedBusinessName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, ""),
        businessType: "BREEDER" as const,
        description: "Verified storefront on Petora",
        verificationStatus: "PENDING" as const,
        isActive: true,
      };

      setAuth(upgradedUser, authData.accessToken, [newBusiness]);
      toast.success(res.message || "Upgraded to Seller! Welcome to your Seller Dashboard.");
    } catch (error) {
      toast.error(extractApiErrorMessage(error, "Could not upgrade account. Please try again."));
    } finally {
      setIsUpgrading(false);
    }
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-[#F6F8F3] flex items-center justify-center px-4">
        <div className="w-8 h-8 border-2 border-[#0C4E33]/20 border-t-[#0C4E33] rounded-full animate-spin" />
      </div>
    );
  }

  // Gate: Do NOT show seller dashboard details for logged-out or normal USER accounts
  if (!isSeller) {
    return (
      <div className="min-h-screen bg-[#F6F8F3] px-4 pt-10 pb-32 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-[30px] border border-[#E2EBE0] shadow-[0_16px_42px_-14px_rgba(6,43,26,0.14)] overflow-hidden">
          <div className="bg-gradient-to-br from-[#062B1A] via-[#0B472E] to-[#126840] p-6 text-white text-center relative overflow-hidden">
            <div className="absolute -top-12 -right-12 w-36 h-36 bg-[#B5F456]/20 rounded-full blur-3xl pointer-events-none" />
            <div className="w-14 h-14 rounded-2xl bg-[#B5F456]/15 border border-[#B5F456]/35 text-[#B5F456] flex items-center justify-center mx-auto mb-3 relative z-10">
              <Store className="w-7 h-7" />
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-black/30 border border-[#B5F456]/30 text-[10px] font-extrabold text-[#B5F456] uppercase tracking-wider relative z-10">
              {user ? "Instant Seller Upgrade" : "Petora Seller Portal"}
            </span>
            <h1 className="font-display text-xl font-black text-white mt-2 relative z-10">
              {user ? "Upgrade Your Account to Seller" : "Sign In as a Verified Seller"}
            </h1>
          </div>

          <div className="p-6 space-y-4">
            {user ? (
              <>
                <div className="text-center space-y-1">
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Signed in as <strong className="text-gray-900">{user.fullName}</strong>{" "}
                    <span className="inline-block px-2 py-0.5 rounded-full bg-[#EBF7F0] text-[#0C4E33] font-bold text-[10px]">
                      Normal User
                    </span>
                  </p>
                  <p className="text-[11px] text-gray-500">
                    No need to create a new account — enter your business name below to unlock the Seller Dashboard immediately.
                  </p>
                </div>

                <form onSubmit={handleUpgradeToSeller} className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-600 mb-1">
                      Business / Storefront Name <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Store className="w-4 h-4 text-emerald-800/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        placeholder="e.g. Royal Paws Kennel & Aviary"
                        value={upgradeBusinessName}
                        onChange={(e) => setUpgradeBusinessName(e.target.value)}
                        className="w-full pl-10 pr-3.5 py-3 rounded-xl border border-[#D5DFD1] bg-[#FDFEFC] text-xs sm:text-sm font-semibold text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0C4E33]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isUpgrading}
                    className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#062B1A] via-[#0C4E33] to-[#126840] hover:brightness-110 text-[#B5F456] font-display font-black text-xs shadow-md flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all disabled:opacity-60 cursor-pointer"
                  >
                    {isUpgrading ? (
                      <span className="inline-flex items-center gap-2 text-white">
                        <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Upgrading Account...
                      </span>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        <span>Upgrade to Seller Now</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </form>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-100">
                  <Link
                    href="/explore"
                    className="py-2.5 px-3 rounded-2xl bg-[#F4F8F2] border border-[#DCE8D8] text-[#062B1A] font-bold text-xs flex items-center justify-center gap-1.5"
                  >
                    <Compass className="w-3.5 h-3.5 text-[#0C4E33]" />
                    <span>Explore</span>
                  </Link>
                  <Link
                    href="/account/enquiries"
                    className="py-2.5 px-3 rounded-2xl bg-[#F4F8F2] border border-[#DCE8D8] text-[#062B1A] font-bold text-xs flex items-center justify-center gap-1.5"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-[#0C4E33]" />
                    <span>My Enquiries</span>
                  </Link>
                </div>
              </>
            ) : (
              <div className="text-center space-y-4">
                <p className="text-xs text-gray-600 leading-relaxed">
                  Sign in with your phone number to access your Seller Dashboard or upgrade your existing Petora account to a Seller.
                </p>

                <div className="space-y-2.5 pt-1">
                  <Link
                    href="/auth/login"
                    className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#062B1A] to-[#0C4E33] text-[#B5F456] font-display font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.98] transition-all"
                  >
                    <span>Sign In to Continue</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    href="/auth/register?role=SELLER"
                    className="w-full py-2.5 rounded-2xl bg-[#F4F8F2] border border-[#DCE8D8] text-[#062B1A] font-bold text-xs flex items-center justify-center gap-1.5"
                  >
                    <Store className="w-3.5 h-3.5 text-[#0C4E33]" />
                    <span>Create New Seller Account</span>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">

      {/* ========================================================================= */}
      {/* MOBILE VIEW (block lg:hidden) - Modern App-like Seller Dashboard           */}
      {/* ========================================================================= */}
      <div className="block lg:hidden px-3.5 pt-3 pb-32 space-y-4 bg-[#F8FAF6] min-h-screen">

        {/* Storefront Identity & Status Card (Premium Mobile Seller Pass) */}
        <div className="bg-gradient-to-br from-[#062B1A] via-[#0B472E] to-[#0E593A] rounded-[28px] p-4 sm:p-5 text-white shadow-[0_18px_40px_-12px_rgba(6,43,26,0.5)] relative overflow-hidden ring-1 ring-inset ring-white/15">

          {/* Ambient Mesh Glows */}
          <div className="absolute -top-14 -right-12 w-40 h-40 bg-[#B5F456]/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-10 w-36 h-36 bg-[#04A3E7]/15 rounded-full blur-3xl pointer-events-none" />

          {/* Identity Row: Storefront Emblem + Name + Metallic PRO Plan Crest Badge */}
          <div className="flex items-start justify-between gap-3 mb-4 relative z-10">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="relative flex-shrink-0">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#B5F456] to-[#65C431] text-[#062B1A] flex items-center justify-center shadow-[0_6px_16px_rgba(181,244,86,0.3)] ring-2 ring-white/20">
                  <Store className="w-6 h-6 stroke-[2.3]" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-[#062B1A] flex items-center justify-center ring-2 ring-[#0B472E]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#B5F456]" />
                </div>
              </div>

              <div className="min-w-0 flex-1">
                <h1 className="font-display text-[18px] font-black text-white leading-tight tracking-tight truncate">
                  {sellerStoreName}
                </h1>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="inline-flex items-center gap-1 text-[11px] text-white/75 font-medium">
                    <Phone className="w-3 h-3 text-[#B5F456]/80 flex-shrink-0" />
                    <span>{user?.phone || "Verified Seller"}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Dynamic Plan Crest Badge */}
            <Link
              href="/seller/subscription"
              title={
                usage?.hasActiveSubscription
                  ? `Current Plan: ${usage.planName || usage.planCode}`
                  : "Pay-Per-Day Mode — Tap to Subscribe"
              }
              className="shrink-0 group active:scale-95 transition-transform"
            >
              <div
                className={`relative flex flex-col items-center justify-center w-12 h-12 rounded-2xl shadow-[0_8px_20px_-4px_rgba(245,158,11,0.55)] ring-1 ring-inset ring-white/60 ${usage?.hasActiveSubscription
                  ? "bg-gradient-to-br from-[#FEF08A] via-[#F59E0B] to-[#B45309] text-[#3B1D00]"
                  : "bg-gradient-to-br from-[#E3F2D4] via-[#B5F456] to-[#65C431] text-[#062B1A]"
                  }`}
              >
                <Crown className="w-4 h-4 fill-current stroke-[2] -mb-0.5" />
                <span className="font-display text-[9px] font-black tracking-wider leading-none mt-0.5 truncate max-w-[44px]">
                  {usage?.hasActiveSubscription
                    ? (usage.planCode || usage.planName || "PLAN").toUpperCase().slice(0, 7)
                    : "DAILY"}
                </span>
                <span className="text-[7px] font-extrabold uppercase tracking-widest opacity-80 leading-none mt-0.5">
                  {usage?.hasActiveSubscription ? "PLAN" : "PAY"}
                </span>
              </div>
            </Link>
          </div>

          {/* Dynamic Glassmorphic Quota & Performance Deck */}
          {(() => {
            const total = usage?.totalAllowance ?? 0;
            const used = (usage?.usedListingDays ?? 0) + (usage?.reservedListingDays ?? 0);
            const remaining = usage?.remainingListingDays ?? Math.max(0, total - used);
            const pct = usage?.unlimited
              ? 100
              : total > 0
                ? Math.min(100, Math.round((used / total) * 100))
                : (usage?.activePaidListings ?? 0) > 0
                  ? 100
                  : 0;

            return (
              <div className="p-3.5 rounded-2xl bg-black/25 backdrop-blur-md border border-white/10 space-y-2.5 relative z-10">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-white/85">
                    <Layers className="w-3.5 h-3.5 text-[#B5F456]" />
                    <span>
                      {usage?.hasActiveSubscription
                        ? usage.unlimited
                          ? "Unlimited Listing-Days"
                          : "Listing-Days Quota"
                        : "Active Paid Listings"}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {usage?.hasActiveSubscription ? (
                      usage.unlimited ? (
                        <>
                          <span className="text-xs font-black text-[#B5F456]">∞</span>
                          <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded-full bg-white/10 text-white/85">
                            {usage.currentActiveListings} live
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="text-xs font-black text-white">
                            {used} / {total}
                          </span>
                          <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded-full bg-white/10 text-white/80">
                            {remaining} left
                          </span>
                        </>
                      )
                    ) : (
                      <>
                        <span className="text-xs font-black text-white">
                          {usage?.activePaidListings ?? 0} live
                        </span>
                        <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded-full bg-white/10 text-white/80">
                          {usage?.activePaidDays ?? 0}d •{" "}
                          {formatMinorCurrency(usage?.totalPaidAmountMinor ?? 0, usage?.currency || "INR")}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Glowing Progress Track */}
                <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden p-[1px]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#B5F456] via-[#8EE014] to-emerald-300 shadow-[0_0_10px_rgba(181,244,86,0.55)] transition-all duration-500"
                    style={{ width: `${Math.max(pct, 4)}%` }}
                  />
                </div>
              </div>
            );
          })()}
        </div>

        {/* Quick Action Floating Dock */}
        <div className="bg-white rounded-[24px] p-2 border border-[#E3ECE0] shadow-[0_6px_20px_-8px_rgba(7,53,31,0.08)] grid grid-cols-4 gap-1 text-center">
          <Link
            href="/seller/listings/new"
            className="py-2.5 px-1 rounded-2xl hover:bg-[#F4F8F2] active:scale-95 transition-all flex flex-col items-center gap-1.5 group"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#0C4E33] to-[#16A34A] text-white flex items-center justify-center shadow-[0_4px_12px_rgba(12,78,51,0.25)] group-hover:scale-105 transition-transform">
              <Plus className="w-4.5 h-4.5 stroke-[2.6]" />
            </div>
            <div>
              <div className="text-[10.5px] font-extrabold text-gray-900 leading-tight">Add New</div>
              <div className="text-[9px] font-medium text-gray-400">New stock</div>
            </div>
          </Link>

          <Link
            href="/seller/listings"
            className="py-2.5 px-1 rounded-2xl hover:bg-[#F4F8F2] active:scale-95 transition-all flex flex-col items-center gap-1.5 group"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#062B1A] to-[#0E593A] text-[#B5F456] flex items-center justify-center shadow-[0_4px_12px_rgba(6,43,26,0.25)] group-hover:scale-105 transition-transform">
              <Layers className="w-4.5 h-4.5 stroke-[2.2]" />
            </div>
            <div>
              <div className="text-[10.5px] font-extrabold text-gray-900 leading-tight">My Listings</div>
              <div className="text-[9px] font-medium text-gray-400">
                {myListings.length} {myListings.length === 1 ? "item" : "items"}
              </div>
            </div>
          </Link>

          <Link
            href="/seller/subscription"
            className="py-2.5 px-1 rounded-2xl hover:bg-[#FFF9F2] active:scale-95 transition-all flex flex-col items-center gap-1.5 group"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-[0_4px_12px_rgba(245,158,11,0.25)] group-hover:scale-105 transition-transform">
              <CreditCard className="w-4.5 h-4.5 stroke-[2.2]" />
            </div>
            <div>
              <div className="text-[10.5px] font-extrabold text-gray-900 leading-tight">Plan</div>
              <div className="text-[9px] font-medium text-gray-400 truncate max-w-[68px]">
                {usage?.hasActiveSubscription ? usage.planName : "Pay/day"}
              </div>
            </div>
          </Link>

          <button
            onClick={() => toast.success("Downloading CSV Enquiry Report...")}
            className="py-2.5 px-1 rounded-2xl hover:bg-[#F2FAFE] active:scale-95 transition-all flex flex-col items-center gap-1.5 group"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#04A3E7] to-cyan-600 text-white flex items-center justify-center shadow-[0_4px_12px_rgba(4,163,231,0.25)] group-hover:scale-105 transition-transform">
              <FileSpreadsheet className="w-4.5 h-4.5 stroke-[2.2]" />
            </div>
            <div>
              <div className="text-[10.5px] font-extrabold text-gray-900 leading-tight">Export</div>
              <div className="text-[9px] font-medium text-gray-400">Reports</div>
            </div>
          </button>
        </div>

        {/* Hero Banner Ads Quick Promo Card */}
        <Link
          href="/seller/ads"
          className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl bg-gradient-to-r from-[#062B1A] via-[#0B472E] to-[#0E593A] text-white shadow-sm active:scale-[0.99] transition-transform"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#B5F456]/20 border border-[#B5F456]/35 text-[#B5F456] flex items-center justify-center shrink-0">
              <Megaphone className="w-4 h-4" />
            </div>
            <span className="font-display font-black text-xs text-white truncate">
              Spotlight Ads
            </span>
          </div>
          <span className="px-3 py-1.5 rounded-xl bg-[#B5F456] text-[#062B1A] font-display font-black text-[10.5px] shrink-0">
            Book Ad →
          </span>
        </Link>

        {/* Live Subscription & Listing-Day Quota Card */}
        <SubscriptionUsageCard />

        {/* Storefront Pulse — Signature Mobile Bento Analytics */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#0C4E33]" />
              </span>
              <h2 className="font-display font-black text-[15px] text-[#062B1A] tracking-tight">
                Business Insights
              </h2>
            </div>
            <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-[#0C4E33] bg-[#EBF7F0] border border-[#CFE8D6] px-2.5 py-0.5 rounded-full">
              <Sparkles className="w-2.5 h-2.5" />
              30D Live
            </span>
          </div>

          {/* 1. Featured Full-Width Dark Emerald Revenue Showcase */}
          <div className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-[#062B1A] via-[#0B472E] to-[#0F5D3C] p-4 text-white shadow-[0_14px_30px_-12px_rgba(6,43,26,0.5)] ring-1 ring-inset ring-white/15">
            <div className="absolute -top-12 -right-10 w-36 h-36 rounded-full bg-[#B5F456]/20 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-14 -left-10 w-32 h-32 rounded-full bg-[#04A3E7]/15 blur-3xl pointer-events-none" />

            <div className="relative flex items-center justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-white/70">
                  <CalendarCheck className="w-3.5 h-3.5 text-[#B5F456]" />
                  <span>Reported Revenue</span>
                </div>
                <div className="font-display text-[26px] font-black text-[#B5F456] tracking-tight leading-none tabular-nums">
                  {formatCurrency(reportedRevenue)}
                </div>
                <div className="inline-flex items-center gap-1.5 pt-1 text-[10.5px] font-bold text-white/85">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#B5F456]" />
                  <span>{completedSales} Deals Closed</span>
                </div>
              </div>

              {/* Right Close-Rate Pill + Mini Pulse Bars */}
              <div className="flex flex-col items-end justify-between gap-2.5 shrink-0">
                <span className="px-2.5 py-1 rounded-full bg-white/12 backdrop-blur-md border border-white/15 text-[10px] font-black text-[#B5F456]">
                  {saleConversionRate}% Close
                </span>
                <div className="flex items-end gap-1 h-7 px-2 py-1 rounded-xl bg-black/20 border border-white/10">
                  <span className="w-1.5 h-2.5 rounded-full bg-[#B5F456]/45" />
                  <span className="w-1.5 h-4 rounded-full bg-[#B5F456]/70" />
                  <span className="w-1.5 h-3 rounded-full bg-[#B5F456]/55" />
                  <span className="w-1.5 h-5 rounded-full bg-[#B5F456]" />
                </div>
              </div>
            </div>
          </div>

          {/* 2. Side-by-Side Tactile Stat Tiles (Enquiries + Catalog Reach) */}
          <div className="grid grid-cols-2 gap-2.5">
            {/* Buyer Enquiries */}
            <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#F3FBF5] via-white to-[#E6F6EB] p-3.5 border border-[#D4EBD9] shadow-[0_10px_24px_-12px_rgba(12,78,51,0.16)] flex flex-col justify-between gap-3">
              <div className="absolute -bottom-6 -right-6 w-20 h-20 rounded-full bg-[#B5F456]/25 blur-2xl pointer-events-none" />

              <div className="relative flex items-center justify-between gap-1.5">
                <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#0C4E33] to-[#16A34A] text-white shadow-[0_6px_14px_-4px_rgba(12,78,51,0.45)] flex items-center justify-center shrink-0">
                  <MessageSquareCheck className="w-4 h-4 stroke-[2.3]" />
                </div>
                <span className="px-2 py-0.5 rounded-full bg-white/90 border border-[#CFE8D6] text-[10px] font-black text-[#0C4E33] shadow-2xs">
                  {enquiryConversionRate}%
                </span>
              </div>

              <div className="relative">
                <div className="font-display text-[28px] font-black text-[#062B1A] leading-none tracking-tight tabular-nums">
                  {totalEnquiries}
                </div>
                <div className="text-[11px] font-extrabold text-[#0C4E33]/80 mt-1">
                  Buyer Enquiries
                </div>
              </div>

              <div className="relative px-2.5 py-1.5 rounded-xl bg-white/85 backdrop-blur-xs border border-[#DCEEE0] flex items-center justify-between text-[10px]">
                <span className="font-bold text-gray-500">Unlocked</span>
                <span className="font-display font-black text-[#0C4E33] tabular-nums">
                  {totalUnlocks}
                </span>
              </div>
            </div>

            {/* Catalog Views */}
            <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#F0F9FF] via-white to-[#E2F3FD] p-3.5 border border-[#CCE7F8] shadow-[0_10px_24px_-12px_rgba(2,132,199,0.18)] flex flex-col justify-between gap-3">
              <div className="absolute -bottom-6 -right-6 w-20 h-20 rounded-full bg-[#04A3E7]/20 blur-2xl pointer-events-none" />

              <div className="relative flex items-center justify-between gap-1.5">
                <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#0284C7] to-[#06B6D4] text-white shadow-[0_6px_14px_-4px_rgba(2,132,199,0.45)] flex items-center justify-center shrink-0">
                  <Eye className="w-4 h-4 stroke-[2.3]" />
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/90 border border-emerald-200 text-[10px] font-black text-emerald-700 shadow-2xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  {activeListingsCount} Live
                </span>
              </div>

              <div className="relative">
                <div className="font-display text-[28px] font-black text-[#062B1A] leading-none tracking-tight tabular-nums">
                  {totalViews.toLocaleString()}
                </div>
                <div className="text-[11px] font-extrabold text-[#0369A1]/85 mt-1">
                  Catalog Views
                </div>
              </div>

              <div className="relative px-2.5 py-1.5 rounded-xl bg-white/85 backdrop-blur-xs border border-[#D4EAF8] flex items-center justify-between text-[10px]">
                <span className="font-bold text-gray-500">Inventory</span>
                <span className="font-display font-black text-[#0284C7] tabular-nums">
                  {myListings.length} {myListings.length === 1 ? "item" : "items"}
                </span>
              </div>
            </div>
          </div>

          {/* 3. Horizontal Direct Leads & Channel Split Strip */}
          <div className="bg-white rounded-[22px] border border-[#E3ECE0] p-3.5 shadow-[0_6px_18px_-10px_rgba(6,43,26,0.08)] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-amber-50 border border-amber-200/70 text-amber-600 flex items-center justify-center shrink-0">
                  <PhoneCall className="w-4 h-4 stroke-[2.3]" />
                </div>
                <div>
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400">
                    Contact Leads
                  </div>
                  <div className="font-display text-lg font-black text-[#062B1A] leading-tight tabular-nums">
                    {callClicks + whatsappClicks}
                    <span className="text-[10.5px] font-semibold text-gray-400 ml-1">clicks</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EAFBF0] border border-[#C8F2D6] text-[10px] font-black text-[#15803D]">
                  <MessageCircle className="w-3 h-3" /> {whatsappClicks} WA
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EEF7EC] border border-[#D4E9D0] text-[10px] font-black text-[#0C4E33]">
                  <PhoneCall className="w-3 h-3" /> {callClicks} Calls
                </span>
              </div>
            </div>

            <div className="w-full h-2 rounded-full bg-[#F1F5F0] overflow-hidden flex">
              {totalContactClicks > 0 ? (
                <>
                  <div
                    className="bg-gradient-to-r from-[#22C55E] to-[#16A34A] h-full transition-all"
                    style={{ width: `${whatsappSharePct}%` }}
                  />
                  <div className="bg-[#0C4E33] h-full flex-1" />
                </>
              ) : (
                <div className="w-full h-full bg-gradient-to-r from-[#E6EFE4] via-[#DCE8D8] to-[#E6EFE4]" />
              )}
            </div>
          </div>
        </div>

        {/* Visual Conversion Funnel Card — SVG Radial Ring Journey */}
        <div className="relative overflow-hidden p-4 rounded-[26px] bg-gradient-to-br from-white via-[#FCFDFB] to-[#F2F8F2] border border-[#DCEADF] shadow-[0_12px_28px_-14px_rgba(6,43,26,0.12)] space-y-4">
          {/* Subtle Ambient Botanical Glow */}
          <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-[#B5F456]/15 blur-2xl pointer-events-none" />

          {/* Header */}
          <div className="relative flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-2xl bg-[#062B1A] text-[#B5F456] flex items-center justify-center shadow-xs shrink-0">
                <TrendingUp className="w-4 h-4 stroke-[2.4]" />
              </div>
              <div>
                <h3 className="font-display font-black text-sm text-[#062B1A] leading-none">
                  Buyer Journey
                </h3>
                <p className="text-[10px] font-semibold text-gray-400 mt-0.5">
                  Live conversion rings
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-[10px] font-black text-[#0C4E33] bg-white border border-[#D4EAD8] px-2.5 py-1 rounded-full shadow-2xs shrink-0">
              <Sparkles className="w-2.5 h-2.5 text-emerald-600" />
              Healthy
            </span>
          </div>

          {/* 3 Sculptural SVG Radial Rings with Flow Chevrons */}
          <div className="relative flex items-center justify-between gap-1 pt-1">
            {(
              [
                {
                  id: "leads",
                  label: "Leads",
                  sub: `${totalEnquiries} enquiries`,
                  pctText: `${enquiryConversionRate}%`,
                  pctVal: Math.min(100, Math.max(0, enquiryConversionNum)),
                  track: "#E5F3EA",
                  stroke: "#0C4E33",
                  dot: "#16A34A",
                  pillBg: "bg-[#EBF7F0] text-[#0C4E33]",
                },
                {
                  id: "bookings",
                  label: "Bookings",
                  sub: `${totalBookings} booked`,
                  pctText: `${bookingConversionRate}%`,
                  pctVal: Math.min(100, Math.max(0, bookingConversionNum)),
                  track: "#E4F3FC",
                  stroke: "#0284C7",
                  dot: "#04A3E7",
                  pillBg: "bg-[#E8F6FE] text-[#0369A1]",
                },
                {
                  id: "closed",
                  label: "Closed",
                  sub: `${completedSales} deals`,
                  pctText: `${saleConversionRate}%`,
                  pctVal: Math.min(100, Math.max(0, saleConversionNum)),
                  track: "#ECF6DC",
                  stroke: "#65A30D",
                  dot: "#84CC16",
                  pillBg: "bg-[#F0F9E2] text-[#3F6212]",
                },
              ] as const
            ).map((stage, idx) => {
              const r = 30;
              const circ = 2 * Math.PI * r;
              const dashOffset = circ - (Math.max(stage.pctVal, 3) / 100) * circ;
              return (
                <React.Fragment key={stage.id}>
                  <div className="flex-1 flex flex-col items-center text-center gap-2">
                    {/* Radial SVG Gauge */}
                    <div className="relative w-[76px] h-[76px] flex items-center justify-center">
                      <svg className="w-full h-full -rotate-90" viewBox="0 0 72 72">
                        <circle
                          cx="36"
                          cy="36"
                          r={r}
                          fill="none"
                          stroke={stage.track}
                          strokeWidth="6"
                        />
                        <circle
                          cx="36"
                          cy="36"
                          r={r}
                          fill="none"
                          stroke={stage.stroke}
                          strokeWidth="6"
                          strokeLinecap="round"
                          strokeDasharray={circ}
                          strokeDashoffset={dashOffset}
                          className="transition-all duration-700 ease-out"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="font-display text-[13px] font-black text-[#062B1A] leading-none tabular-nums">
                          {stage.pctText}
                        </span>
                      </div>
                    </div>

                    {/* Label + Count Pill */}
                    <div className="space-y-1">
                      <div className="font-display text-xs font-black text-[#062B1A] leading-none">
                        {stage.label}
                      </div>
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[9.5px] font-bold ${stage.pillBg}`}
                      >
                        {stage.sub}
                      </span>
                    </div>
                  </div>

                  {idx < 2 && (
                    <ChevronRight className="w-4 h-4 text-gray-300 shrink-0 -mt-7" />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Recent Buyer Enquiries CRM Section */}
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between px-1">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#16A34A] animate-pulse" />
                <h2 className="font-display font-black text-sm text-gray-900 tracking-tight">
                  Recent Buyer Enquiries
                </h2>
              </div>
              <p className="text-[11px] text-gray-500 mt-0.5">Direct verified leads unlocked for your store</p>
            </div>
            <span className="text-[11px] font-extrabold text-[#062B1A] bg-[#E3F2D4] border border-[#C8E4AE] px-2.5 py-1 rounded-full">
              {enquiries.length} Total
            </span>
          </div>

          {/* Stylish Segmented Filter Pills */}
          <div className="flex items-center gap-1 p-1 rounded-2xl bg-[#E9EFE6] border border-[#DCE6D8]">
            <button
              onClick={() => setMobileLeadFilter("ALL")}
              className={`flex-1 py-2 rounded-xl font-extrabold text-[11px] transition-all ${mobileLeadFilter === "ALL"
                ? "bg-[#062B1A] text-[#B5F456] shadow-sm"
                : "text-gray-600 hover:text-gray-900"
                }`}
            >
              All ({enquiries.length})
            </button>
            <button
              onClick={() => setMobileLeadFilter("ACTION")}
              className={`flex-1 py-2 rounded-xl font-extrabold text-[11px] transition-all ${mobileLeadFilter === "ACTION"
                ? "bg-[#062B1A] text-[#B5F456] shadow-sm"
                : "text-gray-600 hover:text-gray-900"
                }`}
            >
              Pending ({enquiries.filter(e => e.status !== "COMPLETED").length})
            </button>
            <button
              onClick={() => setMobileLeadFilter("COMPLETED")}
              className={`flex-1 py-2 rounded-xl font-extrabold text-[11px] transition-all ${mobileLeadFilter === "COMPLETED"
                ? "bg-[#062B1A] text-[#B5F456] shadow-sm"
                : "text-gray-600 hover:text-gray-900"
                }`}
            >
              Closed ({enquiries.filter(e => e.status === "COMPLETED").length})
            </button>
          </div>

          {/* Upgraded CRM Lead Cards Feed */}
          <div className="space-y-3">
            {filteredMobileEnquiries.map((enq) => {
              const whatsappUrl = `https://wa.me/${enq.customerPhone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                `Hi ${enq.customerName}, this is Royal Paws Kennel. Thank you for your inquiry for "${enq.listingTitle}" on Petora.`
              )}`;

              const isCompleted = enq.status === "COMPLETED";
              const isBooking = enq.status === "BOOKING_REQUESTED";

              return (
                <div
                  key={enq.id}
                  className="bg-white rounded-[24px] border border-[#E3ECE0] p-4 shadow-[0_6px_20px_-8px_rgba(7,53,31,0.07)] space-y-3 relative overflow-hidden"
                >
                  {/* Subtle Top Accent Bar by Status */}
                  <div className={`absolute top-0 inset-x-0 h-1 ${isCompleted
                    ? "bg-gradient-to-r from-emerald-500 to-[#B5F456]"
                    : isBooking
                      ? "bg-gradient-to-r from-amber-400 to-orange-500"
                      : "bg-gradient-to-r from-[#04A3E7] to-cyan-400"
                    }`} />

                  {/* Lead Header */}
                  <div className="flex items-start justify-between gap-2 pt-0.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#0C4E33] to-[#16A34A] text-white font-display font-black text-sm flex items-center justify-center shrink-0 shadow-xs">
                        {enq.customerName.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <div className="font-display font-extrabold text-[13px] text-gray-900 leading-tight truncate">
                          {enq.customerName}
                        </div>
                        <div className="text-[10.5px] text-gray-500 font-mono mt-0.5 flex items-center gap-1.5">
                          <span>{enq.customerPhone}</span>
                        </div>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[9px] font-extrabold tracking-wider uppercase shrink-0 ${isCompleted
                        ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                        : isBooking
                          ? "bg-amber-50 text-amber-800 border border-amber-200"
                          : "bg-sky-50 text-sky-800 border border-sky-200"
                        }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${isCompleted ? "bg-emerald-500" : isBooking ? "bg-amber-500" : "bg-sky-500"
                        }`} />
                      {enq.status.replace(/_/g, " ")}
                    </span>
                  </div>

                  {/* Product Inquired Box */}
                  <div className="p-3 rounded-2xl bg-[#F6F9F4] border border-[#E5EFE0] space-y-1.5">
                    <div className="font-bold text-xs text-gray-900 line-clamp-1">
                      {enq.listingTitle}
                    </div>
                    <div className="flex items-center justify-between text-[10.5px] text-gray-500">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-[#0C4E33] bg-white border border-[#DCE8D8] px-2 py-0.5 rounded-md">
                          Qty: {enq.quantity}
                        </span>
                        <span className="font-semibold text-gray-600">
                          via {enq.contactMethod === "WHATSAPP" ? "WhatsApp" : "Phone"}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[10px] text-gray-400 font-medium">
                        <Clock className="w-3 h-3" />
                        {formatDate(enq.submittedAt)}
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons: Call, WhatsApp, Record Sale */}
                  <div className="flex items-center gap-2 pt-0.5">
                    <a
                      href={`tel:${enq.customerPhone}`}
                      className="py-2.5 px-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95 transition-all"
                    >
                      <Phone className="w-3.5 h-3.5 text-gray-600" />
                      <span>Call</span>
                    </a>

                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-2.5 px-3 rounded-xl bg-[#25D366]/12 hover:bg-[#25D366]/20 text-[#128C7E] border border-[#25D366]/30 text-xs font-extrabold flex items-center justify-center gap-1.5 active:scale-95 transition-all"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
                      <span>WhatsApp</span>
                    </a>

                    {!isCompleted ? (
                      <button
                        onClick={() => {
                          setSelectedEnquiry(enq);
                          setPaymentAmount(enq.agreedPrice ? String(enq.agreedPrice) : "");
                          setIsRecordingPayment(true);
                        }}
                        className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#062B1A] to-[#0C4E33] text-[#B5F456] text-xs font-extrabold shadow-sm flex items-center justify-center gap-1 active:scale-95 transition-all whitespace-nowrap"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Record Sale</span>
                      </button>
                    ) : (
                      <div className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-extrabold text-center border border-emerald-200 flex items-center justify-center gap-1 whitespace-nowrap">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{formatCurrency(enq.agreedPrice || 0)}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* DESKTOP VIEW (hidden lg:block) - 100% UNTOUCHED ORIGINAL DESKTOP DESIGN    */}
      {/* ========================================================================= */}
      <div className="hidden lg:block py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">

          {/* Top Bar: Storefront info & Quick Actions */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-border">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full bg-petora-leaf/10 text-petora-leaf text-xs font-bold uppercase tracking-wider">
                  {usage?.hasActiveSubscription
                    ? `${usage.planName || usage.planCode} Plan • Active`
                    : "Pay-Per-Day • Active"}
                </span>
                <span className="text-xs text-muted-foreground">
                  {usage?.hasActiveSubscription
                    ? usage.unlimited
                      ? `Unlimited Listing-Days • ${usage.currentActiveListings} Active`
                      : `Listing-Days: ${(usage.usedListingDays ?? 0) + (usage.reservedListingDays ?? 0)} / ${usage.totalAllowance ?? 0} Used (${usage.remainingListingDays ?? 0} left)`
                    : `Active Paid Listings: ${usage?.activePaidListings ?? 0} • ${usage?.activePaidDays ?? 0} paid days`}
                </span>
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl font-black text-petora-forest">
                {sellerStoreName}
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                Seller Discovery Dashboard • {user?.phone || "Verified Seller"}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => {
                  toast.success("Downloading CSV Enquiry Report...");
                }}
                className="px-4 py-2.5 rounded-xl border border-border bg-card hover:bg-petora-offwhite text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <FileSpreadsheet className="w-4 h-4 text-petora-forest" />
                <span>Export Report</span>
              </button>

              <Link
                href="/seller/listings"
                className="px-4 py-2.5 rounded-xl border border-border bg-card hover:bg-petora-offwhite text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <Layers className="w-4 h-4 text-petora-forest" />
                <span>My Listings ({myListings.length})</span>
              </Link>

              <Link
                href="/seller/ads"
                className="px-4 py-2.5 rounded-xl border border-[#0C4E33]/25 bg-[#EEF7EC] hover:bg-[#E1F2DE] text-[#062B1A] text-xs font-extrabold flex items-center gap-1.5 transition-colors"
              >
                <Megaphone className="w-4 h-4 text-[#0C4E33]" />
                <span>Spotlight Ads</span>
              </Link>

              <Link
                href="/seller/subscription"
                className="px-4 py-2.5 rounded-xl border border-border bg-card hover:bg-petora-offwhite text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <CreditCard className="w-4 h-4 text-petora-gold" />
                <span>Manage Plan</span>
              </Link>

              <Link
                href="/seller/listings/new"
                className="px-5 py-2.5 rounded-xl bg-petora-forest hover:bg-petora-forest-light text-white text-xs font-bold shadow-sm transition-all flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Publish Listing</span>
              </Link>
            </div>
          </div>

          {/* Live Subscription & Listing-Day Quota Card */}
          <SubscriptionUsageCard />

          {/* Section 11 KPI Cards Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">

            {/* Card 1: Listing Views */}
            <div className="bg-card p-5 rounded-3xl border border-border shadow-subtle space-y-2">
              <div className="flex items-center justify-between text-muted-foreground text-xs font-semibold">
                <span>Listing Views</span>
                <Eye className="w-4 h-4 text-petora-forest" />
              </div>
              <div className="font-serif font-black text-2xl sm:text-3xl text-foreground">
                {totalViews.toLocaleString()}
              </div>
              <div className="text-[11px] text-petora-leaf font-bold flex items-center gap-1">
                <span>{activeListingsCount} Live • {myListings.length} Total Listings</span>
              </div>
            </div>

            {/* Card 2: Total Enquiries & Unlocks */}
            <div className="bg-card p-5 rounded-3xl border border-border shadow-subtle space-y-2">
              <div className="flex items-center justify-between text-muted-foreground text-xs font-semibold">
                <span>Enquiries & Unlocks</span>
                <MessageSquareCheck className="w-4 h-4 text-petora-leaf" />
              </div>
              <div className="font-serif font-black text-2xl sm:text-3xl text-foreground">
                {totalEnquiries}
              </div>
              <div className="text-[11px] text-muted-foreground flex items-center gap-2">
                <span className="text-petora-forest font-semibold">{totalUnlocks} Unlocked</span>
                <span>• {enquiryConversionRate}% View-to-Lead</span>
              </div>
            </div>

            {/* Card 3: Contact Actions (Call + WhatsApp) */}
            <div className="bg-card p-5 rounded-3xl border border-border shadow-subtle space-y-2">
              <div className="flex items-center justify-between text-muted-foreground text-xs font-semibold">
                <span>Direct Contact Clicks</span>
                <PhoneCall className="w-4 h-4 text-petora-gold" />
              </div>
              <div className="font-serif font-black text-2xl sm:text-3xl text-foreground">
                {callClicks + whatsappClicks}
              </div>
              <div className="text-[11px] text-muted-foreground flex items-center gap-2">
                <span className="flex items-center gap-1 text-[#25D366] font-bold">
                  <MessageCircle className="w-3 h-3" /> {whatsappClicks} WA
                </span>
                <span>•</span>
                <span className="flex items-center gap-1 text-petora-forest font-bold">
                  <PhoneCall className="w-3 h-3" /> {callClicks} Calls
                </span>
              </div>
            </div>

            {/* Card 4: External Reported Sales */}
            <div className="bg-card p-5 rounded-3xl border border-border shadow-subtle space-y-2">
              <div className="flex items-center justify-between text-muted-foreground text-xs font-semibold">
                <span>Reported Sales</span>
                <CalendarCheck className="w-4 h-4 text-petora-forest" />
              </div>
              <div className="font-serif font-black text-2xl sm:text-3xl text-petora-forest">
                {formatCurrency(reportedRevenue)}
              </div>
              <div className="text-[11px] text-muted-foreground">
                {completedSales} Deals Closed ({saleConversionRate}% Close Rate)
              </div>
            </div>
          </div>

          {/* Conversion Rate Funnel Summary Strip */}
          <div className="bg-petora-forest text-white p-6 rounded-3xl shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-widest text-petora-gold">
                Conversion Performance
              </span>
              <h3 className="font-serif font-bold text-xl leading-tight">
                Seller Discovery Funnel
              </h3>
              <p className="text-xs text-white/80 max-w-md">
                Formulas calibrated to unique leads: Views → Enquiries ({enquiryConversionRate}%) → Bookings ({bookingConversionRate}%) → Completed Sales ({saleConversionRate}%).
              </p>
            </div>

            <div className="flex items-center gap-4 sm:gap-8 text-center">
              <div>
                <span className="text-2xl font-black text-petora-gold font-serif">{enquiryConversionRate}%</span>
                <span className="block text-[10px] text-white/70 uppercase">Enquiry Rate</span>
              </div>
              <div className="w-px h-8 bg-white/20" />
              <div>
                <span className="text-2xl font-black text-white font-serif">{bookingConversionRate}%</span>
                <span className="block text-[10px] text-white/70 uppercase">Booking Rate</span>
              </div>
              <div className="w-px h-8 bg-white/20" />
              <div>
                <span className="text-2xl font-black text-petora-leaf font-serif">{saleConversionRate}%</span>
                <span className="block text-[10px] text-white/70 uppercase">Sale Rate</span>
              </div>
            </div>
          </div>

          {/* Recent Enquiries & Leads Management Table */}
          <div className="bg-card rounded-3xl border border-border shadow-card overflow-hidden">
            <div className="p-6 border-b border-border flex items-center justify-between">
              <div>
                <h3 className="font-serif font-bold text-xl text-petora-forest">
                  Recent Inquiries & Leads
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Customers who have submitted enquiries and unlocked your direct phone/WhatsApp
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-petora-offwhite text-muted-foreground font-bold uppercase tracking-wider border-b border-border">
                  <tr>
                    <th className="py-3.5 px-6">Enquiry ID / Date</th>
                    <th className="py-3.5 px-6">Product Item</th>
                    <th className="py-3.5 px-6">Customer Name & Phone</th>
                    <th className="py-3.5 px-6">Status</th>
                    <th className="py-3.5 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60 font-medium">
                  {enquiries.map((enq) => (
                    <tr key={enq.id} className="hover:bg-petora-offwhite/50 transition-colors">
                      <td className="py-4 px-6">
                        <div className="font-bold text-foreground font-mono">{enq.id}</div>
                        <div className="text-muted-foreground text-[10px]">{formatDate(enq.submittedAt)}</div>
                      </td>
                      <td className="py-4 px-6 max-w-xs">
                        <div className="font-semibold text-foreground truncate">{enq.listingTitle}</div>
                        <div className="text-muted-foreground text-[11px]">Qty: {enq.quantity}</div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="font-bold text-foreground">{enq.customerName}</div>
                        <div className="text-muted-foreground text-[11px] font-mono">{enq.customerPhone}</div>
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={`inline-flex px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase ${enq.status === "COMPLETED"
                            ? "bg-petora-leaf/10 text-petora-leaf"
                            : enq.status === "BOOKING_REQUESTED"
                              ? "bg-petora-gold/20 text-amber-800"
                              : "bg-petora-forest/10 text-petora-forest"
                            }`}
                        >
                          {enq.status.replace(/_/g, " ")}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        {enq.status !== "COMPLETED" ? (
                          <button
                            onClick={() => {
                              setSelectedEnquiry(enq);
                              setPaymentAmount(enq.agreedPrice ? String(enq.agreedPrice) : "");
                              setIsRecordingPayment(true);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-petora-forest hover:bg-petora-forest-light text-white font-bold text-[11px] shadow-sm transition-all"
                          >
                            Record Payment
                          </button>
                        ) : (
                          <span className="text-petora-leaf font-semibold text-[11px] flex items-center justify-end gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Paid ({formatCurrency(enq.agreedPrice || 0)})</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Bottom Navigation Bar on Mobile */}
      <MobileBottomNav />

      {/* Record External Payment Modal */}
      {isRecordingPayment && selectedEnquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-card rounded-3xl shadow-2xl border border-border p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div>
                <h3 className="font-serif font-bold text-lg text-petora-forest">
                  Record Off-Platform Payment
                </h3>
                <p className="text-xs text-muted-foreground">
                  Enquiry ID: {selectedEnquiry.id} • {selectedEnquiry.customerName}
                </p>
              </div>
              <button
                onClick={() => setIsRecordingPayment(false)}
                className="text-muted-foreground hover:text-foreground text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleRecordPaymentSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  Agreed Payment Amount (₹) *
                </label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 14000"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-sm font-bold focus:outline-none focus:ring-2 focus:ring-petora-forest"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  Payment Method Received
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-xs font-semibold focus:outline-none"
                >
                  <option value="UPI">Google Pay / PhonePe / UPI</option>
                  <option value="BANK_TRANSFER">IMPS / NEFT / Bank Transfer</option>
                  <option value="CASH">Cash on Inspection / Pickup</option>
                  <option value="OTHER">Other External Channel</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  External Reference / UTR Number
                </label>
                <input
                  type="text"
                  placeholder="e.g. UPI Ref / Bank Txn ID"
                  value={transactionRef}
                  onChange={(e) => setTransactionRef(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-xs font-mono focus:outline-none"
                />
              </div>

              <div className="p-3 rounded-xl bg-petora-offwhite border border-border text-[11px] text-muted-foreground leading-relaxed">
                <strong>Platform Notice:</strong> This external payment is logged for your business records and seller analytics. It will be reported as &quot;Seller-Reported&quot; to the customer.
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsRecordingPayment(false)}
                  className="px-4 py-2 rounded-xl border border-border text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-petora-forest hover:bg-petora-forest-light text-white font-bold text-xs shadow-sm"
                >
                  Confirm &amp; Mark Sale Completed
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
