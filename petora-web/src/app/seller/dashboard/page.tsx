"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  Plus, 
  Eye, 
  MessageSquareCheck, 
  PhoneCall, 
  MessageCircle, 
  CalendarCheck, 
  TrendingUp, 
  CheckCircle2, 
  ArrowUpRight,
  Sparkles,
  CreditCard,
  FileSpreadsheet,
  Store,
  Phone,
  ShieldCheck,
  Clock,
  ChevronRight,
  Layers
} from "lucide-react";
import MobileBottomNav from "@/components/layout/MobileBottomNav";
import { formatCurrency, formatDate } from "@/lib/utils";
import toast from "react-hot-toast";

interface EnquiryRow {
  id: string;
  listingTitle: string;
  customerName: string;
  customerPhone: string;
  quantity: number;
  contactMethod: string;
  status: "SUBMITTED" | "CONTACT_UNLOCKED" | "BOOKING_REQUESTED" | "COMPLETED";
  submittedAt: string;
  agreedPrice?: number;
  paymentReported?: boolean;
}

export default function SellerDashboardPage() {
  const [isRecordingPayment, setIsRecordingPayment] = useState(false);
  const [selectedEnquiry, setSelectedEnquiry] = useState<EnquiryRow | null>(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [transactionRef, setTransactionRef] = useState("");

  // Mobile leads tab filter
  const [mobileLeadFilter, setMobileLeadFilter] = useState<"ALL" | "ACTION" | "COMPLETED">("ALL");

  const [enquiries, setEnquiries] = useState<EnquiryRow[]>([
    {
      id: "ENQ-901",
      listingTitle: "KCI Registered Golden Retriever Puppies",
      customerName: "Vikram Malhotra",
      customerPhone: "+91 98450 12345",
      quantity: 1,
      contactMethod: "WHATSAPP",
      status: "CONTACT_UNLOCKED",
      submittedAt: "2026-11-10T14:20:00Z",
    },
    {
      id: "ENQ-902",
      listingTitle: "German Blue Diamond Discus (3.5 - 4.0 Inches)",
      customerName: "Ananya Sharma",
      customerPhone: "+91 97890 54321",
      quantity: 4,
      contactMethod: "PHONE",
      status: "BOOKING_REQUESTED",
      submittedAt: "2026-11-09T18:45:00Z",
      agreedPrice: 14000,
    },
    {
      id: "ENQ-903",
      listingTitle: "Tamed Hand-Fed Cockatiel Pairs",
      customerName: "Rohit Verma",
      customerPhone: "+91 99001 22334",
      quantity: 1,
      contactMethod: "WHATSAPP",
      status: "COMPLETED",
      submittedAt: "2026-11-08T11:15:00Z",
      agreedPrice: 6500,
      paymentReported: true,
    },
  ]);

  const handleRecordPaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEnquiry) return;

    setEnquiries((prev) =>
      prev.map((item) =>
        item.id === selectedEnquiry.id
          ? { ...item, status: "COMPLETED", paymentReported: true, agreedPrice: Number(paymentAmount) || item.agreedPrice }
          : item
      )
    );

    setIsRecordingPayment(false);
    toast.success(`External payment of ₹${paymentAmount} recorded (Seller-Reported).`);
  };

  // KPI Calculations according to Section 11 Formulas:
  const totalViews = 1840;
  const totalEnquiries = 142;
  const totalUnlocks = 118;
  const callClicks = 52;
  const whatsappClicks = 66;
  const totalBookings = 28;
  const completedSales = 21;
  const reportedRevenue = 345000;

  const enquiryConversionRate = ((totalEnquiries / totalViews) * 100).toFixed(1);
  const bookingConversionRate = ((totalBookings / totalEnquiries) * 100).toFixed(1);
  const saleConversionRate = ((completedSales / totalEnquiries) * 100).toFixed(1);

  // Filtered enquiries for mobile
  const filteredMobileEnquiries = enquiries.filter((item) => {
    if (mobileLeadFilter === "ACTION") return item.status !== "COMPLETED";
    if (mobileLeadFilter === "COMPLETED") return item.status === "COMPLETED";
    return true;
  });

  return (
    <div className="min-h-screen bg-background">
      
      {/* ========================================================================= */}
      {/* MOBILE VIEW (block lg:hidden) - Modern App-like Seller Dashboard           */}
      {/* ========================================================================= */}
      <div className="block lg:hidden px-3.5 pt-3 pb-32 space-y-4 bg-[#F8FAF6] min-h-screen">
        
        {/* Storefront Identity & Status Card */}
        <div className="bg-gradient-to-br from-[#07351F] via-[#0C4E33] to-[#0A3D28] rounded-[28px] p-5 text-white shadow-xl relative overflow-hidden border border-white/10">
          {/* Subtle Ambient Glow */}
          <div className="absolute -top-12 -right-12 w-36 h-36 bg-[#B5F456]/20 rounded-full blur-2xl pointer-events-none" />

          {/* Top Pill & Plan Status */}
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-[10px] font-bold text-[#B5F456]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#B5F456] animate-pulse" />
              <span>Storefront Active • Pro Plan</span>
            </div>
            <Link 
              href="/seller/subscriptions" 
              className="text-[11px] font-bold text-white/80 hover:text-white flex items-center gap-0.5"
            >
              <span>Manage</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Storefront Title */}
          <div className="space-y-0.5 mb-4">
            <h1 className="font-serif text-2xl font-black text-white leading-tight">
              Royal Paws Kennel &amp; Aviary
            </h1>
            <p className="text-white/75 text-xs flex items-center gap-1">
              <span>Bengaluru, Karnataka</span>
              <span>•</span>
              <span className="text-[#B5F456] font-semibold">KYC Verified</span>
            </p>
          </div>

          {/* Listing Quota Meter */}
          <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10 space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-white/80 font-medium">Active Listings Quota</span>
              <span className="font-bold text-white">18 / 50 Used</span>
            </div>
            <div className="w-full h-2 rounded-full bg-black/30 overflow-hidden">
              <div 
                className="h-full rounded-full bg-gradient-to-r from-[#B5F456] to-emerald-300"
                style={{ width: "36%" }}
              />
            </div>
          </div>

          {/* Quick Publish CTA button */}
          <div className="mt-4 pt-3 border-t border-white/15 flex items-center justify-between">
            <div className="text-[11px] text-white/70">
              Grow your catalogue &amp; unlock enquiries
            </div>
            <Link
              href="/seller/listings/new"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#B5F456] text-[#07351F] font-bold text-xs shadow-md active:scale-95 transition-transform"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Publish Listing</span>
            </Link>
          </div>
        </div>

        {/* Quick Action Navigation Grid */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <Link
            href="/seller/listings/new"
            className="p-3 rounded-2xl bg-white border border-[#E3ECE0] shadow-2xs hover:border-emerald-300 active:scale-95 transition-all flex flex-col items-center gap-1.5"
          >
            <div className="w-9 h-9 rounded-xl bg-[#EBF7F0] text-[#0C4E33] flex items-center justify-center">
              <Plus className="w-4 h-4 stroke-[2.5]" />
            </div>
            <span className="text-[11px] font-bold text-gray-800 leading-tight">Add Listing</span>
          </Link>

          <Link
            href="/seller/subscriptions"
            className="p-3 rounded-2xl bg-white border border-[#E3ECE0] shadow-2xs hover:border-emerald-300 active:scale-95 transition-all flex flex-col items-center gap-1.5"
          >
            <div className="w-9 h-9 rounded-xl bg-[#FFF6EB] text-[#FF8A00] flex items-center justify-center">
              <CreditCard className="w-4 h-4" />
            </div>
            <span className="text-[11px] font-bold text-gray-800 leading-tight">Plan &amp; Quota</span>
          </Link>

          <button
            onClick={() => toast.success("Downloading CSV Enquiry Report...")}
            className="p-3 rounded-2xl bg-white border border-[#E3ECE0] shadow-2xs hover:border-emerald-300 active:scale-95 transition-all flex flex-col items-center gap-1.5"
          >
            <div className="w-9 h-9 rounded-xl bg-[#E5F6FD] text-[#04A3E7] flex items-center justify-center">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
            <span className="text-[11px] font-bold text-gray-800 leading-tight">Export CSV</span>
          </button>
        </div>

        {/* KPI Metrics 2x2 Grid */}
        <div className="grid grid-cols-2 gap-2.5">
          {/* Card 1: Revenue */}
          <div className="bg-white p-3.5 rounded-2xl border border-[#E3ECE0] shadow-2xs space-y-1">
            <div className="flex items-center justify-between text-gray-500 text-[11px] font-semibold">
              <span>Reported Revenue</span>
              <div className="w-6 h-6 rounded-lg bg-[#EBF7F0] text-[#0C4E33] flex items-center justify-center">
                <CalendarCheck className="w-3.5 h-3.5" />
              </div>
            </div>
            <div className="text-lg font-black text-[#07351F] leading-tight">
              {formatCurrency(reportedRevenue)}
            </div>
            <div className="text-[10px] text-emerald-700 font-bold">
              {completedSales} Deals Closed ({saleConversionRate}%)
            </div>
          </div>

          {/* Card 2: Enquiries */}
          <div className="bg-white p-3.5 rounded-2xl border border-[#E3ECE0] shadow-2xs space-y-1">
            <div className="flex items-center justify-between text-gray-500 text-[11px] font-semibold">
              <span>Buyer Enquiries</span>
              <div className="w-6 h-6 rounded-lg bg-[#EFF9F2] text-[#16A34A] flex items-center justify-center">
                <MessageSquareCheck className="w-3.5 h-3.5" />
              </div>
            </div>
            <div className="text-lg font-black text-gray-900 leading-tight">
              {totalEnquiries}
            </div>
            <div className="text-[10px] text-gray-500">
              <span className="font-bold text-[#0C4E33]">{totalUnlocks} Unlocked</span> • {enquiryConversionRate}% rate
            </div>
          </div>

          {/* Card 3: Contact Actions */}
          <div className="bg-white p-3.5 rounded-2xl border border-[#E3ECE0] shadow-2xs space-y-1">
            <div className="flex items-center justify-between text-gray-500 text-[11px] font-semibold">
              <span>Contact Clicks</span>
              <div className="w-6 h-6 rounded-lg bg-[#FFF6EB] text-[#FF8A00] flex items-center justify-center">
                <PhoneCall className="w-3.5 h-3.5" />
              </div>
            </div>
            <div className="text-lg font-black text-gray-900 leading-tight">
              {callClicks + whatsappClicks}
            </div>
            <div className="text-[10px] text-gray-500 flex items-center gap-1.5">
              <span className="text-[#25D366] font-bold flex items-center gap-0.5">
                <MessageCircle className="w-2.5 h-2.5" /> {whatsappClicks}
              </span>
              <span>•</span>
              <span className="text-[#0C4E33] font-bold flex items-center gap-0.5">
                <PhoneCall className="w-2.5 h-2.5" /> {callClicks}
              </span>
            </div>
          </div>

          {/* Card 4: Store Views */}
          <div className="bg-white p-3.5 rounded-2xl border border-[#E3ECE0] shadow-2xs space-y-1">
            <div className="flex items-center justify-between text-gray-500 text-[11px] font-semibold">
              <span>Catalog Views</span>
              <div className="w-6 h-6 rounded-lg bg-[#E5F6FD] text-[#04A3E7] flex items-center justify-center">
                <Eye className="w-3.5 h-3.5" />
              </div>
            </div>
            <div className="text-lg font-black text-gray-900 leading-tight">
              {totalViews.toLocaleString()}
            </div>
            <div className="text-[10px] text-emerald-700 font-bold flex items-center gap-0.5">
              <TrendingUp className="w-2.5 h-2.5" />
              <span>+14.2% weekly</span>
            </div>
          </div>
        </div>

        {/* Funnel Conversion Bar Strip */}
        <div className="p-3.5 rounded-2xl bg-white border border-[#E3ECE0] shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-gray-900">Conversion Funnel</span>
            <span className="text-[10px] text-emerald-700 font-bold bg-[#EBF7F0] px-2 py-0.5 rounded-full">
              Healthy Velocity
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center pt-1">
            <div className="p-2 rounded-xl bg-gray-50 border border-gray-100">
              <div className="text-sm font-black text-[#07351F]">{enquiryConversionRate}%</div>
              <div className="text-[9px] text-gray-500 font-medium">Views → Leads</div>
            </div>
            <div className="p-2 rounded-xl bg-gray-50 border border-gray-100">
              <div className="text-sm font-black text-[#07351F]">{bookingConversionRate}%</div>
              <div className="text-[9px] text-gray-500 font-medium">Leads → Bookings</div>
            </div>
            <div className="p-2 rounded-xl bg-gray-50 border border-gray-100">
              <div className="text-sm font-black text-[#16A34A]">{saleConversionRate}%</div>
              <div className="text-[9px] text-gray-500 font-medium">Close Rate</div>
            </div>
          </div>
        </div>

        {/* Recent Inquiries Section */}
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-sm text-gray-900">Recent Buyer Enquiries</h2>
              <p className="text-[11px] text-gray-500">Direct buyer leads unlocked for your store</p>
            </div>
            <span className="text-xs font-bold text-[#0C4E33] bg-[#EBF7F0] px-2.5 py-0.5 rounded-full">
              {enquiries.length} Total
            </span>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-gray-100 border border-gray-200 text-xs">
            <button
              onClick={() => setMobileLeadFilter("ALL")}
              className={`flex-1 py-1.5 rounded-lg font-bold text-[11px] transition-all ${
                mobileLeadFilter === "ALL"
                  ? "bg-white text-[#07351F] shadow-xs"
                  : "text-gray-500 hover:text-gray-900"
              }`}
            >
              All ({enquiries.length})
            </button>
            <button
              onClick={() => setMobileLeadFilter("ACTION")}
              className={`flex-1 py-1.5 rounded-lg font-bold text-[11px] transition-all ${
                mobileLeadFilter === "ACTION"
                  ? "bg-white text-[#07351F] shadow-xs"
                  : "text-gray-500 hover:text-gray-900"
              }`}
            >
              Action Needed ({enquiries.filter(e => e.status !== "COMPLETED").length})
            </button>
            <button
              onClick={() => setMobileLeadFilter("COMPLETED")}
              className={`flex-1 py-1.5 rounded-lg font-bold text-[11px] transition-all ${
                mobileLeadFilter === "COMPLETED"
                  ? "bg-white text-[#07351F] shadow-xs"
                  : "text-gray-500 hover:text-gray-900"
              }`}
            >
              Completed ({enquiries.filter(e => e.status === "COMPLETED").length})
            </button>
          </div>

          {/* Lead Cards Feed */}
          <div className="space-y-3">
            {filteredMobileEnquiries.map((enq) => {
              const whatsappUrl = `https://wa.me/${enq.customerPhone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                `Hi ${enq.customerName}, this is Royal Paws Kennel. Thank you for your inquiry for "${enq.listingTitle}" on Petora.`
              )}`;

              return (
                <div
                  key={enq.id}
                  className="bg-white rounded-2xl border border-[#E3ECE0] p-4 shadow-2xs space-y-3"
                >
                  {/* Lead Header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-[#EBF7F0] text-[#0C4E33] font-bold text-xs flex items-center justify-center shrink-0">
                        {enq.customerName.charAt(0)}
                      </div>
                      <div>
                        <div className="font-bold text-xs text-gray-900 leading-tight">
                          {enq.customerName}
                        </div>
                        <div className="text-[10px] text-gray-400 font-mono">
                          {enq.customerPhone}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`inline-flex px-2 py-0.5 rounded-full text-[9px] font-bold tracking-wider uppercase ${
                        enq.status === "COMPLETED"
                          ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                          : enq.status === "BOOKING_REQUESTED"
                          ? "bg-amber-50 text-amber-800 border border-amber-200"
                          : "bg-blue-50 text-blue-800 border border-blue-200"
                      }`}
                    >
                      {enq.status.replace(/_/g, " ")}
                    </span>
                  </div>

                  {/* Product Inquired */}
                  <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100 text-xs">
                    <div className="font-semibold text-gray-800 line-clamp-1">
                      {enq.listingTitle}
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-gray-500 mt-1">
                      <span>Quantity: {enq.quantity} unit(s)</span>
                      <span>{formatDate(enq.submittedAt)}</span>
                    </div>
                  </div>

                  {/* Action Buttons: Call, WhatsApp, Record Payment */}
                  <div className="flex items-center gap-2 pt-1 border-t border-gray-100">
                    <a
                      href={`tel:${enq.customerPhone}`}
                      className="flex-1 py-2 rounded-xl border border-gray-200 text-gray-700 text-xs font-bold hover:bg-gray-50 flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5 text-gray-500" />
                      <span>Call</span>
                    </a>

                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-2 rounded-xl bg-[#25D366]/10 text-[#128C7E] border border-[#25D366]/30 text-xs font-bold hover:bg-[#25D366]/20 flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
                      <span>WhatsApp</span>
                    </a>

                    {enq.status !== "COMPLETED" ? (
                      <button
                        onClick={() => {
                          setSelectedEnquiry(enq);
                          setPaymentAmount(enq.agreedPrice ? String(enq.agreedPrice) : "");
                          setIsRecordingPayment(true);
                        }}
                        className="flex-1 py-2 rounded-xl bg-[#07351F] text-white text-xs font-bold shadow-xs flex items-center justify-center gap-1"
                      >
                        <span>Record Sale</span>
                      </button>
                    ) : (
                      <div className="flex-1 py-2 rounded-xl bg-emerald-50 text-emerald-800 text-[11px] font-bold text-center border border-emerald-200">
                        ✓ {formatCurrency(enq.agreedPrice || 0)}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* DESKTOP VIEW (hidden lg:block) - 100% UNTOUCHED ORIGINAL DESKTOP DESIGN    */}
      {/* ========================================================================= */}
      <div className="hidden lg:block py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          
          {/* Top Bar: Storefront info & Quick Actions */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-border">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full bg-petora-leaf/10 text-petora-leaf text-xs font-bold uppercase tracking-wider">
                  Pro Plan • Active
                </span>
                <span className="text-xs text-muted-foreground">Listing Quota: 18 / 50 Used</span>
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl font-black text-petora-forest">
                Royal Paws Kennel & Aviary
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                Seller Discovery Dashboard • Bengaluru, Karnataka
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => {
                  toast.success("Downloading CSV Enquiry Report...");
                }}
                className="px-4 py-2.5 rounded-xl border border-border bg-card hover:bg-petora-offwhite text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <FileSpreadsheet className="w-4 h-4 text-petora-forest" />
                <span>Export Report</span>
              </button>

              <Link
                href="/seller/subscriptions"
                className="px-4 py-2.5 rounded-xl border border-border bg-card hover:bg-petora-offwhite text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <CreditCard className="w-4 h-4 text-petora-gold" />
                <span>Manage Plan</span>
              </Link>

              <Link
                href="/seller/listings/new"
                className="px-5 py-2.5 rounded-xl bg-petora-forest hover:bg-petora-forest-light text-white text-xs font-bold shadow-sm transition-all flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Publish Listing</span>
              </Link>
            </div>
          </div>

          {/* Section 11 KPI Cards Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            
            {/* Card 1: Listing Views */}
            <div className="bg-card p-5 rounded-3xl border border-border shadow-subtle space-y-2">
              <div className="flex items-center justify-between text-muted-foreground text-xs font-semibold">
                <span>Listing Views</span>
                <Eye className="w-4 h-4 text-petora-forest" />
              </div>
              <div className="font-serif font-black text-2xl sm:text-3xl text-foreground">
                {totalViews.toLocaleString()}
              </div>
              <div className="text-[11px] text-petora-leaf font-bold flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                <span>+14.2% from last week</span>
              </div>
            </div>

            {/* Card 2: Total Enquiries & Unlocks */}
            <div className="bg-card p-5 rounded-3xl border border-border shadow-subtle space-y-2">
              <div className="flex items-center justify-between text-muted-foreground text-xs font-semibold">
                <span>Enquiries & Unlocks</span>
                <MessageSquareCheck className="w-4 h-4 text-petora-leaf" />
              </div>
              <div className="font-serif font-black text-2xl sm:text-3xl text-foreground">
                {totalEnquiries}
              </div>
              <div className="text-[11px] text-muted-foreground flex items-center gap-2">
                <span className="text-petora-forest font-semibold">{totalUnlocks} Unlocked</span>
                <span>• {enquiryConversionRate}% View-to-Lead</span>
              </div>
            </div>

            {/* Card 3: Contact Actions (Call + WhatsApp) */}
            <div className="bg-card p-5 rounded-3xl border border-border shadow-subtle space-y-2">
              <div className="flex items-center justify-between text-muted-foreground text-xs font-semibold">
                <span>Direct Contact Clicks</span>
                <PhoneCall className="w-4 h-4 text-petora-gold" />
              </div>
              <div className="font-serif font-black text-2xl sm:text-3xl text-foreground">
                {callClicks + whatsappClicks}
              </div>
              <div className="text-[11px] text-muted-foreground flex items-center gap-2">
                <span className="flex items-center gap-1 text-[#25D366] font-bold">
                  <MessageCircle className="w-3 h-3" /> {whatsappClicks} WA
                </span>
                <span>•</span>
                <span className="flex items-center gap-1 text-petora-forest font-bold">
                  <PhoneCall className="w-3 h-3" /> {callClicks} Calls
                </span>
              </div>
            </div>

            {/* Card 4: External Reported Sales */}
            <div className="bg-card p-5 rounded-3xl border border-border shadow-subtle space-y-2">
              <div className="flex items-center justify-between text-muted-foreground text-xs font-semibold">
                <span>Reported Sales</span>
                <CalendarCheck className="w-4 h-4 text-petora-forest" />
              </div>
              <div className="font-serif font-black text-2xl sm:text-3xl text-petora-forest">
                {formatCurrency(reportedRevenue)}
              </div>
              <div className="text-[11px] text-muted-foreground">
                {completedSales} Deals Closed ({saleConversionRate}% Close Rate)
              </div>
            </div>
          </div>

          {/* Conversion Rate Funnel Summary Strip */}
          <div className="bg-petora-forest text-white p-6 rounded-3xl shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-widest text-petora-gold">
                Conversion Performance
              </span>
              <h3 className="font-serif font-bold text-xl leading-tight">
                Seller Discovery Funnel
              </h3>
              <p className="text-xs text-white/80 max-w-md">
                Formulas calibrated to unique leads: Views → Enquiries ({enquiryConversionRate}%) → Bookings ({bookingConversionRate}%) → Completed Sales ({saleConversionRate}%).
              </p>
            </div>

            <div className="flex items-center gap-4 sm:gap-8 text-center">
              <div>
                <span className="text-2xl font-black text-petora-gold font-serif">{enquiryConversionRate}%</span>
                <span className="block text-[10px] text-white/70 uppercase">Enquiry Rate</span>
              </div>
              <div className="w-px h-8 bg-white/20" />
              <div>
                <span className="text-2xl font-black text-white font-serif">{bookingConversionRate}%</span>
                <span className="block text-[10px] text-white/70 uppercase">Booking Rate</span>
              </div>
              <div className="w-px h-8 bg-white/20" />
              <div>
                <span className="text-2xl font-black text-petora-leaf font-serif">{saleConversionRate}%</span>
                <span className="block text-[10px] text-white/70 uppercase">Sale Rate</span>
              </div>
            </div>
          </div>

          {/* Recent Enquiries & Leads Management Table */}
          <div className="bg-card rounded-3xl border border-border shadow-card overflow-hidden">
            <div className="p-6 border-b border-border flex items-center justify-between">
              <div>
                <h3 className="font-serif font-bold text-xl text-petora-forest">
                  Recent Inquiries & Leads
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Customers who have submitted enquiries and unlocked your direct phone/WhatsApp
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-petora-offwhite text-muted-foreground font-bold uppercase tracking-wider border-b border-border">
                  <tr>
                    <th className="py-3.5 px-6">Enquiry ID / Date</th>
                    <th className="py-3.5 px-6">Product Item</th>
                    <th className="py-3.5 px-6">Customer Name & Phone</th>
                    <th className="py-3.5 px-6">Status</th>
                    <th className="py-3.5 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60 font-medium">
                  {enquiries.map((enq) => (
                    <tr key={enq.id} className="hover:bg-petora-offwhite/50 transition-colors">
                      <td className="py-4 px-6">
                        <div className="font-bold text-foreground font-mono">{enq.id}</div>
                        <div className="text-muted-foreground text-[10px]">{formatDate(enq.submittedAt)}</div>
                      </td>
                      <td className="py-4 px-6 max-w-xs">
                        <div className="font-semibold text-foreground truncate">{enq.listingTitle}</div>
                        <div className="text-muted-foreground text-[11px]">Qty: {enq.quantity}</div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="font-bold text-foreground">{enq.customerName}</div>
                        <div className="text-muted-foreground text-[11px] font-mono">{enq.customerPhone}</div>
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={`inline-flex px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase ${
                            enq.status === "COMPLETED"
                              ? "bg-petora-leaf/10 text-petora-leaf"
                              : enq.status === "BOOKING_REQUESTED"
                              ? "bg-petora-gold/20 text-amber-800"
                              : "bg-petora-forest/10 text-petora-forest"
                          }`}
                        >
                          {enq.status.replace(/_/g, " ")}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        {enq.status !== "COMPLETED" ? (
                          <button
                            onClick={() => {
                              setSelectedEnquiry(enq);
                              setPaymentAmount(enq.agreedPrice ? String(enq.agreedPrice) : "");
                              setIsRecordingPayment(true);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-petora-forest hover:bg-petora-forest-light text-white font-bold text-[11px] shadow-sm transition-all"
                          >
                            Record Payment
                          </button>
                        ) : (
                          <span className="text-petora-leaf font-semibold text-[11px] flex items-center justify-end gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Paid ({formatCurrency(enq.agreedPrice || 0)})</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Bottom Navigation Bar on Mobile */}
      <MobileBottomNav />

      {/* Record External Payment Modal */}
      {isRecordingPayment && selectedEnquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-card rounded-3xl shadow-2xl border border-border p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div>
                <h3 className="font-serif font-bold text-lg text-petora-forest">
                  Record Off-Platform Payment
                </h3>
                <p className="text-xs text-muted-foreground">
                  Enquiry ID: {selectedEnquiry.id} • {selectedEnquiry.customerName}
                </p>
              </div>
              <button
                onClick={() => setIsRecordingPayment(false)}
                className="text-muted-foreground hover:text-foreground text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleRecordPaymentSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  Agreed Payment Amount (₹) *
                </label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 14000"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-sm font-bold focus:outline-none focus:ring-2 focus:ring-petora-forest"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  Payment Method Received
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-xs font-semibold focus:outline-none"
                >
                  <option value="UPI">Google Pay / PhonePe / UPI</option>
                  <option value="BANK_TRANSFER">IMPS / NEFT / Bank Transfer</option>
                  <option value="CASH">Cash on Inspection / Pickup</option>
                  <option value="OTHER">Other External Channel</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  External Reference / UTR Number
                </label>
                <input
                  type="text"
                  placeholder="e.g. UPI Ref / Bank Txn ID"
                  value={transactionRef}
                  onChange={(e) => setTransactionRef(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-xs font-mono focus:outline-none"
                />
              </div>

              <div className="p-3 rounded-xl bg-petora-offwhite border border-border text-[11px] text-muted-foreground leading-relaxed">
                <strong>Platform Notice:</strong> This external payment is logged for your business records and seller analytics. It will be reported as &quot;Seller-Reported&quot; to the customer.
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsRecordingPayment(false)}
                  className="px-4 py-2 rounded-xl border border-border text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-petora-forest hover:bg-petora-forest-light text-white font-bold text-xs shadow-sm"
                >
                  Confirm &amp; Mark Sale Completed
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
