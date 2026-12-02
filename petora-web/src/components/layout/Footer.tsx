"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck, Dog, Feather, FishSymbol, Leaf } from "lucide-react";

export default function Footer() {
  const pathname = usePathname();
  const hideMobileFooter = 
    pathname === "/" ||
    pathname?.startsWith("/seller") || 
    pathname?.startsWith("/account") || 
    pathname?.startsWith("/auth") ||
    pathname?.startsWith("/explore") ||
    pathname?.startsWith("/listings") ||
    pathname?.startsWith("/report") ||
    pathname?.startsWith("/delivery") ||
    pathname?.startsWith("/about") ||
    pathname?.startsWith("/admin");

  return (
    <footer className={`${hideMobileFooter ? "hidden lg:block" : ""} bg-petora-forest-dark text-white border-t border-white/10 pt-6 lg:pt-16 pb-32 lg:pb-12`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* ========================================================
            1. MOBILE FOOTER VIEW (Stylish, Compact & Less Wordings)
           ======================================================== */}
        <div className="lg:hidden space-y-5 pb-4">
          
          {/* Brand & Zero Cruelty Badge */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <img
                src="/logo/logo-dark.png"
                alt="Petora Logo"
                className="h-8 w-auto object-contain"
              />
              <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 text-[10px] text-[#B5F456] font-bold border border-[#B5F456]/25">
                <ShieldCheck className="w-3 h-3 text-[#B5F456]" />
                <span>Zero Cruelty Pledge</span>
              </div>
            </div>

            <p className="text-xs text-white/70 leading-relaxed font-medium">
              India&apos;s verified marketplace for pets, birds, ornamental fish &amp; plants.
            </p>
          </div>

          {/* Category Quick Access Pills */}
          <div className="space-y-2">
            <span className="text-[10px] font-black tracking-wider uppercase text-petora-gold block">
              Marketplace Categories
            </span>
            <div className="grid grid-cols-4 gap-1.5">
              <Link
                href="/explore?category=PETS"
                className="py-2 px-1 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex flex-col items-center gap-1 text-center group active:scale-95 transition-all"
              >
                <Dog className="w-4 h-4 text-[#72C484]" />
                <span className="text-[11px] font-bold text-white/90">Pets</span>
              </Link>

              <Link
                href="/explore?category=BIRDS"
                className="py-2 px-1 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex flex-col items-center gap-1 text-center group active:scale-95 transition-all"
              >
                <Feather className="w-4 h-4 text-[#FF8A00]" />
                <span className="text-[11px] font-bold text-white/90">Birds</span>
              </Link>

              <Link
                href="/explore?category=AQUATICS"
                className="py-2 px-1 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex flex-col items-center gap-1 text-center group active:scale-95 transition-all"
              >
                <FishSymbol className="w-4 h-4 text-[#04A3E7]" />
                <span className="text-[11px] font-bold text-white/90">Fish</span>
              </Link>

              <Link
                href="/explore?category=PLANTS"
                className="py-2 px-1 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex flex-col items-center gap-1 text-center group active:scale-95 transition-all"
              >
                <Leaf className="w-4 h-4 text-[#54AC68]" />
                <span className="text-[11px] font-bold text-white/90">Plants</span>
              </Link>
            </div>
          </div>

          {/* Quick Links Strip */}
          <div className="py-2.5 border-t border-b border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-y-2 text-xs font-semibold text-white/80">
              <Link href="/explore" className="hover:text-white transition-colors">
                All Listings
              </Link>
              <span className="text-white/20">•</span>
              <Link href="/seller/subscriptions" className="hover:text-white transition-colors">
                Seller Plans
              </Link>
              <span className="text-white/20">•</span>
              <Link href="/delivery" className="hover:text-white transition-colors">
                Transport Hub
              </Link>
              <span className="text-white/20">•</span>
              <Link href="/welfare" className="hover:text-white transition-colors">
                Welfare Guide
              </Link>
            </div>
          </div>

          {/* Legal Links */}
          <div className="flex items-center justify-center gap-3 text-[11px] text-white/60">
            <Link href="/compliance" className="hover:text-white transition-colors">
              Wildlife Acts
            </Link>
            <span>•</span>
            <Link href="/privacy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <span>•</span>
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms of Service
            </Link>
          </div>

          {/* Concise Disclaimer Chip */}
          <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-[10.5px] text-white/60 leading-relaxed text-center">
            <p>
              <strong className="text-white/80">Ethical Standards:</strong> Petora is a verified discovery platform. All animal transfers strictly adhere to India&apos;s Wildlife Protection Acts.
            </p>
          </div>

          {/* Copyright */}
          <div className="pt-1 text-center space-y-1 text-[10px] text-white/50">
            <div>© {new Date().getFullYear()} Petora Marketplace Ltd. All rights reserved.</div>
            <div className="text-[9.5px] text-white/40">Built with precision for ethical breeders &amp; keepers</div>
          </div>

        </div>

        {/* ========================================================
            2. DESKTOP FOOTER VIEW (100% Intact & Unchanged)
           ======================================================== */}
        <div className="hidden lg:block">
          
          {/* Top Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12 pb-12 border-b border-white/10">
            
            {/* Brand & Manifesto */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center gap-2.5">
                <img
                  src="/logo/logo-dark.png"
                  alt="Petora Logo"
                  className="h-12 w-auto object-contain"
                />
              </div>
              <p className="text-sm text-white/80 leading-relaxed max-w-sm">
                The premier subscription-based marketplace platform connecting responsible enthusiasts with verified breeders, hatcheries, plant nurseries, and independent pet delivery services.
              </p>
              <div className="pt-2 flex items-center gap-3">
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 text-xs text-petora-gold font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Zero Animal Cruelty Pledge</span>
                </div>
              </div>
            </div>

            {/* Quick Links */}
            <div className="space-y-3">
              <h4 className="font-serif font-bold text-sm text-petora-gold tracking-wider uppercase">
                Marketplace
              </h4>
              <ul className="space-y-2 text-sm text-white/80">
                <li>
                  <Link href="/explore" className="hover:text-white transition-colors">
                    Explore All Listings
                  </Link>
                </li>
                <li>
                  <Link href="/categories/pets" className="hover:text-white transition-colors">
                    Dogs & Cats
                  </Link>
                </li>
                <li>
                  <Link href="/categories/birds" className="hover:text-white transition-colors">
                    Aviary & Exotic Birds
                  </Link>
                </li>
                <li>
                  <Link href="/categories/aquatics" className="hover:text-white transition-colors">
                    Ornamental Fish & Corals
                  </Link>
                </li>
                <li>
                  <Link href="/categories/plants" className="hover:text-white transition-colors">
                    Exotic Plants & Bonsai
                  </Link>
                </li>
              </ul>
            </div>

            {/* Sellers & Partners */}
            <div className="space-y-3">
              <h4 className="font-serif font-bold text-sm text-petora-gold tracking-wider uppercase">
                For Sellers
              </h4>
              <ul className="space-y-2 text-sm text-white/80">
                <li>
                  <Link href="/auth/register?role=SELLER" className="hover:text-white transition-colors font-semibold text-petora-gold">
                    Become a Verified Seller
                  </Link>
                </li>
                <li>
                  <Link href="/seller/subscriptions" className="hover:text-white transition-colors">
                    Seller Subscription Plans
                  </Link>
                </li>
                <li>
                  <Link href="/seller/dashboard" className="hover:text-white transition-colors">
                    Seller Dashboard
                  </Link>
                </li>
                <li>
                  <Link href="/delivery" className="hover:text-white transition-colors">
                    Independent Transport Hub
                  </Link>
                </li>
              </ul>
            </div>

            {/* Legal & Compliance */}
            <div className="space-y-3">
              <h4 className="font-serif font-bold text-sm text-petora-gold tracking-wider uppercase">
                Ethical Standards
              </h4>
              <ul className="space-y-2 text-sm text-white/80">
                <li>
                  <Link href="/compliance" className="hover:text-white transition-colors">
                    Wildlife Protection Acts
                  </Link>
                </li>
                <li>
                  <Link href="/welfare" className="hover:text-white transition-colors">
                    Animal Welfare Guidelines
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="hover:text-white transition-colors">
                    Privacy & Data Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-white transition-colors">
                    Terms of Service
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Regulatory Disclaimer Notice */}
          <div className="py-6 border-b border-white/10 text-xs text-white/60 leading-relaxed space-y-2">
            <p>
              <strong className="text-white/80">Platform Role Disclosure:</strong> Petora is strictly a discovery and lead-generation portal. Petora does not operate an e-commerce shopping cart, escrow facility, or product checkout, and does not process customer-to-seller animal transactions. All commercial transactions, verifications, and transport arrangements occur directly between buyers, verified sellers, and independent logistics partners.
            </p>
            <p>
              <strong className="text-white/80">Species Compliance:</strong> Trading in wild animals protected under the Wildlife Protection Act or CITES Annexures is strictly prohibited on Petora. Any violation will result in immediate permanent account termination and referral to law enforcement.
            </p>
          </div>

          {/* Bottom Copyright */}
          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-white/60 gap-4">
            <div>
              © {new Date().getFullYear()} Petora Marketplace Ltd. All rights reserved.
            </div>
            <div className="flex items-center gap-6">
              <span>Built with precision for ethical breeders & keepers</span>
            </div>
          </div>
        </div>

      </div>
    </footer>
  );
}
