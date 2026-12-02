"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ShieldCheck,
  Dog,
  Feather,
  FishSymbol,
  Leaf,
  ChevronRight,
  Compass,
  CreditCard,
  Truck,
  HeartHandshake,
  FileText,
  Scale,
  Lock
} from "lucide-react";

export default function AboutPetoraPage() {
  return (
    <div className="min-h-screen bg-[#F6F8F3] pb-28 lg:pb-16">
      {/* Compact Sticky Mobile Header */}
      <div className="sticky top-16 sm:top-20 z-30 bg-[#F6F8F3]/95 backdrop-blur-md border-b border-[#E2EBE0]">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link
            href="/"
            className="w-8 h-8 rounded-full bg-white border border-[#DCE8D8] text-gray-700 flex items-center justify-center shadow-2xs active:scale-90 transition-transform shrink-0"
            aria-label="Back to Home"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="font-display font-black text-sm sm:text-base text-[#062B1A] leading-none">
              About Petora
            </h1>
            <p className="text-[10.5px] text-gray-500 font-semibold mt-0.5">
              Ethical welfare, marketplace info &amp; legal policies
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 pt-4 space-y-4">
        {/* Brand & Zero Cruelty Pledge Card */}
        <div className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-[#062B1A] via-[#0B472E] to-[#126840] p-5 text-white shadow-[0_14px_32px_-12px_rgba(6,43,26,0.45)] ring-1 ring-inset ring-white/15 space-y-3">
          <div className="absolute -top-12 -right-10 w-36 h-36 rounded-full bg-[#B5F456]/20 blur-3xl pointer-events-none" />
          <div className="relative flex items-center justify-between gap-2">
            <img
              src="/logo/logo-dark.png"
              alt="Petora Logo"
              className="h-8 w-auto object-contain"
            />
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/12 text-[10px] text-[#B5F456] font-extrabold border border-[#B5F456]/30">
              <ShieldCheck className="w-3 h-3" />
              <span>Zero Cruelty Pledge</span>
            </span>
          </div>
          <p className="relative text-xs text-white/80 leading-relaxed font-medium">
            India&apos;s verified discovery marketplace for ethical pets, birds, ornamental fish, aquatic plants, and trusted independent transport partners.
          </p>
        </div>

        {/* Marketplace Categories */}
        <div className="bg-white rounded-[24px] border border-[#DCE8D8] p-4 space-y-3 shadow-2xs">
          <span className="text-[10.5px] font-black tracking-wider uppercase text-[#0C4E33] block">
            Marketplace Categories
          </span>
          <div className="grid grid-cols-4 gap-2">
            <Link
              href="/explore?category=PETS"
              className="py-3 px-1 rounded-2xl bg-[#EBF7F0] border border-[#CFE8D6] flex flex-col items-center gap-1.5 text-center active:scale-95 transition-transform"
            >
              <Dog className="w-5 h-5 text-[#0C4E33]" />
              <span className="text-[11px] font-extrabold text-[#062B1A]">Pets</span>
            </Link>
            <Link
              href="/explore?category=BIRDS"
              className="py-3 px-1 rounded-2xl bg-[#FFF6EB] border border-amber-200/70 flex flex-col items-center gap-1.5 text-center active:scale-95 transition-transform"
            >
              <Feather className="w-5 h-5 text-amber-600" />
              <span className="text-[11px] font-extrabold text-amber-900">Birds</span>
            </Link>
            <Link
              href="/explore?category=AQUATICS"
              className="py-3 px-1 rounded-2xl bg-[#E5F6FD] border border-sky-200/70 flex flex-col items-center gap-1.5 text-center active:scale-95 transition-transform"
            >
              <FishSymbol className="w-5 h-5 text-[#0284C7]" />
              <span className="text-[11px] font-extrabold text-sky-900">Fish</span>
            </Link>
            <Link
              href="/explore?category=PLANTS"
              className="py-3 px-1 rounded-2xl bg-[#EEF9E8] border border-lime-200/80 flex flex-col items-center gap-1.5 text-center active:scale-95 transition-transform"
            >
              <Leaf className="w-5 h-5 text-emerald-700" />
              <span className="text-[11px] font-extrabold text-[#062B1A]">Plants</span>
            </Link>
          </div>
        </div>

        {/* Quick Links */}
        <div className="bg-white rounded-[24px] border border-[#DCE8D8] divide-y divide-[#EFF5EE] overflow-hidden shadow-2xs">
          {[
            { label: "All Listings", sub: "Browse verified marketplace", href: "/explore", icon: Compass },
            { label: "Seller Plans & Quota", sub: "Subscriptions & pay-per-day", href: "/seller/subscriptions", icon: CreditCard },
            { label: "Delivery & Transport Hub", sub: "Independent pet & aquatic couriers", href: "/delivery", icon: Truck },
            { label: "Animal Welfare Guide", sub: "Responsible care & adoption standards", href: "/welfare", icon: HeartHandshake },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-[#FAFDF9] active:bg-[#F4F9F3] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#EEF7EC] text-[#0C4E33] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-display font-bold text-xs text-[#062B1A] truncate">
                      {item.label}
                    </div>
                    <div className="text-[10.5px] text-gray-500 font-medium truncate">
                      {item.sub}
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-300 shrink-0" />
              </Link>
            );
          })}
        </div>

        {/* Legal & Compliance */}
        <div className="bg-white rounded-[24px] border border-[#DCE8D8] divide-y divide-[#EFF5EE] overflow-hidden shadow-2xs">
          {[
            { label: "Wildlife Protection & Compliance", href: "/compliance", icon: Scale },
            { label: "Privacy Policy", href: "/privacy", icon: Lock },
            { label: "Terms of Service", href: "/terms", icon: FileText },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-[#FAFDF9] active:bg-[#F4F9F3] transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 text-[#0C4E33]" />
                  <span className="font-display font-bold text-xs text-[#062B1A]">
                    {item.label}
                  </span>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-300" />
              </Link>
            );
          })}
        </div>

        {/* Marketplace Disclaimer & Copyright */}
        <div className="p-4 rounded-2xl bg-[#EEF6EC] border border-[#DCEAD8] text-[11px] text-gray-600 leading-relaxed text-center space-y-1.5">
          <p>
            Petora is a discovery and enquiry marketplace. Buyers and sellers connect directly; Petora does not sell livestock directly or charge commission on sales.
          </p>
          <p className="text-[10.5px] font-bold text-[#062B1A]">
            © {new Date().getFullYear()} Petora. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}
