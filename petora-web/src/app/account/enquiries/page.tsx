"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { 
  MessageSquareCheck, 
  Phone, 
  MessageCircle, 
  CheckCircle2, 
  Clock, 
  ChevronRight,
  ExternalLink,
  ShieldCheck,
  Search,
  BadgeCheck,
  Sparkles,
  Copy,
  Info,
  Calendar,
  Unlock,
  X,
  ArrowUpRight
} from "lucide-react";
import MobileBottomNav from "@/components/layout/MobileBottomNav";
import { fetchMyEnquiries } from "@/lib/api/enquiries";
import { formatCurrency, formatDate, generateWhatsAppLink } from "@/lib/utils";
import toast from "react-hot-toast";

interface CustomerEnquiry {
  id: string;
  listingId: string;
  listingTitle: string;
  listingImage: string;
  listingPrice: number;
  sellerBusinessName: string;
  sellerPhone: string;
  sellerWhatsApp: string;
  quantity: number;
  status: "CONTACT_UNLOCKED" | "BOOKING_REQUESTED" | "COMPLETED";
  submittedAt: string;
  bookingAgreedPrice?: number;
}

export default function CustomerEnquiriesPage() {
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<"ALL" | "UNLOCKED" | "BOOKINGS" | "COMPLETED">("ALL");
  const [enquiries, setEnquiries] = useState<CustomerEnquiry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    fetchMyEnquiries()
      .then((rows) => {
        if (!active) return;
        const mapped: CustomerEnquiry[] = rows.map((row) => ({
          id: row.enquiryCode || `ENQ-${row.id}`,
          listingId: row.listingUuid || String(row.listingId),
          listingTitle: row.listingTitle,
          listingImage: row.listingImage || "/showcase/golden.jpg",
          listingPrice: Number(row.listingPrice) || 0,
          sellerBusinessName: row.sellerBusinessName,
          sellerPhone: row.sellerPhone || "Verified Seller",
          sellerWhatsApp: row.sellerWhatsApp || "",
          quantity: row.quantity || 1,
          status: row.status,
          submittedAt: row.submittedAt || new Date().toISOString(),
          bookingAgreedPrice: row.agreedPrice != null ? Number(row.agreedPrice) : undefined,
        }));
        setEnquiries(mapped);
      })
      .catch(() => {
        if (active) setEnquiries([]);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredEnquiries = useMemo(() => {
    return enquiries.filter((item) => {
      const matchSearch =
        item.listingTitle.toLowerCase().includes(search.toLowerCase()) ||
        item.sellerBusinessName.toLowerCase().includes(search.toLowerCase()) ||
        item.id.toLowerCase().includes(search.toLowerCase());

      if (!matchSearch) return false;

      if (activeTab === "UNLOCKED") return item.status === "CONTACT_UNLOCKED";
      if (activeTab === "BOOKINGS") return item.status === "BOOKING_REQUESTED";
      if (activeTab === "COMPLETED") return item.status === "COMPLETED";
      return true;
    });
  }, [enquiries, search, activeTab]);

  const handleCopyPhone = (phone: string) => {
    navigator.clipboard?.writeText(phone);
    toast.success(`Copied ${phone} to clipboard!`);
  };

  return (
    <div className="min-h-screen bg-background">
      
      {/* ========================================================================= */}
      {/* MOBILE VIEW (block lg:hidden) - Stylish App-Native Buyer Enquiries Hub    */}
      {/* ========================================================================= */}
      <div className="block lg:hidden px-3.5 pt-3 pb-32 space-y-4 bg-[#F6F8F3] min-h-screen">
        
        {/* VIP Buyer Access Hero Card */}
        <div className="bg-gradient-to-br from-[#062B1A] via-[#0B472E] to-[#0E593A] rounded-[28px] p-4 sm:p-5 text-white shadow-[0_18px_40px_-12px_rgba(6,43,26,0.5)] relative overflow-hidden ring-1 ring-inset ring-white/15">
          
          {/* Ambient Glow Orbs */}
          <div className="absolute -top-14 -right-12 w-40 h-40 bg-[#B5F456]/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-10 w-36 h-36 bg-[#04A3E7]/15 rounded-full blur-3xl pointer-events-none" />

          {/* Top Bar: Live Pill + Quick Explore Link */}
          <div className="flex items-center justify-between gap-2 mb-3.5 relative z-10">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/30 backdrop-blur-md border border-[#B5F456]/30 text-[10px] font-extrabold tracking-wide text-[#B5F456] uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-[#B5F456] animate-pulse" />
              <span>Direct Buyer Access</span>
            </div>

            <Link
              href="/explore"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-[10.5px] font-bold text-white/90 active:scale-95 transition-all"
            >
              <span>Explore</span>
              <ArrowUpRight className="w-3 h-3 text-[#B5F456]" />
            </Link>
          </div>

          {/* Identity Header with Unlocked Emblem */}
          <div className="flex items-center gap-3.5 mb-4 relative z-10">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#B5F456] to-[#65C431] text-[#062B1A] flex items-center justify-center shadow-[0_6px_16px_rgba(181,244,86,0.3)] ring-2 ring-white/20 shrink-0">
              <Unlock className="w-5.5 h-5.5 stroke-[2.5]" />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="font-display text-xl font-black text-white leading-tight tracking-tight">
                Unlocked Contacts
              </h1>
              <p className="text-white/75 text-[11px] mt-0.5 leading-snug">
                Verified seller phones &amp; WhatsApp lines stay permanently unlocked here.
              </p>
            </div>
          </div>

          {/* Glassmorphic Quick Stats Deck */}
          <div className="grid grid-cols-3 gap-2 p-2.5 rounded-2xl bg-black/25 backdrop-blur-md border border-white/10 text-center relative z-10">
            <div className="py-1 px-1.5 rounded-xl bg-white/[0.06]">
              <div className="font-display text-base font-black text-[#B5F456] leading-none">
                {enquiries.length}
              </div>
              <div className="text-[9.5px] font-semibold text-white/70 mt-1">
                Unlocked
              </div>
            </div>
            <div className="py-1 px-1.5 rounded-xl bg-white/[0.06]">
              <div className="font-display text-base font-black text-amber-300 leading-none">
                {enquiries.filter(e => e.status === "BOOKING_REQUESTED").length}
              </div>
              <div className="text-[9.5px] font-semibold text-white/70 mt-1">
                Bookings
              </div>
            </div>
            <div className="py-1 px-1.5 rounded-xl bg-white/[0.06]">
              <div className="font-display text-base font-black text-white leading-none">
                ₹0
              </div>
              <div className="text-[9.5px] font-semibold text-white/70 mt-1">
                Commission
              </div>
            </div>
          </div>
        </div>

        {/* Floating Pill Search Bar */}
        <div className="relative">
          <div className="w-7 h-7 rounded-full bg-[#EBF7F0] text-[#0C4E33] flex items-center justify-center absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none">
            <Search className="w-3.5 h-3.5 stroke-[2.4]" />
          </div>
          <input
            type="text"
            placeholder="Search breeders, pets, or enquiry ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-11 pr-9 py-2.5 rounded-full bg-white border border-[#DCE8D8] text-xs font-semibold text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0C4E33] shadow-[0_6px_18px_-8px_rgba(7,53,31,0.08)] transition-all"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="w-6 h-6 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center absolute right-2.5 top-1/2 -translate-y-1/2"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* High-Contrast Filter Rail */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none -mx-3.5 px-3.5">
          {[
            { id: "ALL", label: "All", count: enquiries.length },
            { id: "UNLOCKED", label: "Direct Chat", count: enquiries.filter(e => e.status === "CONTACT_UNLOCKED").length },
            { id: "BOOKINGS", label: "Bookings", count: enquiries.filter(e => e.status === "BOOKING_REQUESTED").length },
            { id: "COMPLETED", label: "Completed", count: enquiries.filter(e => e.status === "COMPLETED").length },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[11px] font-extrabold transition-all whitespace-nowrap shrink-0 border ${
                  isActive
                    ? "bg-[#062B1A] text-[#B5F456] border-[#062B1A] shadow-sm"
                    : "bg-white text-gray-600 border-[#E2EBE0] hover:border-emerald-300"
                }`}
              >
                <span>{tab.label}</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[9.5px] font-black ${
                  isActive ? "bg-white/15 text-white" : "bg-gray-100 text-gray-500"
                }`}>
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Enquiries Contact Pass Feed */}
        {filteredEnquiries.length > 0 ? (
          <div className="space-y-3.5">
            {filteredEnquiries.map((item) => {
              const whatsappUrl = generateWhatsAppLink(
                item.sellerWhatsApp,
                `Hi ${item.sellerBusinessName}, I am following up on my Petora enquiry (${item.id}) for "${item.listingTitle}".`
              );

              const isCompleted = item.status === "COMPLETED";
              const isBooking = item.status === "BOOKING_REQUESTED";

              return (
                <div
                  key={item.id}
                  className="bg-white rounded-[26px] border border-[#E2EBE0] p-4 shadow-[0_8px_24px_-10px_rgba(7,53,31,0.08)] space-y-3.5 relative overflow-hidden"
                >
                  {/* Status Top Gradient Accent Strip */}
                  <div className={`absolute top-0 inset-x-0 h-1 ${
                    isCompleted
                      ? "bg-gradient-to-r from-emerald-500 to-[#B5F456]"
                      : isBooking
                        ? "bg-gradient-to-r from-amber-400 to-orange-500"
                        : "bg-gradient-to-r from-[#0C4E33] to-[#25D366]"
                  }`} />

                  {/* Card Header: Seller Identity + Status Pill */}
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="font-display font-extrabold text-xs text-gray-900 flex items-center gap-1 truncate">
                        <BadgeCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">{item.sellerBusinessName}</span>
                      </span>
                      <span className="text-[9.5px] text-gray-500 font-mono font-bold bg-gray-100 px-1.5 py-0.5 rounded-md shrink-0">
                        {item.id}
                      </span>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-extrabold tracking-wider uppercase shrink-0 ${
                        isCompleted
                          ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                          : isBooking
                            ? "bg-amber-50 text-amber-800 border border-amber-200"
                            : "bg-[#EBF7F0] text-[#0C4E33] border border-emerald-200/80"
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        isCompleted ? "bg-emerald-500" : isBooking ? "bg-amber-500" : "bg-[#16A34A]"
                      }`} />
                      {item.status === "CONTACT_UNLOCKED"
                        ? "Unlocked"
                        : item.status === "BOOKING_REQUESTED"
                          ? "Booking"
                          : "Completed"}
                    </span>
                  </div>

                  {/* Product Showcase Row */}
                  <Link href={`/listings/${item.listingId}`} className="flex items-center gap-3 group">
                    <div className="w-[70px] h-[70px] rounded-2xl overflow-hidden shrink-0 border border-[#E3ECE0] bg-gray-50 shadow-2xs relative">
                      <img
                        src={item.listingImage}
                        alt={item.listingTitle}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                    </div>

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-start justify-between gap-1">
                        <h3 className="font-display font-bold text-xs text-gray-900 leading-snug line-clamp-2 group-hover:text-[#0C4E33] transition-colors">
                          {item.listingTitle}
                        </h3>
                        <ChevronRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-[#0C4E33] shrink-0 mt-0.5 transition-colors" />
                      </div>

                      <div className="flex items-center flex-wrap gap-1.5">
                        <span className="font-display font-black text-sm text-[#062B1A]">
                          {formatCurrency(item.listingPrice)}
                        </span>
                        {item.bookingAgreedPrice && (
                          <span className="text-[9.5px] font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-1.5 py-0.5 rounded-md">
                            Agreed: {formatCurrency(item.bookingAgreedPrice)}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-[10px] text-gray-500 font-medium">
                        <span className="px-1.5 py-0.5 rounded-md bg-[#F4F8F2] text-[#0C4E33] font-bold">
                          Qty: {item.quantity}
                        </span>
                        <span className="inline-flex items-center gap-1 text-gray-400">
                          <Clock className="w-3 h-3" />
                          {formatDate(item.submittedAt)}
                        </span>
                      </div>
                    </div>
                  </Link>

                  {/* Unlocked Contact Vault Strip */}
                  <div className="p-2.5 rounded-2xl bg-[#F4F8F2] border border-[#E1EDE0] flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-[#0C4E33]/10 text-[#0C4E33] flex items-center justify-center shrink-0">
                        <Phone className="w-3.5 h-3.5 stroke-[2.4]" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[9.5px] font-bold uppercase tracking-wider text-gray-400 leading-none">
                          Direct Seller Line
                        </div>
                        <div className="font-mono font-extrabold text-xs text-[#062B1A] mt-0.5 truncate">
                          {item.sellerPhone}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopyPhone(item.sellerPhone)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white hover:bg-gray-50 border border-[#DCE8D8] text-[10.5px] font-bold text-[#0C4E33] shadow-2xs active:scale-95 transition-all shrink-0"
                    >
                      <Copy className="w-3 h-3" />
                      <span>Copy</span>
                    </button>
                  </div>

                  {/* Dual Tactile Action Buttons */}
                  <div className="grid grid-cols-2 gap-2">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2.5 px-3 rounded-2xl bg-gradient-to-r from-[#25D366] to-[#1DB954] hover:brightness-105 active:scale-[0.98] text-white font-display font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-[0_6px_16px_-4px_rgba(37,211,102,0.45)] transition-all"
                    >
                      <MessageCircle className="w-4 h-4 fill-white" />
                      <span>WhatsApp</span>
                    </a>

                    <a
                      href={`tel:${item.sellerPhone}`}
                      className="py-2.5 px-3 rounded-2xl bg-gradient-to-r from-[#062B1A] to-[#0C4E33] hover:brightness-110 active:scale-[0.98] text-[#B5F456] font-display font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-[0_6px_16px_-4px_rgba(6,43,26,0.3)] transition-all"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Call Seller</span>
                    </a>
                  </div>

                </div>
              );
            })}
          </div>
        ) : (
          /* Stylish Empty State */
          <div className="bg-white rounded-[28px] border border-[#E2EBE0] p-8 text-center space-y-3 shadow-2xs">
            <div className="w-14 h-14 rounded-2xl bg-[#EBF7F0] text-[#0C4E33] flex items-center justify-center mx-auto">
              <MessageSquareCheck className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h3 className="font-display font-black text-base text-gray-900">No enquiries found</h3>
              <p className="text-xs text-gray-500 max-w-xs mx-auto leading-relaxed">
                You haven&apos;t unlocked any sellers matching this filter yet. Explore verified listings to connect directly.
              </p>
            </div>
            <Link
              href="/explore"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#062B1A] to-[#0C4E33] text-[#B5F456] text-xs font-extrabold shadow-sm active:scale-95 transition-all"
            >
              <span>Explore Listings</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* Pet Parent Safety Shield Card */}
        <div className="p-4 rounded-[24px] bg-gradient-to-br from-amber-50 via-amber-50/70 to-orange-50/50 border border-amber-200/80 flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-700 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="space-y-0.5">
            <div className="font-display font-extrabold text-xs text-amber-950">
              Pet Parent Safety Checklist
            </div>
            <p className="text-[11px] text-amber-900/85 leading-relaxed">
              Always request a live video call to inspect puppies, birds, or live aquatics and verify vaccination records before finalizing pickup or transport.
            </p>
          </div>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* DESKTOP VIEW (hidden lg:block) - 100% UNTOUCHED ORIGINAL DESKTOP DESIGN    */}
      {/* ========================================================================= */}
      <div className="hidden lg:block py-8 sm:py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          
          {/* Header */}
          <div className="pb-6 border-b border-border space-y-1">
            <span className="text-xs font-bold uppercase tracking-widest text-petora-gold block">
              Buyer Account Hub
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-black text-petora-forest">
              My Enquiries &amp; Unlocked Contacts
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Directly connect with sellers you have enquired with. Phone numbers and WhatsApp channels remain permanently unlocked for your account.
            </p>
          </div>

          {/* List of Enquiries */}
          <div className="space-y-4">
            {enquiries.map((item) => (
              <div
                key={item.id}
                className="bg-card p-5 sm:p-6 rounded-3xl border border-border shadow-subtle hover:border-petora-leaf/50 transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
              >
                {/* Product and Seller Info */}
                <div className="flex items-center gap-4">
                  <img
                    src={item.listingImage}
                    alt={item.listingTitle}
                    className="w-20 h-20 rounded-2xl object-cover flex-shrink-0 bg-petora-offwhite"
                  />
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-petora-forest uppercase tracking-wide">
                        {item.sellerBusinessName}
                      </span>
                      <span className="text-[10px] text-muted-foreground font-mono">
                        • {item.id}
                      </span>
                    </div>
                    <h3 className="font-serif font-bold text-base text-foreground line-clamp-1">
                      {item.listingTitle}
                    </h3>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="font-bold text-petora-forest">
                        {formatCurrency(item.listingPrice)}
                      </span>
                      <span>Qty: {item.quantity}</span>
                      <span>• {formatDate(item.submittedAt)}</span>
                    </div>
                  </div>
                </div>

                {/* Direct Unlocked Contact Actions */}
                <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-end border-t md:border-t-0 pt-3 md:pt-0 border-border">
                  {/* WhatsApp Button */}
                  <a
                    href={generateWhatsAppLink(
                      item.sellerWhatsApp,
                      `Hi, I am following up on my Petora enquiry (${item.id}) for "${item.listingTitle}".`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-transform hover:scale-105"
                  >
                    <MessageCircle className="w-4 h-4 fill-white" />
                    <span>WhatsApp</span>
                  </a>

                  {/* Direct Call Button */}
                  <a
                    href={`tel:${item.sellerPhone}`}
                    className="px-4 py-2.5 rounded-xl bg-petora-forest hover:bg-petora-forest-light text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-transform hover:scale-105"
                  >
                    <Phone className="w-4 h-4" />
                    <span>Call Seller</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Floating Bottom Navigation Bar on Mobile */}
      <MobileBottomNav />

    </div>
  );
}
