"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  User as UserIcon,
  ChevronDown,
  Menu,
  X,
  ArrowRight,
  LogOut,
  Home,
  Compass,
  Store,
  Truck,
  CreditCard,
  ShieldAlert,
  ChevronRight,
  Info
} from "lucide-react";
import { useAuthStore } from "@/stores/authStore";

export default function Navbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const { user, logout } = useAuthStore();
  const isLoggedIn = mounted && Boolean(user);

  useEffect(() => {
    setMounted(true);
  }, []);

  const exploreItems = [
    { name: "Pets & Puppies", href: "/explore?category=PETS" },
    { name: "Birds & Aviary", href: "/explore?category=BIRDS" },
    { name: "Ornamental Aquatics", href: "/explore?category=AQUATICS" },
    { name: "Exotic Plants & Bonsai", href: "/explore?category=PLANTS" },
    { name: "Food & Accessories", href: "/explore?category=FOOD_ACCESSORIES" },
  ];

  return (
    <header className="sticky top-0 z-50 bg-[#F7F9F3]/95 backdrop-blur-md border-b border-[#E7EFE4] shadow-[0_2px_12px_-2px_rgba(0,0,0,0.03)]">
      <div className="max-w-[1380px] mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">

          {/* Left: Logo & Tagline */}
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center group flex-shrink-0">
              <img
                src="/logo/logo-light.png"
                alt="Petora Logo"
                className="h-9 sm:h-11 w-auto object-contain transition-transform group-hover:scale-[1.02]"
              />
            </Link>

            {/* Subtle Divider */}
            <div className="h-7 w-[1px] bg-gray-300 hidden md:block" />

            {/* Platform Tagline */}
            <div className="hidden md:flex flex-col text-[11px] font-medium leading-tight text-gray-700">
              <span>India&apos;s Marketplace for</span>
              <span className="font-semibold text-gray-800">Pets, Birds, Aquatics, Plants &amp; Supplies</span>
            </div>
          </div>

          {/* Center: Navigation Links */}
          <nav className="hidden lg:flex items-center gap-2">

            {/* Home Pill */}
            <Link
              href="/"
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${pathname === "/"
                  ? "bg-[#0C4E33] text-white shadow-xs"
                  : "text-gray-700 hover:text-[#0C4E33]"
                }`}
            >
              Home
            </Link>

            {/* Explore Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setExploreOpen(true)}
              onMouseLeave={() => setExploreOpen(false)}
            >
              <button
                type="button"
                className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:text-[#0C4E33] transition-colors cursor-pointer"
              >
                <span>Explore</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${exploreOpen ? "rotate-180 text-[#0C4E33]" : "text-gray-500"}`} />
              </button>

              {exploreOpen && (
                <div className="absolute top-full left-0 mt-1 w-52 bg-white rounded-2xl shadow-[0_15px_35px_-5px_rgba(0,0,0,0.12)] border border-[#E7EFE4] p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                  {exploreItems.map((item) => (
                    <Link
                      key={item.name}
                      href={item.href}
                      className="block px-3 py-2 rounded-xl text-xs font-semibold text-gray-700 hover:text-[#0C4E33] hover:bg-[#F2FAF4] transition-colors"
                    >
                      {item.name}
                    </Link>
                  ))}
                  <div className="h-px bg-gray-100 my-1" />
                  <Link
                    href="/categories"
                    className="block px-3 py-2 rounded-xl text-xs font-bold text-[#0C4E33] hover:bg-[#F2FAF4] transition-colors"
                  >
                    View All Categories →
                  </Link>
                </div>
              )}
            </div>

            {/* Sellers */}
            <Link
              href="/seller/dashboard"
              className="px-3 py-1.5 text-xs font-semibold text-gray-700 hover:text-[#0C4E33] transition-colors"
            >
              Sellers
            </Link>

            {/* Delivery Services */}
            <Link
              href="/delivery"
              className="px-3 py-1.5 text-xs font-semibold text-gray-700 hover:text-[#0C4E33] transition-colors"
            >
              Delivery Services
            </Link>

            {/* Pricing */}
            <Link
              href="/seller/subscriptions"
              className="px-3 py-1.5 text-xs font-semibold text-gray-700 hover:text-[#0C4E33] transition-colors"
            >
              Pricing
            </Link>

            {/* Report Fraud */}
            <Link
              href="/report"
              className={`px-3 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                pathname?.startsWith("/report")
                  ? "bg-rose-600 text-white shadow-2xs"
                  : "text-rose-600 hover:bg-rose-50"
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Report</span>
            </Link>
          </nav>

          {/* Right Action Icons & Auth Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-3.5">

            {/* Sign In / Profile (Desktop only) */}
            <Link
              href={isLoggedIn ? "/account/profile" : "/auth/login"}
              className="hidden sm:flex items-center gap-1.5 text-xs font-bold text-gray-800 hover:text-[#0C4E33] transition-colors px-2.5 py-1.5 rounded-full hover:bg-black/5"
            >
              <UserIcon className="w-4 h-4 stroke-[2]" />
              <span>{isLoggedIn ? (user?.fullName?.split(" ")[0] || "Profile") : "Sign In"}</span>
            </Link>

            {/* Stylish Action Button - Only shown when logged out */}
            {!isLoggedIn && (
              <Link
                href="/auth/register"
                className="whitespace-nowrap px-3 sm:px-5 py-1.5 sm:py-2.5 rounded-full bg-[#0C4E33] hover:bg-[#083623] text-white text-xs font-extrabold flex items-center gap-1 sm:gap-1.5 shadow-xs hover:shadow transition-all group active:scale-95"
              >
                <span className="hidden sm:inline">Get Started</span>
                <span className="sm:hidden">Join</span>
                <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            )}

            {/* Mobile Hamburger Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-1.5 text-gray-700 hover:text-[#0C4E33] transition-colors rounded-lg hover:bg-black/5 ml-0.5"
              aria-label="Toggle Navigation"
            >
              {mobileMenuOpen ? <X className="w-5 h-5 sm:w-6 sm:h-6" /> : <Menu className="w-5 h-5 sm:w-6 sm:h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Redesigned Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#F6F8F3] border-b border-[#DCE8D8] shadow-[0_20px_40px_-15px_rgba(6,43,26,0.2)] rounded-b-[28px] px-3.5 py-3.5 space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
          {/* Grouped Main Navigation Card */}
          <div className="bg-white rounded-[22px] border border-[#E2EBE0] overflow-hidden divide-y divide-[#F0F5EE] shadow-2xs">
            {[
              {
                name: "Home",
                desc: "Featured pets, fish & plants",
                href: "/",
                icon: Home,
                iconBg: "bg-[#EBF7F0] text-[#0C4E33]",
                active: pathname === "/",
              },
              {
                name: "Explore Marketplace",
                desc: "Browse all live listings",
                href: "/explore",
                icon: Compass,
                iconBg: "bg-sky-50 text-[#0284C7]",
                active: pathname?.startsWith("/explore"),
              },
              {
                name: "Sellers & Breeders",
                desc: "Manage storefront & listings",
                href: "/seller/dashboard",
                icon: Store,
                iconBg: "bg-emerald-50 text-emerald-700",
                active: pathname === "/seller/dashboard" || pathname?.startsWith("/seller/listings"),
              },
              {
                name: "Delivery Services",
                desc: "Safe inter-city pet transport",
                href: "/delivery",
                icon: Truck,
                iconBg: "bg-amber-50 text-amber-600",
                active: pathname?.startsWith("/delivery"),
              },
              {
                name: "Pricing & Plans",
                desc: "Listing-days & pay-per-day",
                href: "/seller/subscription",
                icon: CreditCard,
                iconBg: "bg-lime-50 text-[#0C4E33]",
                active: pathname?.startsWith("/seller/subscription"),
              },
              {
                name: "About Petora",
                desc: "Welfare pledge, policies & info",
                href: "/about",
                icon: Info,
                iconBg: "bg-teal-50 text-teal-700",
                active: pathname?.startsWith("/about"),
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between gap-3 px-3.5 py-2.5 transition-colors active:bg-[#F4F9F3] ${item.active ? "bg-[#EEF7EC]/75" : "hover:bg-[#FAFDF9]"
                    }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${item.active ? "bg-[#062B1A] text-[#B5F456]" : item.iconBg
                        }`}
                    >
                      <Icon className="w-4 h-4 stroke-[2.2]" />
                    </div>
                    <div className="min-w-0">
                      <div
                        className={`font-display text-xs leading-tight truncate ${item.active ? "font-black text-[#062B1A]" : "font-bold text-gray-900"
                          }`}
                      >
                        {item.name}
                      </div>
                      <div className="text-[10px] text-gray-500 font-medium truncate mt-0.5">
                        {item.desc}
                      </div>
                    </div>
                  </div>
                  <ChevronRight
                    className={`w-4 h-4 shrink-0 ${item.active ? "text-[#0C4E33]" : "text-gray-300"
                      }`}
                  />
                </Link>
              );
            })}
          </div>

          {/* Trust & Safety — Report Fraudulent User / Seller */}
          <Link
            href="/report"
            onClick={() => setMobileMenuOpen(false)}
            className={`flex items-center justify-between gap-3 px-3.5 py-3 rounded-[20px] border transition-all active:scale-[0.99] ${pathname?.startsWith("/report")
                ? "bg-rose-600 text-white border-rose-600 shadow-sm"
                : "bg-rose-50/90 hover:bg-rose-50 border-rose-200/80 text-rose-900"
              }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${pathname?.startsWith("/report")
                    ? "bg-white/20 text-white"
                    : "bg-rose-100 text-rose-600"
                  }`}
              >
                <ShieldAlert className="w-4.5 h-4.5 stroke-[2.2]" />
              </div>
              <div className="min-w-0">
                <div className="font-display font-black text-xs leading-tight truncate">
                  Report Fraud / Seller
                </div>
                <div
                  className={`text-[10px] font-medium truncate mt-0.5 ${pathname?.startsWith("/report") ? "text-white/85" : "text-rose-700/80"
                    }`}
                >
                  Flag suspicious user or seller
                </div>
              </div>
            </div>
            <ChevronRight
              className={`w-4 h-4 shrink-0 ${pathname?.startsWith("/report") ? "text-white" : "text-rose-400"
                }`}
            />
          </Link>

          {/* Account Footer Card */}
          <div className="bg-white rounded-[20px] border border-[#E2EBE0] p-2.5 flex items-center justify-between gap-2">
            {isLoggedIn ? (
              <>
                <Link
                  href="/account/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2.5 min-w-0 flex-1 pl-1"
                >
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#062B1A] to-[#0E593A] text-[#B5F456] font-display font-black text-xs flex items-center justify-center shrink-0 overflow-hidden">
                    {user?.avatarUrl ? (
                      <img
                        src={user.avatarUrl}
                        alt={user.fullName || "Profile"}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      (user?.fullName || "P").charAt(0).toUpperCase()
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="font-display font-black text-xs text-[#062B1A] truncate">
                      {user?.fullName || "My Profile"}
                    </div>
                    <div className="text-[9.5px] font-bold uppercase tracking-wider text-[#0C4E33]/80">
                      {user?.role === "SELLER" ? "Verified Seller" : "Petora Member"}
                    </div>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                    window.location.href = "/";
                  }}
                  className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200/80 text-[11px] font-extrabold flex items-center gap-1 shrink-0 active:scale-95 transition-all"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2 w-full">
                <Link
                  href="/auth/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 rounded-xl bg-[#F4F9F3] border border-[#DCE8D8] text-[#062B1A] font-display font-extrabold text-xs text-center"
                >
                  Sign In
                </Link>
                <Link
                  href="/auth/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 rounded-xl bg-[#062B1A] text-[#B5F456] font-display font-black text-xs text-center"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
