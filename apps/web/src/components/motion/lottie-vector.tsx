'use client';

import React from 'react';

/**
 * 1. UrjaSutra Brand Mark Animation:
 * An electrical geometric hexagon node with rotating energy arcs and glowing core.
 */
export function EnergyBrandMarkAnimation({ size = 56, className = '' }: { size?: number; className?: string }) {
  return (
    <div
      className={`relative inline-flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        {/* Outer Hexagon Circuit */}
        <polygon
          points="50,6 88,28 88,72 50,94 12,72 12,28"
          stroke="var(--green-700)"
          strokeWidth="3.5"
          strokeLinejoin="round"
          className="opacity-80"
        />

        {/* Pulsing Energy Conduits */}
        <path
          d="M50 6 L50 40 M88 72 L58 55 M12 72 L42 55"
          stroke="var(--blue-600)"
          strokeWidth="2.5"
          strokeDasharray="4 4"
          className="animate-energy-flow"
        />

        {/* Central Core Reactor */}
        <circle cx="50" cy="50" r="14" fill="var(--green-700)" className="animate-pulse" />
        <circle cx="50" cy="50" r="8" fill="#ffffff" />
        <path
          d="M48 44 L53 49 L47 50 L52 56"
          stroke="var(--green-900)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

/**
 * 2. Bill Upload & OCR Document Laser Scanning Animation:
 * Professional document page with animated laser scanline and text extraction pulses.
 */
export function DocumentScanAnimation({ size = 120, className = '' }: { size?: number; className?: string }) {
  return (
    <div
      className={`relative inline-flex items-center justify-center overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-muted)] p-4 shadow-sm ${className}`}
      style={{ width: size, height: size * 1.25 }}
      aria-hidden="true"
    >
      {/* Document Graphic */}
      <svg viewBox="0 0 80 100" fill="none" className="w-full h-full">
        {/* Document Body */}
        <rect x="4" y="4" width="72" height="92" rx="4" fill="#ffffff" stroke="var(--border)" strokeWidth="2" />
        {/* Header Lines */}
        <rect x="12" y="14" width="32" height="4" rx="2" fill="var(--green-700)" />
        <rect x="12" y="24" width="56" height="2" rx="1" fill="var(--gray-200)" />
        <rect x="12" y="30" width="48" height="2" rx="1" fill="var(--gray-200)" />
        {/* Grid Line Items */}
        <rect x="12" y="42" width="56" height="1.5" rx="0.75" fill="var(--border)" />
        <rect x="12" y="50" width="30" height="2" rx="1" fill="var(--gray-200)" />
        <rect x="52" y="50" width="16" height="2" rx="1" fill="var(--green-600)" />
        <rect x="12" y="58" width="24" height="2" rx="1" fill="var(--gray-200)" />
        <rect x="52" y="58" width="16" height="2" rx="1" fill="var(--green-600)" />
        {/* Barcode / Stamp */}
        <rect x="12" y="74" width="20" height="8" rx="2" fill="var(--blue-100)" />
        <rect x="44" y="72" width="24" height="10" rx="3" fill="var(--green-100)" />
      </svg>

      {/* Laser Scanning Line */}
      <div
        className="absolute inset-x-2 h-0.5 bg-gradient-to-r from-transparent via-[var(--green-600)] to-transparent shadow-[0_0_8px_#1fa06d]"
        style={{
          animation: 'laser-scan 2.2s ease-in-out infinite alternate',
        }}
      />
    </div>
  );
}

/**
 * 3. Successful Bill Verification Celebration Animation:
 * Smooth SVG stroke draw of checkmark with expanding energy wave.
 */
export function VerificationSuccessAnimation({ size = 72, className = '' }: { size?: number; className?: string }) {
  return (
    <div
      className={`relative inline-flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 80 80" fill="none" className="w-full h-full">
        {/* Expanding Ring */}
        <circle
          cx="40"
          cy="40"
          r="36"
          stroke="var(--green-500)"
          strokeWidth="2"
          className="opacity-40 animate-ping"
          style={{ animationDuration: '3s' }}
        />
        {/* Solid Circle */}
        <circle cx="40" cy="40" r="32" fill="var(--green-100)" stroke="var(--green-700)" strokeWidth="3" />
        {/* Checkmark with stroke-dash draw */}
        <path
          d="M24 40 L35 51 L56 30"
          stroke="var(--green-800)"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="50"
          style={{
            animation: 'celebrate-draw 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards',
          }}
        />
      </svg>
    </div>
  );
}

/**
 * 4. Empty Analytics State Energy Wave:
 * Stylized meter and sine energy waves when no data is loaded.
 */
export function EmptyAnalyticsWaveAnimation({ size = 110, className = '' }: { size?: number; className?: string }) {
  return (
    <div
      className={`relative inline-flex items-center justify-center ${className}`}
      style={{ width: size, height: size * 0.8 }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 120 90" fill="none" className="w-full h-full">
        {/* Meter Gauge Arch */}
        <path
          d="M20 70 A 45 45 0 0 1 100 70"
          stroke="var(--border)"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M20 70 A 45 45 0 0 1 50 28"
          stroke="var(--green-600)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray="4 6"
          className="animate-energy-flow"
        />
        {/* Sine Wave */}
        <path
          d="M10 75 Q 35 60, 60 75 T 110 75"
          stroke="var(--blue-500)"
          strokeWidth="2"
          strokeLinecap="round"
          className="opacity-70 animate-float"
        />
        {/* Center Pivot */}
        <circle cx="60" cy="70" r="6" fill="var(--navy-900)" />
        <line x1="60" y1="70" x2="48" y2="40" stroke="var(--navy-900)" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    </div>
  );
}

/**
 * 5. Savings Discovery Animation:
 * Rupee coin with expanding efficiency sparkles.
 */
export function SavingsDiscoveryAnimation({ size = 64, className = '' }: { size?: number; className?: string }) {
  return (
    <div
      className={`relative inline-flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 80 80" fill="none" className="w-full h-full">
        {/* Sparkle rays */}
        <g className="animate-spin" style={{ animationDuration: '14s', transformOrigin: '40px 40px' }}>
          <circle cx="40" cy="10" r="2.5" fill="var(--green-500)" />
          <circle cx="70" cy="40" r="2.5" fill="var(--green-500)" />
          <circle cx="40" cy="70" r="2.5" fill="var(--green-500)" />
          <circle cx="10" cy="40" r="2.5" fill="var(--green-500)" />
        </g>
        {/* Badge Base */}
        <circle cx="40" cy="40" r="28" fill="var(--green-700)" className="shadow-md" />
        {/* Indian Rupee Symbol */}
        <text
          x="40"
          y="48"
          fontSize="24"
          fontWeight="bold"
          fill="#ffffff"
          textAnchor="middle"
          fontFamily="system-ui, sans-serif"
        >
          ₹
        </text>
      </svg>
    </div>
  );
}

/**
 * 6. Report Generation Document Animation:
 * Analytical report pages compiling into a downloadable package.
 */
export function ReportGenerationAnimation({ size = 80, className = '' }: { size?: number; className?: string }) {
  return (
    <div
      className={`relative inline-flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 80 80" fill="none" className="w-full h-full">
        {/* Back page */}
        <rect x="22" y="10" width="42" height="54" rx="3" fill="var(--gray-200)" />
        {/* Front page */}
        <rect x="14" y="16" width="44" height="56" rx="3" fill="#ffffff" stroke="var(--green-700)" strokeWidth="2" />
        <rect x="20" y="24" width="20" height="4" rx="1.5" fill="var(--green-700)" />
        {/* Mini chart on report */}
        <rect x="20" y="34" width="6" height="18" rx="1" fill="var(--blue-600)" />
        <rect x="28" y="40" width="6" height="12" rx="1" fill="var(--green-600)" />
        <rect x="36" y="30" width="6" height="22" rx="1" fill="var(--amber-500)" />
        <rect x="44" y="44" width="6" height="8" rx="1" fill="var(--rose-500)" />
      </svg>
    </div>
  );
}
