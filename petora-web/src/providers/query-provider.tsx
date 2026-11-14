"use client";

import React, { useState, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";

export default function QueryProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // In development, automatically unregister any stale service workers on localhost (e.g. from Athlon or prior sessions)
    if (typeof window !== "undefined" && "serviceWorker" in navigator && process.env.NODE_ENV === "development") {
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        for (const registration of registrations) {
          registration.unregister();
        }
      });
    }
  }, []);

  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "#145A37",
            color: "#FFFFFF",
            borderRadius: "0.75rem",
            padding: "12px 16px",
            fontSize: "14px",
            fontWeight: "500",
          },
          success: {
            iconTheme: {
              primary: "#58A85B",
              secondary: "#FFFFFF",
            },
          },
          error: {
            style: {
              background: "#991B1B",
            },
          },
        }}
      />
    </QueryClientProvider>
  );
}

