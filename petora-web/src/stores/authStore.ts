import { create } from "zustand";
import { persist } from "zustand/middleware";
import { User, BusinessProfile } from "@/types";

interface AuthState {
  user: User | null;
  activeBusiness: BusinessProfile | null;
  userBusinesses: BusinessProfile[];
  token: string | null;
  currentPortal: "CUSTOMER" | "SELLER" | "ADMIN";
  
  // Actions
  setAuth: (user: User, token: string, businesses?: BusinessProfile[]) => void;
  updateUserAvatar: (avatarUrl: string | undefined) => void;
  setActiveBusiness: (business: BusinessProfile | null) => void;
  switchPortal: (portal: "CUSTOMER" | "SELLER" | "ADMIN") => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      activeBusiness: null,
      userBusinesses: [],
      token: null,
      currentPortal: "CUSTOMER",

      setAuth: (user, token, businesses = []) => {
        if (typeof window !== "undefined") {
          localStorage.setItem("petora_access_token", token);
        }
        set({
          user,
          token,
          userBusinesses: businesses,
          activeBusiness: businesses.length > 0 ? businesses[0] : null,
          currentPortal:
            user.role === "PLATFORM_ADMIN"
              ? "ADMIN"
              : businesses.length > 0
              ? "SELLER"
              : "CUSTOMER",
        });
      },

      updateUserAvatar: (avatarUrl) =>
        set((state) => ({
          user: state.user ? { ...state.user, avatarUrl } : null,
        })),

      setActiveBusiness: (business) => {
        if (typeof window !== "undefined" && business) {
          localStorage.setItem("petora_active_business_id", business.id);
        }
        set({ activeBusiness: business });
      },

      switchPortal: (portal) => set({ currentPortal: portal }),

      logout: () => {
        if (typeof window !== "undefined") {
          localStorage.removeItem("petora_access_token");
          localStorage.removeItem("petora_refresh_token");
          localStorage.removeItem("petora_active_business_id");
        }
        set({
          user: null,
          activeBusiness: null,
          userBusinesses: [],
          token: null,
          currentPortal: "CUSTOMER",
        });
      },
    }),
    {
      name: "petora-auth-storage",
    }
  )
);

