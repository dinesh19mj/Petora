"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Truck,
  MapPin,
  Phone,
  MessageCircle,
  ShieldCheck,
  Clock,
  Plus,
  Search,
  X,
  Wind,
  Droplets,
  Globe,
  BadgeCheck,
  Pencil,
  Trash2,
  ImagePlus,
  RefreshCw,
  Check
} from "lucide-react";
import {
  fetchDeliveryPartners,
  fetchMyDeliveryPartners,
  createDeliveryPartner,
  updateDeliveryPartner,
  deleteDeliveryPartner,
  trackDeliveryContactClick,
  DeliveryPartnerDto,
  UpsertDeliveryPartnerPayload
} from "@/lib/api/delivery";
import { extractApiErrorMessage } from "@/lib/api/auth";
import { generateWhatsAppLink, formatCurrency } from "@/lib/utils";
import { optimizeImageFile } from "@/lib/mediaOptimizer";
import { useAuthStore } from "@/stores/authStore";
import toast from "react-hot-toast";

const CATEGORY_OPTIONS = [
  { code: "PETS", label: "Pets & Puppies" },
  { code: "BIRDS", label: "Birds & Aviary" },
  { code: "AQUATICS", label: "Fish & Aquatics" },
  { code: "PLANTS", label: "Aquatic & Exotic Plants" },
  { code: "SUPPLIES", label: "Pet Supplies & Tanks" },
];

const CATEGORY_LABEL_MAP: Record<string, string> = Object.fromEntries(
  CATEGORY_OPTIONS.map((c) => [c.code, c.label])
);

const EMPTY_FORM = {
  partnerName: "",
  tagline: "",
  vehicleType: "",
  supportedCategories: ["PETS", "BIRDS"] as string[],
  baseCity: "",
  baseState: "",
  coverageAreasText: "",
  ratesNote: "",
  startingPrice: "",
  contactPhone: "",
  whatsappNumber: "",
  operatingHours: "24/7 Live Support",
  logoUrl: "",
  hasOxygenSupport: false,
  hasAcVehicle: true,
  isPanIndia: false,
};

export default function DeliveryDirectoryPage() {
  const { user } = useAuthStore();
  const isAuthenticated = Boolean(user);
  const [partners, setPartners] = useState<DeliveryPartnerDto[]>([]);
  const [myPartners, setMyPartners] = useState<DeliveryPartnerDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"ALL" | "MY">("ALL");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Create / Edit modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUuid, setEditingUuid] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [allList, mineList] = await Promise.all([
        fetchDeliveryPartners().catch(() => []),
        isAuthenticated ? fetchMyDeliveryPartners().catch(() => []) : Promise.resolve([]),
      ]);
      setPartners(allList);
      setMyPartners(mineList);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  const displayedPartners = useMemo(() => {
    const source = viewMode === "MY" ? myPartners : partners;
    const q = searchQuery.trim().toLowerCase();
    return source.filter((p) => {
      if (selectedCategory !== "ALL") {
        const hasCat = p.supportedCategories.some(
          (c) => c.toUpperCase() === selectedCategory.toUpperCase()
        );
        if (!hasCat) return false;
      }
      if (q) {
        const hay = [
          p.partnerName,
          p.tagline || "",
          p.vehicleType,
          p.baseCity,
          p.baseState || "",
          ...p.coverageAreas,
          ...p.supportedCategories,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [viewMode, partners, myPartners, selectedCategory, searchQuery]);

  const openCreateModal = () => {
    if (!isAuthenticated) {
      toast.error("Please sign in to list your delivery service.");
      return;
    }
    setEditingUuid(null);
    setForm({
      ...EMPTY_FORM,
      contactPhone: user?.phone || "",
      whatsappNumber: user?.phone || "",
    });
    setModalOpen(true);
  };

  const openEditModal = (p: DeliveryPartnerDto) => {
    setEditingUuid(p.partnerUuid);
    setForm({
      partnerName: p.partnerName,
      tagline: p.tagline || "",
      vehicleType: p.vehicleType,
      supportedCategories: p.supportedCategories.length > 0 ? p.supportedCategories : ["PETS"],
      baseCity: p.baseCity,
      baseState: p.baseState || "",
      coverageAreasText: p.coverageAreas.join(", "),
      ratesNote: p.ratesNote,
      startingPrice: p.startingPrice != null ? String(p.startingPrice) : "",
      contactPhone: p.contactPhone,
      whatsappNumber: p.whatsappNumber,
      operatingHours: p.operatingHours || "24/7 Live Support",
      logoUrl: p.logoUrl || "",
      hasOxygenSupport: p.hasOxygenSupport,
      hasAcVehicle: p.hasAcVehicle,
      isPanIndia: p.isPanIndia,
    });
    setModalOpen(true);
  };

  const toggleFormCategory = (code: string) => {
    setForm((prev) => ({
      ...prev,
      supportedCategories: prev.supportedCategories.includes(code)
        ? prev.supportedCategories.filter((c) => c !== code)
        : [...prev.supportedCategories, code],
    }));
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload a valid image (JPG, PNG, WEBP).");
      return;
    }
    try {
      const optimized = await optimizeImageFile(file, {
        maxDimension: 1000,
        targetMaxBytes: 180 * 1024,
        initialQuality: 0.82,
        minQuality: 0.7,
      });
      setForm((prev) => ({ ...prev, logoUrl: optimized.dataUrl }));
      toast.success("Transport photo uploaded!");
    } catch {
      toast.error("Could not process image. Please try another file.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.partnerName.trim()) {
      toast.error("Enter your delivery service / partner name.");
      return;
    }
    if (!form.vehicleType.trim()) {
      toast.error("Enter vehicle & transport equipment details.");
      return;
    }
    if (form.supportedCategories.length === 0) {
      toast.error("Select at least one supported category.");
      return;
    }
    if (!form.baseCity.trim()) {
      toast.error("Enter your base city.");
      return;
    }
    const coverageAreas = form.coverageAreasText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (coverageAreas.length === 0) {
      coverageAreas.push(form.baseCity.trim());
    }
    if (!form.ratesNote.trim()) {
      toast.error("Enter your pricing & transport policy.");
      return;
    }
    if (!form.contactPhone.trim() || !form.whatsappNumber.trim()) {
      toast.error("Enter both contact phone and WhatsApp number.");
      return;
    }

    const payload: UpsertDeliveryPartnerPayload = {
      partnerName: form.partnerName.trim(),
      tagline: form.tagline.trim() || undefined,
      vehicleType: form.vehicleType.trim(),
      supportedCategories: form.supportedCategories,
      baseCity: form.baseCity.trim(),
      baseState: form.baseState.trim() || undefined,
      coverageAreas,
      ratesNote: form.ratesNote.trim(),
      startingPrice: form.startingPrice.trim() ? Number(form.startingPrice) : null,
      contactPhone: form.contactPhone.trim(),
      whatsappNumber: form.whatsappNumber.trim(),
      operatingHours: form.operatingHours.trim() || "24/7 Live Support",
      logoUrl: form.logoUrl.trim() || undefined,
      hasOxygenSupport: form.hasOxygenSupport,
      hasAcVehicle: form.hasAcVehicle,
      isPanIndia: form.isPanIndia,
    };

    setSaving(true);
    try {
      if (editingUuid) {
        await updateDeliveryPartner(editingUuid, payload);
        toast.success("Delivery partner listing updated!");
      } else {
        await createDeliveryPartner(payload);
        toast.success("Your delivery service is now live on Petora!");
      }
      setModalOpen(false);
      await loadAll();
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Could not save delivery partner listing."));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p: DeliveryPartnerDto) => {
    if (!window.confirm(`Remove "${p.partnerName}" from the Delivery Directory?`)) return;
    try {
      await deleteDeliveryPartner(p.partnerUuid);
      toast.success("Delivery partner removed.");
      await loadAll();
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Could not remove listing."));
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8F3] pb-24 lg:pb-16">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handlePhotoUpload}
        className="hidden"
      />

      {/* ============================================================
          MOBILE VIEW (< lg) — COMPACT NATIVE TRANSPORT DIRECTORY
         ============================================================ */}
      <div className="block lg:hidden">
        {/* Top Dark-Emerald App Header + Integrated Search */}
        <div className="bg-gradient-to-b from-[#062B1A] via-[#0B472E] to-[#115E3C] text-white px-3.5 pt-3.5 pb-5 rounded-b-[28px] shadow-[0_12px_28px_-10px_rgba(6,43,26,0.45)] relative overflow-hidden">
          <div className="absolute -top-12 -right-10 w-36 h-36 rounded-full bg-[#B5F456]/20 blur-3xl pointer-events-none" />

          <div className="relative space-y-3">
            {/* Title + List Service CTA */}
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1 text-[9.5px] font-black uppercase tracking-wider text-[#B5F456]">
                  <Truck className="w-3 h-3" />
                  <span>{partners.length} Active {partners.length === 1 ? "Courier" : "Couriers"}</span>
                </div>
                <h1 className="font-display font-black text-lg text-white leading-tight truncate">
                  Delivery Partners
                </h1>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {isAuthenticated ? (
                  <button
                    type="button"
                    onClick={openCreateModal}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#B5F456] text-[#062B1A] font-display font-black text-[11px] shadow-xs active:scale-95 transition-transform"
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[2.8]" />
                    <span>List Service</span>
                  </button>
                ) : (
                  <Link
                    href="/auth/login"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#B5F456] text-[#062B1A] font-display font-black text-[11px] shadow-xs"
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[2.8]" />
                    <span>List Service</span>
                  </Link>
                )}
                <button
                  type="button"
                  onClick={loadAll}
                  disabled={loading}
                  className="w-8 h-8 rounded-full bg-white/12 border border-white/15 text-white flex items-center justify-center active:scale-90"
                  aria-label="Refresh partners"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
                </button>
              </div>
            </div>

            {/* Integrated White Search Pill */}
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search city, partner, or vehicle..."
                className="w-full pl-9 pr-8 py-2.5 rounded-2xl bg-white text-gray-900 placeholder:text-gray-400 text-xs font-semibold shadow-sm focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Horizontal Category Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pt-0.5">
              <button
                type="button"
                onClick={() => setSelectedCategory("ALL")}
                className={`px-3 py-1 rounded-full text-[11px] font-black whitespace-nowrap transition-all ${
                  selectedCategory === "ALL"
                    ? "bg-[#B5F456] text-[#062B1A]"
                    : "bg-white/12 text-white/90 border border-white/15"
                }`}
              >
                All
              </button>
              {CATEGORY_OPTIONS.map((cat) => (
                <button
                  key={`m-cat-${cat.code}`}
                  type="button"
                  onClick={() => setSelectedCategory(cat.code)}
                  className={`px-3 py-1 rounded-full text-[11px] font-extrabold whitespace-nowrap transition-all ${
                    selectedCategory === cat.code
                      ? "bg-[#B5F456] text-[#062B1A]"
                      : "bg-white/12 text-white/90 border border-white/15"
                  }`}
                >
                  {cat.label.split(" ")[0]}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Mobile Body */}
        <div className="max-w-xl mx-auto px-3.5 pt-3.5 space-y-3">
          {/* All vs My Listings Segmented Switcher */}
          {isAuthenticated && (
            <div className="bg-white p-1 rounded-[18px] border border-[#DCE8D8] grid grid-cols-2 gap-1 shadow-2xs">
              <button
                type="button"
                onClick={() => setViewMode("ALL")}
                className={`py-2 rounded-[14px] font-display font-black text-xs transition-all ${
                  viewMode === "ALL"
                    ? "bg-[#062B1A] text-[#B5F456] shadow-xs"
                    : "text-gray-600"
                }`}
              >
                All Partners ({partners.length})
              </button>
              <button
                type="button"
                onClick={() => setViewMode("MY")}
                className={`py-2 rounded-[14px] font-display font-black text-xs transition-all ${
                  viewMode === "MY"
                    ? "bg-[#062B1A] text-[#B5F456] shadow-xs"
                    : "text-gray-600"
                }`}
              >
                My Listings ({myPartners.length})
              </button>
            </div>
          )}

          {/* Mobile Partner Cards Feed */}
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={`m-skel-${n}`}
                  className="h-48 rounded-[24px] bg-white border border-[#DCE8D8] animate-pulse"
                />
              ))}
            </div>
          ) : displayedPartners.length === 0 ? (
            <div className="bg-white rounded-[26px] border border-[#DCE8D8] p-7 text-center space-y-3 shadow-2xs">
              <div className="w-12 h-12 rounded-2xl bg-[#EEF7EC] text-[#0C4E33] flex items-center justify-center mx-auto">
                <Truck className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <div className="font-display font-black text-sm text-[#062B1A]">
                  {searchQuery || selectedCategory !== "ALL"
                    ? "No matching couriers"
                    : viewMode === "MY"
                    ? "No transport listings yet"
                    : "No delivery partners listed yet"}
                </div>
                <p className="text-xs text-gray-500">
                  {searchQuery || selectedCategory !== "ALL"
                    ? "Try clearing your search or category filter."
                    : "List your pet or aquatic delivery service to receive direct quotes."}
                </p>
              </div>
              {searchQuery || selectedCategory !== "ALL" ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory("ALL");
                  }}
                  className="px-4 py-2 rounded-xl bg-[#F4F9F3] border border-[#DCE8D8] text-[#062B1A] font-display font-black text-xs"
                >
                  Clear Filters
                </button>
              ) : (
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#062B1A] text-[#B5F456] font-display font-black text-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>List Your Service</span>
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {displayedPartners.map((partner) => {
                const isOwner = Boolean(user?.uuid && user.uuid === partner.ownerUserUuid);
                return (
                  <div
                    key={`m-${partner.partnerUuid}`}
                    className="bg-white rounded-[24px] border border-[#DCE8D8] shadow-[0_8px_22px_-12px_rgba(6,43,26,0.12)] overflow-hidden"
                  >
                    <div className="p-3.5 space-y-3">
                      {/* Compact Identity Row */}
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex items-start gap-2.5 min-w-0">
                          {partner.logoUrl ? (
                            <img
                              src={partner.logoUrl}
                              alt={partner.partnerName}
                              className="w-12 h-12 rounded-2xl object-cover border border-[#DCE8D8] shrink-0"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#062B1A] to-[#0E593A] text-[#B5F456] flex items-center justify-center shrink-0">
                              <Truck className="w-5 h-5" />
                            </div>
                          )}

                          <div className="min-w-0 space-y-0.5">
                            <div className="flex items-center gap-1">
                              <h3 className="font-display font-black text-sm text-[#062B1A] truncate">
                                {partner.partnerName}
                              </h3>
                              {partner.isVerified && (
                                <BadgeCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              )}
                            </div>
                            <div className="text-[11px] font-bold text-[#0C4E33] truncate">
                              {partner.vehicleType}
                            </div>
                            <div className="flex items-center gap-1.5 text-[10px] font-semibold text-gray-500">
                              <span className="inline-flex items-center gap-0.5 truncate">
                                <MapPin className="w-2.5 h-2.5 text-gray-400 shrink-0" />
                                {partner.baseCity}
                              </span>
                              {partner.operatingHours && (
                                <>
                                  <span className="text-gray-300">•</span>
                                  <span className="truncate">{partner.operatingHours}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Starting Price + Owner Actions */}
                        <div className="flex flex-col items-end gap-1 shrink-0">
                          {partner.startingPrice != null && partner.startingPrice > 0 && (
                            <span className="px-2 py-0.5 rounded-full bg-[#EEF7EC] border border-[#CFE8D6] font-display font-black text-[10.5px] text-[#062B1A] tabular-nums">
                              From {formatCurrency(partner.startingPrice)}
                            </span>
                          )}
                          {isOwner && (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => openEditModal(partner)}
                                className="p-1.5 rounded-lg bg-[#F4F9F3] border border-[#DCE8D8] text-[#062B1A]"
                                aria-label="Edit listing"
                              >
                                <Pencil className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(partner)}
                                className="p-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-600"
                                aria-label="Delete listing"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Capabilities + Supported Categories Horizontal Strip */}
                      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
                        {partner.hasAcVehicle && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-sky-800 text-[9.5px] font-black whitespace-nowrap">
                            <Wind className="w-2.5 h-2.5" /> AC
                          </span>
                        )}
                        {partner.hasOxygenSupport && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-cyan-50 border border-cyan-200 text-cyan-800 text-[9.5px] font-black whitespace-nowrap">
                            <Droplets className="w-2.5 h-2.5" /> Oxygen
                          </span>
                        )}
                        {partner.isPanIndia && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[9.5px] font-black whitespace-nowrap">
                            <Globe className="w-2.5 h-2.5" /> Pan-India
                          </span>
                        )}
                        {partner.supportedCategories.map((cat) => (
                          <span
                            key={`m-${partner.partnerUuid}-${cat}`}
                            className="px-2 py-0.5 rounded-full bg-[#EBF7F0] text-[#0C4E33] text-[9.5px] font-extrabold whitespace-nowrap"
                          >
                            {(CATEGORY_LABEL_MAP[cat.toUpperCase()] || cat).split(" ")[0]}
                          </span>
                        ))}
                      </div>

                      {/* Compact Policy & Hubs Box */}
                      <div className="p-2.5 rounded-2xl bg-[#F7FAF5] border border-[#E6EFE2] space-y-2">
                        <p className="text-[11px] text-gray-600 font-medium leading-snug line-clamp-2">
                          {partner.ratesNote}
                        </p>
                        <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
                          <MapPin className="w-3 h-3 text-[#0C4E33] shrink-0" />
                          {partner.coverageAreas.map((hub) => (
                            <span
                              key={`m-hub-${hub}`}
                              className="px-2 py-0.5 rounded-md bg-white border border-[#DCE8D8] text-[9.5px] font-bold text-gray-700 whitespace-nowrap"
                            >
                              {hub}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Thumb-Friendly Split Contact Footer */}
                    <div className="px-3.5 py-2.5 bg-[#FAFDF9] border-t border-[#EFF5EE] grid grid-cols-2 gap-2">
                      <a
                        href={generateWhatsAppLink(
                          partner.whatsappNumber,
                          `Hi ${partner.partnerName}, I found your delivery service on Petora and would like a transport quote.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackDeliveryContactClick(partner.partnerUuid, "WHATSAPP")}
                        className="py-2.5 rounded-xl bg-[#25D366] text-white font-display font-black text-xs flex items-center justify-center gap-1.5 shadow-2xs active:scale-95 transition-transform"
                      >
                        <MessageCircle className="w-3.5 h-3.5 fill-white" />
                        <span>WhatsApp</span>
                      </a>

                      <a
                        href={`tel:${partner.contactPhone}`}
                        onClick={() => trackDeliveryContactClick(partner.partnerUuid, "CALL")}
                        className="py-2.5 rounded-xl bg-[#062B1A] text-[#B5F456] font-display font-black text-xs flex items-center justify-center gap-1.5 shadow-2xs active:scale-95 transition-transform"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>Call Now</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ============================================================
          DESKTOP VIEW (UNTOUCHED — lg: and above)
         ============================================================ */}
      <div className="hidden lg:block">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-6">
        {/* Hero Header Card */}
        <div className="relative overflow-hidden rounded-[28px] sm:rounded-[32px] bg-gradient-to-br from-[#062B1A] via-[#0B472E] to-[#126840] p-6 sm:p-8 text-white shadow-[0_18px_40px_-14px_rgba(6,43,26,0.45)] ring-1 ring-inset ring-white/15">
          <div className="absolute -top-16 -right-12 w-56 h-56 rounded-full bg-[#B5F456]/20 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-16 left-1/3 w-48 h-48 rounded-full bg-[#04A3E7]/15 blur-3xl pointer-events-none" />

          <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/12 backdrop-blur-md border border-white/15 text-[10.5px] font-black uppercase tracking-wider text-[#B5F456]">
                <Truck className="w-3.5 h-3.5" />
                <span>Independent Transport Directory</span>
              </div>
              <h1 className="font-display font-black text-2xl sm:text-4xl text-white tracking-tight leading-tight">
                Live Pet, Bird &amp; Aquatic{" "}
                <span className="text-[#B5F456]">Delivery Partners</span>
              </h1>
              <p className="text-xs sm:text-sm text-white/80 font-medium leading-relaxed">
                Connect directly with independent climate-controlled pet couriers and oxygen-equipped aquatic transporters. Zero platform freight markup.
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-bold">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/10 text-white/90">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#B5F456]" />
                  Direct Contact
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/10 text-white/90">
                  <Wind className="w-3.5 h-3.5 text-[#B5F456]" />
                  AC &amp; Oxygen Specialists
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/10 text-white/90">
                  <Truck className="w-3.5 h-3.5 text-[#B5F456]" />
                  {partners.length} Active {partners.length === 1 ? "Partner" : "Partners"}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#B5F456] hover:bg-[#c5fa72] text-[#062B1A] font-display font-black text-xs sm:text-sm shadow-md active:scale-95 transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4 stroke-[2.8]" />
                  <span>List Your Delivery Service</span>
                </button>
              ) : (
                <Link
                  href="/auth/login"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#B5F456] hover:bg-[#c5fa72] text-[#062B1A] font-display font-black text-xs sm:text-sm shadow-md transition-all"
                >
                  <Plus className="w-4 h-4 stroke-[2.8]" />
                  <span>Sign In to List Service</span>
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Search, Category Filter & View Toggle Toolbar */}
        <div className="bg-white rounded-[24px] border border-[#DCE8D8] p-3.5 sm:p-4 space-y-3 shadow-2xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            {/* Search Box */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by partner name, city, or vehicle..."
                className="w-full pl-9 pr-8 py-2.5 rounded-xl bg-[#F7FAF6] border border-[#DCE8D8] text-xs font-semibold text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#0C4E33] focus:bg-white"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Right controls: All vs My Services + Refresh */}
            <div className="flex items-center gap-2">
              {isAuthenticated && (
                <div className="inline-flex p-1 rounded-xl bg-[#F4F9F3] border border-[#DCE8D8]">
                  <button
                    type="button"
                    onClick={() => setViewMode("ALL")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                      viewMode === "ALL"
                        ? "bg-[#062B1A] text-[#B5F456]"
                        : "text-gray-600 hover:text-[#062B1A]"
                    }`}
                  >
                    All ({partners.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("MY")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                      viewMode === "MY"
                        ? "bg-[#062B1A] text-[#B5F456]"
                        : "text-gray-600 hover:text-[#062B1A]"
                    }`}
                  >
                    My Listings ({myPartners.length})
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={loadAll}
                disabled={loading}
                className="p-2.5 rounded-xl bg-[#F4F9F3] border border-[#DCE8D8] text-gray-600 hover:text-[#062B1A] cursor-pointer"
                aria-label="Refresh partners"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              </button>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5">
            <button
              type="button"
              onClick={() => setSelectedCategory("ALL")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === "ALL"
                  ? "bg-[#062B1A] text-[#B5F456] border-[#062B1A]"
                  : "bg-[#FAFDF9] text-gray-600 border-[#DCE8D8] hover:border-[#0C4E33]"
              }`}
            >
              All Categories
            </button>
            {CATEGORY_OPTIONS.map((cat) => (
              <button
                key={cat.code}
                type="button"
                onClick={() => setSelectedCategory(cat.code)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === cat.code
                    ? "bg-[#062B1A] text-[#B5F456] border-[#062B1A]"
                    : "bg-[#FAFDF9] text-gray-600 border-[#DCE8D8] hover:border-[#0C4E33]"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Delivery Partners Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-72 rounded-[26px] bg-white border border-[#DCE8D8] animate-pulse"
              />
            ))}
          </div>
        ) : displayedPartners.length === 0 ? (
          <div className="bg-white rounded-[28px] border border-[#DCE8D8] p-10 sm:p-14 text-center space-y-4 shadow-2xs">
            <div className="w-14 h-14 rounded-2xl bg-[#EEF7EC] text-[#0C4E33] flex items-center justify-center mx-auto">
              <Truck className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h2 className="font-display font-black text-lg text-[#062B1A]">
                {searchQuery || selectedCategory !== "ALL"
                  ? "No matching delivery partners found"
                  : viewMode === "MY"
                  ? "You haven't listed a delivery service yet"
                  : "No delivery partners listed yet"}
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 max-w-md mx-auto">
                {searchQuery || selectedCategory !== "ALL"
                  ? "Try clearing your search or selecting another category."
                  : "Are you a pet, bird, or aquatic transporter? List your service so buyers and sellers across India can contact you directly."}
              </p>
            </div>
            {searchQuery || selectedCategory !== "ALL" ? (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("ALL");
                }}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#F4F9F3] border border-[#DCE8D8] text-[#062B1A] font-display font-black text-xs cursor-pointer"
              >
                Clear Filters
              </button>
            ) : (
              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#062B1A] text-[#B5F456] font-display font-black text-xs shadow-sm cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>List Your Delivery Service</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {displayedPartners.map((partner) => {
              const isOwner = Boolean(user?.uuid && user.uuid === partner.ownerUserUuid);
              return (
                <div
                  key={partner.partnerUuid}
                  className="bg-white rounded-[26px] border border-[#DCE8D8] shadow-[0_10px_28px_-14px_rgba(6,43,26,0.12)] overflow-hidden flex flex-col justify-between transition-all hover:border-[#0C4E33]/35"
                >
                  <div className="p-5 sm:p-6 space-y-4">
                    {/* Top Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3.5 min-w-0">
                        {partner.logoUrl ? (
                          <img
                            src={partner.logoUrl}
                            alt={partner.partnerName}
                            className="w-14 h-14 rounded-2xl object-cover border border-[#DCE8D8] shrink-0"
                          />
                        ) : (
                          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#062B1A] to-[#0E593A] text-[#B5F456] flex items-center justify-center shrink-0 shadow-xs">
                            <Truck className="w-6 h-6" />
                          </div>
                        )}

                        <div className="min-w-0 space-y-0.5">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h3 className="font-display font-black text-base sm:text-lg text-[#062B1A] leading-tight truncate">
                              {partner.partnerName}
                            </h3>
                            {partner.isVerified && (
                              <BadgeCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 text-xs font-bold text-[#0C4E33]">
                            <Truck className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{partner.vehicleType}</span>
                          </div>
                          <div className="flex items-center gap-2 text-[11px] font-semibold text-gray-500">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-gray-400" />
                              {partner.baseCity}
                              {partner.baseState ? `, ${partner.baseState}` : ""}
                            </span>
                            {partner.operatingHours && (
                              <>
                                <span className="text-gray-300">•</span>
                                <span className="inline-flex items-center gap-1">
                                  <Clock className="w-3 h-3 text-gray-400" />
                                  {partner.operatingHours}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Right Badges / Owner Actions */}
                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        {partner.startingPrice != null && partner.startingPrice > 0 && (
                          <span className="px-2.5 py-1 rounded-full bg-[#EEF7EC] border border-[#CFE8D6] font-display font-black text-xs text-[#062B1A] tabular-nums">
                            From {formatCurrency(partner.startingPrice)}
                          </span>
                        )}
                        {isOwner && (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEditModal(partner)}
                              className="p-1.5 rounded-lg bg-[#F4F9F3] hover:bg-[#E7F3E5] border border-[#DCE8D8] text-[#062B1A] cursor-pointer"
                              title="Edit listing"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(partner)}
                              className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 cursor-pointer"
                              title="Delete listing"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {partner.tagline && (
                      <p className="text-xs text-gray-600 font-medium leading-relaxed">
                        {partner.tagline}
                      </p>
                    )}

                    {/* Equipment & Capability Chips */}
                    {(partner.hasAcVehicle || partner.hasOxygenSupport || partner.isPanIndia) && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {partner.hasAcVehicle && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sky-50 border border-sky-200 text-sky-800 text-[10.5px] font-extrabold">
                            <Wind className="w-3 h-3" /> AC Climate Control
                          </span>
                        )}
                        {partner.hasOxygenSupport && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-cyan-50 border border-cyan-200 text-cyan-800 text-[10.5px] font-extrabold">
                            <Droplets className="w-3 h-3" /> Oxygen Fish Support
                          </span>
                        )}
                        {partner.isPanIndia && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10.5px] font-extrabold">
                            <Globe className="w-3 h-3" /> Pan-India Network
                          </span>
                        )}
                      </div>
                    )}

                    {/* Pricing & Transport Policy */}
                    <div className="p-3.5 rounded-2xl bg-[#F7FAF5] border border-[#E6EFE2] text-xs space-y-1">
                      <span className="font-extrabold text-[#062B1A] block text-[11px] uppercase tracking-wider">
                        Pricing &amp; Transport Policy
                      </span>
                      <p className="text-gray-600 leading-relaxed font-medium">
                        {partner.ratesNote}
                      </p>
                    </div>

                    {/* Supported Categories */}
                    <div className="space-y-1.5">
                      <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-gray-400">
                        Supported Livestock &amp; Goods
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {partner.supportedCategories.map((cat) => (
                          <span
                            key={cat}
                            className="text-[11px] px-2.5 py-1 rounded-lg bg-[#EBF7F0] text-[#0C4E33] font-extrabold"
                          >
                            {CATEGORY_LABEL_MAP[cat.toUpperCase()] || cat}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Service Hubs */}
                    <div className="space-y-1.5">
                      <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-gray-400">
                        Service Hubs &amp; Coverage
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {partner.coverageAreas.map((hub) => (
                          <span
                            key={hub}
                            className="text-[11px] px-2.5 py-1 rounded-lg bg-white border border-[#DCE8D8] font-bold text-gray-700"
                          >
                            {hub}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Direct Contact Footer */}
                  <div className="px-5 sm:px-6 py-4 bg-[#FAFDF9] border-t border-[#EFF5EE] flex items-center gap-2.5">
                    <a
                      href={generateWhatsAppLink(
                        partner.whatsappNumber,
                        `Hi ${partner.partnerName}, I found your delivery service on Petora and would like a transport quote.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackDeliveryContactClick(partner.partnerUuid, "WHATSAPP")}
                      className="flex-1 py-3 rounded-xl bg-[#25D366] hover:bg-[#1fb857] text-white font-display font-black text-xs flex items-center justify-center gap-2 shadow-xs transition-all"
                    >
                      <MessageCircle className="w-4 h-4 fill-white" />
                      <span>WhatsApp</span>
                    </a>

                    <a
                      href={`tel:${partner.contactPhone}`}
                      onClick={() => trackDeliveryContactClick(partner.partnerUuid, "CALL")}
                      className="flex-1 py-3 rounded-xl bg-[#062B1A] hover:bg-[#0B3E27] text-[#B5F456] font-display font-black text-xs flex items-center justify-center gap-2 shadow-xs transition-all"
                    >
                      <Phone className="w-4 h-4" />
                      <span>Direct Call</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      </div>

      {/* ============================================================
          CREATE / EDIT DELIVERY PARTNER MODAL
         ============================================================ */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4">
          <div className="bg-white rounded-t-[30px] sm:rounded-[28px] max-w-2xl w-full max-h-[92vh] overflow-y-auto p-5 sm:p-6 space-y-5 shadow-2xl border-t sm:border border-[#DCE8D8]">
            <div className="w-10 h-1 rounded-full bg-gray-200 mx-auto sm:hidden" />

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-[#062B1A] text-[#B5F456] flex items-center justify-center">
                  <Truck className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h2 className="font-display font-black text-base sm:text-lg text-[#062B1A]">
                    {editingUuid ? "Edit Delivery Service" : "List Your Delivery Service"}
                  </h2>
                  <p className="text-[11px] text-gray-500 font-semibold">
                    Reach pet buyers &amp; breeders directly with zero commission
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Photo Upload Row */}
              <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-[#F7FAF5] border border-[#DCE8D8]">
                {form.logoUrl ? (
                  <img
                    src={form.logoUrl}
                    alt="Transport logo"
                    className="w-14 h-14 rounded-xl object-cover border border-[#DCE8D8] shrink-0"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-xl bg-[#EBF7F0] text-[#0C4E33] flex items-center justify-center shrink-0">
                    <ImagePlus className="w-6 h-6" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-extrabold text-[#062B1A]">
                    Company Logo or Vehicle Photo (Optional)
                  </div>
                  <p className="text-[11px] text-gray-500">
                    Builds instant trust with pet owners and breeders
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3.5 py-2 rounded-xl bg-white border border-[#DCE8D8] text-xs font-extrabold text-[#062B1A] hover:bg-[#EEF7EC] shrink-0 cursor-pointer"
                >
                  {form.logoUrl ? "Change" : "Upload"}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="text-xs font-extrabold text-[#062B1A]">
                    Partner / Service Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.partnerName}
                    onChange={(e) => setForm({ ...form, partnerName: e.target.value })}
                    placeholder="e.g., PawExpress Pet Logistics"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FBF7] border border-[#DCE8D8] text-xs font-semibold focus:outline-none focus:border-[#0C4E33]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-extrabold text-[#062B1A]">
                    Vehicle &amp; Setup Type *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.vehicleType}
                    onChange={(e) => setForm({ ...form, vehicleType: e.target.value })}
                    placeholder="e.g., AC Pet Van & Oxygenated Boxes"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FBF7] border border-[#DCE8D8] text-xs font-semibold focus:outline-none focus:border-[#0C4E33]"
                  />
                </div>

                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs font-extrabold text-[#062B1A]">
                    Short Tagline (Optional)
                  </label>
                  <input
                    type="text"
                    value={form.tagline}
                    onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                    placeholder="e.g., Door-to-door climate-controlled pet transport with live GPS tracking"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FBF7] border border-[#DCE8D8] text-xs font-medium focus:outline-none focus:border-[#0C4E33]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-extrabold text-[#062B1A]">Base City *</label>
                  <input
                    type="text"
                    required
                    value={form.baseCity}
                    onChange={(e) => setForm({ ...form, baseCity: e.target.value })}
                    placeholder="e.g., Chennai"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FBF7] border border-[#DCE8D8] text-xs font-semibold focus:outline-none focus:border-[#0C4E33]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-extrabold text-[#062B1A]">Base State</label>
                  <input
                    type="text"
                    value={form.baseState}
                    onChange={(e) => setForm({ ...form, baseState: e.target.value })}
                    placeholder="e.g., Tamil Nadu"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FBF7] border border-[#DCE8D8] text-xs font-semibold focus:outline-none focus:border-[#0C4E33]"
                  />
                </div>

                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs font-extrabold text-[#062B1A]">
                    Service Hubs / Cities Covered * (comma separated)
                  </label>
                  <input
                    type="text"
                    required
                    value={form.coverageAreasText}
                    onChange={(e) => setForm({ ...form, coverageAreasText: e.target.value })}
                    placeholder="e.g., Chennai, Bangalore, Kochi, Coimbatore, Hyderabad"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FBF7] border border-[#DCE8D8] text-xs font-semibold focus:outline-none focus:border-[#0C4E33]"
                  />
                </div>

                {/* Supported Categories */}
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-xs font-extrabold text-[#062B1A] block">
                    Supported Livestock &amp; Goods *
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {CATEGORY_OPTIONS.map((cat) => {
                      const active = form.supportedCategories.includes(cat.code);
                      return (
                        <button
                          key={cat.code}
                          type="button"
                          onClick={() => toggleFormCategory(cat.code)}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-extrabold border transition-all cursor-pointer ${
                            active
                              ? "bg-[#062B1A] text-[#B5F456] border-[#062B1A]"
                              : "bg-[#FAFDF9] text-gray-600 border-[#DCE8D8]"
                          }`}
                        >
                          {active && <Check className="w-3 h-3" />}
                          <span>{cat.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Capabilities */}
                <div className="sm:col-span-2 flex flex-wrap gap-4 pt-1">
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-[#062B1A] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.hasAcVehicle}
                      onChange={(e) => setForm({ ...form, hasAcVehicle: e.target.checked })}
                      className="w-4 h-4 accent-[#062B1A]"
                    />
                    <span>AC Climate Vehicle</span>
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-[#062B1A] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.hasOxygenSupport}
                      onChange={(e) => setForm({ ...form, hasOxygenSupport: e.target.checked })}
                      className="w-4 h-4 accent-[#062B1A]"
                    />
                    <span>Oxygen Fish Packing</span>
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-[#062B1A] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isPanIndia}
                      onChange={(e) => setForm({ ...form, isPanIndia: e.target.checked })}
                      className="w-4 h-4 accent-[#062B1A]"
                    />
                    <span>Pan-India Delivery</span>
                  </label>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-extrabold text-[#062B1A]">
                    Starting Price (₹, Optional)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.startingPrice}
                    onChange={(e) => setForm({ ...form, startingPrice: e.target.value })}
                    placeholder="e.g., 499"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FBF7] border border-[#DCE8D8] text-xs font-semibold focus:outline-none focus:border-[#0C4E33]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-extrabold text-[#062B1A]">Operating Hours</label>
                  <input
                    type="text"
                    value={form.operatingHours}
                    onChange={(e) => setForm({ ...form, operatingHours: e.target.value })}
                    placeholder="e.g., 24/7 Live Support"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FBF7] border border-[#DCE8D8] text-xs font-semibold focus:outline-none focus:border-[#0C4E33]"
                  />
                </div>

                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs font-extrabold text-[#062B1A]">
                    Pricing &amp; Transport Policy *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={form.ratesNote}
                    onChange={(e) => setForm({ ...form, ratesNote: e.target.value })}
                    placeholder="e.g., ₹15/km for local AC cab drops. Oxygen-packed live fish boxes start at ₹499."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FBF7] border border-[#DCE8D8] text-xs font-medium focus:outline-none focus:border-[#0C4E33] resize-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-extrabold text-[#062B1A]">Contact Phone *</label>
                  <input
                    type="tel"
                    required
                    value={form.contactPhone}
                    onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FBF7] border border-[#DCE8D8] text-xs font-semibold focus:outline-none focus:border-[#0C4E33]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-extrabold text-[#062B1A]">WhatsApp Number *</label>
                  <input
                    type="tel"
                    required
                    value={form.whatsappNumber}
                    onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8FBF7] border border-[#DCE8D8] text-xs font-semibold focus:outline-none focus:border-[#0C4E33]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#EFF5EE]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-gray-100 text-gray-700 font-display font-bold text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl bg-[#062B1A] hover:bg-[#0B3E27] text-[#B5F456] font-display font-black text-xs shadow-sm disabled:opacity-60 cursor-pointer"
                >
                  {saving
                    ? "Saving..."
                    : editingUuid
                    ? "Save Changes"
                    : "Publish Delivery Service"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
