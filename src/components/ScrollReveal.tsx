import React, { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';

export type RevealDirection = 'up' | 'left' | 'right' | 'scale' | 'none';

export interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  direction?: RevealDirection;
  threshold?: number;
  once?: boolean;
}

/**
 * High-performance 60fps IntersectionObserver scroll-reveal wrapper.
 * Automatically respects prefers-reduced-motion.
 */
export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  className,
  delayMs = 0,
  direction = 'up',
  threshold = 0.12,
  once = true,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') {
      setVisible(true);
      return;
    }

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            if (once) observer.unobserve(entry.target);
          } else if (!once) {
            setVisible(false);
          }
        });
      },
      { threshold, rootMargin: '0px 0px -36px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [once, threshold]);

  const hiddenTransform: Record<RevealDirection, string> = {
    up: 'opacity-0 translate-y-6',
    left: 'opacity-0 -translate-x-6',
    right: 'opacity-0 translate-x-6',
    scale: 'opacity-0 scale-[0.97] translate-y-3',
    none: 'opacity-0',
  };

  return (
    <div
      ref={ref}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={clsx(
        'transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-[transform,opacity]',
        visible
          ? 'opacity-100 translate-y-0 translate-x-0 scale-100'
          : hiddenTransform[direction],
        className
      )}
    >
      {children}
    </div>
  );
};

export interface AnimatedCounterProps {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  durationMs?: number;
  className?: string;
}

/**
 * Smoothly animates financial & KPI numerals into view on scroll using tabular-nums.
 */
export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  prefix = '',
  suffix = '',
  decimals = 0,
  durationMs = 950,
  className,
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(value);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      setDisplay(value);
      return;
    }

    const el = ref.current;
    if (!el) return;

    const runAnimation = () => {
      const startTime = performance.now();
      const startVal = 0;

      const tick = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / durationMs, 1);
        // Ease-out quartic curve
        const eased = 1 - Math.pow(1 - progress, 4);
        setDisplay(startVal + (value - startVal) * eased);
        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          setDisplay(value);
        }
      };

      requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !hasAnimatedRef.current) {
          hasAnimatedRef.current = true;
          runAnimation();
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [value, durationMs]);

  useEffect(() => {
    if (hasAnimatedRef.current) {
      setDisplay(value);
    }
  }, [value]);

  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(display);

  return (
    <span ref={ref} className={clsx('tabular-nums', className)}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};
