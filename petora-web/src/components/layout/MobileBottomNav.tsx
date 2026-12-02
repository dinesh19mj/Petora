"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Home, 
  Compass, 
  Store, 
  MessageSquare, 
  User as UserIcon,
  UserCheck
} from "lucide-react";
import { useAuthStore } from "@/stores/authStore";

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isLoggedIn = mounted && Boolean(user);

  const isHomeActive = pathname === "/";
  const isExploreActive = pathname.startsWith("/explore");
  const isSellerActive = pathname.startsWith("/seller");
  const isEnquiriesActive = pathname.startsWith("/account/enquiries");
  const isAccountActive =
    pathname.startsWith("/auth") ||
    pathname.startsWith("/account/profile") ||
    (pathname.startsWith("/account") && !isEnquiriesActive);

  return (
    <nav 
      className="lg:hidden fixed bottom-3 inset-x-3 max-w-[390px] mx-auto z-50 rounded-[28px] bg-white/95 backdrop-blur-2xl border border-white/80 shadow-[0_12px_36px_rgba(7,53,31,0.16)] px-2 py-1.5 flex items-center justify-between"
      aria-label="Mobile Navigation"
    >
      {/* 1. Home */}
      <Link
        href="/"
        className={`flex-1 flex flex-col items-center justify-center py-1 transition-all active:scale-95 ${
          isHomeActive
            ? "text-[#0C4E33] font-bold"
            : "text-gray-400 hover:text-gray-700 font-medium"
        }`}
      >
        <div className={`p-1 rounded-xl transition-all ${isHomeActive ? "bg-[#EAF5E5]" : ""}`}>
          <Home className={`w-5 h-5 ${isHomeActive ? "stroke-[2.5] text-[#0C4E33]" : "stroke-[1.8]"}`} />
        </div>
        <span className="text-[10px] mt-0.5 leading-none">Home</span>
      </Link>

      {/* 2. Explore */}
      <Link
        href="/explore"
        className={`flex-1 flex flex-col items-center justify-center py-1 transition-all active:scale-95 ${
          isExploreActive
            ? "text-[#0C4E33] font-bold"
            : "text-gray-400 hover:text-gray-700 font-medium"
        }`}
      >
        <div className={`p-1 rounded-xl transition-all ${isExploreActive ? "bg-[#EAF5E5]" : ""}`}>
          <Compass className={`w-5 h-5 ${isExploreActive ? "stroke-[2.5] text-[#0C4E33]" : "stroke-[1.8]"}`} />
        </div>
        <span className="text-[10px] mt-0.5 leading-none">Explore</span>
      </Link>

      {/* 3. Middle Circular Raised Action Button: Sellers */}
      <div className="w-14 flex flex-col items-center flex-shrink-0">
        <Link
          href="/seller/dashboard"
          className="relative -top-5 flex flex-col items-center group active:scale-90 transition-transform"
        >
          {/* Circular Button Elevated Little Above */}
          <div
            className={`w-[50px] h-[50px] rounded-full flex items-center justify-center border-4 border-white shadow-[0_8px_20px_rgba(12,78,51,0.35)] transition-all ${
              isSellerActive
                ? "bg-gradient-to-tr from-[#07351F] via-[#0C4E33] to-[#14603B] scale-105"
                : "bg-gradient-to-tr from-[#07351F] to-[#0C4E33] group-hover:scale-105"
            }`}
          >
            <Store className="w-5 h-5 text-[#B5F456] stroke-[2.4]" />
          </div>

          {/* Micro Label */}
          <span
            className={`text-[9.5px] font-black tracking-tight mt-0.5 leading-none ${
              isSellerActive ? "text-[#0C4E33]" : "text-gray-600"
            }`}
          >
            Sellers
          </span>
        </Link>
      </div>

      {/* 4. Enquiries */}
      <Link
        href="/account/enquiries"
        className={`flex-1 flex flex-col items-center justify-center py-1 transition-all active:scale-95 ${
          isEnquiriesActive
            ? "text-[#0C4E33] font-bold"
            : "text-gray-400 hover:text-gray-700 font-medium"
        }`}
      >
        <div className={`p-1 rounded-xl relative transition-all ${isEnquiriesActive ? "bg-[#EAF5E5]" : ""}`}>
          <MessageSquare className={`w-5 h-5 ${isEnquiriesActive ? "stroke-[2.5] text-[#0C4E33]" : "stroke-[1.8]"}`} />
          {!isEnquiriesActive && (
            <span className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full bg-[#FF8A00] ring-1.5 ring-white" />
          )}
        </div>
        <span className="text-[10px] mt-0.5 leading-none">Enquiries</span>
      </Link>

      {/* 5. Profile (when logged in) / Account (when logged out) */}
      <Link
        href={isLoggedIn ? "/account/profile" : "/auth/login"}
        className={`flex-1 flex flex-col items-center justify-center py-1 transition-all active:scale-95 ${
          isAccountActive
            ? "text-[#0C4E33] font-bold"
            : "text-gray-400 hover:text-gray-700 font-medium"
        }`}
      >
        <div className={`p-1 rounded-xl relative transition-all ${isAccountActive ? "bg-[#EAF5E5]" : ""}`}>
          {isLoggedIn ? (
            <>
              <UserCheck className={`w-5 h-5 ${isAccountActive ? "stroke-[2.5] text-[#0C4E33]" : "stroke-[1.9] text-[#0C4E33]"}`} />
              <span className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full bg-[#16A34A] ring-1.5 ring-white" />
            </>
          ) : (
            <UserIcon className={`w-5 h-5 ${isAccountActive ? "stroke-[2.5] text-[#0C4E33]" : "stroke-[1.8]"}`} />
          )}
        </div>
        <span className="text-[10px] mt-0.5 leading-none">
          {isLoggedIn ? "Profile" : "Account"}
        </span>
      </Link>
    </nav>
  );
}
