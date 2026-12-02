import { apiClient } from "@/lib/api/client";

export type PlanStatus = "DRAFT" | "ACTIVE" | "INACTIVE" | "ARCHIVED";
export type EntitlementType = "LIMITED" | "UNLIMITED";
export type BillingPeriodUnit = "DAY" | "WEEK" | "MONTH" | "YEAR";
export type MonetizationType = "SUBSCRIPTION" | "PAY_PER_DAY";
export type SubscriptionStatus =
  | "PENDING_PAYMENT"
  | "PENDING_APPROVAL"
  | "ACTIVE"
  | "GRACE_PERIOD"
  | "CANCELLED"
  | "EXPIRED"
  | "PAYMENT_FAILED"
  | "REJECTED";

export interface PlanFeatureDto {
  key: string;
  value: string;
}

export interface PublicPlanDto {
  id: number;
  code: string;
  name: string;
  description: string;
  priceAmountMinor: number | null;
  currency: string;
  billingPeriodUnit: BillingPeriodUnit;
  billingPeriodCount: number;
  entitlementType: EntitlementType;
  listingDayAllowance: number | null;
  maxActiveListings: number | null;
  featuredListingAllowance: number | null;
  minListingDurationDays: number;
  maxListingDurationDays: number;
  taxRateBps: number;
  available: boolean;
  features: PlanFeatureDto[];
}

export interface AdminPlanDto extends PublicPlanDto {
  status: PlanStatus;
  rolloverPolicy: "EXPIRE_UNUSED" | "ROLLOVER_FULL" | "ROLLOVER_CAPPED";
  rolloverCapDays: number;
  upgradePolicy: "IMMEDIATE_REPLACE_ALLOWANCE" | "IMMEDIATE_ADD_DIFFERENCE" | "NEXT_CYCLE";
  gracePeriodDays: number;
  refundUnusedDaysOnCancel: boolean;
  currentVersion: number;
  effectiveFrom: string | null;
  effectiveUntil: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SubscriptionUsageDto {
  hasActiveSubscription: boolean;
  subscriptionId: number | null;
  planCode: string | null;
  planName: string | null;
  subscriptionStatus: SubscriptionStatus | null;
  entitlementType: EntitlementType | null;
  unlimited: boolean;
  cycleNumber: number | null;
  cycleStart: string | null;
  cycleEnd: string | null;
  totalAllowance: number | null;
  usedListingDays: number;
  reservedListingDays: number;
  remainingListingDays: number | null;
  nextRenewalDate: string | null;
  maxActiveListings: number | null;
  currentActiveListings: number;
  activePaidListings: number;
  activePaidDays: number;
  totalPaidAmountMinor: number;
  currency: string;
}

export interface PaymentOrderDto {
  id: number;
  quoteUuid: string;
  orderType: "PAY_PER_DAY" | "SUBSCRIPTION_NEW" | "SUBSCRIPTION_UPGRADE" | "SUBSCRIPTION_RENEWAL";
  listingId: number | null;
  targetPlanId: number | null;
  durationDays: number | null;
  pricingVersion: number | null;
  dailyPriceMinor: number | null;
  baseAmountMinor: number;
  taxAmountMinor: number;
  totalAmountMinor: number;
  currency: string;
  status: string;
  provider: string;
  providerOrderId: string;
  providerKeyId: string;
  sandboxMode: boolean;
  expiresAt: string;
  createdAt: string;
}

export interface PublicDailyPriceDto {
  dailyPriceMinor: number;
  currency: string;
  minimumDurationDays: number;
  maximumDurationDays: number;
  taxRateBps: number;
  pricingVersion: number;
}

export interface PriceQuoteDto {
  quoteId: string;
  durationDays: number;
  dailyPriceMinor: number;
  baseAmountMinor: number;
  taxAmountMinor: number;
  totalAmountMinor: number;
  currency: string;
  pricingVersion: number;
  minimumDurationDays: number;
  maximumDurationDays: number;
  expiresAt: string;
}

export interface PublicationResultDto {
  publicationId: number | null;
  listingId: number;
  monetizationType: MonetizationType;
  status: string;
  durationDays: number;
  startAt: string | null;
  expiresAt: string | null;
  listingDaysDeducted: number;
  remainingListingDays: number | null;
  paidAmountMinor: number;
  currency: string;
  paymentOrder: PaymentOrderDto | null;
}

export interface VerifyPaymentResultDto {
  paymentOrderId: number;
  paymentTransactionId: number | null;
  orderStatus: string;
  subscriptionId: number | null;
  publicationId: number | null;
  listingId: number | null;
  expiresAt: string | null;
  alreadyProcessed: boolean;
}

export interface LedgerEntryDto {
  id: number;
  listingId: number | null;
  transactionType: string;
  quantity: number;
  balanceAfter: number;
  referenceId: string | null;
  description: string | null;
  createdAt: string;
}

export interface SubscriptionHistoryDto {
  subscriptions: Array<{
    id: number;
    planCode: string;
    planName: string;
    status: SubscriptionStatus;
    currentCycleStart: string | null;
    currentCycleEnd: string | null;
    activatedAt: string | null;
    expiresAt: string | null;
  }>;
  ledgerEntries: LedgerEntryDto[];
  paymentOrders: PaymentOrderDto[];
}

export interface DailyListingPriceDto {
  id: number;
  priceAmountMinor: number;
  currency: string;
  minimumDurationDays: number;
  maximumDurationDays: number;
  categoryId: number | null;
  sellerType: string | null;
  region: string | null;
  taxRateBps: number;
  effectiveFrom: string | null;
  effectiveUntil: string | null;
  version: number;
  status: PlanStatus;
  createdAt: string;
}

export interface AuditLogDto {
  id: number;
  entityType: string;
  entityId: string;
  action: string;
  previousValue: string | null;
  newValue: string | null;
  adminId: string | null;
  configVersion: number | null;
  reason: string | null;
  effectiveAt: string | null;
  createdAt: string;
}

export interface AdminSellerSubscriptionDto {
  id: number;
  businessId: string;
  sellerPhone: string | null;
  planId: number;
  planCode: string;
  planName: string;
  priceAmountMinor: number | null;
  currency: string;
  entitlementType: EntitlementType;
  listingDayAllowance: number | null;
  status: SubscriptionStatus;
  adminNotes: string | null;
  approvedBy: string | null;
  approvedAt: string | null;
  activatedAt: string | null;
  expiresAt: string | null;
  createdAt: string;
}

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

export function formatMinorCurrency(amountMinor: number | null | undefined, currency = "INR"): string {
  if (amountMinor === null || amountMinor === undefined) return "Configurable";
  const major = amountMinor / 100;
  if (currency === "INR") {
    return `₹${major % 1 === 0 ? major.toLocaleString("en-IN") : major.toFixed(2)}`;
  }
  return `${currency} ${major.toFixed(2)}`;
}

// Public
export async function fetchPublicPlans(): Promise<PublicPlanDto[]> {
  const { data } = await apiClient.get<ApiEnvelope<PublicPlanDto[]>>("/api/petora/plans/subscription-plans");
  return data.data || [];
}

export async function fetchActiveDailyPrice(params?: {
  categoryId?: number;
  sellerType?: string;
  region?: string;
}): Promise<PublicDailyPriceDto> {
  const { data } = await apiClient.get<ApiEnvelope<PublicDailyPriceDto>>(
    "/api/petora/plans/daily-listing-price",
    { params }
  );
  return data.data;
}

// Seller Subscription
export async function fetchSellerUsage(): Promise<SubscriptionUsageDto> {
  const { data } = await apiClient.get<ApiEnvelope<SubscriptionUsageDto>>("/api/petora/seller/subscription/usage");
  return data.data;
}

export async function fetchSellerSubscriptionHistory(): Promise<SubscriptionHistoryDto> {
  const { data } = await apiClient.get<ApiEnvelope<SubscriptionHistoryDto>>("/api/petora/seller/subscription/history");
  return data.data;
}

export async function checkoutSubscription(payload: {
  planId: number;
  autoRenew?: boolean;
  idempotencyKey?: string;
}): Promise<PaymentOrderDto> {
  const { data } = await apiClient.post<ApiEnvelope<PaymentOrderDto>>(
    "/api/petora/seller/subscription/checkout",
    payload
  );
  return data.data;
}

export async function upgradeSubscription(payload: {
  targetPlanId: number;
  idempotencyKey?: string;
}): Promise<PaymentOrderDto> {
  const { data } = await apiClient.post<ApiEnvelope<PaymentOrderDto>>(
    "/api/petora/seller/subscription/upgrade",
    payload
  );
  return data.data;
}

export async function downgradeSubscription(targetPlanId: number): Promise<void> {
  await apiClient.post("/api/petora/seller/subscription/downgrade", { targetPlanId });
}

export async function cancelSubscription(cancelAtPeriodEnd = true, reason?: string): Promise<void> {
  await apiClient.post("/api/petora/seller/subscription/cancel", { cancelAtPeriodEnd, reason });
}

// Listing Quotes, Publish & Renew
export async function createDailyPriceQuote(payload: {
  durationDays: number;
  categoryId?: number;
}): Promise<PriceQuoteDto> {
  const { data } = await apiClient.post<ApiEnvelope<PriceQuoteDto>>(
    "/api/petora/seller/listings/price-quotes",
    payload
  );
  return data.data;
}

export async function publishListingWithMonetization(
  listingId: number,
  payload: {
    monetizationType: MonetizationType;
    durationDays: number;
    quoteId?: string;
    idempotencyKey: string;
  }
): Promise<PublicationResultDto> {
  const { data } = await apiClient.post<ApiEnvelope<PublicationResultDto>>(
    `/api/petora/seller/listings/${listingId}/publish`,
    payload
  );
  return data.data;
}

export async function renewListingWithMonetization(
  listingId: number,
  payload: {
    monetizationType: MonetizationType;
    durationDays: number;
    quoteId?: string;
    idempotencyKey: string;
  }
): Promise<PublicationResultDto> {
  const { data } = await apiClient.post<ApiEnvelope<PublicationResultDto>>(
    `/api/petora/seller/listings/${listingId}/renew`,
    payload
  );
  return data.data;
}

export async function verifyPaymentOrder(payload: {
  paymentOrderId: number;
  provider: string;
  providerOrderId: string;
  providerPaymentId: string;
  signature: string;
}): Promise<VerifyPaymentResultDto> {
  const { data } = await apiClient.post<ApiEnvelope<VerifyPaymentResultDto>>(
    "/api/petora/payments/verify",
    payload
  );
  return data.data;
}

// Admin
export async function fetchAdminPlans(): Promise<AdminPlanDto[]> {
  const { data } = await apiClient.get<ApiEnvelope<AdminPlanDto[]>>("/api/petora/admin/monetization/subscription-plans");
  return data.data || [];
}

export async function patchAdminPlan(id: number, payload: Record<string, unknown>): Promise<AdminPlanDto> {
  const { data } = await apiClient.patch<ApiEnvelope<AdminPlanDto>>(
    `/api/petora/admin/monetization/subscription-plans/${id}`,
    payload
  );
  return data.data;
}

export async function fetchAdminDailyPrices(): Promise<DailyListingPriceDto[]> {
  const { data } = await apiClient.get<ApiEnvelope<DailyListingPriceDto[]>>("/api/petora/admin/monetization/daily-listing-prices");
  return data.data || [];
}

export async function createAdminDailyPrice(payload: Record<string, unknown>): Promise<DailyListingPriceDto> {
  const { data } = await apiClient.post<ApiEnvelope<DailyListingPriceDto>>(
    "/api/petora/admin/monetization/daily-listing-prices",
    payload
  );
  return data.data;
}

export async function patchAdminDailyPrice(id: number, payload: Record<string, unknown>): Promise<DailyListingPriceDto> {
  const { data } = await apiClient.patch<ApiEnvelope<DailyListingPriceDto>>(
    `/api/petora/admin/monetization/daily-listing-prices/${id}`,
    payload
  );
  return data.data;
}

export async function fetchMonetizationAuditLogs(): Promise<AuditLogDto[]> {
  const { data } = await apiClient.get<ApiEnvelope<AuditLogDto[]>>("/api/petora/admin/monetization/audit-logs");
  return data.data || [];
}

export async function fetchAdminSellerSubscriptions(
  status?: SubscriptionStatus
): Promise<AdminSellerSubscriptionDto[]> {
  const { data } = await apiClient.get<ApiEnvelope<AdminSellerSubscriptionDto[]>>(
    "/api/petora/admin/monetization/seller-subscriptions",
    { params: status ? { status } : undefined }
  );
  return data.data || [];
}

export async function approveAdminSellerSubscription(
  id: number,
  adminNotes?: string
): Promise<AdminSellerSubscriptionDto> {
  const { data } = await apiClient.post<ApiEnvelope<AdminSellerSubscriptionDto>>(
    `/api/petora/admin/monetization/seller-subscriptions/${id}/approve`,
    { adminNotes: adminNotes || undefined }
  );
  return data.data;
}

export async function rejectAdminSellerSubscription(
  id: number,
  adminNotes?: string
): Promise<AdminSellerSubscriptionDto> {
  const { data } = await apiClient.post<ApiEnvelope<AdminSellerSubscriptionDto>>(
    `/api/petora/admin/monetization/seller-subscriptions/${id}/reject`,
    { adminNotes: adminNotes || undefined }
  );
  return data.data;
}
