"use client";

import React from "react";

export function TopLeftLeaves() {
  return (
    <div className="absolute -top-6 -left-6 sm:-top-8 sm:-left-8 w-44 sm:w-56 h-44 sm:h-56 pointer-events-none z-0 opacity-90 select-none overflow-hidden">
      <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full transform -rotate-12">
        <defs>
          <linearGradient id="leafGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#75BA15" />
            <stop offset="60%" stopColor="#2E8B57" />
            <stop offset="100%" stopColor="#0E4A28" />
          </linearGradient>
          <linearGradient id="leafGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8ED924" />
            <stop offset="70%" stopColor="#3FA85B" />
            <stop offset="100%" stopColor="#125E35" />
          </linearGradient>
          <filter id="softShadow" x="-10%" y="-10%" width="130%" height="130%">
            <feDropShadow dx="2" dy="6" stdDeviation="4" floodOpacity="0.15" />
          </filter>
        </defs>
        
        {/* Big Main Leaf */}
        <path
          d="M10 10 C50 30 110 70 140 140 C100 135 60 115 30 80 C10 55 5 25 10 10 Z"
          fill="url(#leafGrad1)"
          filter="url(#softShadow)"
        />
        <path d="M10 10 Q70 70 140 140" stroke="#A7E84B" strokeWidth="2.5" strokeLinecap="round" opacity="0.65" />
        <path d="M40 45 Q55 50 75 40" stroke="#A7E84B" strokeWidth="1.5" strokeLinecap="round" opacity="0.45" />
        <path d="M70 75 Q90 85 110 75" stroke="#A7E84B" strokeWidth="1.5" strokeLinecap="round" opacity="0.45" />

        {/* Second Overlapping Leaf */}
        <path
          d="M0 60 C35 75 80 110 95 170 C65 160 40 140 20 115 C5 95 0 75 0 60 Z"
          fill="url(#leafGrad2)"
          filter="url(#softShadow)"
          opacity="0.95"
        />
        <path d="M0 60 Q45 115 95 170" stroke="#B8F55C" strokeWidth="2" strokeLinecap="round" opacity="0.6" />

        {/* Small Fresh Sprout */}
        <path
          d="M50 0 C70 15 100 35 115 65 C95 62 80 50 68 35 C58 20 52 8 50 0 Z"
          fill="#54AC68"
          opacity="0.85"
        />
      </svg>
    </div>
  );
}

export function BottomRightLeaves() {
  return (
    <div className="absolute -bottom-6 -right-6 sm:-bottom-10 sm:-right-10 w-48 sm:w-64 h-48 sm:h-64 pointer-events-none z-10 opacity-95 select-none">
      <svg viewBox="0 0 220 220" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full transform rotate-180">
        <defs>
          <linearGradient id="brLeaf1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#75BA15" />
            <stop offset="60%" stopColor="#2E8B57" />
            <stop offset="100%" stopColor="#0E4A28" />
          </linearGradient>
          <linearGradient id="brLeaf2" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8ED924" />
            <stop offset="70%" stopColor="#3FA85B" />
            <stop offset="100%" stopColor="#125E35" />
          </linearGradient>
        </defs>

        <path
          d="M15 15 C60 40 130 90 160 170 C120 165 75 140 40 100 C15 70 10 35 15 15 Z"
          fill="url(#brLeaf1)"
        />
        <path d="M15 15 Q80 85 160 170" stroke="#B5F456" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
        <path d="M45 50 Q65 55 90 45" stroke="#B5F456" strokeWidth="1.8" strokeLinecap="round" opacity="0.5" />
        <path d="M80 85 Q105 95 130 85" stroke="#B5F456" strokeWidth="1.8" strokeLinecap="round" opacity="0.5" />

        <path
          d="M0 70 C40 85 95 125 110 190 C80 180 50 155 25 125 C8 105 0 85 0 70 Z"
          fill="url(#brLeaf2)"
          opacity="0.95"
        />
        <path d="M0 70 Q55 125 110 190" stroke="#C4FA6B" strokeWidth="2.2" strokeLinecap="round" opacity="0.6" />
      </svg>
    </div>
  );
}

