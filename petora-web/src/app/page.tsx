"use client";

import React, { useState } from "react";
import ExactHeroSection from "@/components/home/ExactHeroSection";
import ExactCategoryBar from "@/components/home/ExactCategoryBar";
import ExactFeaturedAndSellers from "@/components/home/ExactFeaturedAndSellers";
import MobileHomeView from "@/components/home/MobileHomeView";
import MobileBottomNav from "@/components/layout/MobileBottomNav";
import EnquiryModal from "@/components/marketplace/EnquiryModal";
import { Listing } from "@/types";

export default function HomePage() {
  const [activeEnquiryListing, setActiveEnquiryListing] = useState<Listing | null>(null);

  return (
    <div className="flex flex-col min-h-screen bg-[#F6F8F2] relative overflow-hidden">
      
      {/* ========================================================
          1. DESKTOP VIEW (UNTOUCHED - ONLY VISIBLE ON DESKTOP `hidden lg:block`)
         ======================================================== */}
      <div className="hidden lg:block">
        <ExactHeroSection />
        <ExactCategoryBar />
        <ExactFeaturedAndSellers
          onEnquire={(item) => setActiveEnquiryListing(item as unknown as Listing)}
        />
      </div>

      {/* ========================================================
          2. MOBILE VIEW (EXACT REPLICA OF THE MOBILE IMAGE DESIGN `lg:hidden`)
         ======================================================== */}
      <div className="lg:hidden">
        <MobileHomeView
          onEnquire={(item) => setActiveEnquiryListing(item as unknown as Listing)}
        />
      </div>

      {/* Fixed Sticky Bottom Tab Bar on Mobile */}
      <MobileBottomNav />

      {/* Global Interactive Enquiry Modal */}
      <EnquiryModal
        listing={activeEnquiryListing}
        isOpen={Boolean(activeEnquiryListing)}
        onClose={() => setActiveEnquiryListing(null)}
      />

    </div>
  );
}
