import { apiClient } from "./client";
import { ApiResponse } from "./auth";

export type AdStatus =
  | "PENDING_PAYMENT"
  | "PENDING_APPROVAL"
  | "SCHEDULED"
  | "ACTIVE"
  | "PAUSED"
  | "COMPLETED"
  | "REJECTED"
  | "CANCELLED";

export type AdTargetType = "LISTING" | "EXTERNAL_URL";

export interface AdSlotConfigDto {
  id: number;
  configUuid: string;
  placementCode: string;
  maxDailyAds: number;
  pricePerDayMinor: number;
  currency: string;
  taxRateBps: number;
  minBookingDays: number;
  maxBookingDays: number;
  maxAdsPerSellerPerDay: number;
  rotationIntervalSec: number;
  requireAdminApproval: boolean;
  updatedAt: string;
}

export interface DailySlotAvailabilityDto {
  date: string; // YYYY-MM-DD
  bookedCount: number;
  maxDailyAds: number;
  remainingSlots: number;
  soldOut: boolean;
  sellerBookedCount: number;
}

export interface AdAvailabilityResponseDto {
  config: AdSlotConfigDto;
  fromDate: string;
  toDate: string;
  days: DailySlotAvailabilityDto[];
}

export interface AdvertisementDto {
  id: number;
  adUuid: string;
  sellerUserUuid: string;
  sellerBusinessName: string;
  placementCode: string;
  headline: string;
  subtitle: string;
  ctaLabel: string;
  imageUrl: string;
  targetType: AdTargetType;
  targetListingUuid?: string | null;
  targetUrl?: string | null;
  startDate: string;
  endDate: string;
  totalDays: number;
  pricePerDayMinor: number;
  baseAmountMinor: number;
  taxAmountMinor: number;
  totalAmountMinor: number;
  currency: string;
  paymentOrderId?: number | null;
  status: AdStatus;
  impressionsCount: number;
  clicksCount: number;
  adminNote?: string | null;
  createdAt: string;
}

export interface PublicActiveAdsDto {
  placementCode: string;
  rotationIntervalSec: number;
  ads: AdvertisementDto[];
}

export interface BookAdvertisementPayload {
  placementCode?: string;
  headline: string;
  subtitle: string;
  ctaLabel?: string;
  imageUrl: string;
  targetType: AdTargetType;
  targetListingUuid?: string;
  targetUrl?: string;
  sellerBusinessName?: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  selectedDates?: string[]; // YYYY-MM-DD[] (supports multi-date consecutive or non-consecutive)
  idempotencyKey?: string;
}

export interface AdPaymentOrderDto {
  id: number;
  orderUuid: string;
  advertisementId?: number | null;
  placementCode: string;
  totalDays: number;
  pricePerDayMinor: number;
  baseAmountMinor: number;
  taxAmountMinor: number;
  totalAmountMinor: number;
  currency: string;
  status: string;
  provider: string;
  providerOrderId: string;
  providerPaymentId?: string | null;
  providerKeyId?: string | null;
  sandboxMode: boolean;
  expiresAt: string;
  verifiedAt?: string | null;
  createdAt: string;
}

export interface VerifyAdPaymentPayload {
  adPaymentOrderId: number;
  provider: string;
  providerOrderId: string;
  providerPaymentId: string;
  signature: string;
}

export interface VerifyAdPaymentResponseDto {
  adPaymentOrderId: number;
  advertisementId?: number | null;
  adUuid?: string | null;
  orderStatus: string;
  adStatus?: AdStatus | null;
  alreadyProcessed: boolean;
}

export interface BookAdvertisementResponseDto {
  advertisement: AdvertisementDto;
  paymentOrder: AdPaymentOrderDto;
}

export interface UpdateAdSlotConfigPayload {
  placementCode?: string;
  maxDailyAds: number;
  pricePerDayMinor: number;
  currency?: string;
  taxRateBps?: number;
  minBookingDays?: number;
  maxBookingDays?: number;
  maxAdsPerSellerPerDay?: number;
  rotationIntervalSec?: number;
  requireAdminApproval?: boolean;
}

// ==================== PUBLIC ====================

export async function fetchPublicActiveAds(placement = "HERO_BANNER"): Promise<PublicActiveAdsDto> {
  const { data } = await apiClient.get<ApiResponse<PublicActiveAdsDto>>(
    `/api/petora/ads/active?placement=${encodeURIComponent(placement)}`
  );
  return data.data;
}

export async function trackAdImpression(adUuid: string): Promise<void> {
  try {
    await apiClient.post(`/api/petora/ads/${adUuid}/impression`);
  } catch {
    // non-blocking analytics
  }
}

export async function trackAdClick(adUuid: string): Promise<void> {
  try {
    await apiClient.post(`/api/petora/ads/${adUuid}/click`);
  } catch {
    // non-blocking analytics
  }
}

// ==================== SELLER ====================

export async function fetchAdAvailability(
  fromDate?: string,
  toDate?: string,
  placement = "HERO_BANNER"
): Promise<AdAvailabilityResponseDto> {
  const params = new URLSearchParams({ placement });
  if (fromDate) params.set("from", fromDate);
  if (toDate) params.set("to", toDate);
  const { data } = await apiClient.get<ApiResponse<AdAvailabilityResponseDto>>(
    `/api/petora/ads/availability?${params.toString()}`
  );
  return data.data;
}

export async function bookAdvertisement(
  payload: BookAdvertisementPayload
): Promise<BookAdvertisementResponseDto> {
  const { data } = await apiClient.post<ApiResponse<BookAdvertisementResponseDto>>(
    "/api/petora/ads/seller/book",
    payload
  );
  return data.data;
}

export async function fetchMyAds(): Promise<AdvertisementDto[]> {
  const { data } = await apiClient.get<ApiResponse<AdvertisementDto[]>>(
    "/api/petora/ads/seller/my-ads"
  );
  return data.data ?? [];
}

export async function cancelMyAd(adUuid: string): Promise<AdvertisementDto> {
  const { data } = await apiClient.post<ApiResponse<AdvertisementDto>>(
    `/api/petora/ads/seller/${adUuid}/cancel`
  );
  return data.data;
}

export async function verifyAdPaymentOrder(
  payload: VerifyAdPaymentPayload
): Promise<VerifyAdPaymentResponseDto> {
  const { data } = await apiClient.post<ApiResponse<VerifyAdPaymentResponseDto>>(
    "/api/petora/ads/seller/payments/verify",
    payload
  );
  return data.data;
}

export async function fetchMyAdPayments(): Promise<AdPaymentOrderDto[]> {
  const { data } = await apiClient.get<ApiResponse<AdPaymentOrderDto[]>>(
    "/api/petora/ads/seller/payments"
  );
  return data.data ?? [];
}

// ==================== ADMIN ====================

export async function fetchAdminAdConfig(placement = "HERO_BANNER"): Promise<AdSlotConfigDto> {
  const { data } = await apiClient.get<ApiResponse<AdSlotConfigDto>>(
    `/api/petora/ads/admin/config?placement=${encodeURIComponent(placement)}`
  );
  return data.data;
}

export async function updateAdminAdConfig(
  payload: UpdateAdSlotConfigPayload
): Promise<AdSlotConfigDto> {
  const { data } = await apiClient.put<ApiResponse<AdSlotConfigDto>>(
    "/api/petora/ads/admin/config",
    payload
  );
  return data.data;
}

export async function fetchAdminAds(status?: AdStatus): Promise<AdvertisementDto[]> {
  const query = status ? `?status=${status}` : "";
  const { data } = await apiClient.get<ApiResponse<AdvertisementDto[]>>(
    `/api/petora/ads/admin/list${query}`
  );
  return data.data ?? [];
}

export async function updateAdminAdStatus(
  adUuid: string,
  status: AdStatus,
  adminNote?: string
): Promise<AdvertisementDto> {
  const { data } = await apiClient.patch<ApiResponse<AdvertisementDto>>(
    `/api/petora/ads/admin/${adUuid}/status`,
    { status, adminNote }
  );
  return data.data;
}
