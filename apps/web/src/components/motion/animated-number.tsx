'use client';

import React, { useEffect, useState, useRef } from 'react';

interface AnimatedNumberProps {
  value: number;
  duration?: number; // ms
  formatter?: (val: number) => string;
  className?: string;
}

export function AnimatedNumber({
  value,
  duration = 800,
  formatter,
  className = '',
}: AnimatedNumberProps) {
  const [displayValue, setDisplayValue] = useState<number>(() => {
    return typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? value
      : 0;
  });

  const prevValueRef = useRef<number>(0);
  const startTimeRef = useRef<number | null>(null);
  const animFrameRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplayValue(value);
      prevValueRef.current = value;
      return;
    }

    const startVal = prevValueRef.current;
    const targetVal = value;
    startTimeRef.current = null;

    if (startVal === targetVal) {
      setDisplayValue(targetVal);
      return;
    }

    // Ease-out cubic: 1 - (1 - t)^3
    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

    const step = (timestamp: number) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const progress = Math.min((timestamp - startTimeRef.current) / duration, 1);
      const easedProgress = easeOutCubic(progress);

      const current = startVal + (targetVal - startVal) * easedProgress;
      setDisplayValue(current);

      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(step);
      } else {
        setDisplayValue(targetVal);
        prevValueRef.current = targetVal;
      }
    };

    animFrameRef.current = requestAnimationFrame(step);

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [value, duration]);

  const formatted = formatter ? formatter(displayValue) : Math.round(displayValue).toLocaleString();

  return <span className={`tabular-nums transition-colors duration-150 ${className}`}>{formatted}</span>;
}

/**
 * Animated Currency helper for consistent INR formatting
 */
export function AnimatedCurrency({
  amount,
  locale = 'mr',
  currency = 'INR',
  className = '',
}: {
  amount: number | null | undefined;
  locale?: string;
  currency?: string;
  className?: string;
}) {
  if (amount == null || isNaN(amount)) {
    return <span className={className}>—</span>;
  }

  const format = (val: number) => {
    try {
      return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
        maximumFractionDigits: 0,
      }).format(Math.round(val));
    } catch {
      return `₹${Math.round(val).toLocaleString()}`;
    }
  };

  return <AnimatedNumber value={amount} formatter={format} className={className} />;
}
