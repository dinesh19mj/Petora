"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Search, 
  Bell, 
  User as UserIcon, 
  ChevronDown, 
  Menu, 
  X,
  ArrowRight
} from "lucide-react";
import { useAuthStore } from "@/stores/authStore";

export default function Navbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);

  const { user } = useAuthStore();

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
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                pathname === "/" 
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
          </nav>

          {/* Right Action Icons & Auth Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-3.5">
            
            {/* Search Icon */}
            <Link
              href="/explore"
              className="text-gray-700 hover:text-[#0C4E33] transition-colors p-1.5 rounded-full hover:bg-black/5"
              aria-label="Search"
            >
              <Search className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.2]" />
            </Link>

            {/* Notification Bell with Badge */}
            <button
              type="button"
              className="text-gray-700 hover:text-[#0C4E33] transition-colors relative p-1.5 rounded-full hover:bg-black/5"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.2]" />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#FF8A00] ring-1.5 ring-white" />
            </button>

            {/* Divider (Desktop only) */}
            <div className="h-6 w-[1px] bg-gray-200 hidden sm:block" />

            {/* Sign In (Desktop only) */}
            <Link
              href="/auth/login"
              className="hidden sm:flex items-center gap-1.5 text-xs font-bold text-gray-800 hover:text-[#0C4E33] transition-colors px-2 py-1"
            >
              <UserIcon className="w-4 h-4 stroke-[2]" />
              <span>{user ? user.fullName?.split(" ")[0] : "Sign In"}</span>
            </Link>

            {/* Stylish Action Button (Compact on mobile with fewer words) */}
            <Link
              href="/seller/onboarding"
              className="whitespace-nowrap px-3 sm:px-5 py-1.5 sm:py-2.5 rounded-full bg-[#0C4E33] hover:bg-[#083623] text-white text-xs font-extrabold flex items-center gap-1 sm:gap-1.5 shadow-xs hover:shadow transition-all group active:scale-95"
            >
              <span className="hidden sm:inline">Get Started</span>
              <span className="sm:hidden">Join</span>
              <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </Link>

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

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-gray-200 px-4 py-4 space-y-3">
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-xl text-sm font-bold text-[#0C4E33] bg-[#EBF7EF]"
          >
            Home
          </Link>
          <Link
            href="/explore"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-xl text-sm font-semibold text-gray-700"
          >
            Explore Marketplace
          </Link>
          <Link
            href="/seller/dashboard"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-xl text-sm font-semibold text-gray-700"
          >
            Sellers &amp; Breeders
          </Link>
          <Link
            href="/delivery"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-xl text-sm font-semibold text-gray-700"
          >
            Delivery Services
          </Link>
          <Link
            href="/seller/subscriptions"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-xl text-sm font-semibold text-gray-700"
          >
            Pricing &amp; Plans
          </Link>
          <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
            <Link
              href="/auth/login"
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-bold text-gray-700 flex items-center gap-1.5"
            >
              <UserIcon className="w-4 h-4" />
              <span>Sign In</span>
            </Link>
            <Link
              href="/seller/onboarding"
              onClick={() => setMobileMenuOpen(false)}
              className="px-4 py-2 rounded-full bg-[#0C4E33] text-white text-xs font-bold"
            >
              Get Started
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
