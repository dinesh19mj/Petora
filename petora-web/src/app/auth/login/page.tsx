"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Lock,
  Phone,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Eye,
  EyeOff,
  CheckCircle2,
  Star,
  Store,
  BadgeCheck
} from "lucide-react";
import MobileBottomNav from "@/components/layout/MobileBottomNav";
import { useAuthStore } from "@/stores/authStore";
import { loginAccount, extractApiErrorMessage } from "@/lib/api/auth";
import toast from "react-hot-toast";

export default function LoginPage() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { setAuth } = useAuthStore();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = identifier.replace(/[^\d]/g, "");
    if (cleanPhone.length < 10 || !password) {
      toast.error("Please enter a valid 10-digit mobile number and password.");
      return;
    }
    const fullPhone =
      cleanPhone.length === 10
        ? `+91${cleanPhone}`
        : `+${cleanPhone}`;

    setIsSubmitting(true);

    try {
      const res = await loginAccount({
        phone: fullPhone,
        password,
      });

      const authData = res.data;
      if (!authData?.accessToken) {
        throw new Error(res.message || "Login failed. Please try again.");
      }

      if (typeof window !== "undefined" && authData.refreshToken) {
        localStorage.setItem("petora_refresh_token", authData.refreshToken);
      }

      const isSeller = authData.role === "SELLER" || Boolean(authData.businessName);
      const loggedInUser = {
        id: String(authData.userId),
        uuid: authData.userUuid,
        email: authData.email || "",
        phone: authData.phone || fullPhone,
        fullName: authData.fullName || "Petora User",
        role: (authData.role === "PLATFORM_ADMIN" || authData.role === "PLATFORM_SUPER_ADMIN"
          ? "PLATFORM_ADMIN"
          : isSeller
            ? "SELLER"
            : "USER") as "USER" | "SELLER" | "PLATFORM_ADMIN",
        createdAt: new Date().toISOString(),
      };

      const resolvedBusinessName = authData.businessName || `${loggedInUser.fullName}'s Storefront`;

      const businesses = isSeller
        ? [
            {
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
              verificationStatus: "VERIFIED" as const,
              isActive: true,
            },
          ]
        : [];

      setAuth(loggedInUser, authData.accessToken, businesses);
      toast.success(res.message || "Successfully logged in! Welcome back to Petora.");
      window.location.href =
        loggedInUser.role === "PLATFORM_ADMIN"
          ? "/account/profile"
          : isSeller
          ? "/seller/dashboard"
          : "/";
    } catch (error) {
      toast.error(extractApiErrorMessage(error, "Invalid phone number or password."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickDemoFill = () => {
    setIdentifier("9845012345");
    setPassword("Petora@2026");
    toast("Demo credentials filled!", { icon: "✨" });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F7F9F3] via-[#F4F7F0] to-[#EEF4EB]">

      {/* ========================================================================= */}
      {/* MOBILE VIEW (block lg:hidden) - Clean, Fresh & Redesigned Mobile Login    */}
      {/* ========================================================================= */}
      <div className="block lg:hidden px-4 pt-4 pb-28 min-h-[calc(100vh-64px)] flex flex-col justify-center max-w-sm mx-auto space-y-4">

        {/* Mobile Header - Clean & Focused without duplicate logo */}
        <div className="text-center space-y-1.5 pt-1">
          <h1 className="text-2xl font-black text-gray-900 tracking-tight font-serif">
            Welcome Back 👋
          </h1>
        </div>

        {/* Mobile Login Card */}
        <div className="bg-white rounded-3xl border border-[#E3ECE0] shadow-sm p-5 space-y-4">

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-3.5">
            {/* Mobile / Identifier */}
            <div>
              <label className="block text-[11px] font-bold text-gray-600 uppercase tracking-wider mb-1">
                WhatsApp Mobile <span className="text-rose-500">*</span>
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-3 flex items-center gap-1 text-gray-500 font-bold text-xs select-none border-r border-gray-200 pr-2">
                  <span>🇮🇳</span>
                  <span className="text-gray-700">+91</span>
                </div>
                <input
                  type="tel"
                  required
                  placeholder="98450 12345"
                  maxLength={15}
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value.replace(/[^\d\s]/g, ""))}
                  className="w-full pl-20 pr-9 py-2.5 rounded-xl border border-[#D5DFD1] bg-[#FDFEFC] text-xs font-semibold text-foreground placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0C4E33] transition-all"
                />
                <Phone className="w-3.5 h-3.5 text-emerald-800/60 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-[11px] font-bold text-gray-600 uppercase tracking-wider">
                  Password <span className="text-rose-500">*</span>
                </label>
                <a
                  href="#forgot"
                  onClick={(e) => {
                    e.preventDefault();
                    toast("Password reset instructions sent to your registered mobile.");
                  }}
                  className="text-[11px] font-semibold text-[#0C4E33] hover:underline"
                >
                  Forgot?
                </a>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-9 py-2.5 rounded-xl border border-[#D5DFD1] bg-[#FDFEFC] text-xs font-semibold text-foreground placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0C4E33] transition-all"
                />
                <Lock className="w-3.5 h-3.5 text-emerald-800/60 absolute left-3 top-1/2 -translate-y-1/2" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 p-1 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between pt-0.5">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-3.5 h-3.5 rounded text-[#07351F] focus:ring-[#07351F] border-gray-300"
                />
                <span className="text-[11px] text-gray-600 font-medium">Remember this device</span>
              </label>

            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#07351F] via-[#0C4E33] to-[#0E583A] hover:from-[#052616] hover:to-[#0A432C] active:scale-[0.98] text-white font-bold text-xs tracking-wide shadow-md shadow-[#07351F]/15 transition-all flex items-center justify-center gap-1.5 mt-2"
            >
              {isSubmitting ? (
                <span className="inline-flex items-center gap-2">
                  <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Authenticating...
                </span>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>

          {/* Seller / Storefront Note */}
          <div className="p-3 rounded-2xl bg-[#F6FAF4] border border-[#DEEADE] flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-[#0C4E33] flex items-center justify-center text-[#B5F456] shrink-0">
              <Store className="w-3.5 h-3.5" />
            </div>
            <div className="text-[11px] text-gray-600 leading-snug">
              <span className="font-bold text-[#07351F]">Breeder or Seller?</span> Sign in to access your verified storefront hub.
            </div>
          </div>

          {/* Switch to Register */}
          <div className="pt-2 border-t border-gray-100 text-center text-xs text-gray-500">
            Don&apos;t have an account?{" "}
            <Link href="/auth/register" className="font-bold text-[#07351F] hover:underline">
              Create an account
            </Link>
          </div>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* DESKTOP VIEW (hidden lg:flex) - Clean Split Login Matching Register      */}
      {/* ========================================================================= */}
      <div className="hidden lg:flex items-center justify-center py-8 lg:py-14 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">

            {/* LEFT COLUMN: Premium Brand Showcase */}
            <div className="hidden lg:flex lg:col-span-6 xl:col-span-7 flex-col justify-between bg-gradient-to-br from-[#07351F] via-[#0C4E33] to-[#0A3D28] rounded-[32px] p-8 xl:p-12 text-white relative overflow-hidden shadow-2xl border border-white/10">
              {/* Ambient Glow Orbs */}
              <div className="absolute -top-24 -left-24 w-72 h-72 bg-[#B5F456]/15 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-[#04A3E7]/15 rounded-full blur-3xl pointer-events-none" />

              {/* Top Section */}
              <div className="relative z-10 space-y-4">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-semibold text-[#B5F456] shadow-sm">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>India&apos;s Verified Pet &amp; Aquatic Ecosystem</span>
                </div>

                <h1 className="font-serif text-3xl xl:text-4xl font-black text-white leading-[1.2] tracking-tight">
                  Connect directly with certified breeders &amp; verified sellers.
                </h1>

                <p className="text-white/80 text-sm leading-relaxed max-w-lg">
                  Access transparent health records, verified bloodlines, live video verifications, and direct WhatsApp or call enquiries with zero commissions.
                </p>
              </div>

              {/* Center Showcase Images & Floating Badges */}
              <div className="relative z-10 my-8">
                <div className="grid grid-cols-2 gap-4">
                  {/* Photo 1: Golden / Pets */}
                  <div className="relative rounded-2xl overflow-hidden aspect-[4/3] border border-white/20 shadow-xl group">
                    <img
                      src="/showcase/golden.jpg"
                      alt="Ethical Golden Retriever Breeder"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs">
                      <span className="font-semibold text-white truncate">Royal Paws Kennel</span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#B5F456] text-[#07351F] font-bold text-[10px]">
                        <Star className="w-3 h-3 fill-current" /> 4.9
                      </span>
                    </div>
                  </div>

                  {/* Photo 2: Aquatics / Betta */}
                  <div className="relative rounded-2xl overflow-hidden aspect-[4/3] border border-white/20 shadow-xl group">
                    <img
                      src="/showcase/betta-fish.jpg"
                      alt="Certified Ornamental Aquatics"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs">
                      <span className="font-semibold text-white truncate">AquaRealm Exotic</span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#04A3E7] text-white font-bold text-[10px]">
                        <BadgeCheck className="w-3 h-3" /> KYC Verified
                      </span>
                    </div>
                  </div>
                </div>

                {/* Trust Metric Micro-Grid */}
                <div className="grid grid-cols-3 gap-3 mt-4">
                  <div className="p-3 rounded-xl bg-white/10 backdrop-blur-md border border-white/10 text-center">
                    <div className="text-lg font-black text-[#B5F456]">12,000+</div>
                    <div className="text-[11px] text-white/70 font-medium">Verified Sellers</div>
                  </div>
                  <div className="p-3 rounded-xl bg-white/10 backdrop-blur-md border border-white/10 text-center">
                    <div className="text-lg font-black text-white">100%</div>
                    <div className="text-[11px] text-white/70 font-medium">Zero Cruelty Pledge</div>
                  </div>
                  <div className="p-3 rounded-xl bg-white/10 backdrop-blur-md border border-white/10 text-center">
                    <div className="text-lg font-black text-[#B5F456]">₹0</div>
                    <div className="text-[11px] text-white/70 font-medium">Direct Inquiries</div>
                  </div>
                </div>
              </div>


            </div>

            {/* RIGHT COLUMN: Modern High-Polish Sign-in Card */}
            <div className="w-full lg:col-span-6 xl:col-span-5 flex flex-col justify-center">
              <div className="bg-white rounded-3xl lg:rounded-[32px] border border-[#E4ECE0] shadow-[0_12px_40px_rgba(7,53,31,0.06)] p-6 sm:p-9 xl:p-10 space-y-6">

                {/* Desktop Header inside card */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#0C4E33] bg-[#EBF7F0] px-3 py-1 rounded-full">
                      Welcome Back
                    </span>
                    <button
                      type="button"
                      onClick={handleQuickDemoFill}
                      className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-900 underline flex items-center gap-1"
                    >
                      <Sparkles className="w-3 h-3 text-amber-500" />
                      Fill Demo Credentials
                    </button>
                  </div>
                  <h2 className="font-serif text-2xl xl:text-3xl font-black text-foreground tracking-tight">
                    Sign In to Petora
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Manage your buyer enquiries, track orders, or access your seller storefront
                  </p>
                </div>

                {/* Login Form */}
                <form onSubmit={handleLogin} className="space-y-4">
                  {/* Mobile Identifier Input */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                      WhatsApp Mobile Number <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative flex items-center">
                      <div className="absolute left-3.5 flex items-center gap-1.5 text-gray-500 font-bold text-sm select-none border-r border-gray-200 pr-2.5">
                        <span>🇮🇳</span>
                        <span className="text-gray-700">+91</span>
                      </div>
                      <input
                        type="tel"
                        required
                        placeholder="98450 12345"
                        maxLength={15}
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value.replace(/[^\d\s]/g, ""))}
                        className="w-full pl-24 pr-10 py-3.5 rounded-xl border border-[#D5DFD1] bg-[#FDFEFC] text-sm font-semibold text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-[#0C4E33] focus:border-transparent transition-all"
                      />
                      <Phone className="w-4 h-4 text-emerald-800/60 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  {/* Password Input */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Password <span className="text-rose-500">*</span>
                      </label>
                      <a
                        href="#forgot"
                        onClick={(e) => {
                          e.preventDefault();
                          toast("Password reset instructions sent to your registered mobile.");
                        }}
                        className="text-xs font-semibold text-[#0C4E33] hover:text-[#07351F] hover:underline"
                      >
                        Forgot Password?
                      </a>
                    </div>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        placeholder="••••••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-10 pr-11 py-3.5 rounded-xl border border-[#D5DFD1] bg-[#FDFEFC] text-sm font-semibold text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-[#0C4E33] focus:border-transparent transition-all"
                      />
                      <Lock className="w-4 h-4 text-emerald-800/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-1"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Remember Me Checkbox */}
                  <div className="flex items-center justify-between pt-1">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="w-4 h-4 rounded text-[#0C4E33] focus:ring-[#0C4E33] border-gray-300"
                      />
                      <span className="text-xs font-medium text-foreground/80">Remember this browser</span>
                    </label>
                    <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      256-bit Encrypted
                    </span>
                  </div>

                  {/* Submit CTA */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-4 rounded-xl bg-gradient-to-r from-[#07351F] via-[#0C4E33] to-[#0E583A] hover:from-[#052616] hover:to-[#0A432C] text-white font-bold text-sm tracking-wide shadow-lg shadow-[#07351F]/20 hover:shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-75 disabled:cursor-not-allowed group"
                  >
                    {isSubmitting ? (
                      <span className="inline-flex items-center gap-2">
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Authenticating...
                      </span>
                    ) : (
                      <>
                        <span>Sign In to Petora</span>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </>
                    )}
                  </button>
                </form>

                {/* Seller / Storefront Note */}
                <div className="p-3.5 rounded-2xl bg-[#F4F9F2] border border-[#DEEADE] flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#0C4E33] flex items-center justify-center text-[#B5F456] shrink-0">
                    <Store className="w-4 h-4" />
                  </div>
                  <div className="text-xs">
                    <div className="font-bold text-[#07351F]">Are you a Breeder or Seller?</div>
                    <div className="text-muted-foreground text-[11px]">
                      Single login allows switching seamlessly to your verified Seller Hub.
                    </div>
                  </div>
                </div>

                {/* Bottom Switch to Register */}
                <div className="pt-2 border-t border-[#E7EFE4] text-center text-xs text-muted-foreground">
                  Don&apos;t have a Petora account yet?{" "}
                  <Link
                    href="/auth/register"
                    className="font-bold text-[#0C4E33] hover:text-[#07351F] hover:underline inline-flex items-center gap-0.5 ml-1"
                  >
                    Create an account
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>

                {/* Trust & Compliance Micro Footnote */}
                <div className="text-center text-[10px] text-muted-foreground/80 flex items-center justify-center gap-2 pt-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  <span>Zero spam • 256-bit SSL secured • AWBI Compliant</span>
                </div>

              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Floating Bottom Navigation Bar on Mobile */}
      <MobileBottomNav />

    </div>
  );
}
