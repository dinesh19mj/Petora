"use client";

import React, { useEffect, use } from "react";
import { useRouter } from "next/navigation";

interface CategorySlugProps {
  params: Promise<{ slug: string }>;
}

export default function CategorySlugPage({ params }: CategorySlugProps) {
  const router = useRouter();
  const { slug } = use(params);

  useEffect(() => {
    const slugUpper = slug.toUpperCase();
    const categoryMap: Record<string, string> = {
      PETS: "PETS",
      DOGS: "PETS",
      CATS: "PETS",
      AQUATICS: "AQUATICS",
      FISH: "AQUATICS",
      BIRDS: "BIRDS",
      PLANTS: "PLANTS",
      SUPPLIES: "FOOD_ACCESSORIES",
      FOOD: "FOOD_ACCESSORIES",
    };

    const targetCategory = categoryMap[slugUpper] || "ALL";
    router.replace(`/explore?category=${targetCategory}`);
  }, [slug, router]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-white">
      <div className="text-center space-y-3">
        <div className="w-10 h-10 border-3 border-petora-primary border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm font-semibold text-gray-500">Redirecting to category listings...</p>
      </div>
    </div>
  );
}

