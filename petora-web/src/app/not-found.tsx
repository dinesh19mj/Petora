"use client";

import React from "react";
import Link from "next/link";
import { Compass, Home, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16 bg-white">
      <div className="max-w-md w-full text-center space-y-6">
        
        {/* Animated Badge */}
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-emerald-50 text-petora-primary shadow-xs">
          <Compass className="w-10 h-10 animate-spin-slow" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-petora-highlight block">
            404 — Page Not Found
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-black text-gray-900 tracking-tight">
            Lost in the Wilderness?
          </h1>
          <p className="text-sm text-gray-500 leading-relaxed">
            The page you are looking for may have been moved, renamed, or is temporarily unavailable. Let&apos;s get you back to discovering healthy pets and plants.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-petora-primary hover:bg-petora-forest-dark text-white font-display font-bold text-sm tracking-wide shadow-md transition-all"
          >
            <Home className="w-4 h-4" />
            <span>Return to Home</span>
          </Link>

          <Link
            href="/explore"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-gray-50 hover:bg-gray-100 text-gray-700 font-display font-bold text-sm border border-gray-200 transition-all"
          >
            <Compass className="w-4 h-4" />
            <span>Explore All Listings</span>
          </Link>
        </div>

      </div>
    </div>
  );
}

