"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  Lock, 
  Mail, 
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
import toast from "react-hot-toast";

export default function LoginPage() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { setAuth } = useAuthStore();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      // Mock authenticated user and token
      const mockUser = {
        id: "usr-1",
        uuid: "550e8400-e29b-41d4-a716-446655440000",
        email: identifier.includes("@") ? identifier : `${identifier}@petora.in`,
        fullName: "Dinesh Kumar",
        role: "USER" as const,
        createdAt: new Date().toISOString(),
      };
      const mockBusiness = {
        id: "biz-1",
        businessUuid: "770e8400-e29b-41d4-a716-446655440001",
        ownerUserUuid: mockUser.uuid,
        businessName: "Royal Paws Kennel & Aviary",
        slug: "royal-paws",
        businessType: "BREEDER" as const,
        description: "KCI registered ethical breeder",
        verificationStatus: "VERIFIED" as const,
        isActive: true,
      };

      setAuth(mockUser, "mock-jwt-token-petora", [mockBusiness]);
      toast.success("Successfully logged in! Welcome to Petora.");
      window.location.href = "/";
    }, 700);
  };

  const handleQuickDemoFill = () => {
    setIdentifier("dinesh@petora.in");
    setPassword("Petora@2026");
    toast("Demo credentials filled!", { icon: "✨" });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F7F9F3] via-[#F4F7F0] to-[#EEF4EB]">
      
      {/* ========================================================================= */}
      {/* MOBILE VIEW (block lg:hidden) - Simple, Clean & Nice Mobile Login         */}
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
            Welcome Back 👋
          </h1>
          <p className="text-xs text-gray-500">
            Sign in to access your direct enquiries and listings
          </p>
        </div>

        {/* Mobile Clean Card */}
        <div className="bg-white rounded-3xl border border-[#E3ECE0] shadow-sm p-5 space-y-4">
          
          {/* Quick Demo Fill button */}
          <button
            type="button"
            onClick={handleQuickDemoFill}
            className="w-full py-2 px-3 rounded-xl bg-[#F0F7ED] border border-[#DEEADE] text-emerald-800 text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Fill Demo Credentials</span>
          </button>

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-3.5">
            {/* Identifier */}
            <div>
              <label className="block text-[11px] font-bold text-gray-600 uppercase tracking-wider mb-1">
                Email or Mobile Number
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="name@example.com or 9845012345"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#D5DFD1] bg-[#FDFEFC] text-xs font-semibold text-foreground placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0C4E33]"
                />
                <Mail className="w-3.5 h-3.5 text-emerald-800/60 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-[11px] font-bold text-gray-600 uppercase tracking-wider">
                  Password
                </label>
                <a
                  href="#forgot"
                  onClick={(e) => {
                    e.preventDefault();
                    toast("Password reset link sent to your email/phone.");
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

            {/* Remember Me */}
            <label className="flex items-center gap-2 cursor-pointer pt-0.5">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-3.5 h-3.5 rounded text-[#07351F] focus:ring-[#07351F] border-gray-300"
              />
              <span className="text-[11px] text-gray-600 font-medium">Remember this device</span>
            </label>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl bg-[#07351F] hover:bg-[#052616] active:scale-[0.98] text-white font-bold text-xs tracking-wide shadow-md transition-all flex items-center justify-center gap-1.5"
            >
              {isSubmitting ? (
                <span>Authenticating...</span>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>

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

              {/* Bottom Testimonial */}
              <div className="relative z-10 p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#B5F456] flex items-center justify-center text-[#07351F] font-bold text-sm shrink-0 shadow">
                  AS
                </div>
                <div className="text-xs">
                  <p className="text-white/90 italic line-clamp-2">
                    &ldquo;Connecting directly with verified breeders without middleman markups was game changing for our family.&rdquo;
                  </p>
                  <div className="flex items-center gap-1.5 text-white/60 text-[10px] mt-0.5">
                    <span className="font-semibold text-[#B5F456]">Dr. Ananya Sharma</span>
                    <span>•</span>
                    <span>Bangalore</span>
                  </div>
                </div>
              </div>

            </div>

            {/* RIGHT COLUMN: Modern High-Polish Sign-in Card (Desktop Only) */}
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
                  {/* Identifier Input */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                      Email or Mobile Number
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        placeholder="name@example.com or 9845012345"
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        className="w-full pl-10 pr-4 py-3.5 rounded-xl border border-[#D5DFD1] bg-[#FDFEFC] text-sm font-semibold text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-[#0C4E33] focus:border-transparent transition-all"
                      />
                      <Mail className="w-4 h-4 text-emerald-800/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>

                  {/* Password Input */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground">
                        Password
                      </label>
                      <a 
                        href="#forgot" 
                        onClick={(e) => {
                          e.preventDefault();
                          toast("Password reset instructions sent to your registered email or phone.");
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
                      Encrypted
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
                      Single login allows switching seamlessly to your Seller Hub.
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
