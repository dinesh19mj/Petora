import axios from "axios";
import { apiClient } from "./client";

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface RegisterPayload {
  fullName: string;
  phone: string;
  password: string;
  accountType: "BUYER" | "SELLER";
  roles: string[];
  businessName?: string;
}

export interface LoginPayload {
  phone: string;
  password: string;
}

export interface LoginResponseData {
  accessToken: string;
  refreshToken: string;
  userId: number;
  userUuid: string;
  role: string;
  platformRoles: string[];
  fullName?: string;
  email?: string;
  phone?: string;
  businessName?: string;
}

export async function registerAccount(
  payload: RegisterPayload
): Promise<ApiResponse<LoginResponseData>> {
  const response = await apiClient.post<ApiResponse<LoginResponseData>>(
    "/api/auth/register",
    payload
  );
  return response.data;
}

export async function loginAccount(
  payload: LoginPayload
): Promise<ApiResponse<LoginResponseData>> {
  const response = await apiClient.post<ApiResponse<LoginResponseData>>(
    "/api/auth/login",
    payload
  );
  return response.data;
}

export async function upgradeToSeller(
  businessName: string
): Promise<ApiResponse<LoginResponseData>> {
  const response = await apiClient.post<ApiResponse<LoginResponseData>>(
    "/api/auth/upgrade-seller",
    { businessName }
  );
  return response.data;
}

export function extractApiErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again."
): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string } | undefined;
    if (data?.message) {
      return data.message;
    }
    if (error.code === "ERR_NETWORK" || !error.response) {
      return "Unable to reach the Petora Auth server (http://localhost:7071). Please ensure AUTHSERVICE is running.";
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}
