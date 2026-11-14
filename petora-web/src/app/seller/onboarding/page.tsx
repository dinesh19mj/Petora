"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  Building2, 
  Phone, 
  FileCheck2, 
  CreditCard, 
  Store, 
  CheckCircle2, 
  ChevronRight, 
  ChevronLeft, 
  ShieldCheck, 
  Sparkles,
  UploadCloud
} from "lucide-react";
import { MOCK_SUBSCRIPTION_PLANS, CATEGORIES } from "@/lib/mockData";
import { formatCurrency } from "@/lib/utils";
import toast from "react-hot-toast";

const STEPS = [
  { id: 1, title: "Business Profile", icon: Building2 },
  { id: 2, title: "Contact & Location", icon: Phone },
  { id: 3, title: "License Verification", icon: FileCheck2 },
  { id: 4, title: "Select Subscription", icon: CreditCard },
  { id: 5, title: "Storefront Setup", icon: Store },
];

export default function SellerOnboardingPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form states
  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] = useState("BREEDER");
  const [description, setDescription] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>(["PETS"]);
  
  // Contact states
  const [mobileNumber, setMobileNumber] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [businessEmail, setBusinessEmail] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [postalCode, setPostalCode] = useState("");

  // Plan selection
  const [selectedPlanId, setSelectedPlanId] = useState("plan-pro");

  // Storefront states
  const [operatingHours, setOperatingHours] = useState("9:00 AM - 7:00 PM");

  const handleNext = () => {
    if (currentStep < 5) {
      setCurrentStep(currentStep + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      handleComplete();
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleComplete = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      toast.success("Business profile registered and subscription activated!");
      window.location.href = "/seller/dashboard";
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-background py-10 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-petora-gold/20 text-petora-gold font-bold text-xs uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Seller Onboarding Wizard</span>
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-black text-petora-forest">
            Become a Verified Petora Seller
          </h1>
          <p className="text-sm text-muted-foreground max-w-lg mx-auto">
            Complete the 5-step verification process to unlock listings, manage direct buyer enquiries, and access the seller analytics hub.
          </p>
        </div>

        {/* Step Progress Tracker */}
        <div className="bg-card p-4 sm:p-6 rounded-3xl border border-border shadow-subtle">
          <div className="grid grid-cols-5 gap-2">
            {STEPS.map((step) => {
              const isPassed = currentStep > step.id;
              const isCurrent = currentStep === step.id;

              return (
                <div key={step.id} className="flex flex-col items-center text-center gap-2">
                  <div
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-xs sm:text-sm transition-all ${
                      isPassed
                        ? "bg-petora-leaf text-white shadow-sm"
                        : isCurrent
                        ? "bg-petora-forest text-white ring-4 ring-petora-forest/20 shadow-md"
                        : "bg-petora-offwhite text-muted-foreground border border-border"
                    }`}
                  >
                    {isPassed ? <CheckCircle2 className="w-5 h-5" /> : <step.icon className="w-4 h-4" />}
                  </div>
                  <span
                    className={`text-[11px] font-semibold hidden sm:inline leading-tight ${
                      isCurrent ? "text-petora-forest font-bold" : "text-muted-foreground"
                    }`}
                  >
                    {step.title}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Form Container */}
        <div className="bg-card p-6 sm:p-10 rounded-3xl border border-border shadow-card">
          
          {/* STEP 1: Business Profile */}
          {currentStep === 1 && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="border-b border-border pb-4">
                <h3 className="font-serif font-bold text-xl text-petora-forest">
                  Step 1: Business & Speciality Information
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Enter your official breeder, hatchery, or nursery details.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                    Official Business / Aviary / Kennel Name *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Royal Paws Kennel, AquaZenith Discus"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-border bg-background text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-petora-forest"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                      Business Type *
                    </label>
                    <select
                      value={businessType}
                      onChange={(e) => setBusinessType(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-border bg-background text-sm font-semibold focus:outline-none"
                    >
                      <option value="BREEDER">Certified Breeder</option>
                      <option value="HATCHERY">Aquaculture / Fish Hatchery</option>
                      <option value="NURSERY">Botanical Plant Nursery</option>
                      <option value="RETAIL">Specialty Pet & Feeds Retailer</option>
                      <option value="WHOLESALE">Wholesale Distributor</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                      Registration Type
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. KCI / GST / Animal Welfare Board Reg"
                      className="w-full px-4 py-3 rounded-xl border border-border bg-background text-sm focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                    Primary Speciality Categories
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {CATEGORIES.map((cat) => {
                      const isSelected = selectedCategories.includes(cat.code);
                      return (
                        <button
                          type="button"
                          key={cat.id}
                          onClick={() => {
                            if (isSelected) {
                              setSelectedCategories(selectedCategories.filter((c) => c !== cat.code));
                            } else {
                              setSelectedCategories([...selectedCategories, cat.code]);
                            }
                          }}
                          className={`p-3 rounded-xl text-xs font-bold border transition-all text-left flex items-center justify-between ${
                            isSelected
                              ? "bg-petora-forest/10 border-petora-forest text-petora-forest shadow-sm"
                              : "border-border hover:bg-petora-offwhite text-muted-foreground"
                          }`}
                        >
                          <span>{cat.name}</span>
                          {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-petora-forest" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                    Business Story & Ethos
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Describe your facility, breeding ethics, health guarantees, and years of experience..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-border bg-background text-sm focus:outline-none resize-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Contact & Location */}
          {currentStep === 2 && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="border-b border-border pb-4">
                <h3 className="font-serif font-bold text-xl text-petora-forest">
                  Step 2: Contact Details & Physical Location
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  These verified contact details are strictly unlocked to customers after formal enquiry submission.
                </p>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                      Registered Phone Number *
                    </label>
                    <input
                      type="tel"
                      placeholder="+91 98450 XXXXX"
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-border bg-background text-sm font-semibold focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                      WhatsApp Business Number *
                    </label>
                    <input
                      type="tel"
                      placeholder="+91 98450 XXXXX"
                      value={whatsappNumber}
                      onChange={(e) => setWhatsappNumber(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-border bg-background text-sm font-semibold focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                    Business Email Address *
                  </label>
                  <input
                    type="email"
                    placeholder="contact@yourbusiness.in"
                    value={businessEmail}
                    onChange={(e) => setBusinessEmail(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-border bg-background text-sm focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                      City *
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Bengaluru, Chennai"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-border bg-background text-sm font-semibold focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                      State *
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Karnataka"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-border bg-background text-sm font-semibold focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                      Postal Code *
                    </label>
                    <input
                      type="text"
                      placeholder="560001"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-border bg-background text-sm focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: License Verification */}
          {currentStep === 3 && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="border-b border-border pb-4">
                <h3 className="font-serif font-bold text-xl text-petora-forest">
                  Step 3: Ethical Compliance & License Verification
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Petora strictly moderates listings to ensure animal welfare and prevent illegal wildlife trade.
                </p>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-petora-offwhite border border-border space-y-2">
                  <div className="flex items-center gap-2 font-bold text-sm text-petora-forest">
                    <ShieldCheck className="w-4 h-4 text-petora-leaf" />
                    <span>Upload Government or Kennel Club Documentation</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Upload your Kennel Club (KCI) kennel registration, PARIVESH voluntary possession declaration, or Nursery GST registration.
                  </p>
                </div>

                <div className="border-2 border-dashed border-border hover:border-petora-forest rounded-2xl p-8 text-center space-y-3 cursor-pointer transition-colors bg-petora-offwhite/50">
                  <div className="w-12 h-12 rounded-full bg-petora-forest/10 text-petora-forest flex items-center justify-center mx-auto">
                    <UploadCloud className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <span className="text-sm font-bold text-foreground block">
                      Click to upload registration PDF or certificate image
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Supported formats: PDF, JPG, PNG (Max 15MB)
                    </span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-900 leading-relaxed">
                  <strong>Mandatory Pledge:</strong> By proceeding, you declare that all animals, birds, and aquatic species listed by your business comply fully with the Prevention of Cruelty to Animals Act and Wildlife Protection Act.
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Select Subscription */}
          {currentStep === 4 && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="border-b border-border pb-4">
                <h3 className="font-serif font-bold text-xl text-petora-forest">
                  Step 4: Choose Your Seller Subscription Plan
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Subscriptions unlock active listing quotas, direct WhatsApp click analytics, and booking reports.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {MOCK_SUBSCRIPTION_PLANS.map((plan) => {
                  const isSelected = selectedPlanId === plan.id;
                  return (
                    <div
                      key={plan.id}
                      onClick={() => setSelectedPlanId(plan.id)}
                      className={`p-5 rounded-3xl border-2 transition-all cursor-pointer flex flex-col justify-between gap-4 ${
                        isSelected
                          ? "border-petora-forest bg-petora-forest/5 shadow-md scale-[1.02]"
                          : "border-border hover:border-border/80 bg-card"
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold uppercase tracking-wider text-petora-forest">
                            {plan.name}
                          </span>
                          {isSelected && <CheckCircle2 className="w-4 h-4 text-petora-forest" />}
                        </div>
                        <div className="flex items-baseline gap-1">
                          <span className="font-serif font-black text-2xl text-foreground">
                            {formatCurrency(plan.price)}
                          </span>
                          <span className="text-xs text-muted-foreground">/ month</span>
                        </div>
                        <div className="text-xs font-semibold text-petora-leaf">
                          Up to {plan.maxActiveListings} active listings
                        </div>
                        <ul className="space-y-1.5 pt-2 border-t border-border/60 text-xs text-muted-foreground">
                          {plan.features.slice(0, 4).map((f, i) => (
                            <li key={i} className="flex items-start gap-1.5">
                              <span className="text-petora-forest font-bold">•</span>
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        type="button"
                        className={`w-full py-2.5 rounded-xl font-bold text-xs tracking-wide transition-colors ${
                          isSelected
                            ? "bg-petora-forest text-white shadow-sm"
                            : "bg-petora-offwhite text-foreground hover:bg-petora-offwhite/80"
                        }`}
                      >
                        {isSelected ? "Selected Plan" : "Choose Plan"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 5: Storefront Setup */}
          {currentStep === 5 && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="border-b border-border pb-4">
                <h3 className="font-serif font-bold text-xl text-petora-forest">
                  Step 5: Brand Storefront & Operating Hours
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Set up your public profile where buyers can view your pedigree stock and listings.
                </p>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                      Operating / Visiting Hours
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 9:00 AM - 7:00 PM (Mon-Sat)"
                      value={operatingHours}
                      onChange={(e) => setOperatingHours(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-border bg-background text-sm font-semibold focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                      Storefront Custom URL Slug
                    </label>
                    <div className="flex items-center px-4 py-3 rounded-xl border border-border bg-background text-sm">
                      <span className="text-muted-foreground text-xs mr-1">petora.in/store/</span>
                      <input
                        type="text"
                        placeholder="royal-paws"
                        className="flex-1 font-semibold focus:outline-none bg-transparent text-foreground"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-petora-leaf/10 border border-petora-leaf/30 text-xs text-petora-forest space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-petora-leaf" />
                    <span>Everything is ready for activation!</span>
                  </div>
                  <p className="text-muted-foreground">
                    Click &apos;Complete Setup & Activate Subscription&apos; to launch your dashboard and publish your first listing.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="pt-8 border-t border-border flex items-center justify-between">
            <button
              type="button"
              onClick={handlePrev}
              disabled={currentStep === 1}
              className="px-5 py-2.5 rounded-xl border border-border hover:bg-petora-offwhite text-sm font-semibold transition-colors disabled:opacity-30 disabled:pointer-events-none flex items-center gap-1.5"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <button
              type="button"
              onClick={handleNext}
              disabled={isSubmitting}
              className="px-7 py-3 rounded-xl bg-petora-forest hover:bg-petora-forest-light text-white text-sm font-bold shadow-md transition-all flex items-center gap-2"
            >
              {currentStep === 5 ? (
                isSubmitting ? (
                  <span>Activating Profile...</span>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-petora-gold" />
                    <span>Complete Setup & Launch</span>
                  </>
                )
              ) : (
                <>
                  <span>Proceed to Next Step</span>
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

