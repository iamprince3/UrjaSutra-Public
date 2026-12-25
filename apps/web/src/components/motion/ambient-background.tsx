'use client';

import React from 'react';
import { useLocale } from 'next-intl';

export function AmbientEnergyBackground({
  className = '',
  variant = 'default',
}: {
  className?: string;
  variant?: 'default' | 'hero' | 'upload' | 'minimal';
}) {
  const locale = useLocale();

  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
      aria-hidden="true"
    >
      {/* 1. Slow-moving soft mint & pale-blue ambient gradients */}
      <div
        className="absolute -top-32 -left-32 size-[460px] rounded-full bg-gradient-to-br from-[#ddf3e8]/50 to-[#dceafe]/30 blur-3xl"
        style={{
          animation: 'bg-gradient-shift 16s ease-in-out infinite alternate',
        }}
      />
      <div
        className="absolute -top-20 right-0 size-[400px] rounded-full bg-gradient-to-bl from-[#f0faf5]/70 to-[#dceafe]/25 blur-3xl"
        style={{
          animation: 'bg-gradient-shift 20s ease-in-out infinite alternate-reverse',
        }}
      />

      {/* 2. Language-Aware Motifs */}
      {locale === 'mr' ? (
        /* Marathi: Devanagari-inspired geometric energy pattern */
        <svg
          className="absolute top-4 right-8 size-48 opacity-[0.035] text-[var(--green-900)]"
          viewBox="0 0 100 100"
          fill="none"
        >
          <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="50" cy="50" r="30" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
          <polygon points="50,15 80,70 20,70" stroke="currentColor" strokeWidth="1" />
          <polygon points="50,85 80,30 20,30" stroke="currentColor" strokeWidth="1" />
        </svg>
      ) : locale === 'hi' ? (
        /* Hindi: Refined Devanagari symmetry grid */
        <svg
          className="absolute top-4 right-8 size-48 opacity-[0.03] text-[var(--green-900)]"
          viewBox="0 0 100 100"
          fill="none"
        >
          <rect x="15" y="15" width="70" height="70" rx="8" stroke="currentColor" strokeWidth="1.5" />
          <line x1="15" y1="50" x2="85" y2="50" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" />
          <line x1="50" y1="15" x2="50" y2="85" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" />
          <circle cx="50" cy="50" r="20" stroke="currentColor" strokeWidth="1" />
        </svg>
      ) : (
        /* English: Technical electrical engineering schematic line */
        <svg
          className="absolute top-6 right-10 size-56 opacity-[0.04] text-[var(--blue-700)]"
          viewBox="0 0 120 120"
          fill="none"
        >
          <path d="M10 60 H40 L50 30 L60 90 L70 45 L80 60 H110" stroke="currentColor" strokeWidth="2" />
          <circle cx="40" cy="60" r="3" fill="currentColor" />
          <circle cx="80" cy="60" r="3" fill="currentColor" />
        </svg>
      )}

      {/* 3. Subtle circuit traces */}
      {variant === 'hero' && (
        <svg
          className="absolute inset-x-0 bottom-0 h-28 w-full opacity-[0.04] text-[var(--green-800)]"
          viewBox="0 0 800 100"
          preserveAspectRatio="none"
          fill="none"
        >
          <path
            d="M0 50 Q 200 20, 400 50 T 800 50"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeDasharray="6 8"
            className="animate-energy-flow"
          />
          <path
            d="M0 70 Q 250 90, 500 60 T 800 80"
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="4 6"
          />
        </svg>
      )}
    </div>
  );
}
