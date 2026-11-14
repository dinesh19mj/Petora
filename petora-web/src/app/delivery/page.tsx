"use client";

import React, { useState } from "react";
import { 
  Truck, 
  MapPin, 
  Phone, 
  MessageCircle, 
  ShieldCheck, 
  Star, 
  Clock, 
  CheckCircle2,
  Sparkles
} from "lucide-react";
import { MOCK_DELIVERY_PARTNERS } from "@/lib/mockData";
import { generateWhatsAppLink } from "@/lib/utils";

export default function DeliveryDirectoryPage() {
  const [selectedCategory, setSelectedCategory] = useState("ALL");

  return (
    <div className="min-h-screen bg-background py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header */}
        <div className="pb-6 border-b border-border space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-petora-gold">
            <Truck className="w-3.5 h-3.5" />
            <span>Independent Transport Directory</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-black text-petora-forest">
            Specialized Live Pet & Aquatic Couriers
          </h1>
          <p className="text-sm text-muted-foreground max-w-2xl leading-relaxed">
            Independent, climate-regulated and oxygen-equipped delivery partners. Petora does not operate shipping; you contact and arrange transport directly with verified logistics providers.
          </p>
        </div>

        {/* Informational Guidance Banner */}
        <div className="p-4 sm:p-6 rounded-3xl bg-petora-offwhite border border-border flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-bold text-sm text-petora-forest">
              <ShieldCheck className="w-4 h-4 text-petora-leaf" />
              <span>Safe Transport Protocols</span>
            </div>
            <p className="text-xs text-muted-foreground max-w-xl">
              All listed transporters follow animal hydration schedules, air-conditioned cabs for pets/birds, and sealed oxygen bags for live tropical fish and aquatic flora.
            </p>
          </div>
          <div className="text-xs font-bold text-petora-gold px-3.5 py-1.5 rounded-full bg-white border border-border shadow-xs">
            Zero Platform Freight Markup
          </div>
        </div>

        {/* Transporters Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {MOCK_DELIVERY_PARTNERS.map((partner) => (
            <div
              key={partner.id}
              className="bg-card p-6 sm:p-8 rounded-3xl border border-border shadow-card flex flex-col justify-between gap-6"
            >
              <div className="space-y-4">
                {/* Top Info */}
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-serif font-bold text-xl text-foreground">
                      {partner.partnerName}
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-0.5">
                      <Truck className="w-3.5 h-3.5 text-petora-forest" />
                      <span>{partner.vehicleType}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-amber-500/10 text-amber-800 text-xs font-bold">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    <span>{partner.rating} / 5.0</span>
                  </div>
                </div>

                {/* Rates & Specifications */}
                <div className="p-4 rounded-2xl bg-petora-offwhite/80 border border-border/80 text-xs text-muted-foreground space-y-1">
                  <span className="font-bold text-foreground block">
                    Pricing & Transport Policy:
                  </span>
                  <p className="leading-relaxed">
                    {partner.ratesNote}
                  </p>
                </div>

                {/* Supported Categories */}
                <div className="space-y-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Supported Livestock & Goods:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {partner.supportedCategories.map((cat) => (
                      <span key={cat} className="text-xs px-2.5 py-1 rounded-lg bg-petora-forest/10 text-petora-forest font-semibold">
                        {cat}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Cities Coverage */}
                <div className="space-y-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Direct Service Hubs:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {partner.coverageAreas.map((city) => (
                      <span key={city} className="text-xs px-2.5 py-1 rounded-lg bg-card border border-border font-medium text-foreground">
                        {city}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Direct Transporter Contact Buttons */}
              <div className="pt-4 border-t border-border flex items-center gap-3">
                <a
                  href={generateWhatsAppLink(partner.whatsappNumber, `Hi ${partner.partnerName}, I found your transport service on Petora and would like a quote.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-3 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all"
                >
                  <MessageCircle className="w-4 h-4 fill-white" />
                  <span>WhatsApp Transporter</span>
                </a>

                <a
                  href={`tel:${partner.contactPhone}`}
                  className="flex-1 py-3 rounded-xl bg-petora-forest hover:bg-petora-forest-light text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all"
                >
                  <Phone className="w-4 h-4" />
                  <span>Direct Call</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

