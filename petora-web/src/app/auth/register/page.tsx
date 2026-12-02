"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  User,
  Phone,
  Lock,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Eye,
  EyeOff,
  CheckCircle2,
  Store,
  HeartHandshake,
  BadgeCheck,
  Star
} from "lucide-react";
import MobileBottomNav from "@/components/layout/MobileBottomNav";
import { useAuthStore } from "@/stores/authStore";
import { registerAccount, extractApiErrorMessage } from "@/lib/api/auth";
import toast from "react-hot-toast";

export default function RegisterPage() {
  const [accountType, setAccountType] = useState<"BUYER" | "SELLER">("BUYER");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { setAuth } = useAuthStore();

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("role")?.toUpperCase() === "SELLER") {
        setAccountType("SELLER");
      }
    }
  }, []);

  // Password strength calculation
  const getPasswordStrength = (pwd: string) => {
    if (!pwd) return { score: 0, text: "", color: "bg-gray-200" };
    let score = 0;
    if (pwd.length >= 6) score++;
    if (pwd.length >= 8) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;

    if (score <= 1) return { score: 1, text: "Weak", color: "bg-rose-500", barWidth: "w-1/4" };
    if (score === 2) return { score: 2, text: "Fair", color: "bg-amber-500", barWidth: "w-2/4" };
    if (score === 3) return { score: 3, text: "Good", color: "bg-emerald-500", barWidth: "w-3/4" };
    return { score: 4, text: "Strong", color: "bg-emerald-600", barWidth: "w-full" };
  };

  const strength = getPasswordStrength(password);

  const handlePhoneChange = (val: string) => {
    // Keep numbers and optional leading plus
    const cleaned = val.replace(/[^\d+]/g, "");
    setPhone(cleaned);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreedToTerms) {
      toast.error("Please agree to the Terms and Animal Welfare compliance policy.");
      return;
    }

    if (!fullName.trim()) {
      toast.error("Please enter your full name.");
      return;
    }

    if (accountType === "SELLER" && !businessName.trim()) {
      toast.error("Please enter your business name.");
      return;
    }

    const cleanPhone = phone.replace(/[^\d]/g, "");
    if (cleanPhone.length < 10) {
      toast.error("Please enter a valid 10-digit mobile number.");
      return;
    }
    const fullPhone =
      cleanPhone.length === 10
        ? `+91${cleanPhone}`
        : `+${cleanPhone}`;

    if (password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await registerAccount({
        fullName: fullName.trim(),
        phone: fullPhone,
        password,
        accountType,
        roles: [accountType === "SELLER" ? "SELLER" : "USER"],
        businessName: accountType === "SELLER" ? businessName.trim() : undefined,
      });

      const authData = res.data;
      if (!authData?.accessToken) {
        throw new Error(res.message || "Registration failed. Please try again.");
      }

      if (typeof window !== "undefined" && authData.refreshToken) {
        localStorage.setItem("petora_refresh_token", authData.refreshToken);
      }

      const registeredUser = {
        id: String(authData.userId),
        uuid: authData.userUuid,
        email: authData.email || "",
        phone: authData.phone || fullPhone,
        fullName: authData.fullName || fullName.trim(),
        role: (authData.role === "PLATFORM_ADMIN" || authData.role === "PLATFORM_SUPER_ADMIN"
          ? "PLATFORM_ADMIN"
          : authData.role === "SELLER" || accountType === "SELLER"
            ? "SELLER"
            : "USER") as "USER" | "SELLER" | "PLATFORM_ADMIN",
        createdAt: new Date().toISOString(),
      };

      const resolvedBusinessName =
        authData.businessName || businessName.trim() || `${fullName.trim()}'s Storefront`;

      const businesses =
        accountType === "SELLER" || authData.role === "SELLER"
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
                description: "New verified storefront on Petora",
                verificationStatus: "PENDING" as const,
                isActive: true,
              },
            ]
          : [];

      setAuth(registeredUser, authData.accessToken, businesses);
      toast.success(
        res.message ||
          (accountType === "SELLER"
            ? "Storefront created! Welcome to Petora Sellers."
            : "Account created successfully! Welcome to Petora.")
      );
      window.location.href = accountType === "SELLER" ? "/seller/dashboard" : "/";
    } catch (error) {
      toast.error(extractApiErrorMessage(error, "Registration failed. Please try again."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F7F9F3] via-[#F4F7F0] to-[#EEF4EB]">

      {/* ========================================================================= */}
      {/* MOBILE VIEW (block lg:hidden) - Clean, Fresh & Modern Registration       */}
      {/* ========================================================================= */}
      <div className="block lg:hidden px-4 pt-4 pb-28 min-h-[calc(100vh-64px)] flex flex-col justify-center max-w-sm mx-auto space-y-4">

        {/* Header - Clean & Focused without duplicate logo (per Image 2 request) */}
        <div className="text-center space-y-1.5 pt-1">

          <h1 className="text-2xl font-black text-gray-900 tracking-tight font-serif">
            Create Account
          </h1>
        </div>

        {/* Account Role Selector Pills */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-white border border-[#E3ECE0] shadow-2xs">
          <button
            type="button"
            onClick={() => setAccountType("BUYER")}
            className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${accountType === "BUYER"
              ? "bg-[#07351F] text-white shadow-xs"
              : "text-gray-500 hover:text-gray-800"
              }`}
          >
            <span>🐾 Pet Parent</span>
          </button>
          <button
            type="button"
            onClick={() => setAccountType("SELLER")}
            className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${accountType === "SELLER"
              ? "bg-[#07351F] text-white shadow-xs"
              : "text-gray-500 hover:text-gray-800"
              }`}
          >
            <Store className="w-3.5 h-3.5" />
            <span>Breeder / Seller</span>
          </button>
        </div>

        {/* Mobile Registration Card */}
        <div className="bg-white rounded-3xl border border-[#E3ECE0] shadow-sm p-5 space-y-4">
          <form onSubmit={handleRegister} className="space-y-3.5">

            {/* Full Name */}
            <div>
              <label className="block text-[11px] font-bold text-gray-600 uppercase tracking-wider mb-1">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Chandra"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#D5DFD1] bg-[#FDFEFC] text-xs font-semibold text-foreground placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0C4E33] transition-all"
                />
                <User className="w-3.5 h-3.5 text-emerald-800/60 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {/* Business Name if Seller */}
            {accountType === "SELLER" && (
              <div>
                <label className="block text-[11px] font-bold text-gray-600 uppercase tracking-wider mb-1">
                  Business Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="e.g. Royal Paws Aviary &amp; Kennel"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#D5DFD1] bg-[#FDFEFC] text-xs font-semibold text-foreground placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0C4E33] transition-all"
                  />
                  <Store className="w-3.5 h-3.5 text-emerald-800/60 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>
            )}

            {/* WhatsApp Mobile Number (No Email Field) */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-[11px] font-bold text-gray-600 uppercase tracking-wider">
                  WhatsApp Mobile <span className="text-rose-500">*</span>
                </label>
              </div>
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
                  value={phone}
                  onChange={(e) => handlePhoneChange(e.target.value)}
                  className="w-full pl-20 pr-3 py-2.5 rounded-xl border border-[#D5DFD1] bg-[#FDFEFC] text-xs font-semibold text-foreground placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0C4E33] transition-all"
                />
                <Phone className="w-3.5 h-3.5 text-emerald-800/60 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
              <p className="text-[10px] text-gray-400 mt-1 pl-1">
                Used for instant WhatsApp alerts &amp; direct buyer enquiries
              </p>
            </div>

            {/* Password */}
            <div>
              <label className="block text-[11px] font-bold text-gray-600 uppercase tracking-wider mb-1">
                Password <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="Create a password (min. 6 chars)"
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

              {/* Password Strength Indicator */}
              {password && (
                <div className="mt-1.5 space-y-1 px-1">
                  <div className="h-1 w-full bg-gray-100 rounded-full overflow-hidden flex">
                    <div className={`h-full ${strength.color} ${strength.barWidth} transition-all duration-300 rounded-full`} />
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-gray-400">
                    <span>Security Strength</span>
                    <span className="font-bold text-gray-600">{strength.text}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Terms & Animal Welfare Compliance Checkbox */}
            <label className="flex items-start gap-2 cursor-pointer pt-0.5 select-none">
              <input
                type="checkbox"
                checked={agreedToTerms}
                onChange={(e) => setAgreedToTerms(e.target.checked)}
                className="w-3.5 h-3.5 mt-0.5 rounded text-[#07351F] focus:ring-[#07351F] border-gray-300"
              />
              <span className="text-[10px] text-gray-500 leading-tight">
                I agree to Petora&apos;s Terms and pledge strict compliance with{" "}
                <span className="font-semibold text-emerald-900">AWBI Ethical Breeding Norms</span>.
              </span>
            </label>

            {/* Submit Action Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#07351F] via-[#0C4E33] to-[#0E583A] hover:from-[#052616] hover:to-[#0A432C] active:scale-[0.98] text-white font-bold text-xs tracking-wide shadow-md shadow-[#07351F]/15 transition-all flex items-center justify-center gap-1.5 mt-2"
            >
              {isSubmitting ? (
                <span className="inline-flex items-center gap-2">
                  <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creating Account...
                </span>
              ) : (
                <>
                  <span>{accountType === "SELLER" ? "Register Verified Storefront" : "Create Free Account"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>

          {/* Switch to Login */}
          <div className="pt-2 border-t border-gray-100 text-center text-xs text-gray-500">
            Already have an account?{" "}
            <Link href="/auth/login" className="font-bold text-[#07351F] hover:underline">
              Sign In
            </Link>
          </div>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* DESKTOP VIEW (hidden lg:flex) - Clean Split Registration                  */}
      {/* ========================================================================= */}
      <div className="hidden lg:flex items-center justify-center py-8 lg:py-14 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">

            {/* LEFT COLUMN: Premium Brand & Ethics Showcase */}
            <div className="hidden lg:flex lg:col-span-6 xl:col-span-7 flex-col justify-between bg-gradient-to-br from-[#07351F] via-[#0C4E33] to-[#0A3D28] rounded-[32px] p-8 xl:p-12 text-white relative overflow-hidden shadow-2xl border border-white/10">
              {/* Ambient Glow Orbs */}
              <div className="absolute -top-24 -left-24 w-72 h-72 bg-[#B5F456]/15 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-[#04A3E7]/15 rounded-full blur-3xl pointer-events-none" />

              {/* Top Section */}
              <div className="relative z-10 space-y-4">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-semibold text-[#B5F456] shadow-sm">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Join India&apos;s Verified Pet &amp; Aquatic Ecosystem</span>
                </div>

                <h1 className="font-serif text-3xl xl:text-4xl font-black text-white leading-[1.2] tracking-tight">
                  Transparent connections with verified ethical breeders.
                </h1>

                <p className="text-white/80 text-sm leading-relaxed max-w-lg">
                  Direct WhatsApp enquiries, transparent health records, verified lineages, and zero middleman commissions for buyers and breeders across India.
                </p>
              </div>

              {/* Value Feature Cards */}
              <div className="relative z-10 my-6 space-y-3">
                <div className="p-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 flex items-center gap-3.5 transition-transform hover:translate-x-1 duration-200">
                  <div className="w-10 h-10 rounded-xl bg-[#B5F456] flex items-center justify-center text-[#07351F] font-black shrink-0 shadow">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-white">100% KYC Verified Sellers</h4>
                    <p className="text-xs text-white/75">
                      Physical location, identity, and breeder credentials verified by our team.
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 flex items-center gap-3.5 transition-transform hover:translate-x-1 duration-200">
                  <div className="w-10 h-10 rounded-xl bg-[#04A3E7] flex items-center justify-center text-white font-black shrink-0 shadow">
                    <HeartHandshake className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-white">Zero Cruelty &amp; Wildlife Compliance</h4>
                    <p className="text-xs text-white/75">
                      Strict adherence to AWBI norms and the Wildlife Protection Act (1972).
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 flex items-center gap-3.5 transition-transform hover:translate-x-1 duration-200">
                  <div className="w-10 h-10 rounded-xl bg-[#FF8A00] flex items-center justify-center text-white font-black shrink-0 shadow">
                    <Store className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-white">Direct WhatsApp Buyer Enquiries</h4>
                    <p className="text-xs text-white/75">
                      Instant direct chat and live video inspection calls with verified breeders.
                    </p>
                  </div>
                </div>
              </div>

              {/* Bottom Community Social Proof */}
              <div className="relative z-10 flex items-center justify-between p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-[#B5F456] shrink-0">
                    <img
                      src="/showcase/golden.jpg"
                      alt="Happy Pet Parent"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="text-xs">
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <span>25,000+ Happy Pet Parents</span>
                      <span className="flex items-center text-[#B5F456]">
                        <Star className="w-3 h-3 fill-current" />
                        <Star className="w-3 h-3 fill-current" />
                        <Star className="w-3 h-3 fill-current" />
                        <Star className="w-3 h-3 fill-current" />
                        <Star className="w-3 h-3 fill-current" />
                      </span>
                    </div>
                    <div className="text-white/70 text-[11px]">Pan-India community of ethical animal lovers</div>
                  </div>
                </div>
                <div className="hidden xl:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#B5F456]/20 border border-[#B5F456]/40 text-[#B5F456] text-[11px] font-bold">
                  <BadgeCheck className="w-3.5 h-3.5" />
                  <span>Pan-India</span>
                </div>
              </div>

            </div>

            {/* RIGHT COLUMN: Modern Card (No Email field, Clean Layout) */}
            <div className="w-full lg:col-span-6 xl:col-span-5 flex flex-col justify-center">
              <div className="bg-white rounded-3xl lg:rounded-[32px] border border-[#E4ECE0] shadow-[0_12px_40px_rgba(7,53,31,0.06)] p-6 sm:p-9 xl:p-10 space-y-5">

                {/* Header inside card */}
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EBF7F0] text-xs font-bold text-[#0C4E33]">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>Free Direct Signup</span>
                  </div>
                  <h2 className="font-serif text-2xl xl:text-3xl font-black text-foreground tracking-tight pt-1">
                    Create Your Account
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Get started in 30 seconds with your mobile number
                  </p>
                </div>

                {/* Account Type Toggle (Buyer vs Seller) */}
                <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-[#F0F5EE] border border-[#DEEADE]">
                  <button
                    type="button"
                    onClick={() => setAccountType("BUYER")}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-all ${accountType === "BUYER"
                      ? "bg-white text-[#07351F] shadow-sm border border-[#D5DFD1]"
                      : "text-muted-foreground hover:text-foreground"
                      }`}
                  >
                    <span>🐾 Pet Parent / Buyer</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAccountType("SELLER")}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-all ${accountType === "SELLER"
                      ? "bg-[#07351F] text-white shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                      }`}
                  >
                    <Store className="w-3.5 h-3.5" />
                    <span>Breeder / Store</span>
                  </button>
                </div>

                {/* Registration Form */}
                <form onSubmit={handleRegister} className="space-y-4">

                  {/* Full Name */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                      Full Name <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        placeholder="e.g. Ramesh Chandra"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#D5DFD1] bg-[#FDFEFC] text-sm font-semibold text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-[#0C4E33] focus:border-transparent transition-all"
                      />
                      <User className="w-4 h-4 text-emerald-800/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>

                  {/* Business Name if Seller */}
                  {accountType === "SELLER" && (
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                        Business Name <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          required
                          placeholder="e.g. Royal Paws Aviary &amp; Kennel"
                          value={businessName}
                          onChange={(e) => setBusinessName(e.target.value)}
                          className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#D5DFD1] bg-[#FDFEFC] text-sm font-semibold text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-[#0C4E33] focus:border-transparent transition-all"
                        />
                        <Store className="w-4 h-4 text-emerald-800/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      </div>
                    </div>
                  )}

                  {/* WhatsApp Mobile Number (No Email Field) */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        WhatsApp Mobile Number <span className="text-rose-500">*</span>
                      </label>
                      <span className="text-[11px] text-emerald-700 font-medium">Direct enquiry updates</span>
                    </div>
                    <div className="relative flex items-center">
                      <div className="absolute left-3.5 flex items-center gap-1.5 text-gray-600 font-bold text-sm select-none border-r border-gray-200 pr-2.5">
                        <span>🇮🇳</span>
                        <span>+91</span>
                      </div>
                      <input
                        type="tel"
                        required
                        placeholder="98450 12345"
                        maxLength={15}
                        value={phone}
                        onChange={(e) => handlePhoneChange(e.target.value)}
                        className="w-full pl-24 pr-4 py-3 rounded-xl border border-[#D5DFD1] bg-[#FDFEFC] text-sm font-semibold text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-[#0C4E33] focus:border-transparent transition-all"
                      />
                      <Phone className="w-4 h-4 text-emerald-800/60 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  {/* Password */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                      Password <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        placeholder="Minimum 6 characters"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-10 pr-11 py-3 rounded-xl border border-[#D5DFD1] bg-[#FDFEFC] text-sm font-semibold text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-[#0C4E33] focus:border-transparent transition-all"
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

                    {/* Password Strength Indicator */}
                    {password && (
                      <div className="mt-1.5 space-y-1 px-1">
                        <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden flex">
                          <div className={`h-full ${strength.color} ${strength.barWidth} transition-all duration-300 rounded-full`} />
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-gray-400">
                          <span>Password Strength</span>
                          <span className="font-bold text-gray-600">{strength.text}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Terms and Compliance Checkbox */}
                  <div className="pt-1">
                    <label className="flex items-start gap-2.5 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={agreedToTerms}
                        onChange={(e) => setAgreedToTerms(e.target.checked)}
                        className="w-4 h-4 mt-0.5 rounded text-[#0C4E33] focus:ring-[#0C4E33] border-gray-300"
                      />
                      <span className="text-[11px] text-muted-foreground leading-snug">
                        I agree to Petora&apos;s{" "}
                        <a href="#terms" className="font-semibold text-[#0C4E33] hover:underline">
                          Terms of Service
                        </a>{" "}
                        and commit to strict adherence with{" "}
                        <span className="font-semibold text-foreground/80">
                          Animal Welfare &amp; Ethical Breeding
                        </span>{" "}
                        compliance policies.
                      </span>
                    </label>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-4 rounded-xl bg-gradient-to-r from-[#07351F] via-[#0C4E33] to-[#0E583A] hover:from-[#052616] hover:to-[#0A432C] text-white font-bold text-sm tracking-wide shadow-lg shadow-[#07351F]/20 hover:shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-75 disabled:cursor-not-allowed group mt-2"
                  >
                    {isSubmitting ? (
                      <span className="inline-flex items-center gap-2">
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Creating Account...
                      </span>
                    ) : (
                      <>
                        <span>
                          {accountType === "SELLER" ? "Register Verified Storefront" : "Create Petora Account"}
                        </span>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </>
                    )}
                  </button>
                </form>

                {/* Bottom Switch to Login */}
                <div className="pt-2 border-t border-[#E7EFE4] text-center text-xs text-muted-foreground">
                  Already have an account?{" "}
                  <Link
                    href="/auth/login"
                    className="font-bold text-[#0C4E33] hover:text-[#07351F] hover:underline inline-flex items-center gap-0.5 ml-1"
                  >
                    Sign In
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>

                {/* Trust Badge Note */}
                <div className="text-center text-[10px] text-muted-foreground/80 flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  <span>Zero spam • AWBI Compliant • Direct WhatsApp connections</span>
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
