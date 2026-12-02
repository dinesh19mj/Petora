"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ShieldAlert,
  ShieldCheck,
  Store,
  User as UserIcon,
  FileWarning,
  Camera,
  X,
  Send,
  CheckCircle2,
  Clock,
  Phone,
  Link2,
  Lock,
  Ban,
  ChevronRight
} from "lucide-react";
import { useAuthStore } from "@/stores/authStore";
import {
  submitFraudReport,
  fetchMyFraudReports,
  FraudReportDto,
  ReportCategory,
  ReportTargetType
} from "@/lib/api/reports";
import { optimizeImageFile } from "@/lib/mediaOptimizer";
import { extractApiErrorMessage } from "@/lib/api/auth";
import toast from "react-hot-toast";

const REPORT_REASONS: Array<{ id: ReportCategory; label: string }> = [
  { id: "SCAM_ADVANCE_PAYMENT", label: "Advance Payment Scam" },
  { id: "FAKE_LISTING", label: "Fake / Misleading Listing" },
  { id: "ANIMAL_WELFARE", label: "Animal Welfare Concern" },
  { id: "HARASSMENT_SPAM", label: "Harassment / Spam" },
  { id: "IMPERSONATION", label: "Impersonation" },
  { id: "OTHER", label: "Other Fraud" },
];

export default function ReportFraudPage() {
  const { user } = useAuthStore();
  const mobileFileRef = useRef<HTMLInputElement | null>(null);
  const desktopFileRef = useRef<HTMLInputElement | null>(null);

  const [targetType, setTargetType] = useState<ReportTargetType>("SELLER");
  const [category, setCategory] = useState<ReportCategory>("SCAM_ADVANCE_PAYMENT");
  const [targetIdentifier, setTargetIdentifier] = useState("");
  const [targetPhone, setTargetPhone] = useState("");
  const [listingReference, setListingReference] = useState("");
  const [description, setDescription] = useState("");
  const [evidenceImage, setEvidenceImage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [myReports, setMyReports] = useState<FraudReportDto[]>([]);

  const loadReports = () => {
    fetchMyFraudReports()
      .then(setMyReports)
      .catch(() => {});
  };

  useEffect(() => {
    if (user) loadReports();
  }, [user]);

  const handleEvidenceUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image screenshot.");
      return;
    }
    try {
      const opt = await optimizeImageFile(file, { maxDimension: 1200, targetMaxBytes: 350 * 1024 });
      setEvidenceImage(opt.dataUrl);
    } catch {
      toast.error("Could not read screenshot.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please sign in to submit a fraud report.");
      window.location.href = "/auth/login";
      return;
    }
    if (!targetIdentifier.trim()) {
      toast.error("Please enter the name or storefront of the reported person.");
      return;
    }
    if (description.trim().length < 10) {
      toast.error("Please describe what happened (at least 10 characters).");
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await submitFraudReport({
        targetType,
        targetIdentifier: targetIdentifier.trim(),
        targetPhone: targetPhone.trim() || undefined,
        listingReference: listingReference.trim() || undefined,
        category,
        description: description.trim(),
        evidenceImage: evidenceImage || undefined,
        reporterName: user.fullName || undefined,
      });
      toast.success(`Report ${created.reportCode} submitted! Admin team will review and take action.`);
      setTargetIdentifier("");
      setTargetPhone("");
      setListingReference("");
      setDescription("");
      setEvidenceImage(null);
      loadReports();
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Could not submit report."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8F3]">
      {/* ========================================================================= */}
      {/* MOBILE VIEW (block lg:hidden) — 100% UNTOUCHED                            */}
      {/* ========================================================================= */}
      <div className="block lg:hidden pb-28">
        {/* Sticky Top Header */}
        <div className="sticky top-16 sm:top-20 z-30 bg-[#F6F8F3]/95 backdrop-blur-md border-b border-[#E2EBE0]">
          <div className="max-w-xl mx-auto px-3.5 sm:px-6 py-2.5 flex items-center gap-2.5">
            <Link
              href="/"
              className="w-8 h-8 rounded-full bg-white border border-[#DCE8D8] text-gray-700 flex items-center justify-center shrink-0"
              aria-label="Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="min-w-0">
              <h1 className="font-display font-black text-sm text-[#062B1A] leading-none truncate">
                Report Fraudulent User / Seller
              </h1>
              <p className="text-[10px] text-gray-500 font-semibold mt-0.5 truncate">
                Reviewed by Petora Trust &amp; Safety to block bad actors
              </p>
            </div>
          </div>
        </div>

        <div className="max-w-xl mx-auto px-3.5 sm:px-6 pt-4 space-y-4">
          {/* Trust Banner */}
          <div className="rounded-[24px] bg-gradient-to-r from-rose-600 to-rose-700 text-white p-4 flex items-center gap-3 shadow-sm">
            <div className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div className="text-xs leading-snug">
              <div className="font-display font-black">Help Keep Petora Safe</div>
              <p className="text-white/85 text-[11px] mt-0.5">
                Verified reports allow administrators to suspend listings and permanently block fraudulent accounts.
              </p>
            </div>
          </div>

          {/* Report Form */}
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-[26px] border border-[#E2EBE0] p-4 sm:p-5 shadow-xs space-y-4"
          >
            {/* Who are you reporting? */}
            <div className="space-y-1.5">
              <label className="text-[10.5px] font-extrabold uppercase tracking-wider text-gray-500">
                Who are you reporting?
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: "SELLER", label: "Seller", icon: Store },
                    { id: "USER", label: "Buyer / User", icon: UserIcon },
                    { id: "LISTING", label: "Listing", icon: FileWarning },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  const active = targetType === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTargetType(item.id)}
                      className={`py-2.5 px-2 rounded-2xl border text-[11px] font-extrabold flex flex-col items-center gap-1 transition-all ${
                        active
                          ? "bg-[#062B1A] text-[#B5F456] border-[#062B1A]"
                          : "bg-[#FAFDF9] text-gray-700 border-[#DCE8D8]"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Reason Chips */}
            <div className="space-y-1.5">
              <label className="text-[10.5px] font-extrabold uppercase tracking-wider text-gray-500">
                Reason for Report
              </label>
              <div className="flex flex-wrap gap-1.5">
                {REPORT_REASONS.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setCategory(r.id)}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-bold border transition-all ${
                      category === r.id
                        ? "bg-rose-600 text-white border-rose-600"
                        : "bg-[#FAFDF9] text-gray-700 border-[#DCE8D8]"
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Target Name / Storefront */}
            <div className="space-y-1">
              <label className="text-[10.5px] font-extrabold uppercase tracking-wider text-gray-500">
                {targetType === "SELLER"
                  ? "Seller / Storefront Name *"
                  : targetType === "USER"
                  ? "User Name *"
                  : "Listing Title / Seller Name *"}
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Fake Kennel Store or User Name"
                value={targetIdentifier}
                onChange={(e) => setTargetIdentifier(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl border border-[#D5DFD1] bg-[#FAFDF9] text-xs font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0C4E33] focus:bg-white"
              />
            </div>

            {/* Phone & Listing Reference */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="text-[10.5px] font-extrabold uppercase tracking-wider text-gray-500">
                  Phone / WhatsApp (Optional)
                </label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    placeholder="+91 98XXXXXXXX"
                    value={targetPhone}
                    onChange={(e) => setTargetPhone(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-2xl border border-[#D5DFD1] bg-[#FAFDF9] text-xs font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0C4E33] focus:bg-white"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10.5px] font-extrabold uppercase tracking-wider text-gray-500">
                  Listing Link / ID (Optional)
                </label>
                <div className="relative">
                  <Link2 className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Paste URL or listing ID"
                    value={listingReference}
                    onChange={(e) => setListingReference(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-2xl border border-[#D5DFD1] bg-[#FAFDF9] text-xs font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0C4E33] focus:bg-white"
                  />
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-1">
              <label className="text-[10.5px] font-extrabold uppercase tracking-wider text-gray-500">
                Incident Details *
              </label>
              <textarea
                required
                rows={4}
                placeholder="Explain what happened (e.g., demanded advance UPI payment, sent fake photos, abusive messages)..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl border border-[#D5DFD1] bg-[#FAFDF9] text-xs font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0C4E33] focus:bg-white resize-none"
              />
            </div>

            {/* Optional Evidence Screenshot */}
            <div className="space-y-1.5">
              <label className="text-[10.5px] font-extrabold uppercase tracking-wider text-gray-500">
                Screenshot Proof (Optional)
              </label>
              <input
                ref={mobileFileRef}
                type="file"
                accept="image/*"
                onChange={handleEvidenceUpload}
                className="hidden"
              />
              {evidenceImage ? (
                <div className="relative w-32 h-24 rounded-2xl overflow-hidden border border-[#DCE8D8]">
                  <img src={evidenceImage} alt="Evidence" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setEvidenceImage(null)}
                    className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/65 text-white flex items-center justify-center"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => mobileFileRef.current?.click()}
                  className="w-full py-3 px-4 rounded-2xl border-2 border-dashed border-[#DCE8D8] bg-[#FAFDF9] text-xs font-bold text-gray-600 flex items-center justify-center gap-2 hover:border-[#0C4E33]"
                >
                  <Camera className="w-4 h-4 text-[#0C4E33]" />
                  <span>Attach Chat / Payment Screenshot</span>
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-rose-600 to-rose-700 hover:brightness-110 active:scale-[0.98] text-white font-display font-black text-xs shadow-md flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <Send className="w-4 h-4" />
              <span>{isSubmitting ? "Submitting Report..." : "Submit Fraud Report to Admin"}</span>
            </button>
          </form>

          {/* My Submitted Reports */}
          {myReports.length > 0 && (
            <div className="bg-white rounded-[26px] border border-[#E2EBE0] p-4 space-y-3">
              <h2 className="font-display font-black text-xs text-[#062B1A] uppercase tracking-wider">
                Your Submitted Reports ({myReports.length})
              </h2>
              <div className="space-y-2">
                {myReports.map((r) => (
                  <div
                    key={r.id}
                    className="p-3 rounded-2xl bg-[#FAFDF9] border border-[#E6EFE4] space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10.5px] font-black text-[#062B1A]">
                        {r.reportCode} • {r.targetIdentifier}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-black uppercase ${
                          r.status === "BLOCKED_ACTION_TAKEN"
                            ? "bg-emerald-50 text-emerald-700"
                            : r.status === "DISMISSED"
                            ? "bg-gray-100 text-gray-600"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {r.status === "BLOCKED_ACTION_TAKEN" ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : (
                          <Clock className="w-3 h-3" />
                        )}
                        {r.status.replace(/_/g, " ")}
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-600 line-clamp-2">{r.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* DESKTOP VIEW (hidden lg:block) — Trust & Safety Center 2-Column Studio    */}
      {/* ========================================================================= */}
      <div className="hidden lg:block py-10 pb-20">
        <div className="max-w-6xl mx-auto px-6 space-y-8">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
            <Link href="/" className="hover:text-[#0C4E33]">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-gray-300" />
            <span className="text-gray-400">Trust &amp; Safety</span>
            <ChevronRight className="w-3.5 h-3.5 text-gray-300" />
            <span className="text-[#062B1A] font-bold">Report Fraud</span>
          </div>

          {/* Editorial Hero Banner */}
          <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#062B1A] via-[#0B472E] to-[#0E593A] p-8 text-white shadow-[0_20px_50px_-16px_rgba(6,43,26,0.45)] ring-1 ring-inset ring-white/15">
            <div className="absolute -top-20 -right-16 w-72 h-72 rounded-full bg-rose-500/20 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 left-1/3 w-64 h-64 rounded-full bg-[#B5F456]/15 blur-3xl pointer-events-none" />

            <div className="relative flex items-center justify-between gap-8">
              <div className="space-y-3 max-w-2xl">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-300/35 text-[11px] font-black uppercase tracking-wider text-rose-200">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>Petora Trust &amp; Safety Center</span>
                </span>
                <h1 className="font-display text-3xl font-black tracking-tight leading-tight">
                  Report a Fraudulent Seller, Buyer or Listing
                </h1>
                <p className="text-sm text-white/80 leading-relaxed">
                  Every report is reviewed by Petora administrators. Confirmed fraudulent accounts are permanently blocked and their active listings are removed to protect our community.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2.5 shrink-0 min-w-[230px]">
                <div className="px-4 py-2.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 flex items-center gap-2.5 text-xs font-bold">
                  <Lock className="w-4 h-4 text-[#B5F456] shrink-0" />
                  <span>100% Confidential Report</span>
                </div>
                <div className="px-4 py-2.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 flex items-center gap-2.5 text-xs font-bold">
                  <Ban className="w-4 h-4 text-rose-300 shrink-0" />
                  <span>Fast Account Suspension</span>
                </div>
                <div className="px-4 py-2.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 flex items-center gap-2.5 text-xs font-bold">
                  <ShieldCheck className="w-4 h-4 text-[#B5F456] shrink-0" />
                  <span>Live Ticket Status Tracking</span>
                </div>
              </div>
            </div>
          </div>

          {/* Main 2-Column Studio Grid */}
          <div className="grid grid-cols-12 gap-8 items-start">
            {/* LEFT (7 cols): Structured Report Form */}
            <form
              onSubmit={handleSubmit}
              className="col-span-7 bg-white rounded-[30px] border border-[#DCE8D8] p-8 shadow-[0_10px_32px_-16px_rgba(6,43,26,0.12)] space-y-7"
            >
              {/* Section 01: Target */}
              <div className="space-y-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-xl bg-[#062B1A] text-[#B5F456] font-display font-black text-xs flex items-center justify-center">
                    01
                  </span>
                  <div>
                    <h2 className="font-display font-black text-sm text-[#062B1A]">
                      Who or what are you reporting?
                    </h2>
                    <p className="text-xs text-gray-500">Select the account type or listing involved</p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {(
                    [
                      { id: "SELLER", label: "Seller / Breeder", sub: "Storefront or breeder", icon: Store },
                      { id: "USER", label: "Buyer / User", sub: "Suspicious buyer account", icon: UserIcon },
                      { id: "LISTING", label: "Specific Listing", sub: "Fake or harmful post", icon: FileWarning },
                    ] as const
                  ).map((item) => {
                    const Icon = item.icon;
                    const active = targetType === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setTargetType(item.id)}
                        className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                          active
                            ? "bg-[#EBF7F0] border-2 border-[#0C4E33] shadow-2xs"
                            : "bg-[#FAFDF9] border-[#DCE8D8] hover:border-[#0C4E33]/50"
                        }`}
                      >
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center mb-2.5 ${
                            active ? "bg-[#062B1A] text-[#B5F456]" : "bg-white border border-[#DCE8D8] text-gray-700"
                          }`}
                        >
                          <Icon className="w-4.5 h-4.5" />
                        </div>
                        <div className="font-display font-black text-xs text-[#062B1A]">{item.label}</div>
                        <div className="text-[11px] text-gray-500 mt-0.5">{item.sub}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Section 02: Reason */}
              <div className="space-y-3 pt-2 border-t border-[#EFF5ED]">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-xl bg-[#062B1A] text-[#B5F456] font-display font-black text-xs flex items-center justify-center">
                    02
                  </span>
                  <div>
                    <h2 className="font-display font-black text-sm text-[#062B1A]">
                      Select violation category
                    </h2>
                    <p className="text-xs text-gray-500">Helps prioritize urgent scam &amp; welfare reviews</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {REPORT_REASONS.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setCategory(r.id)}
                      className={`px-4 py-2 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                        category === r.id
                          ? "bg-rose-600 text-white border-rose-600 shadow-xs"
                          : "bg-[#FAFDF9] text-gray-700 border-[#DCE8D8] hover:border-rose-300"
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Section 03: Details & Proof */}
              <div className="space-y-4 pt-2 border-t border-[#EFF5ED]">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-xl bg-[#062B1A] text-[#B5F456] font-display font-black text-xs flex items-center justify-center">
                    03
                  </span>
                  <div>
                    <h2 className="font-display font-black text-sm text-[#062B1A]">
                      Incident details &amp; evidence
                    </h2>
                    <p className="text-xs text-gray-500">Provide clear identifiers so admins can verify quickly</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700">
                      {targetType === "SELLER"
                        ? "Seller / Storefront Name *"
                        : targetType === "USER"
                        ? "Reported User Name *"
                        : "Listing Title / Seller Name *"}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Royal Pets Store or User Name"
                      value={targetIdentifier}
                      onChange={(e) => setTargetIdentifier(e.target.value)}
                      className="w-full px-4 py-3 rounded-2xl border border-[#D5DFD1] bg-[#FAFDF9] text-sm font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0C4E33] focus:bg-white"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700">
                      Phone / WhatsApp Number (Optional)
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        placeholder="+91 98XXXXXXXX"
                        value={targetPhone}
                        onChange={(e) => setTargetPhone(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 rounded-2xl border border-[#D5DFD1] bg-[#FAFDF9] text-sm font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0C4E33] focus:bg-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700">
                    Listing Link or ID (Optional)
                  </label>
                  <div className="relative">
                    <Link2 className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="https://petora.in/listings/..."
                      value={listingReference}
                      onChange={(e) => setListingReference(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 rounded-2xl border border-[#D5DFD1] bg-[#FAFDF9] text-sm font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0C4E33] focus:bg-white"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700">
                    What happened? *
                  </label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Describe the incident in detail (payment demands, fake photos, misleading health claims, harassment, etc.)..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl border border-[#D5DFD1] bg-[#FAFDF9] text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#0C4E33] focus:bg-white resize-none"
                  />
                </div>

                {/* Screenshot Proof Upload */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700">
                    Evidence Screenshot (Optional)
                  </label>
                  <input
                    ref={desktopFileRef}
                    type="file"
                    accept="image/*"
                    onChange={handleEvidenceUpload}
                    className="hidden"
                  />
                  {evidenceImage ? (
                    <div className="flex items-center gap-4 p-3 rounded-2xl bg-[#F5FAF4] border border-[#DCE8D8]">
                      <img
                        src={evidenceImage}
                        alt="Evidence preview"
                        className="w-24 h-20 rounded-xl object-cover border border-[#DCE8D8]"
                      />
                      <div className="flex-1 text-xs">
                        <div className="font-extrabold text-[#062B1A]">Screenshot attached</div>
                        <p className="text-gray-500 mt-0.5">Ready for Trust &amp; Safety review</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setEvidenceImage(null)}
                        className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-600 text-xs font-bold hover:bg-rose-100"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => desktopFileRef.current?.click()}
                      className="w-full py-5 px-4 rounded-2xl border-2 border-dashed border-[#D5DFD1] hover:border-[#0C4E33] bg-[#FAFDF9] hover:bg-[#F3F9F1] transition-colors flex items-center justify-center gap-3 cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-xl bg-[#EBF7F0] text-[#0C4E33] flex items-center justify-center">
                        <Camera className="w-5 h-5" />
                      </div>
                      <div className="text-left">
                        <div className="text-xs font-extrabold text-gray-900">
                          Click to upload chat or payment screenshot
                        </div>
                        <div className="text-[11px] text-gray-500">JPG, PNG or WEBP</div>
                      </div>
                    </button>
                  )}
                </div>
              </div>

              {/* Submit Footer */}
              <div className="pt-4 border-t border-[#EFF5ED] flex items-center justify-between gap-4">
                <p className="text-xs text-gray-500">
                  Your identity is kept private from the reported user.
                </p>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-7 py-3.5 rounded-2xl bg-gradient-to-r from-rose-600 to-rose-700 hover:brightness-110 active:scale-[0.98] text-white font-display font-black text-sm shadow-md flex items-center gap-2 disabled:opacity-60 cursor-pointer shrink-0"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSubmitting ? "Submitting..." : "Submit Fraud Report"}</span>
                </button>
              </div>
            </form>

            {/* RIGHT (5 cols): Sticky Process Guide & Submitted Reports Tracker */}
            <div className="col-span-5 space-y-6 sticky top-24">
              {/* How Admin Action Works */}
              <div className="bg-white rounded-[28px] border border-[#DCE8D8] p-6 space-y-4 shadow-2xs">
                <h3 className="font-display font-black text-base text-[#062B1A]">
                  What Happens Next?
                </h3>
                <div className="space-y-3.5">
                  {[
                    {
                      step: "1",
                      title: "Case Logged Immediately",
                      desc: "Your report receives a unique RPT tracking code and enters the moderation queue.",
                    },
                    {
                      step: "2",
                      title: "Admin Verification",
                      desc: "Our Trust & Safety team reviews the user's phone, listings, and attached proof.",
                    },
                    {
                      step: "3",
                      title: "Account Blocked",
                      desc: "Confirmed scammers are permanently blocked and all their active listings are taken down.",
                    },
                  ].map((item) => (
                    <div key={item.step} className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full bg-[#EBF7F0] text-[#0C4E33] font-display font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                        {item.step}
                      </span>
                      <div>
                        <div className="text-xs font-extrabold text-gray-900">{item.title}</div>
                        <p className="text-xs text-gray-500 leading-relaxed mt-0.5">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Submitted Reports Tracker */}
              <div className="bg-white rounded-[28px] border border-[#DCE8D8] p-6 space-y-4 shadow-2xs">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-black text-base text-[#062B1A]">
                    Your Submitted Reports
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EBF7F0] text-[#0C4E33] text-xs font-black">
                    {myReports.length}
                  </span>
                </div>

                {myReports.length === 0 ? (
                  <div className="py-6 text-center rounded-2xl bg-[#FAFDF9] border border-[#E6EFE4] space-y-1">
                    <ShieldCheck className="w-7 h-7 text-emerald-600/70 mx-auto" />
                    <div className="text-xs font-bold text-gray-700">No reports filed yet</div>
                    <p className="text-[11px] text-gray-500">
                      Any report you submit will appear here with live admin review status.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
                    {myReports.map((r) => (
                      <div
                        key={r.id}
                        className="p-3.5 rounded-2xl bg-[#FAFDF9] border border-[#E6EFE4] space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-black text-[#062B1A] truncate">
                            {r.reportCode} • {r.targetIdentifier}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase shrink-0 ${
                              r.status === "BLOCKED_ACTION_TAKEN"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : r.status === "DISMISSED"
                                ? "bg-gray-100 text-gray-600"
                                : "bg-amber-50 text-amber-700 border border-amber-200"
                            }`}
                          >
                            {r.status === "BLOCKED_ACTION_TAKEN" ? (
                              <CheckCircle2 className="w-3 h-3" />
                            ) : (
                              <Clock className="w-3 h-3" />
                            )}
                            {r.status.replace(/_/g, " ")}
                          </span>
                        </div>
                        <p className="text-xs text-gray-600 line-clamp-2">{r.description}</p>
                        {r.adminNotes && (
                          <div className="text-[11px] font-semibold text-[#0C4E33] bg-[#EBF7F0] px-2.5 py-1 rounded-lg">
                            Admin: {r.adminNotes}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
