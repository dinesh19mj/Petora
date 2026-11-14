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
  Sparkles
} from "lucide-react";
import { Listing, BusinessContacts } from "@/types";
import { formatCurrency, generateWhatsAppLink } from "@/lib/utils";
import toast from "react-hot-toast";

interface EnquiryModalProps {
  listing: Listing | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function EnquiryModal({ listing, isOpen, onClose }: EnquiryModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const [preferredContact, setPreferredContact] = useState<"PHONE" | "WHATSAPP" | "ANY">("WHATSAPP");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [unlockedContacts, setUnlockedContacts] = useState<BusinessContacts | null>(null);
  const [enquiryId, setEnquiryId] = useState<string>("");

  if (!isOpen || !listing) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simulate backend call to POST /api/v1/core/enquiries
    setTimeout(() => {
      setIsSubmitting(false);
      setIsUnlocked(true);
      const generatedEnquiryId = `enq-${Date.now()}`;
      setEnquiryId(generatedEnquiryId);

      // In production, the seller contacts are returned only upon verified enquiry grant
      const contacts: BusinessContacts = {
        phone: "+91 98450 78910",
        whatsappNumber: "919845078910",
        email: "contact@royalkennel.in",
        displayPhone: "+91 98450 78910",
        operatingHours: "9:00 AM - 7:00 PM (Mon-Sat)",
      };
      setUnlockedContacts(contacts);
      toast.success("Enquiry sent! Seller contact details are now unlocked.");
    }, 700);
  };

  const handleContactClick = (type: "CALL" | "WHATSAPP") => {
    // In production, POST /api/v1/core/enquiries/{id}/contact-events
    toast.success(`Opening ${type === "WHATSAPP" ? "WhatsApp chat" : "Phone dialer"}...`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-card rounded-3xl shadow-2xl border border-border overflow-hidden">
        
        {/* Modal Header */}
        <div className="bg-petora-forest px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
              {isUnlocked ? (
                <Unlock className="w-4 h-4 text-petora-gold" />
              ) : (
                <Lock className="w-4 h-4 text-white/80" />
              )}
            </div>
            <div>
              <h2 className="font-serif font-bold text-lg leading-tight">
                {isUnlocked ? "Seller Contact Unlocked" : "Enquire About Product"}
              </h2>
              <p className="text-xs text-white/80">
                {isUnlocked ? "Directly connect via Call or WhatsApp" : "Submit enquiry to reveal seller direct contact"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/20 text-white/80 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          
          {/* Product Summary Preview */}
          <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-petora-offwhite border border-border/80">
            <img
              src={listing.images[0]}
              alt={listing.title}
              className="w-16 h-16 rounded-xl object-cover flex-shrink-0"
            />
            <div className="flex-1 min-w-0">
              <span className="text-[11px] font-semibold text-petora-forest uppercase tracking-wide">
                {listing.sellerBusinessName}
              </span>
              <h4 className="font-semibold text-sm text-foreground truncate">
                {listing.title}
              </h4>
              <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                <span className="font-bold text-petora-forest">
                  {formatCurrency(listing.price)}
                </span>
                <span>• {listing.city}</span>
              </div>
            </div>
          </div>

          {!isUnlocked ? (
            /* Enquiry Form */
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Quantity Selection */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Quantity Required ({listing.unitOfMeasure})
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min={listing.minimumOrderQuantity || 1}
                    max={listing.availableQuantity || 99}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-28 px-3.5 py-2.5 rounded-xl border border-border bg-background text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-petora-forest"
                  />
                  <span className="text-xs text-muted-foreground">
                    Available: {listing.availableQuantity} {listing.unitOfMeasure}
                  </span>
                </div>
              </div>

              {/* Preferred Contact Method */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Preferred Contact Channel
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "WHATSAPP", label: "WhatsApp", icon: MessageCircle },
                    { id: "PHONE", label: "Phone Call", icon: Phone },
                    { id: "ANY", label: "Either", icon: Sparkles },
                  ].map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => setPreferredContact(item.id as "PHONE" | "WHATSAPP" | "ANY")}
                      className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold border transition-all ${
                        preferredContact === item.id
                          ? "border-petora-forest bg-petora-forest/10 text-petora-forest shadow-sm"
                          : "border-border hover:bg-petora-offwhite text-muted-foreground"
                      }`}
                    >
                      <item.icon className="w-3.5 h-3.5" />
                      <span>{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Optional Message */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Message for Seller (Optional)
                </label>
                <textarea
                  rows={3}
                  placeholder="Ask about live availability, video call preview, vaccination cards, or pickup time..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-petora-forest resize-none"
                />
              </div>

              {/* Security Disclosure Notice */}
              <div className="p-3 rounded-xl bg-petora-offwhite/80 border border-border/60 text-xs text-muted-foreground space-y-1">
                <div className="flex items-center gap-1.5 font-semibold text-petora-forest">
                  <ShieldCheck className="w-4 h-4 text-petora-leaf" />
                  <span>Petora Privacy & Lead Protection</span>
                </div>
                <p>
                  Submitting this enquiry records a formal lead and grants you direct access to the seller&apos;s registered phone and WhatsApp.
                </p>
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 rounded-xl bg-petora-forest hover:bg-petora-forest-light text-white font-bold text-sm tracking-wide transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span>Recording Enquiry...</span>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Send Enquiry & Unlock Contact</span>
                  </>
                )}
              </button>
            </form>
          ) : (
            /* Unlocked Contact State */
            <div className="space-y-5 animate-in zoom-in-95 duration-200">
              <div className="p-4 rounded-2xl bg-petora-leaf/10 border border-petora-leaf/30 text-center space-y-1">
                <div className="inline-flex p-2 rounded-full bg-petora-leaf text-white mb-1">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <h3 className="font-serif font-bold text-base text-petora-forest">
                  Seller Contact Unlocked!
                </h3>
                <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                  Enquiry ID: <span className="font-mono font-bold">{enquiryId}</span>. You can now call or message the seller directly.
                </p>
              </div>

              {/* Unlocked Contact Cards */}
              <div className="space-y-3">
                
                {/* WhatsApp Action */}
                <a
                  href={generateWhatsAppLink(
                    unlockedContacts?.whatsappNumber || "9845078910",
                    `Hi, I just submitted an enquiry on Petora for "${listing.title}" (Qty: ${quantity}). Is this available?`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => handleContactClick("WHATSAPP")}
                  className="w-full p-4 rounded-2xl bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-sm flex items-center justify-between shadow-md transition-all hover:scale-[1.01]"
                >
                  <div className="flex items-center gap-3">
                    <MessageCircle className="w-6 h-6 fill-white" />
                    <div className="text-left">
                      <div className="leading-tight">Chat on WhatsApp</div>
                      <div className="text-xs font-normal text-white/90">
                        {unlockedContacts?.whatsappNumber}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs bg-white/20 px-2.5 py-1 rounded-full uppercase tracking-wider">
                    Instant
                  </span>
                </a>

                {/* Direct Phone Call Action */}
                <a
                  href={`tel:${unlockedContacts?.phone || "+919845078910"}`}
                  onClick={() => handleContactClick("CALL")}
                  className="w-full p-4 rounded-2xl bg-petora-forest hover:bg-petora-forest-light text-white font-bold text-sm flex items-center justify-between shadow-md transition-all hover:scale-[1.01]"
                >
                  <div className="flex items-center gap-3">
                    <Phone className="w-6 h-6" />
                    <div className="text-left">
                      <div className="leading-tight">Call Seller Directly</div>
                      <div className="text-xs font-normal text-white/90">
                        {unlockedContacts?.displayPhone}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs bg-white/20 px-2.5 py-1 rounded-full uppercase tracking-wider">
                    Call
                  </span>
                </a>
              </div>

              {/* Operating Hours Note */}
              {unlockedContacts?.operatingHours && (
                <div className="text-center text-xs text-muted-foreground flex items-center justify-center gap-1.5">
                  <CalendarClock className="w-3.5 h-3.5" />
                  <span>Business Hours: {unlockedContacts.operatingHours}</span>
                </div>
              )}

              {/* Request Booking Secondary CTA */}
              <div className="pt-2 border-t border-border">
                <button
                  onClick={() => {
                    toast.success("Booking request initialized!");
                    onClose();
                  }}
                  className="w-full py-2.5 rounded-xl border border-petora-forest text-petora-forest hover:bg-petora-forest/10 font-bold text-xs tracking-wide transition-colors"
                >
                  Request Formal Booking (Optional)
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
