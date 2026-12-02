"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldAlert, ArrowRight } from "lucide-react";
import { useAuthStore } from "@/stores/authStore";
import { AdminDashboardView } from "@/components/admin/AdminDashboardView";

export default function AdminDashboardPage() {
  const { user } = useAuthStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-[#F6F8F3] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#0C4E33]/20 border-t-[#0C4E33] rounded-full animate-spin" />
      </div>
    );
  }

  if (!user || user.role !== "PLATFORM_ADMIN") {
    return (
      <div className="min-h-screen bg-[#F6F8F3] px-4 py-16 flex items-center justify-center">
        <div className="max-w-sm w-full bg-white rounded-[28px] border border-[#DCE8D8] p-7 text-center space-y-4 shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h1 className="font-display text-lg font-black text-[#062B1A]">
              Admin Access Required
            </h1>
            <p className="text-xs text-gray-500 leading-relaxed">
              This console is restricted to Petora Platform Administrators.
            </p>
          </div>
          <Link
            href={user ? "/account/profile" : "/auth/login"}
            className="w-full py-3 rounded-2xl bg-[#062B1A] text-[#B5F456] font-display font-black text-xs flex items-center justify-center gap-1.5"
          >
            <span>{user ? "Back to Profile" : "Sign In"}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return <AdminDashboardView />;
}
