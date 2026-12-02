import { apiClient } from "./client";
import { ApiResponse } from "./auth";
import { Listing, MainCategoryCode } from "@/types";

export interface CreateListingPayload {
  title: string;
  description?: string;
  categoryId?: number;
  subCategoryId?: number;
  categoryCode: string;
  subcategory?: string;
  price: number;
  unitOfMeasure?: string;
  availableQuantity: number;
  minimumOrderQuantity?: number;
  city: string;
  district?: string;
  state?: string;
  latitude?: number;
  longitude?: number;
  sellerBusinessName?: string;
  images?: string[];
  videoUrl?: string;
  tags?: string[];
  publishAsDraft?: boolean;
}

export interface ListingResponseDto {
  id: number;
  listingUuid: string;
  sellerUserUuid: string;
  sellerBusinessName: string;
  title: string;
  slug: string;
  description: string;
  categoryCode: string;
  subcategory: string;
  price: number;
  unitOfMeasure: string;
  availableQuantity: number;
  minimumOrderQuantity: number;
  city: string;
  district?: string;
  state: string;
  latitude?: number;
  longitude?: number;
  images: string[];
  videoUrl?: string;
  tags: string[];
  isVerifiedSeller: boolean;
  isFeatured: boolean;
  status: string;
  monetizationType?: string;
  publishedAt?: string;
  expiresAt?: string;
  viewsCount: number;
  enquiriesCount: number;
  createdAt: string;
}

export function mapApiListingToUiListing(dto: ListingResponseDto): Listing {
  const categoryNameMap: Record<string, string> = {
    PETS: "Pets & Puppies",
    BIRDS: "Birds & Aviary",
    AQUATICS: "Fish & Aquatics",
    PLANTS: "Ornamental Plants",
    FOOD_ACCESSORIES: "Food & Accessories",
  };

  const allowedCategories: MainCategoryCode[] = [
    "PETS",
    "BIRDS",
    "AQUATICS",
    "PLANTS",
    "FOOD_ACCESSORIES",
  ];
  const resolvedCategory: MainCategoryCode = allowedCategories.includes(
    dto.categoryCode as MainCategoryCode
  )
    ? (dto.categoryCode as MainCategoryCode)
    : "PETS";

  return {
    id: dto.listingUuid || String(dto.id),
    sellerBusinessId: dto.sellerUserUuid,
    sellerBusinessName: dto.sellerBusinessName,
    sellerVerified: dto.isVerifiedSeller ?? true,
    category: resolvedCategory,
    subcategoryName: dto.subcategory || categoryNameMap[resolvedCategory] || resolvedCategory,
    title: dto.title,
    description: dto.description || "",
    price: Number(dto.price) || 0,
    isNegotiable: false,
    availableQuantity: dto.availableQuantity ?? 1,
    unitOfMeasure: dto.unitOfMeasure || "piece",
    isWholesale: (dto.minimumOrderQuantity ?? 1) > 1,
    minimumOrderQuantity: dto.minimumOrderQuantity ?? 1,
    city: dto.city,
    state: dto.state || "",
    images:
      dto.images && dto.images.length > 0
        ? dto.images
        : ["https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=800&q=80"],
    videoUrl: dto.videoUrl || undefined,
    attributes: {},
    status: dto.status === "ACTIVE" ? "PUBLISHED" : "DRAFT",
    isFeatured: dto.isFeatured ?? false,
    createdAt: dto.createdAt || new Date().toISOString(),
    viewsCount: dto.viewsCount ?? 0,
  };
}

export async function createListing(
  payload: CreateListingPayload
): Promise<ApiResponse<ListingResponseDto>> {
  const res = await apiClient.post<ApiResponse<ListingResponseDto>>("/api/petora/listings/create", payload);
  return res.data;
}

export async function fetchListings(params?: {
  category?: string;
  city?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
}): Promise<Listing[]> {
  const res = await apiClient.get<ApiResponse<ListingResponseDto[]>>("/api/petora/listings/list", { params });
  const list = res.data?.data || [];
  return list.map(mapApiListingToUiListing);
}

export async function fetchMyListings(): Promise<Listing[]> {
  const res = await apiClient.get<ApiResponse<ListingResponseDto[]>>("/api/petora/listings/my-listings");
  const list = res.data?.data || [];
  return list.map(mapApiListingToUiListing);
}

export async function fetchMyListingsRaw(): Promise<ListingResponseDto[]> {
  const res = await apiClient.get<ApiResponse<ListingResponseDto[]>>("/api/petora/listings/my-listings");
  return res.data?.data || [];
}

export async function fetchListingById(id: string): Promise<Listing | null> {
  const res = await apiClient.get<ApiResponse<ListingResponseDto>>(`/api/petora/listings/details/${id}`);
  return res.data?.data ? mapApiListingToUiListing(res.data.data) : null;
}

export async function fetchListingRawById(id: string): Promise<ListingResponseDto | null> {
  const res = await apiClient.get<ApiResponse<ListingResponseDto>>(`/api/petora/listings/details/${id}`);
  return res.data?.data || null;
}

export async function deleteListing(id: string): Promise<void> {
  await apiClient.delete(`/api/petora/listings/delete/${id}`);
}
