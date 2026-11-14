"use client";

import React, { useState, useMemo } from "react";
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
  Calendar
} from "lucide-react";
import MobileBottomNav from "@/components/layout/MobileBottomNav";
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

  const [enquiries] = useState<CustomerEnquiry[]>([
    {
      id: "ENQ-771",
      listingId: "list-1",
      listingTitle: "KCI Registered Golden Retriever Puppies (Champion Lineage)",
      listingImage: "https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=400&q=80",
      listingPrice: 32000,
      sellerBusinessName: "Royal Paws Kennel",
      sellerPhone: "+91 98450 78910",
      sellerWhatsApp: "919845078910",
      quantity: 1,
      status: "CONTACT_UNLOCKED",
      submittedAt: "2026-11-10T11:30:00Z",
    },
    {
      id: "ENQ-772",
      listingId: "list-2",
      listingTitle: "High Grade German Blue Diamond Discus (3.5 - 4.0 Inches)",
      listingImage: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=400&q=80",
      listingPrice: 3500,
      sellerBusinessName: "AquaZenith Discus Hatchery",
      sellerPhone: "+91 97890 33445",
      sellerWhatsApp: "919789033445",
      quantity: 4,
      status: "BOOKING_REQUESTED",
      submittedAt: "2026-11-08T15:20:00Z",
      bookingAgreedPrice: 14000,
    },
    {
      id: "ENQ-773",
      listingId: "list-3",
      listingTitle: "Hand-Reared Sun Conure Pair (DNA Tested & Closed Ring)",
      listingImage: "https://images.unsplash.com/photo-1552728089-57bdde30beb3?auto=format&fit=crop&w=400&q=80",
      listingPrice: 22000,
      sellerBusinessName: "Rainbow Aviaries",
      sellerPhone: "+91 99001 55667",
      sellerWhatsApp: "919900155667",
      quantity: 2,
      status: "COMPLETED",
      submittedAt: "2026-11-04T09:15:00Z",
      bookingAgreedPrice: 21000,
    },
  ]);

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
      {/* MOBILE VIEW (block lg:hidden) - Modern App-like Buyer Enquiries Hub       */}
      {/* ========================================================================= */}
      <div className="block lg:hidden px-3.5 pt-3 pb-32 space-y-3.5 bg-[#F8FAF6] min-h-screen">
        
        {/* Header Hero Card */}
        <div className="bg-gradient-to-br from-[#07351F] via-[#0C4E33] to-[#0A3D28] rounded-[28px] p-5 text-white shadow-xl relative overflow-hidden border border-white/10">
          {/* Subtle Ambient Glow */}
          <div className="absolute -top-12 -right-12 w-36 h-36 bg-[#B5F456]/20 rounded-full blur-2xl pointer-events-none" />

          {/* Top Badge */}
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-[10px] font-bold text-[#B5F456] mb-2.5 shadow-xs">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Buyer Enquiries Hub • Direct Access</span>
          </div>

          <h1 className="font-serif text-2xl font-black text-white leading-tight">
            Unlocked Contacts
          </h1>
          <p className="text-white/80 text-xs mt-1 leading-relaxed">
            Direct WhatsApp &amp; phone contacts for verified breeders and nurseries remain permanently unlocked for your account.
          </p>

          {/* Quick Stats Pill Strip */}
          <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-white/15 text-center">
            <div className="p-2 rounded-xl bg-white/10 backdrop-blur-md">
              <div className="text-base font-black text-[#B5F456]">{enquiries.length}</div>
              <div className="text-[10px] text-white/70">Unlocked Sellers</div>
            </div>
            <div className="p-2 rounded-xl bg-white/10 backdrop-blur-md">
              <div className="text-base font-black text-white">₹0</div>
              <div className="text-[10px] text-white/70">Commission</div>
            </div>
            <div className="p-2 rounded-xl bg-white/10 backdrop-blur-md">
              <div className="text-base font-black text-[#B5F456]">100%</div>
              <div className="text-[10px] text-white/70">Direct Connect</div>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <input
            type="text"
            placeholder="Search enquiries, breeders, or pets..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-2xl bg-white border border-[#E3ECE0] text-xs font-semibold text-foreground placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0C4E33] shadow-xs"
          />
          <Search className="w-3.5 h-3.5 text-emerald-800/70 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>

        {/* Tab Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none -mx-3.5 px-3.5 text-xs">
          {[
            { id: "ALL", label: `All (${enquiries.length})` },
            { id: "UNLOCKED", label: `Direct Chat (${enquiries.filter(e => e.status === "CONTACT_UNLOCKED").length})` },
            { id: "BOOKINGS", label: `Bookings (${enquiries.filter(e => e.status === "BOOKING_REQUESTED").length})` },
            { id: "COMPLETED", label: `Completed (${enquiries.filter(e => e.status === "COMPLETED").length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all whitespace-nowrap shrink-0 border ${
                activeTab === tab.id
                  ? "bg-[#07351F] text-white border-[#07351F] shadow-xs"
                  : "bg-white text-gray-600 border-[#E5EDE3] hover:bg-gray-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Enquiries Feed Cards */}
        {filteredEnquiries.length > 0 ? (
          <div className="space-y-3">
            {filteredEnquiries.map((item) => {
              const whatsappUrl = generateWhatsAppLink(
                item.sellerWhatsApp,
                `Hi ${item.sellerBusinessName}, I am following up on my Petora enquiry (${item.id}) for "${item.listingTitle}".`
              );

              return (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-[#E3ECE0] p-4 shadow-2xs space-y-3.5 relative overflow-hidden"
                >
                  {/* Card Top: Seller & Status */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-xs text-gray-900 flex items-center gap-1">
                        {item.sellerBusinessName}
                        <BadgeCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      </span>
                      <span className="text-[10px] text-gray-400 font-mono bg-gray-100 px-1.5 py-0.5 rounded-md">
                        {item.id}
                      </span>
                    </div>

                    {/* Status Badge */}
                    <span
                      className={`inline-flex px-2 py-0.5 rounded-full text-[9px] font-bold tracking-wider uppercase ${
                        item.status === "COMPLETED"
                          ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                          : item.status === "BOOKING_REQUESTED"
                          ? "bg-amber-50 text-amber-800 border border-amber-200"
                          : "bg-[#EBF7F0] text-[#0C4E33] border border-emerald-200"
                      }`}
                    >
                      {item.status.replace(/_/g, " ")}
                    </span>
                  </div>

                  {/* Product Details Section */}
                  <div className="flex items-center gap-3">
                    <img
                      src={item.listingImage}
                      alt={item.listingTitle}
                      className="w-16 h-16 rounded-xl object-cover shrink-0 border border-gray-100 bg-gray-50"
                      loading="lazy"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <Link href={`/listings/${item.listingId}`} className="block group">
                        <h3 className="font-bold text-xs text-gray-900 leading-snug line-clamp-2 group-hover:text-[#0C4E33]">
                          {item.listingTitle}
                        </h3>
                      </Link>
                      <div className="flex items-center gap-2 text-[11px]">
                        <span className="font-black text-[#07351F]">
                          {formatCurrency(item.listingPrice)}
                        </span>
                        <span className="text-gray-400">•</span>
                        <span className="text-gray-500 font-medium">Qty: {item.quantity}</span>
                        <span className="text-gray-400">•</span>
                        <span className="text-gray-400 text-[10px] flex items-center gap-0.5">
                          <Clock className="w-2.5 h-2.5" />
                          {formatDate(item.submittedAt)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Unlocked Contact Box */}
                  <div className="p-3 rounded-xl bg-[#F6FAF4] border border-[#DEEADE] space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[11px] font-semibold text-gray-600">
                        Unlocked Seller Phone:
                      </span>
                      <button
                        onClick={() => handleCopyPhone(item.sellerPhone)}
                        className="text-[11px] font-mono font-bold text-[#07351F] flex items-center gap-1 hover:underline"
                      >
                        <span>{item.sellerPhone}</span>
                        <Copy className="w-3 h-3 text-gray-400" />
                      </button>
                    </div>

                    {/* Action Buttons: WhatsApp & Call */}
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-2.5 px-3 rounded-xl bg-[#25D366] hover:bg-[#20ba59] active:scale-95 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs transition-transform"
                      >
                        <MessageCircle className="w-4 h-4 fill-white" />
                        <span>Chat WhatsApp</span>
                      </a>

                      <a
                        href={`tel:${item.sellerPhone}`}
                        className="py-2.5 px-3 rounded-xl bg-[#07351F] hover:bg-[#052616] active:scale-95 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs transition-transform"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>Call Breeder</span>
                      </a>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        ) : (
          /* Empty Search / Filter State */
          <div className="bg-white rounded-3xl border border-[#E8EFE5] p-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-800 flex items-center justify-center mx-auto">
              <MessageSquareCheck className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base text-gray-900">No enquiries found</h3>
            <p className="text-xs text-gray-500 max-w-xs mx-auto">
              You haven&apos;t enquired with any sellers matching this filter yet. Browse verified listings to unlock contacts.
            </p>
            <Link
              href="/explore"
              className="inline-flex px-5 py-2.5 rounded-xl bg-[#07351F] text-white text-xs font-bold shadow-sm"
            >
              Explore Listings
            </Link>
          </div>
        )}

        {/* Safety & Compliance Tip Card */}
        <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/80 flex items-start gap-2.5 text-xs text-amber-900">
          <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <div className="font-bold text-[11px] text-amber-950">Safety Reminder for Pet Parents</div>
            <p className="text-[10px] text-amber-800/90 leading-relaxed">
              Always request a live video call to inspect puppies, birds, or live aquatics and check vaccination records before finalizing transport.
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
