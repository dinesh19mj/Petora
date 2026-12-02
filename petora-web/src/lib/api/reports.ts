import { apiClient } from "@/lib/api/client";

export type ReportTargetType = "SELLER" | "USER" | "LISTING";
export type ReportCategory =
  | "SCAM_ADVANCE_PAYMENT"
  | "FAKE_LISTING"
  | "ANIMAL_WELFARE"
  | "HARASSMENT_SPAM"
  | "IMPERSONATION"
  | "OTHER";

export interface FraudReportDto {
  id: number;
  reportCode: string;
  targetType: ReportTargetType;
  targetIdentifier: string;
  targetPhone: string | null;
  listingReference: string | null;
  category: ReportCategory;
  description: string;
  evidenceImage: string | null;
  status: "OPEN" | "UNDER_REVIEW" | "BLOCKED_ACTION_TAKEN" | "DISMISSED";
  adminNotes: string | null;
  reviewedAt: string | null;
  createdAt: string;
}

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

export async function submitFraudReport(payload: {
  targetType: ReportTargetType;
  targetIdentifier: string;
  targetPhone?: string;
  listingReference?: string;
  category: ReportCategory;
  description: string;
  evidenceImage?: string;
  reporterName?: string;
}): Promise<FraudReportDto> {
  const { data } = await apiClient.post<ApiEnvelope<FraudReportDto>>(
    "/api/petora/reports/submit",
    payload
  );
  return data.data;
}

export async function fetchMyFraudReports(): Promise<FraudReportDto[]> {
  const { data } = await apiClient.get<ApiEnvelope<FraudReportDto[]>>(
    "/api/petora/reports/my-reports"
  );
  return data.data || [];
}

export async function fetchAdminFraudReports(): Promise<FraudReportDto[]> {
  const { data } = await apiClient.get<ApiEnvelope<FraudReportDto[]>>(
    "/api/petora/reports/admin/list"
  );
  return data.data || [];
}

export async function updateAdminFraudReportStatus(
  id: number,
  status: "OPEN" | "UNDER_REVIEW" | "BLOCKED_ACTION_TAKEN" | "DISMISSED",
  adminNotes?: string
): Promise<FraudReportDto> {
  const { data } = await apiClient.patch<ApiEnvelope<FraudReportDto>>(
    `/api/petora/reports/admin/${id}/status`,
    { status, adminNotes }
  );
  return data.data;
}
