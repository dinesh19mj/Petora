"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  User, 
  Mail, 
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
import toast from "react-hot-toast";

export default function RegisterPage() {
  const [accountType, setAccountType] = useState<"BUYER" | "SELLER">("BUYER");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { setAuth } = useAuthStore();

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreedToTerms) {
      toast.error("Please agree to the Terms and Animal Welfare compliance policy.");
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      const mockUser = {
        id: `usr-${Date.now()}`,
        uuid: "550e8400-e29b-41d4-a716-446655440000",
        email,
        phone,
        fullName,
        role: "USER" as const,
        createdAt: new Date().toISOString(),
      };

      const businesses = accountType === "SELLER" ? [
        {
          id: `biz-${Date.now()}`,
          businessUuid: "770e8400-e29b-41d4-a716-446655440002",
          ownerUserUuid: mockUser.uuid,
          businessName: businessName.trim() || `${fullName}'s Storefront`,
          slug: (businessName.trim() || fullName).toLowerCase().replace(/\s+/g, "-"),
          businessType: "BREEDER" as const,
          description: "New verified storefront on Petora",
          verificationStatus: "PENDING" as const,
          isActive: true,
        }
      ] : [];

      setAuth(mockUser, "mock-jwt-token-petora", businesses);
      toast.success(
        accountType === "SELLER" 
          ? "Seller account created! Welcome to Petora Storefronts." 
          : "Account created successfully! Welcome to Petora."
      );
      window.location.href = accountType === "SELLER" ? "/seller/onboarding" : "/";
    }, 750);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F7F9F3] via-[#F4F7F0] to-[#EEF4EB]">
      
      {/* ========================================================================= */}
      {/* MOBILE VIEW (block lg:hidden) - Simple, Clean & Nice Mobile Register      */}
      {/* ========================================================================= */}
      <div className="block lg:hidden px-4 pt-6 pb-28 min-h-[calc(100vh-64px)] flex flex-col justify-center max-w-sm mx-auto space-y-4">
        
        {/* Mobile Header Branding */}
        <div className="text-center space-y-1">
          <Link href="/" className="inline-flex items-center gap-2 mb-1">
            <div className="w-9 h-9 rounded-xl bg-[#07351F] flex items-center justify-center text-white font-serif font-black text-xl shadow-md">
              P
            </div>
            <span className="font-serif font-black text-2xl tracking-tight text-[#07351F]">
              PETORA
            </span>
          </Link>
          <h1 className="text-xl font-black text-gray-900 tracking-tight">
            Create Account 🐾
          </h1>
          <p className="text-xs text-gray-500">
            Join India&apos;s verified pet &amp; aquatic marketplace
          </p>
        </div>

        {/* Account Type Toggle */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-white border border-[#E3ECE0] shadow-2xs">
          <button
            type="button"
            onClick={() => setAccountType("BUYER")}
            className={`py-2 px-3 rounded-xl text-xs font-bold transition-all ${
              accountType === "BUYER"
                ? "bg-[#07351F] text-white shadow-xs"
                : "text-gray-500 hover:text-gray-800"
            }`}
          >
            <span>🐾 Pet Parent</span>
          </button>
          <button
            type="button"
            onClick={() => setAccountType("SELLER")}
            className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              accountType === "SELLER"
                ? "bg-[#07351F] text-white shadow-xs"
                : "text-gray-500 hover:text-gray-800"
            }`}
          >
            <Store className="w-3.5 h-3.5" />
            <span>Breeder / Seller</span>
          </button>
        </div>

        {/* Mobile Form Card */}
        <div className="bg-white rounded-3xl border border-[#E3ECE0] shadow-sm p-5 space-y-3.5">
          <form onSubmit={handleRegister} className="space-y-3">
            
            {/* Full Name */}
            <div>
              <label className="block text-[11px] font-bold text-gray-600 uppercase tracking-wider mb-1">
                Full Name *
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Chandra"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#D5DFD1] bg-[#FDFEFC] text-xs font-semibold text-foreground placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0C4E33]"
                />
                <User className="w-3.5 h-3.5 text-emerald-800/60 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {/* Business / Kennel Name if Seller */}
            {accountType === "SELLER" && (
              <div>
                <label className="block text-[11px] font-bold text-gray-600 uppercase tracking-wider mb-1">
                  Store or Kennel Name *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="e.g. Royal Paws Aviary &amp; Kennel"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#D5DFD1] bg-[#FDFEFC] text-xs font-semibold text-foreground placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0C4E33]"
                  />
                  <Store className="w-3.5 h-3.5 text-emerald-800/60 absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>
            )}

            {/* Email Address */}
            <div>
              <label className="block text-[11px] font-bold text-gray-600 uppercase tracking-wider mb-1">
                Email Address *
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#D5DFD1] bg-[#FDFEFC] text-xs font-semibold text-foreground placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0C4E33]"
                />
                <Mail className="w-3.5 h-3.5 text-emerald-800/60 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {/* Mobile Number */}
            <div>
              <label className="block text-[11px] font-bold text-gray-600 uppercase tracking-wider mb-1">
                WhatsApp Mobile *
              </label>
              <div className="relative">
                <input
                  type="tel"
                  required
                  placeholder="+91 98450 XXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#D5DFD1] bg-[#FDFEFC] text-xs font-semibold text-foreground placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0C4E33]"
                />
                <Phone className="w-3.5 h-3.5 text-emerald-800/60 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-[11px] font-bold text-gray-600 uppercase tracking-wider mb-1">
                Password *
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="Minimum 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-9 py-2.5 rounded-xl border border-[#D5DFD1] bg-[#FDFEFC] text-xs font-semibold text-foreground placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0C4E33]"
                />
                <Lock className="w-3.5 h-3.5 text-emerald-800/60 absolute left-3 top-1/2 -translate-y-1/2" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 p-1"
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Terms checkbox */}
            <label className="flex items-start gap-2 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={agreedToTerms}
                onChange={(e) => setAgreedToTerms(e.target.checked)}
                className="w-3.5 h-3.5 mt-0.5 rounded text-[#07351F] focus:ring-[#07351F] border-gray-300"
              />
              <span className="text-[10px] text-gray-500 leading-tight">
                I agree to Petora&apos;s Terms and Animal Welfare compliance policy.
              </span>
            </label>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl bg-[#07351F] hover:bg-[#052616] active:scale-[0.98] text-white font-bold text-xs tracking-wide shadow-md transition-all flex items-center justify-center gap-1.5 mt-2"
            >
              {isSubmitting ? (
                <span>Creating account...</span>
              ) : (
                <>
                  <span>{accountType === "SELLER" ? "Register Storefront" : "Create Account"}</span>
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
      {/* DESKTOP VIEW (hidden lg:flex) - 100% UNTOUCHED ORIGINAL DESKTOP DESIGN    */}
      {/* ========================================================================= */}
      <div className="hidden lg:flex items-center justify-center py-8 lg:py-14 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            
            {/* LEFT COLUMN: Premium Brand Showcase (Desktop Only) */}
            <div className="hidden lg:flex lg:col-span-6 xl:col-span-7 flex-col justify-between bg-gradient-to-br from-[#07351F] via-[#0C4E33] to-[#0A3D28] rounded-[32px] p-8 xl:p-12 text-white relative overflow-hidden shadow-2xl border border-white/10">
              {/* Ambient Lighting Orbs */}
              <div className="absolute -top-24 -left-24 w-72 h-72 bg-[#B5F456]/15 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-[#04A3E7]/15 rounded-full blur-3xl pointer-events-none" />

              {/* Top Brand & Badge */}
              <div className="relative z-10 space-y-4">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-semibold text-[#B5F456] shadow-sm">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Join India&apos;s Ethical Pet &amp; Aquatic Marketplace</span>
                </div>

                <h1 className="font-serif text-3xl xl:text-4xl font-black text-white leading-[1.2] tracking-tight">
                  Experience a safer, transparent way to connect with verified breeders.
                </h1>

                <p className="text-white/80 text-sm leading-relaxed max-w-lg">
                  Whether you&apos;re looking to welcome a healthy companion or expand your certified breeding business, Petora provides a trusted verified platform.
                </p>
              </div>

              {/* Value Pillars Cards */}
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
                    <h4 className="font-bold text-sm text-white">Direct Buyer-to-Seller Enquiries</h4>
                    <p className="text-xs text-white/75">
                      No middlemen or commission deductions. Direct chats, calls &amp; video inspections.
                    </p>
                  </div>
                </div>
              </div>

              {/* Bottom Proof Quote */}
              <div className="relative z-10 flex items-center justify-between p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-[#B5F456] shrink-0">
                    <img
                      src="/showcase/golden.jpg"
                      alt="Happy Member"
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
                    <div className="text-white/70 text-[11px]">Average 4.9/5 satisfaction across India</div>
                  </div>
                </div>
                <div className="hidden xl:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#B5F456]/20 border border-[#B5F456]/40 text-[#B5F456] text-[11px] font-bold">
                  <BadgeCheck className="w-3.5 h-3.5" />
                  <span>Pan-India</span>
                </div>
              </div>

            </div>

            {/* RIGHT COLUMN: Modern High-Polish Registration Card (Desktop Only) */}
            <div className="w-full lg:col-span-6 xl:col-span-5 flex flex-col justify-center">
              <div className="bg-white rounded-3xl lg:rounded-[32px] border border-[#E4ECE0] shadow-[0_12px_40px_rgba(7,53,31,0.06)] p-6 sm:p-9 xl:p-10 space-y-5">
                
                {/* Desktop Header inside card */}
                <div className="space-y-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#0C4E33] bg-[#EBF7F0] px-3 py-1 rounded-full">
                    Free Registration
                  </span>
                  <h2 className="font-serif text-2xl xl:text-3xl font-black text-foreground tracking-tight pt-1">
                    Create Your Petora Account
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Join India&apos;s most verified ecosystem for pets, birds, aquatics &amp; plants
                  </p>
                </div>

                {/* Account Type Toggle (Buyer vs Seller) */}
                <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-[#F0F5EE] border border-[#DEEADE]">
                  <button
                    type="button"
                    onClick={() => setAccountType("BUYER")}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-all ${
                      accountType === "BUYER"
                        ? "bg-white text-[#07351F] shadow-sm border border-[#D5DFD1]"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <span>🐾 Pet Parent / Buyer</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAccountType("SELLER")}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-all ${
                      accountType === "SELLER"
                        ? "bg-[#07351F] text-white shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Store className="w-3.5 h-3.5" />
                    <span>Breeder / Store</span>
                  </button>
                </div>

                {/* Registration Form */}
                <form onSubmit={handleRegister} className="space-y-3.5">
                  {/* Full Name */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                      Full Name *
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

                  {/* Optional Storefront Name if Seller */}
                  {accountType === "SELLER" && (
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                        Business or Kennel Name *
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

                  {/* Email Address */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                      Email Address *
                    </label>
                    <div className="relative">
                      <input
                        type="email"
                        required
                        placeholder="name@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#D5DFD1] bg-[#FDFEFC] text-sm font-semibold text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-[#0C4E33] focus:border-transparent transition-all"
                      />
                      <Mail className="w-4 h-4 text-emerald-800/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>

                  {/* Mobile Number */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                      Mobile Number (WhatsApp Enabled) *
                    </label>
                    <div className="relative">
                      <input
                        type="tel"
                        required
                        placeholder="+91 98450 XXXXX"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#D5DFD1] bg-[#FDFEFC] text-sm font-semibold text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-[#0C4E33] focus:border-transparent transition-all"
                      />
                      <Phone className="w-4 h-4 text-emerald-800/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>

                  {/* Password */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                      Password *
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        placeholder="Minimum 8 characters"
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
                        and confirm strict adherence to{" "}
                        <span className="font-semibold text-foreground/80">
                          Animal Welfare &amp; Wildlife Protection
                        </span>{" "}
                        compliance policies.
                      </span>
                    </label>
                  </div>

                  {/* Submit CTA */}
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
                  <span>Zero spam • Privacy protected • Free forever for buyers</span>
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
