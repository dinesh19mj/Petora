export type UserRole = "USER" | "SELLER" | "PLATFORM_ADMIN" | "PLATFORM_SUPPORT";
export type BusinessRole = "BUSINESS_OWNER" | "BUSINESS_MANAGER" | "LISTING_MANAGER" | "REPORT_VIEWER";

export interface User {
  id: string;
  uuid: string;
  email: string;
  phone?: string;
  fullName: string;
  avatarUrl?: string;
  role: UserRole;
  createdAt: string;
}

export interface BusinessProfile {
  id: string;
  businessUuid: string;
  ownerUserUuid: string;
  businessName: string;
  slug: string;
  businessType: "RETAIL" | "WHOLESALE" | "BREEDER" | "FARM" | "SERVICES";
  description: string;
  logoUrl?: string;
  bannerUrl?: string;
  verificationStatus: "PENDING" | "VERIFIED" | "REJECTED";
  isActive: boolean;
  contacts?: BusinessContacts;
  locations?: BusinessLocation[];
  activeSubscription?: SellerSubscription;
}

export interface BusinessContacts {
  phone: string;
  whatsappNumber: string;
  email: string;
  displayPhone: string;
  operatingHours?: string;
}

export interface BusinessLocation {
  id: string;
  addressLine1: string;
  city: string;
  district?: string;
  state: string;
  postalCode: string;
  isPrimary: boolean;
}

export type MainCategoryCode = "PETS" | "BIRDS" | "AQUATICS" | "PLANTS" | "FOOD_ACCESSORIES" | "DELIVERY";

export interface Category {
  id: string;
  code: MainCategoryCode;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  accentColor: string;
  subcategories: { id: string; name: string; slug: string }[];
}

export interface ListingAttribute {
  name: string;
  value: string;
  label: string;
}

export interface Listing {
  id: string;
  sellerBusinessId: string;
  sellerBusinessName: string;
  sellerVerified: boolean;
  category: MainCategoryCode;
  subcategoryName: string;
  title: string;
  description: string;
  price: number;
  isNegotiable: boolean;
  availableQuantity: number;
  unitOfMeasure: string;
  isWholesale: boolean;
  minimumOrderQuantity: number;
  city: string;
  state: string;
  images: string[];
  videoUrl?: string;
  attributes: Record<string, string>;
  status: "DRAFT" | "PUBLISHED" | "MODERATION" | "ARCHIVED";
  isFeatured: boolean;
  createdAt: string;
  viewsCount: number;
}

export type EnquiryStatus = 
  | "SUBMITTED" 
  | "CONTACT_UNLOCKED" 
  | "BOOKING_REQUESTED" 
  | "CONVERTED_TO_BOOKING" 
  | "CLOSED" 
  | "EXPIRED";

export interface Enquiry {
  id: string;
  listingId: string;
  listingTitle: string;
  listingImage: string;
  listingPrice: number;
  customerUserUuid: string;
  customerName: string;
  customerPhone?: string;
  sellerBusinessId: string;
  sellerBusinessName: string;
  quantity: number;
  message?: string;
  preferredContact: "PHONE" | "WHATSAPP" | "ANY";
  status: EnquiryStatus;
  contactUnlocked: boolean;
  unlockedContact?: BusinessContacts;
  createdAt: string;
}

export type BookingStatus = 
  | "REQUESTED" 
  | "SELLER_CONFIRMED" 
  | "PAYMENT_PENDING" 
  | "PAYMENT_REPORTED" 
  | "PAYMENT_ACKNOWLEDGED" 
  | "COMPLETED" 
  | "CANCELLED" 
  | "REJECTED";

export interface BookingPaymentRecord {
  id: string;
  bookingId: string;
  amount: number;
  paymentMethod: "UPI" | "BANK_TRANSFER" | "CASH" | "OTHER";
  transactionReference: string;
  reportedBy: "SELLER";
  recordedAt: string;
  acknowledgedByCustomer?: boolean;
}

export interface Booking {
  id: string;
  enquiryId: string;
  listingId: string;
  listingTitle: string;
  listingImage: string;
  customerUserUuid: string;
  customerName: string;
  sellerBusinessId: string;
  sellerBusinessName: string;
  quantity: number;
  agreedPrice: number;
  status: BookingStatus;
  notes?: string;
  paymentRecord?: BookingPaymentRecord;
  createdAt: string;
  updatedAt: string;
}

export interface SubscriptionPlan {
  id: string;
  code: "STARTER" | "PRO" | "BUSINESS";
  name: string;
  price: number;
  billingPeriod: "MONTHLY" | "ANNUAL";
  maxActiveListings: number;
  featuredListingsAllowance: number;
  hasAdvancedAnalytics: boolean;
  hasExportReports: boolean;
  hasTeamMembers: boolean;
  features: string[];
}

export interface SellerSubscription {
  id: string;
  planId: string;
  planCode: "STARTER" | "PRO" | "BUSINESS";
  planName: string;
  status: "ACTIVE" | "EXPIRED" | "CANCELLED";
  activeListingsCount: number;
  maxListingsLimit: number;
  expiresAt: string;
  startDate: string;
}

export interface DeliveryPartner {
  id: string;
  partnerName: string;
  vehicleType: string;
  coverageAreas: string[];
  contactPhone: string;
  whatsappNumber: string;
  supportedCategories: string[];
  ratesNote: string;
  rating: number;
  isAvailable: boolean;
}

