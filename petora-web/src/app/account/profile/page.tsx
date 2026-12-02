"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  User as UserIcon,
  Phone,
  Store,
  MessageSquare,
  CreditCard,
  ShieldCheck,
  ChevronRight,
  LogOut,
  BadgeCheck,
  Sparkles,
  ArrowRight,
  Camera,
  Copy,
  Compass,
  Trash2,
  CheckCircle2,
  Package,
  ShieldAlert,
  Crown
} from "lucide-react";
import { useAuthStore } from "@/stores/authStore";
import { optimizeImageFile } from "@/lib/mediaOptimizer";
import toast from "react-hot-toast";

export default function ProfilePage() {
  const { user, activeBusiness, updateUserAvatar, logout } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogout = () => {
    logout();
    toast.success("Signed out successfully.");
    window.location.href = "/";
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file (JPG, PNG, WEBP).");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error("Image must be smaller than 10MB.");
      return;
    }

    try {
      const optimized = await optimizeImageFile(file, {
        maxDimension: 512,
        targetMaxBytes: 120 * 1024,
        initialQuality: 0.84,
        minQuality: 0.74,
      });
      updateUserAvatar(optimized.dataUrl);
      toast.success("Profile photo updated!");
    } catch {
      toast.error("Could not process profile photo. Please try another image.");
    }
  };

  const handleRemoveAvatar = (e: React.MouseEvent) => {
    e.stopPropagation();
    updateUserAvatar(undefined);
    toast.success("Profile photo removed.");
  };

  const handleCopyPhone = () => {
    if (!user?.phone) return;
    navigator.clipboard?.writeText(user.phone);
    toast.success("Phone number copied!");
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-[#F6F8F3] px-4 py-8 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#0C4E33]/20 border-t-[#0C4E33] rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F6F8F3] px-4 pt-12 pb-32 flex items-center justify-center">
        <div className="max-w-sm w-full bg-white rounded-[30px] border border-[#E2EBE0] p-7 text-center space-y-4 shadow-[0_12px_36px_-12px_rgba(6,43,26,0.12)]">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#EBF7F0] to-[#D8F0E0] text-[#0C4E33] flex items-center justify-center mx-auto ring-4 ring-[#F4F9F4]">
            <UserIcon className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h1 className="font-display text-xl font-black text-gray-900">Sign in to view your profile</h1>
            <p className="text-xs text-gray-500 leading-relaxed">
              Manage your profile photo, unlocked seller contacts, and storefront dashboard.
            </p>
          </div>
          <Link
            href="/auth/login"
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#062B1A] to-[#0C4E33] text-[#B5F456] font-display font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-md active:scale-[0.98] transition-all"
          >
            <span>Sign In</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  const isAdmin = user.role === "PLATFORM_ADMIN";

  const initials = (user.fullName || "P")
    .split(" ")
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="min-h-screen bg-[#F6F8F3]">
      {/* Shared Hidden File Input for Avatar Upload (Mobile & Desktop) */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
        aria-label="Upload profile photo"
      />

      {/* ============================================================
          MOBILE VIEW (UNTOUCHED — < lg)
         ============================================================ */}
      <div className="block lg:hidden px-3.5 sm:px-6 pt-3 sm:pt-6 pb-32">
        <div className="max-w-md sm:max-w-lg mx-auto space-y-4">

          {/* ============================================================
            1. HERO PROFILE CARD WITH CIRCULAR AVATAR UPLOAD
           ============================================================ */}
          <div className="bg-white rounded-[30px] border border-[#E2EBE0] shadow-[0_14px_40px_-14px_rgba(6,43,26,0.14)] overflow-hidden">

            {/* Top Atmospheric Emerald Cover Banner */}
            <div className="h-28 sm:h-32 bg-gradient-to-br from-[#062B1A] via-[#0B472E] to-[#126840] relative overflow-hidden px-4 pt-3.5">
              {/* Ambient Glows */}
              <div className="absolute -top-12 -right-10 w-36 h-36 bg-[#B5F456]/25 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -bottom-14 -left-10 w-36 h-36 bg-[#04A3E7]/20 rounded-full blur-3xl pointer-events-none" />

              {/* Top Status Pills */}
              <div className="flex items-center justify-between relative z-10">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/30 backdrop-blur-md border border-[#B5F456]/30 text-[10px] font-extrabold tracking-wide text-[#B5F456] uppercase">
                  {isAdmin ? <Crown className="w-3 h-3" /> : <Sparkles className="w-3 h-3" />}
                  <span>{isAdmin ? "Platform Admin" : activeBusiness ? "Verified Seller" : "Petora Member"}</span>
                </span>

                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[10px] font-bold text-white/90">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#B5F456] animate-pulse" />
                  <span>Active</span>
                </span>
              </div>
            </div>

            {/* Avatar Upload Circle + Member Identity */}
            <div className="px-5 pb-5 text-center relative">
              {/* Overlapping Circular Profile Image */}
              <div className="relative inline-block -mt-14 mb-3">
                <button
                  type="button"
                  onClick={handleAvatarClick}
                  className="relative w-[104px] h-[104px] sm:w-28 sm:h-28 rounded-full p-1 bg-white shadow-[0_12px_28px_-6px_rgba(6,43,26,0.28)] ring-2 ring-[#B5F456]/60 group focus:outline-none active:scale-95 transition-transform cursor-pointer"
                  title="Tap to upload profile photo"
                >
                  <div className="w-full h-full rounded-full overflow-hidden bg-gradient-to-br from-[#0B472E] via-[#0E593A] to-[#65C431] flex items-center justify-center relative">
                    {user.avatarUrl ? (
                      <img
                        src={user.avatarUrl}
                        alt={user.fullName}
                        className="w-full h-full object-cover object-center"
                      />
                    ) : (
                      <span className="font-display font-black text-2xl sm:text-3xl text-[#B5F456] tracking-tight">
                        {initials}
                      </span>
                    )}

                    {/* Subtle Hover / Tap Overlay */}
                    <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white">
                      <Camera className="w-5 h-5" />
                      <span className="text-[9px] font-bold uppercase tracking-wider mt-0.5">Upload</span>
                    </div>
                  </div>

                  {/* Floating Camera Trigger Badge */}
                  <span className="absolute bottom-0.5 right-0.5 w-8 h-8 rounded-full bg-[#062B1A] text-[#B5F456] border-[2.5px] border-white shadow-md flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Camera className="w-3.5 h-3.5 stroke-[2.4]" />
                  </span>
                </button>

                {/* Optional Remove Photo Micro-Button */}
                {user.avatarUrl && (
                  <button
                    type="button"
                    onClick={handleRemoveAvatar}
                    title="Remove photo"
                    className="absolute top-1 -right-1 w-6 h-6 rounded-full bg-white text-rose-500 border border-rose-100 shadow-sm flex items-center justify-center hover:bg-rose-50 active:scale-90 transition-all"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Name & Upload Hint */}
              <div className="space-y-1">
                <div className="inline-flex items-center justify-center gap-1.5">
                  <h1 className="font-display text-xl font-black text-gray-900 tracking-tight">
                    {user.fullName}
                  </h1>
                  <BadgeCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                </div>

                {/* Copyable Phone Pill */}
                <div className="flex items-center justify-center">
                  <button
                    type="button"
                    onClick={handleCopyPhone}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F4F8F2] hover:bg-[#EBF4E7] border border-[#DCE8D8] text-xs font-mono font-bold text-[#062B1A] transition-colors active:scale-95"
                  >
                    <Phone className="w-3 h-3 text-[#0C4E33]" />
                    <span>{user.phone || "Phone not set"}</span>
                    <Copy className="w-3 h-3 text-gray-400 ml-0.5" />
                  </button>
                </div>
              </div>

              {/* Compact 3-Column Trust / Activity Bar */}
              <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-[#EEF3EC]">
                <div className="p-2.5 rounded-2xl bg-[#F7FAF5] border border-[#E6EFE2]">
                  <div className="font-display text-sm font-black text-[#062B1A]">100%</div>
                  <div className="text-[9.5px] font-semibold text-gray-500 mt-0.5">Phone Verified</div>
                </div>
                <div className="p-2.5 rounded-2xl bg-[#F7FAF5] border border-[#E6EFE2]">
                  <div className="font-display text-sm font-black text-emerald-700">₹0</div>
                  <div className="text-[9.5px] font-semibold text-gray-500 mt-0.5">Buyer Fees</div>
                </div>
                <div className="p-2.5 rounded-2xl bg-[#F7FAF5] border border-[#E6EFE2]">
                  <div className="font-display text-sm font-black text-[#0C4E33]">
                    {isAdmin ? "Admin" : activeBusiness ? "Seller" : "Buyer"}
                  </div>
                  <div className="text-[9.5px] font-semibold text-gray-500 mt-0.5">Account Mode</div>
                </div>
              </div>
            </div>
          </div>

          {/* ============================================================
            ADMIN-ONLY DASHBOARD CONSOLE ENTRY (MOBILE)
           ============================================================ */}
          {isAdmin && (
            <div className="bg-gradient-to-r from-[#062B1A] via-[#0B472E] to-[#0E593A] rounded-[24px] p-4 text-white shadow-[0_14px_30px_-10px_rgba(6,43,26,0.5)] flex items-center justify-between gap-3 relative overflow-hidden ring-1 ring-inset ring-[#B5F456]/30">
              <div className="absolute -right-8 -top-8 w-28 h-28 bg-[#B5F456]/25 rounded-full blur-2xl pointer-events-none" />
              <div className="flex items-center gap-3 min-w-0 relative z-10">
                <div className="w-11 h-11 rounded-2xl bg-[#B5F456]/20 border border-[#B5F456]/40 text-[#B5F456] flex items-center justify-center shrink-0">
                  <Crown className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[9.5px] font-extrabold uppercase tracking-wider text-[#B5F456]">
                    Platform Administration
                  </div>
                  <div className="font-display text-sm font-black text-white truncate">
                    Admin Dashboard
                  </div>
                </div>
              </div>
              <Link
                href="/admin/dashboard"
                className="relative z-10 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#B5F456] to-[#9BE834] text-[#062B1A] font-display font-black text-[11px] flex items-center gap-1 shadow-sm shrink-0 active:scale-95 transition-transform"
              >
                <span>Open</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}

          {/* ============================================================
            2. SELLER STOREFRONT SPOTLIGHT OR UPGRADE TO SELLER CTA (Hidden for Admin)
           ============================================================ */}
          {!isAdmin && (activeBusiness ? (
            <div className="bg-gradient-to-r from-[#062B1A] via-[#0B472E] to-[#0E593A] rounded-[24px] p-4 text-white shadow-[0_12px_28px_-10px_rgba(6,43,26,0.45)] flex items-center justify-between gap-3 relative overflow-hidden ring-1 ring-inset ring-white/15">
              <div className="absolute -right-8 -top-8 w-28 h-28 bg-[#B5F456]/20 rounded-full blur-2xl pointer-events-none" />
              <div className="flex items-center gap-3 min-w-0 relative z-10">
                <div className="w-11 h-11 rounded-2xl bg-[#B5F456]/15 border border-[#B5F456]/30 text-[#B5F456] flex items-center justify-center shrink-0">
                  <Store className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[9.5px] font-extrabold uppercase tracking-wider text-[#B5F456]">
                    Active Storefront
                  </div>
                  <div className="font-display text-sm font-black text-white truncate">
                    {activeBusiness.businessName}
                  </div>
                </div>
              </div>
              <Link
                href="/seller/dashboard"
                className="relative z-10 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#B5F456] to-[#9BE834] text-[#062B1A] font-display font-black text-[11px] flex items-center gap-1 shadow-sm shrink-0 active:scale-95 transition-transform"
              >
                <span>Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <div className="bg-gradient-to-r from-[#062B1A] via-[#0B472E] to-[#0E593A] rounded-[24px] p-4 text-white shadow-[0_12px_28px_-10px_rgba(6,43,26,0.45)] flex items-center justify-between gap-3 relative overflow-hidden ring-1 ring-inset ring-white/15">
              <div className="absolute -right-8 -top-8 w-28 h-28 bg-[#B5F456]/20 rounded-full blur-2xl pointer-events-none" />
              <div className="flex items-center gap-3 min-w-0 relative z-10">
                <div className="w-11 h-11 rounded-2xl bg-[#B5F456]/15 border border-[#B5F456]/30 text-[#B5F456] flex items-center justify-center shrink-0">
                  <Store className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[9.5px] font-extrabold uppercase tracking-wider text-[#B5F456]">
                    Want to Sell on Petora?
                  </div>
                  <div className="font-display text-xs font-bold text-white/90 leading-snug">
                    Upgrade this account to Seller anytime
                  </div>
                </div>
              </div>
              <Link
                href="/seller/dashboard"
                className="relative z-10 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#B5F456] to-[#9BE834] text-[#062B1A] font-display font-black text-[11px] flex items-center gap-1 shadow-sm shrink-0 active:scale-95 transition-transform"
              >
                <span>Upgrade</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}

          {/* ============================================================
            3. PROFILE MENU LIST
           ============================================================ */}
          <div className="bg-white rounded-[26px] border border-[#E2EBE0] shadow-[0_8px_24px_-10px_rgba(7,53,31,0.07)] divide-y divide-[#EEF3EC] overflow-hidden">
            <Link
              href="/account/enquiries"
              className="flex items-center justify-between p-4 hover:bg-[#F7FAF5] active:bg-[#EFF6EC] transition-colors group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#0C4E33] to-[#16A34A] text-white flex items-center justify-center shadow-xs">
                  <MessageSquare className="w-4.5 h-4.5" />
                </div>
                <div>
                  <div className="font-display text-xs font-extrabold text-gray-900">
                    My Enquiries &amp; Unlocked Contacts
                  </div>
                  <div className="text-[10.5px] text-gray-500">
                    Direct WhatsApp &amp; phone contacts
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-[#0C4E33] group-hover:translate-x-0.5 transition-all" />
            </Link>

            <Link
              href="/explore"
              className="flex items-center justify-between p-4 hover:bg-[#F7FAF5] active:bg-[#EFF6EC] transition-colors group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#04A3E7] to-cyan-600 text-white flex items-center justify-center shadow-xs">
                  <Compass className="w-4.5 h-4.5" />
                </div>
                <div>
                  <div className="font-display text-xs font-extrabold text-gray-900">
                    Explore Marketplace
                  </div>
                  <div className="text-[10.5px] text-gray-500">
                    Browse verified pets, birds, fish &amp; plants
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-[#0C4E33] group-hover:translate-x-0.5 transition-all" />
            </Link>

            <Link
              href="/seller/dashboard"
              className="flex items-center justify-between p-4 hover:bg-[#F7FAF5] active:bg-[#EFF6EC] transition-colors group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-xs">
                  <Store className="w-4.5 h-4.5" />
                </div>
                <div>
                  <div className="font-display text-xs font-extrabold text-gray-900">
                    Seller Dashboard
                  </div>
                  <div className="text-[10.5px] text-gray-500">
                    Manage listings, leads &amp; revenue
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-[#0C4E33] group-hover:translate-x-0.5 transition-all" />
            </Link>

            <Link
              href="/seller/subscriptions"
              className="flex items-center justify-between p-4 hover:bg-[#F7FAF5] active:bg-[#EFF6EC] transition-colors group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-600 text-white flex items-center justify-center shadow-xs">
                  <CreditCard className="w-4.5 h-4.5" />
                </div>
                <div>
                  <div className="font-display text-xs font-extrabold text-gray-900">
                    Plans &amp; Listing Quota
                  </div>
                  <div className="text-[10.5px] text-gray-500">
                    View membership tiers &amp; benefits
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-[#0C4E33] group-hover:translate-x-0.5 transition-all" />
            </Link>
          </div>

          {/* ============================================================
            4. TRUST PLEDGE & SIGN OUT
           ============================================================ */}
          <div className="p-3.5 rounded-2xl bg-[#EEF6EC] border border-[#DCEAD8] flex items-center gap-2.5 text-xs text-[#062B1A]">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="text-[11px] font-medium text-gray-700 leading-snug">
              Your account is protected by <strong className="text-[#062B1A]">Petora Ethical Welfare &amp; Zero-Spam Privacy</strong>.
            </span>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full py-3.5 rounded-2xl bg-white hover:bg-rose-50 border border-rose-200/80 text-rose-600 font-display font-extrabold text-xs flex items-center justify-center gap-2 shadow-2xs active:scale-[0.98] transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>

        </div>
      </div>

      {/* ============================================================
          DESKTOP VIEW (lg: and above) — ACCOUNT & PROFILE HUB
         ============================================================ */}
      <div className="hidden lg:block">
        <div className="max-w-6xl mx-auto px-8 pt-7 pb-16 space-y-6">
          {/* Breadcrumb & Header Row */}
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-gray-500">
                <Link href="/" className="hover:text-[#0C4E33] transition-colors">
                  Home
                </Link>
                <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
                <span className="text-[#062B1A] font-extrabold">My Profile</span>
              </div>
              <h1 className="font-display font-black text-2xl text-[#062B1A] tracking-tight">
                Account &amp; Profile Hub
              </h1>
            </div>

            <div className="flex items-center gap-2.5">
              {isAdmin ? (
                <Link
                  href="/admin/dashboard"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#062B1A] hover:bg-[#0B3E27] text-[#B5F456] text-xs font-black shadow-sm transition-all"
                >
                  <Crown className="w-4 h-4" />
                  <span>Admin Dashboard</span>
                </Link>
              ) : (
                <Link
                  href="/seller/dashboard"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#062B1A] hover:bg-[#0B3E27] text-[#B5F456] text-xs font-black shadow-sm transition-all"
                >
                  <Store className="w-4 h-4" />
                  <span>{activeBusiness ? "Seller Dashboard" : "Become a Seller"}</span>
                </Link>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-rose-50 border border-rose-200 text-rose-600 text-xs font-extrabold shadow-2xs transition-all cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>

          {/* 2-Column Studio Grid */}
          <div className="grid grid-cols-12 gap-7 items-start">
            {/* LEFT COLUMN (col-span-4): Sticky Member Identity Card */}
            <div className="col-span-4 space-y-4 sticky top-24">
              <div className="bg-white rounded-[28px] border border-[#DCE8D8] shadow-[0_14px_36px_-14px_rgba(6,43,26,0.12)] overflow-hidden">
                {/* Emerald Cover */}
                <div className="h-32 bg-gradient-to-br from-[#062B1A] via-[#0B472E] to-[#126840] relative overflow-hidden px-5 pt-4">
                  <div className="absolute -top-12 -right-10 w-36 h-36 bg-[#B5F456]/25 rounded-full blur-3xl pointer-events-none" />
                  <div className="absolute -bottom-14 -left-10 w-36 h-36 bg-[#04A3E7]/20 rounded-full blur-3xl pointer-events-none" />

                  <div className="flex items-center justify-between relative z-10">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/30 backdrop-blur-md border border-[#B5F456]/30 text-[10.5px] font-extrabold tracking-wide text-[#B5F456] uppercase">
                      {isAdmin ? <Crown className="w-3 h-3" /> : <Sparkles className="w-3 h-3" />}
                      <span>{isAdmin ? "Platform Admin" : activeBusiness ? "Verified Seller" : "Petora Member"}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[10.5px] font-bold text-white/90">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#B5F456] animate-pulse" />
                      <span>Active</span>
                    </span>
                  </div>
                </div>

                {/* Avatar & Identity */}
                <div className="px-6 pb-6 text-center relative">
                  <div className="relative inline-block -mt-14 mb-3.5">
                    <button
                      type="button"
                      onClick={handleAvatarClick}
                      className="relative w-28 h-28 rounded-full p-1 bg-white shadow-[0_12px_28px_-6px_rgba(6,43,26,0.28)] ring-2 ring-[#B5F456]/60 group focus:outline-none hover:scale-[1.02] transition-transform cursor-pointer"
                      title="Click to upload profile photo"
                    >
                      <div className="w-full h-full rounded-full overflow-hidden bg-gradient-to-br from-[#0B472E] via-[#0E593A] to-[#65C431] flex items-center justify-center relative">
                        {user.avatarUrl ? (
                          <img
                            src={user.avatarUrl}
                            alt={user.fullName}
                            className="w-full h-full object-cover object-center"
                          />
                        ) : (
                          <span className="font-display font-black text-3xl text-[#B5F456] tracking-tight">
                            {initials}
                          </span>
                        )}
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white">
                          <Camera className="w-5 h-5" />
                          <span className="text-[10px] font-bold uppercase tracking-wider mt-0.5">
                            Change
                          </span>
                        </div>
                      </div>

                      <span className="absolute bottom-0.5 right-0.5 w-8 h-8 rounded-full bg-[#062B1A] text-[#B5F456] border-[2.5px] border-white shadow-md flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Camera className="w-3.5 h-3.5 stroke-[2.4]" />
                      </span>
                    </button>

                    {user.avatarUrl && (
                      <button
                        type="button"
                        onClick={handleRemoveAvatar}
                        title="Remove photo"
                        className="absolute top-1 -right-1 w-6 h-6 rounded-full bg-white text-rose-500 border border-rose-100 shadow-sm flex items-center justify-center hover:bg-rose-50 transition-all cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <div className="inline-flex items-center justify-center gap-1.5">
                      <h2 className="font-display text-xl font-black text-[#062B1A] tracking-tight">
                        {user.fullName}
                      </h2>
                      <BadgeCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                    </div>

                    <div className="flex items-center justify-center">
                      <button
                        type="button"
                        onClick={handleCopyPhone}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F4F8F2] hover:bg-[#EBF4E7] border border-[#DCE8D8] text-xs font-mono font-bold text-[#062B1A] transition-colors cursor-pointer"
                      >
                        <Phone className="w-3.5 h-3.5 text-[#0C4E33]" />
                        <span>{user.phone || "Phone not set"}</span>
                        <Copy className="w-3 h-3 text-gray-400 ml-0.5" />
                      </button>
                    </div>

                    <p className="text-[11px] text-gray-400 font-medium pt-0.5">
                      Click avatar to upload a new photo (JPG, PNG, WEBP)
                    </p>
                  </div>

                  {/* 3-Column Trust Metrics */}
                  <div className="grid grid-cols-3 gap-2 mt-5 pt-5 border-t border-[#EEF3EC]">
                    <div className="p-2.5 rounded-2xl bg-[#F7FAF5] border border-[#E6EFE2]">
                      <div className="font-display text-sm font-black text-[#062B1A]">100%</div>
                      <div className="text-[10px] font-semibold text-gray-500 mt-0.5">Verified</div>
                    </div>
                    <div className="p-2.5 rounded-2xl bg-[#F7FAF5] border border-[#E6EFE2]">
                      <div className="font-display text-sm font-black text-emerald-700">₹0</div>
                      <div className="text-[10px] font-semibold text-gray-500 mt-0.5">Buyer Fees</div>
                    </div>
                    <div className="p-2.5 rounded-2xl bg-[#F7FAF5] border border-[#E6EFE2]">
                      <div className="font-display text-sm font-black text-[#0C4E33]">
                        {isAdmin ? "Admin" : activeBusiness ? "Seller" : "Buyer"}
                      </div>
                      <div className="text-[10px] font-semibold text-gray-500 mt-0.5">Mode</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Privacy & Welfare Pledge */}
              <div className="p-4 rounded-[22px] bg-[#EEF6EC] border border-[#DCEAD8] flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-xs text-gray-700 leading-relaxed">
                  Protected by{" "}
                  <strong className="text-[#062B1A]">
                    Petora Ethical Welfare &amp; Zero-Spam Privacy
                  </strong>
                  . Your phone number is never shared publicly without your consent.
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN (col-span-8): Admin Console Banner (admin only) + Storefront Banner + Workspace Grid + Account Summary */}
            <div className="col-span-8 space-y-6">
              {isAdmin && (
                <div className="bg-gradient-to-r from-[#062B1A] via-[#0B472E] to-[#0E593A] rounded-[28px] p-6 text-white shadow-[0_18px_38px_-14px_rgba(6,43,26,0.5)] flex items-center justify-between gap-6 relative overflow-hidden ring-1 ring-inset ring-[#B5F456]/35">
                  <div className="absolute -right-10 -top-10 w-44 h-44 bg-[#B5F456]/25 rounded-full blur-3xl pointer-events-none" />
                  <div className="flex items-center gap-4 min-w-0 relative z-10">
                    <div className="w-14 h-14 rounded-2xl bg-[#B5F456]/20 border border-[#B5F456]/40 text-[#B5F456] flex items-center justify-center shrink-0">
                      <Crown className="w-7 h-7" />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#B5F456]">
                        Platform Administration
                      </div>
                      <div className="font-display text-xl font-black text-white truncate">
                        Admin Dashboard
                      </div>
                      <p className="text-xs text-white/75 font-medium">
                        Manage fraud reports, dynamic Spotlight Ads, delivery verification, and subscription plans.
                      </p>
                    </div>
                  </div>
                  <Link
                    href="/admin/dashboard"
                    className="relative z-10 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#B5F456] to-[#9BE834] hover:brightness-105 text-[#062B1A] font-display font-black text-xs inline-flex items-center gap-1.5 shadow-sm shrink-0 transition-all"
                  >
                    <span>Open Admin Console</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              )}

              {/* Storefront / Upgrade Banner (Hidden for Admin) */}
              {!isAdmin && (
                <div className="bg-gradient-to-r from-[#062B1A] via-[#0B472E] to-[#0E593A] rounded-[28px] p-6 text-white shadow-[0_18px_38px_-14px_rgba(6,43,26,0.45)] flex items-center justify-between gap-6 relative overflow-hidden ring-1 ring-inset ring-white/15">
                  <div className="absolute -right-10 -top-10 w-44 h-44 bg-[#B5F456]/20 rounded-full blur-3xl pointer-events-none" />
                  <div className="flex items-center gap-4 min-w-0 relative z-10">
                    <div className="w-14 h-14 rounded-2xl bg-[#B5F456]/15 border border-[#B5F456]/30 text-[#B5F456] flex items-center justify-center shrink-0">
                      <Store className="w-7 h-7" />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#B5F456]">
                        {activeBusiness ? "Active Seller Storefront" : "Want to Sell on Petora?"}
                      </div>
                      <div className="font-display text-xl font-black text-white truncate">
                        {activeBusiness
                          ? activeBusiness.businessName
                          : "Upgrade your account to Seller anytime"}
                      </div>
                      <p className="text-xs text-white/75 font-medium">
                        {activeBusiness
                          ? "Manage your active listings, buyer enquiries, and listing-day quota."
                          : "List pets, birds, aquatics, or supplies with flexible pay-per-day or monthly plans."}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0 relative z-10">
                    {activeBusiness && (
                      <Link
                        href="/seller/listings"
                        className="px-4 py-2.5 rounded-xl bg-white/12 hover:bg-white/20 border border-white/15 text-white font-display font-bold text-xs transition-colors"
                      >
                        My Listings
                      </Link>
                    )}
                    <Link
                      href="/seller/dashboard"
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#B5F456] to-[#9BE834] hover:brightness-105 text-[#062B1A] font-display font-black text-xs inline-flex items-center gap-1.5 shadow-sm transition-all"
                    >
                      <span>{activeBusiness ? "Open Dashboard" : "Get Started"}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              )}

              {/* Quick Access Workspace Grid */}
              <div className="space-y-3">
                <h2 className="font-display font-black text-sm uppercase tracking-wider text-gray-500 px-1">
                  Quick Access
                </h2>
                <div className="grid grid-cols-2 gap-4">
                  <Link
                    href="/account/enquiries"
                    className="bg-white rounded-[22px] border border-[#DCE8D8] p-5 hover:border-[#0C4E33]/40 hover:shadow-[0_12px_28px_-14px_rgba(6,43,26,0.16)] hover:-translate-y-0.5 transition-all flex items-center justify-between gap-4 group"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#0C4E33] to-[#16A34A] text-white flex items-center justify-center shadow-xs shrink-0">
                        <MessageSquare className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-display text-sm font-black text-[#062B1A] truncate">
                          My Enquiries
                        </div>
                        <div className="text-xs text-gray-500 font-medium mt-0.5 truncate">
                          Unlocked WhatsApp &amp; phone contacts
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-[#0C4E33] group-hover:translate-x-0.5 transition-all shrink-0" />
                  </Link>

                  <Link
                    href="/explore"
                    className="bg-white rounded-[22px] border border-[#DCE8D8] p-5 hover:border-[#0C4E33]/40 hover:shadow-[0_12px_28px_-14px_rgba(6,43,26,0.16)] hover:-translate-y-0.5 transition-all flex items-center justify-between gap-4 group"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#04A3E7] to-cyan-600 text-white flex items-center justify-center shadow-xs shrink-0">
                        <Compass className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-display text-sm font-black text-[#062B1A] truncate">
                          Explore Marketplace
                        </div>
                        <div className="text-xs text-gray-500 font-medium mt-0.5 truncate">
                          Browse verified pets, birds, fish &amp; plants
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-[#0C4E33] group-hover:translate-x-0.5 transition-all shrink-0" />
                  </Link>

                  <Link
                    href="/seller/dashboard"
                    className="bg-white rounded-[22px] border border-[#DCE8D8] p-5 hover:border-[#0C4E33]/40 hover:shadow-[0_12px_28px_-14px_rgba(6,43,26,0.16)] hover:-translate-y-0.5 transition-all flex items-center justify-between gap-4 group"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-xs shrink-0">
                        <Store className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-display text-sm font-black text-[#062B1A] truncate">
                          Seller Dashboard
                        </div>
                        <div className="text-xs text-gray-500 font-medium mt-0.5 truncate">
                          Track leads, views &amp; conversion funnel
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-[#0C4E33] group-hover:translate-x-0.5 transition-all shrink-0" />
                  </Link>

                  <Link
                    href="/seller/listings"
                    className="bg-white rounded-[22px] border border-[#DCE8D8] p-5 hover:border-[#0C4E33]/40 hover:shadow-[0_12px_28px_-14px_rgba(6,43,26,0.16)] hover:-translate-y-0.5 transition-all flex items-center justify-between gap-4 group"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#062B1A] to-[#0E593A] text-[#B5F456] flex items-center justify-center shadow-xs shrink-0">
                        <Package className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-display text-sm font-black text-[#062B1A] truncate">
                          My Listings
                        </div>
                        <div className="text-xs text-gray-500 font-medium mt-0.5 truncate">
                          Manage inventory &amp; extend expiry dates
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-[#0C4E33] group-hover:translate-x-0.5 transition-all shrink-0" />
                  </Link>

                  <Link
                    href="/seller/subscriptions"
                    className="bg-white rounded-[22px] border border-[#DCE8D8] p-5 hover:border-[#0C4E33]/40 hover:shadow-[0_12px_28px_-14px_rgba(6,43,26,0.16)] hover:-translate-y-0.5 transition-all flex items-center justify-between gap-4 group"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-600 text-white flex items-center justify-center shadow-xs shrink-0">
                        <CreditCard className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-display text-sm font-black text-[#062B1A] truncate">
                          Plans &amp; Listing Quota
                        </div>
                        <div className="text-xs text-gray-500 font-medium mt-0.5 truncate">
                          Subscription tiers, quota ledger &amp; billing
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-[#0C4E33] group-hover:translate-x-0.5 transition-all shrink-0" />
                  </Link>

                  <Link
                    href="/report"
                    className="bg-white rounded-[22px] border border-[#DCE8D8] p-5 hover:border-rose-300 hover:shadow-[0_12px_28px_-14px_rgba(225,29,72,0.12)] hover:-translate-y-0.5 transition-all flex items-center justify-between gap-4 group"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-500 to-red-600 text-white flex items-center justify-center shadow-xs shrink-0">
                        <ShieldAlert className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-display text-sm font-black text-[#062B1A] truncate">
                          Report Fraud or Scam
                        </div>
                        <div className="text-xs text-gray-500 font-medium mt-0.5 truncate">
                          Report suspicious users or sellers to admin
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-rose-500 group-hover:translate-x-0.5 transition-all shrink-0" />
                  </Link>
                </div>
              </div>

              {/* Account Details Summary Card */}
              <div className="bg-white rounded-[26px] border border-[#DCE8D8] p-6 shadow-2xs space-y-4">
                <div className="flex items-center justify-between border-b border-[#EEF3EC] pb-3.5">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-[#0C4E33]" />
                    <h2 className="font-display font-black text-base text-[#062B1A]">
                      Account Details
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-black text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Phone Verified
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div className="p-3.5 rounded-2xl bg-[#F8FBF7] border border-[#E6EFE2]">
                    <div className="text-[10.5px] font-bold uppercase tracking-wider text-gray-400">
                      Full Name
                    </div>
                    <div className="font-display font-extrabold text-sm text-[#062B1A] mt-1">
                      {user.fullName}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#F8FBF7] border border-[#E6EFE2] flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[10.5px] font-bold uppercase tracking-wider text-gray-400">
                        Verified Phone
                      </div>
                      <div className="font-mono font-bold text-sm text-[#062B1A] mt-1 truncate">
                        {user.phone || "Not set"}
                      </div>
                    </div>
                    {user.phone && (
                      <button
                        type="button"
                        onClick={handleCopyPhone}
                        className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-[#EBF4E7] border border-[#DCE8D8] text-[11px] font-extrabold text-[#062B1A] inline-flex items-center gap-1 shrink-0 cursor-pointer"
                      >
                        <Copy className="w-3 h-3" />
                        <span>Copy</span>
                      </button>
                    )}
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#F8FBF7] border border-[#E6EFE2]">
                    <div className="text-[10.5px] font-bold uppercase tracking-wider text-gray-400">
                      Account Type
                    </div>
                    <div className="font-display font-extrabold text-sm text-[#062B1A] mt-1">
                      {activeBusiness ? "Verified Seller & Buyer" : "Petora Buyer Member"}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#F8FBF7] border border-[#E6EFE2]">
                    <div className="text-[10.5px] font-bold uppercase tracking-wider text-gray-400">
                      Storefront
                    </div>
                    <div className="font-display font-extrabold text-sm text-[#062B1A] mt-1 truncate">
                      {activeBusiness ? activeBusiness.businessName : "Not activated yet"}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
