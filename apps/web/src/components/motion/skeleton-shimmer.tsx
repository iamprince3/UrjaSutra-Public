'use client';

import React from 'react';

export function ShimmerBox({
  className = '',
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={`animate-shimmer rounded-[var(--radius-sm)] ${className}`}
      style={style}
      aria-hidden="true"
    />
  );
}

export function SkeletonKPICard() {
  return (
    <div className="surface p-5 border-l-4 border-l-[var(--border)] shadow-xs space-y-3">
      <ShimmerBox className="h-3 w-28" />
      <div className="flex items-baseline justify-between pt-1">
        <ShimmerBox className="h-8 w-36" />
        <ShimmerBox className="h-5 w-14 rounded-full" />
      </div>
      <ShimmerBox className="h-3 w-44" />
    </div>
  );
}

export function SkeletonChart({ height = 260 }: { height?: number }) {
  return (
    <div className="surface p-6 space-y-4">
      <div className="flex justify-between items-center">
        <div className="space-y-1.5">
          <ShimmerBox className="h-5 w-48" />
          <ShimmerBox className="h-3 w-72" />
        </div>
        <ShimmerBox className="h-8 w-24" />
      </div>

      {/* Simulated chart bars/lines */}
      <div
        className="w-full flex items-end justify-between gap-3 pt-6 border-b border-[var(--border)]"
        style={{ height }}
      >
        {[45, 65, 80, 55, 90, 75, 60].map((h, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-2">
            <ShimmerBox
              className="w-full rounded-t"
              style={{ height: `${h}%` }}
            />
            <ShimmerBox className="h-2.5 w-8" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function SkeletonTable({ rows = 5, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div className="surface p-5 space-y-4">
      <div className="flex justify-between items-center pb-2 border-b border-[var(--border)]">
        <ShimmerBox className="h-5 w-40" />
        <ShimmerBox className="h-8 w-28" />
      </div>
      <div className="space-y-3">
        {/* Header */}
        <div className="grid grid-cols-4 gap-4 py-2 border-b border-[var(--border)]">
          {Array.from({ length: cols }).map((_, i) => (
            <ShimmerBox key={i} className="h-3 w-20" />
          ))}
        </div>
        {/* Rows */}
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="grid grid-cols-4 gap-4 py-2.5 border-b border-[var(--border)]/50">
            {Array.from({ length: cols }).map((_, c) => (
              <ShimmerBox key={c} className="h-4 w-24" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function SkeletonOCRStage() {
  return (
    <div className="surface p-6 space-y-6">
      <div className="flex items-center gap-3">
        <ShimmerBox className="size-10 rounded-full" />
        <div className="space-y-1.5 flex-1">
          <ShimmerBox className="h-4 w-48" />
          <ShimmerBox className="h-3 w-64" />
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <ShimmerBox className="h-20" />
        <ShimmerBox className="h-20" />
        <ShimmerBox className="h-20" />
        <ShimmerBox className="h-20" />
      </div>
    </div>
  );
}

export function SkeletonChatMessage() {
  return (
    <div className="flex gap-3 p-4 rounded-[var(--radius-md)] bg-[var(--surface-muted)]">
      <ShimmerBox className="size-8 rounded-full shrink-0" />
      <div className="space-y-2 flex-1">
        <ShimmerBox className="h-4 w-3/4" />
        <ShimmerBox className="h-4 w-1/2" />
        <ShimmerBox className="h-4 w-5/6" />
      </div>
    </div>
  );
}
