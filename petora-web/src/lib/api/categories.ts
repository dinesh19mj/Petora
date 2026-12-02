import { apiClient } from "./client";
import { ApiResponse } from "./auth";
import { CATEGORIES } from "@/lib/mockData";

export interface DynamicSubCategory {
  id: number;
  subCategoryUuid?: string;
  categoryId?: number;
  categoryCode: string;
  sellerUserUuid?: string | null;
  custom?: boolean;
  name: string;
  slug: string;
  displayOrder?: number;
}

export interface DynamicCategory {
  id: number;
  categoryUuid?: string;
  code: string;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  accentColor?: string;
  defaultUnit?: string;
  displayOrder?: number;
  subcategories: DynamicSubCategory[];
}

export function getFallbackCategories(): DynamicCategory[] {
  const defaultUnits: Record<string, string> = {
    PETS: "puppy",
    BIRDS: "pair",
    AQUATICS: "piece",
    PLANTS: "pot",
    FOOD_ACCESSORIES: "pack",
  };

  return CATEGORIES.map((cat, idx) => ({
    id: idx + 1,
    code: cat.code,
    name: cat.name,
    slug: cat.slug,
    description: cat.description,
    imageUrl: cat.imageUrl,
    accentColor: cat.accentColor,
    defaultUnit: defaultUnits[cat.code] || "piece",
    displayOrder: idx + 1,
    subcategories: cat.subcategories.map((sub, subIdx) => ({
      id: (idx + 1) * 100 + subIdx + 1,
      categoryId: idx + 1,
      categoryCode: cat.code,
      name: sub.name,
      slug: sub.slug,
      displayOrder: subIdx + 1,
    })),
  }));
}

export async function fetchCategories(): Promise<DynamicCategory[]> {
  try {
    const res = await apiClient.get<ApiResponse<DynamicCategory[]>>("/api/petora/categories/list");
    const list = res.data?.data;
    if (Array.isArray(list) && list.length > 0) {
      return list;
    }
    return getFallbackCategories();
  } catch {
    return getFallbackCategories();
  }
}

export async function fetchSubCategories(categoryCode: string): Promise<DynamicSubCategory[]> {
  const res = await apiClient.get<ApiResponse<DynamicSubCategory[]>>(
    `/api/petora/categories/${encodeURIComponent(categoryCode)}/subcategories`
  );
  return res.data?.data || [];
}

export async function createSellerSubCategory(
  categoryId: number,
  name: string
): Promise<DynamicSubCategory> {
  const res = await apiClient.post<ApiResponse<DynamicSubCategory>>(
    `/api/petora/categories/${categoryId}/subcategories/create`,
    { name: name.trim() }
  );
  if (!res.data?.data) {
    throw new Error(res.data?.message || "Failed to add subcategory");
  }
  return res.data.data;
}
