import { apiClient } from "./client";
import { ApiResponse } from "./auth";

export interface DeliveryPartnerDto {
  id: number;
  partnerUuid: string;
  ownerUserUuid: string;
  partnerName: string;
  tagline?: string | null;
  vehicleType: string;
  supportedCategories: string[];
  baseCity: string;
  baseState?: string | null;
  coverageAreas: string[];
  ratesNote: string;
  startingPrice?: number | null;
  contactPhone: string;
  whatsappNumber: string;
  operatingHours?: string | null;
  logoUrl?: string | null;
  hasOxygenSupport: boolean;
  hasAcVehicle: boolean;
  isPanIndia: boolean;
  isVerified: boolean;
  status: string;
  ratingAvg: number;
  reviewsCount: number;
  viewsCount: number;
  contactClicksCount: number;
  createdAt: string;
}

export interface UpsertDeliveryPartnerPayload {
  partnerName: string;
  tagline?: string;
  vehicleType: string;
  supportedCategories: string[];
  baseCity: string;
  baseState?: string;
  coverageAreas: string[];
  ratesNote: string;
  startingPrice?: number | null;
  contactPhone: string;
  whatsappNumber: string;
  operatingHours?: string;
  logoUrl?: string;
  hasOxygenSupport?: boolean;
  hasAcVehicle?: boolean;
  isPanIndia?: boolean;
}

export async function fetchDeliveryPartners(params?: {
  category?: string;
  city?: string;
  q?: string;
}): Promise<DeliveryPartnerDto[]> {
  const sp = new URLSearchParams();
  if (params?.category && params.category !== "ALL") sp.set("category", params.category);
  if (params?.city && params.city !== "ALL") sp.set("city", params.city);
  if (params?.q?.trim()) sp.set("q", params.q.trim());
  const qs = sp.toString();
  const { data } = await apiClient.get<ApiResponse<DeliveryPartnerDto[]>>(
    `/api/petora/delivery-partners/list${qs ? `?${qs}` : ""}`
  );
  return data.data ?? [];
}

export async function fetchMyDeliveryPartners(): Promise<DeliveryPartnerDto[]> {
  const { data } = await apiClient.get<ApiResponse<DeliveryPartnerDto[]>>(
    "/api/petora/delivery-partners/my-listings"
  );
  return data.data ?? [];
}

export async function createDeliveryPartner(
  payload: UpsertDeliveryPartnerPayload
): Promise<DeliveryPartnerDto> {
  const { data } = await apiClient.post<ApiResponse<DeliveryPartnerDto>>(
    "/api/petora/delivery-partners/create",
    payload
  );
  return data.data;
}

export async function updateDeliveryPartner(
  partnerUuid: string,
  payload: UpsertDeliveryPartnerPayload
): Promise<DeliveryPartnerDto> {
  const { data } = await apiClient.put<ApiResponse<DeliveryPartnerDto>>(
    `/api/petora/delivery-partners/update/${partnerUuid}`,
    payload
  );
  return data.data;
}

export async function deleteDeliveryPartner(partnerUuid: string): Promise<void> {
  await apiClient.delete(`/api/petora/delivery-partners/delete/${partnerUuid}`);
}

export async function trackDeliveryContactClick(
  partnerUuid: string,
  channel: "WHATSAPP" | "CALL"
): Promise<void> {
  try {
    await apiClient.post(
      `/api/petora/delivery-partners/${partnerUuid}/contact-click?channel=${channel}`
    );
  } catch {
    // non-blocking
  }
}

export async function adminVerifyDeliveryPartner(
  partnerUuid: string,
  payload: { isVerified?: boolean; status?: string }
): Promise<DeliveryPartnerDto> {
  const { data } = await apiClient.patch<ApiResponse<DeliveryPartnerDto>>(
    `/api/petora/delivery-partners/admin/${partnerUuid}/verify`,
    payload
  );
  return data.data;
}
