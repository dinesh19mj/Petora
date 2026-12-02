"use client";

import React, { useEffect, useState } from "react";
import ExactHeroSection from "@/components/home/ExactHeroSection";
import ExactCategoryBar from "@/components/home/ExactCategoryBar";
import ExactFeaturedAndSellers from "@/components/home/ExactFeaturedAndSellers";
import MobileHomeView from "@/components/home/MobileHomeView";
import MobileBottomNav from "@/components/layout/MobileBottomNav";
import EnquiryModal from "@/components/marketplace/EnquiryModal";
import { fetchListings } from "@/lib/api/listings";
import { Listing } from "@/types";

export default function HomePage() {
  const [activeEnquiryListing, setActiveEnquiryListing] = useState<Listing | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchListings()
      .then((data) => {
        if (active) setListings(data);
      })
      .catch(() => {
        if (active) setListings([]);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-[#F6F8F2] relative overflow-hidden">

      {/* ========================================================
          1. DESKTOP VIEW (ONLY VISIBLE ON DESKTOP `hidden lg:block`)
         ======================================================== */}
      <div className="hidden lg:block">
        <ExactHeroSection />
        <ExactCategoryBar />
        <ExactFeaturedAndSellers
          listings={listings}
          isLoading={isLoading}
          onEnquire={(item) => setActiveEnquiryListing(item)}
        />
      </div>

      {/* ========================================================
          2. MOBILE VIEW (`lg:hidden`)
         ======================================================== */}
      <div className="lg:hidden">
        <MobileHomeView
          listings={listings}
          isLoading={isLoading}
          onEnquire={(item) => setActiveEnquiryListing(item)}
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
