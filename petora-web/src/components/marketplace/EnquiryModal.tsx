"use client";

import React, { useState } from "react";
import { 
  X, 
  Phone, 
  MessageCircle, 
  Lock, 
  Unlock, 
  CheckCircle2, 
  ShieldCheck, 
  CalendarClock, 
  Send,
  Sparkles,
  Plus,
  Minus,
  MapPin,
  BadgeCheck,
  Check,
  Clock,
  ArrowRight
} from "lucide-react";
import { Listing, BusinessContacts } from "@/types";
import { useAuthStore } from "@/stores/authStore";
import { createEnquiry } from "@/lib/api/enquiries";
import { extractApiErrorMessage } from "@/lib/api/auth";
import { formatCurrency, generateWhatsAppLink } from "@/lib/utils";
import toast from "react-hot-toast";

interface EnquiryModalProps {
  listing: Listing | null;
  isOpen: boolean;
  onClose: () => void;
}

const QUICK_MESSAGES = [
  "Is this still available for immediate pickup?",
  "Can I request a live video call preview?",
  "Are vaccinations and health records up to date?",
  "What are your visiting hours?"
];

export default function EnquiryModal({ listing, isOpen, onClose }: EnquiryModalProps) {
  const { user } = useAuthStore();
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const [preferredContact, setPreferredContact] = useState<"PHONE" | "WHATSAPP" | "ANY">("WHATSAPP");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [unlockedContacts, setUnlockedContacts] = useState<BusinessContacts | null>(null);
  const [enquiryId, setEnquiryId] = useState<string>("");

  if (!isOpen || !listing) return null;

  const maxQty = listing.availableQuantity || 99;
  const minQty = listing.minimumOrderQuantity || 1;

  const handleIncrement = () => {
    if (quantity < maxQty) setQuantity(prev => prev + 1);
  };

  const handleDecrement = () => {
    if (quantity > minQty) setQuantity(prev => prev - 1);
  };

  const handleQuickMessage = (text: string) => {
    if (!message) {
      setMessage(text);
    } else if (!message.includes(text)) {
      setMessage(prev => `${prev} ${text}`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please sign in to send an enquiry and unlock seller contact.");
      window.location.href = "/auth/login";
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await createEnquiry({
        listingId: listing.id,
        quantity,
        message: message.trim(),
        preferredContact,
        buyerName: user.fullName || undefined,
      });

      setIsUnlocked(true);
      setEnquiryId(created.enquiryCode);
      const sellerPhone = created.sellerPhone || "Contact via Petora";
      const contacts: BusinessContacts = {
        phone: sellerPhone,
        whatsappNumber: created.sellerWhatsApp || sellerPhone.replace(/[^0-9]/g, ""),
        email: "",
        displayPhone: sellerPhone,
        operatingHours: "Direct Verified Seller",
      };
      setUnlockedContacts(contacts);
      toast.success("Enquiry sent! Direct seller contact unlocked.");
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Could not submit enquiry. Please try again."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleContactClick = (type: "CALL" | "WHATSAPP") => {
    toast.success(`Opening ${type === "WHATSAPP" ? "WhatsApp chat" : "Phone dialer"}...`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/65 backdrop-blur-sm animate-in fade-in duration-200">
      
      {/* Click outside to dismiss backdrop */}
      <div className="fixed inset-0" onClick={onClose} />

      {/* Modal Dialog Card */}
      <div className="relative w-full max-w-lg bg-card rounded-t-[32px] sm:rounded-[32px] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.35)] border border-border/80 overflow-hidden z-10 max-h-[92vh] flex flex-col animate-in slide-in-from-bottom-4 duration-300">
        
        {/* ========================================================
            MODAL HEADER: Atmospheric Emerald Gradient with Ambient Glow
           ======================================================== */}
        <div className="bg-gradient-to-r from-[#07351F] via-[#0C4E33] to-[#14603B] px-5 sm:px-6 pt-5 pb-4 text-white relative overflow-hidden flex-shrink-0">
          
          {/* Subtle Ambient Glows */}
          <div className="absolute -top-12 -right-12 w-32 h-32 bg-[#B5F456]/20 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -bottom-10 -left-10 w-28 h-28 bg-[#04A3E7]/15 rounded-full blur-2xl pointer-events-none" />

          {/* Top Bar: Pill Badge + Close Button */}
          <div className="flex items-center justify-between mb-2.5 relative z-10">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/35 backdrop-blur-md border border-[#B5F456]/35 text-[10px] font-extrabold uppercase tracking-wider text-[#B5F456]">
              {isUnlocked ? (
                <>
                  <Unlock className="w-3 h-3 text-[#B5F456]" />
                  <span>Contact Unlocked</span>
                </>
              ) : (
                <>
                  <Lock className="w-3 h-3 text-[#B5F456]" />
                  <span>Verified Buyer Access</span>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 text-white/90 hover:text-white flex items-center justify-center transition-all cursor-pointer"
            >
              <X className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>

          {/* Headline & Subtitle */}
          <div className="relative z-10 space-y-0.5">
            <h2 className="font-display font-black text-xl sm:text-2xl text-white tracking-tight">
              {isUnlocked ? "Seller Contact Details Unlocked" : "Enquire About Product"}
            </h2>
            <p className="text-xs text-white/80 leading-relaxed font-medium">
              {isUnlocked 
                ? "Connect instantly with the verified seller via WhatsApp or Call" 
                : "Submit enquiry to reveal seller direct WhatsApp & calling number"}
            </p>
          </div>
        </div>

        {/* ========================================================
            MODAL BODY: Scrollable Form & Content
           ======================================================== */}
        <div className="p-4 sm:p-6 space-y-4 sm:space-y-5 overflow-y-auto flex-1">
          
          {/* Product Summary Mini Card */}
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-gradient-to-r from-[#F6F9F3] to-[#EEF5EA] border border-[#DCE8D8] shadow-2xs">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden bg-black/10 flex-shrink-0 border border-white/60">
              <img
                src={listing.images[0]}
                alt={listing.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1 text-[11px] font-bold text-[#0C4E33]">
                <BadgeCheck className="w-3.5 h-3.5 text-[#16A34A] flex-shrink-0" />
                <span className="truncate">{listing.sellerBusinessName}</span>
              </div>
              <h4 className="font-display font-bold text-xs sm:text-sm text-gray-900 truncate mt-0.5">
                {listing.title}
              </h4>
              <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5">
                <span className="font-extrabold text-[#0C4E33] text-sm">
                  {formatCurrency(listing.price)}
                </span>
                <span className="text-gray-300">•</span>
                <span className="flex items-center gap-0.5 truncate text-[11px]">
                  <MapPin className="w-3 h-3 text-gray-400" />
                  {listing.city}
                </span>
              </div>
            </div>
          </div>

          {!isUnlocked ? (
            /* ========================================================
               ENQUIRY FORM (Pre-unlock)
               ======================================================== */
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Row 1: Quantity Stepper */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                  Quantity Required ({listing.unitOfMeasure || "units"})
                </label>
                <div className="flex items-center justify-between p-1.5 rounded-2xl border border-border bg-background">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleDecrement}
                      disabled={quantity <= minQty}
                      className="w-9 h-9 rounded-xl bg-petora-offwhite hover:bg-muted text-gray-700 font-bold flex items-center justify-center transition-all disabled:opacity-30 disabled:pointer-events-none active:scale-95"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="font-display font-black text-base text-gray-900 w-10 text-center">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={handleIncrement}
                      disabled={quantity >= maxQty}
                      className="w-9 h-9 rounded-xl bg-petora-offwhite hover:bg-muted text-gray-700 font-bold flex items-center justify-center transition-all disabled:opacity-30 disabled:pointer-events-none active:scale-95"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full mr-1.5">
                    {listing.availableQuantity} {listing.unitOfMeasure || "available"} in stock
                  </span>
                </div>
              </div>

              {/* Row 2: Preferred Contact Channel */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                  Preferred Contact Channel
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "WHATSAPP", label: "WhatsApp", icon: MessageCircle, tag: "Fastest" },
                    { id: "PHONE", label: "Phone Call", icon: Phone, tag: "Direct" },
                    { id: "ANY", label: "Either", icon: Sparkles, tag: "Flexible" },
                  ].map((item) => {
                    const isSelected = preferredContact === item.id;
                    return (
                      <button
                        type="button"
                        key={item.id}
                        onClick={() => setPreferredContact(item.id as "PHONE" | "WHATSAPP" | "ANY")}
                        className={`relative p-2.5 rounded-2xl border-2 transition-all flex flex-col items-center justify-center gap-1 group text-center cursor-pointer ${
                          isSelected
                            ? "border-[#0C4E33] bg-[#0C4E33]/[0.06] shadow-xs"
                            : "border-border hover:border-gray-300 bg-background"
                        }`}
                      >
                        {isSelected && (
                          <div className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#0C4E33] text-white flex items-center justify-center">
                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                          </div>
                        )}
                        <item.icon className={`w-4 h-4 ${
                          isSelected 
                            ? item.id === "WHATSAPP" ? "text-emerald-600" : "text-[#0C4E33]"
                            : "text-gray-400 group-hover:text-gray-600"
                        }`} />
                        <span className={`text-xs font-bold leading-none ${
                          isSelected ? "text-gray-900" : "text-gray-600"
                        }`}>
                          {item.label}
                        </span>
                        <span className={`text-[9.5px] font-semibold ${
                          isSelected ? "text-[#0C4E33]" : "text-gray-400"
                        }`}>
                          {item.tag}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Row 3: Message with Quick-Tap Templates */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-gray-600">
                    Message for Seller (Optional)
                  </label>
                  <span className="text-[10px] text-gray-400 font-medium">
                    Tap below to quick-fill
                  </span>
                </div>

                {/* Quick Suggestion Chips */}
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {QUICK_MESSAGES.map((text, idx) => (
                    <button
                      type="button"
                      key={idx}
                      onClick={() => handleQuickMessage(text)}
                      className="text-[10px] font-medium px-2.5 py-1 rounded-full bg-gray-100 hover:bg-[#0C4E33]/10 hover:text-[#0C4E33] border border-gray-200/80 text-gray-600 transition-colors text-left"
                    >
                      + {text}
                    </button>
                  ))}
                </div>

                <textarea
                  rows={3}
                  placeholder="Ask about live availability, video call preview, vaccination cards, or pickup time..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-2xl border border-border bg-background text-xs sm:text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0C4E33] resize-none transition-shadow"
                />
              </div>

              {/* Privacy & Anti-Spam Guarantee Card */}
              <div className="p-3 rounded-2xl bg-gradient-to-r from-emerald-50/70 to-teal-50/60 border border-emerald-200/70 text-xs text-gray-600 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-emerald-800">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>Petora Privacy &amp; Direct Lead Protection</span>
                </div>
                <p className="text-[11px] leading-relaxed text-gray-500">
                  Submitting this enquiry records a formal lead and grants you instant, direct access to the seller&apos;s registered phone and WhatsApp. Zero spam.
                </p>
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#0C4E33] to-[#14603B] hover:from-[#093C27] hover:to-[#0C4E33] active:scale-[0.99] text-white font-display font-bold text-sm tracking-wide transition-all shadow-[0_8px_20px_-4px_rgba(12,78,51,0.35)] flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? (
                  <span>Unlocking Seller Contact...</span>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Send Enquiry &amp; Unlock Contact</span>
                  </>
                )}
              </button>
            </form>
          ) : (
            /* ========================================================
               UNLOCKED SUCCESS STATE
               ======================================================== */
            <div className="space-y-4 animate-in zoom-in-95 duration-200">
              
              {/* Success Banner */}
              <div className="p-4 rounded-2xl bg-gradient-to-b from-emerald-50 to-emerald-100/40 border border-emerald-200 text-center space-y-1">
                <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center mx-auto mb-1.5 shadow-sm">
                  <CheckCircle2 className="w-6 h-6 stroke-[2.4]" />
                </div>
                <h3 className="font-display font-black text-lg text-emerald-950">
                  Seller Contact Unlocked!
                </h3>
                <p className="text-xs text-gray-600 max-w-sm mx-auto">
                  Enquiry ID: <span className="font-mono font-bold text-gray-900">{enquiryId}</span>. You can now chat on WhatsApp or call the breeder directly.
                </p>
              </div>

              {/* Unlocked Contact Action Cards */}
              <div className="space-y-2.5">
                
                {/* WhatsApp Action Button */}
                <a
                  href={generateWhatsAppLink(
                    unlockedContacts?.whatsappNumber || "9845078910",
                    `Hi, I just submitted an enquiry on Petora for "${listing.title}" (Qty: ${quantity}). Is this available?`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => handleContactClick("WHATSAPP")}
                  className="w-full p-4 rounded-2xl bg-[#25D366] hover:bg-[#20ba59] active:scale-[0.99] text-white font-bold text-sm flex items-center justify-between shadow-[0_8px_20px_-4px_rgba(37,211,102,0.35)] transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                      <MessageCircle className="w-6 h-6 fill-white" />
                    </div>
                    <div className="text-left">
                      <div className="leading-tight font-display font-bold">Chat on WhatsApp</div>
                      <div className="text-xs font-normal text-white/90 font-mono mt-0.5">
                        +{unlockedContacts?.whatsappNumber}
                      </div>
                    </div>
                  </div>
                  <span className="text-[11px] bg-white/20 px-2.5 py-1 rounded-full uppercase tracking-wider font-extrabold flex items-center gap-1">
                    <span>Instant</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </a>

                {/* Direct Phone Call Action Button */}
                <a
                  href={`tel:${unlockedContacts?.phone || "+919845078910"}`}
                  onClick={() => handleContactClick("CALL")}
                  className="w-full p-4 rounded-2xl bg-gradient-to-r from-[#0C4E33] to-[#14603B] hover:from-[#093C27] hover:to-[#0C4E33] active:scale-[0.99] text-white font-bold text-sm flex items-center justify-between shadow-[0_8px_20px_-4px_rgba(12,78,51,0.35)] transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
                      <Phone className="w-5 h-5 text-white" />
                    </div>
                    <div className="text-left">
                      <div className="leading-tight font-display font-bold">Call Seller Directly</div>
                      <div className="text-xs font-normal text-white/90 font-mono mt-0.5">
                        {unlockedContacts?.displayPhone}
                      </div>
                    </div>
                  </div>
                  <span className="text-[11px] bg-white/15 px-2.5 py-1 rounded-full uppercase tracking-wider font-extrabold flex items-center gap-1">
                    <span>Call</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </a>
              </div>

              {/* Operating Hours Note */}
              {unlockedContacts?.operatingHours && (
                <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-200/60 text-center text-xs text-gray-500 flex items-center justify-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-gray-400" />
                  <span>Business Hours: <strong className="text-gray-700">{unlockedContacts.operatingHours}</strong></span>
                </div>
              )}

              {/* Secondary Close Button */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-2.5 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-600 font-bold text-xs transition-colors"
                >
                  Close &amp; Continue Browsing
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
