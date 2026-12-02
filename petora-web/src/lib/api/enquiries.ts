import { apiClient } from "@/lib/api/client";

export interface EnquiryDto {
  id: number;
  enquiryCode: string;
  listingId: number;
  listingUuid: string | null;
  listingTitle: string;
  listingImage: string;
  listingPrice: number;
  buyerName: string;
  buyerPhone: string;
  sellerBusinessName: string;
  sellerPhone: string;
  sellerWhatsApp: string;
  quantity: number;
  message: string;
  preferredContact: string;
  status: "CONTACT_UNLOCKED" | "BOOKING_REQUESTED" | "COMPLETED";
  agreedPrice: number | null;
  paymentReported: boolean;
  submittedAt: string;
}

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

export async function createEnquiry(payload: {
  listingId: string;
  quantity: number;
  message: string;
  preferredContact: "PHONE" | "WHATSAPP" | "ANY";
  buyerName?: string;
}): Promise<EnquiryDto> {
  const { data } = await apiClient.post<ApiEnvelope<EnquiryDto>>(
    "/api/petora/enquiries/create",
    payload
  );
  return data.data;
}

export async function fetchMyEnquiries(): Promise<EnquiryDto[]> {
  const { data } = await apiClient.get<ApiEnvelope<EnquiryDto[]>>(
    "/api/petora/enquiries/my-enquiries"
  );
  return data.data || [];
}

export async function fetchSellerEnquiries(): Promise<EnquiryDto[]> {
  const { data } = await apiClient.get<ApiEnvelope<EnquiryDto[]>>(
    "/api/petora/enquiries/seller-enquiries"
  );
  return data.data || [];
}

export async function recordEnquirySale(
  enquiryId: number,
  payload: {
    agreedPrice: number;
    paymentMethod: string;
    transactionRef?: string;
  }
): Promise<EnquiryDto> {
  const { data } = await apiClient.patch<ApiEnvelope<EnquiryDto>>(
    `/api/petora/enquiries/${enquiryId}/record-sale`,
    payload
  );
  return data.data;
}
