import React, { useEffect, useRef } from 'react';
import clsx from 'clsx';

export interface HeroVectorCanvasProps {
  className?: string;
  /** Normalized or pixel cursor coordinates passed from parent hero section */
  pointerX?: number | null;
  pointerY?: number | null;
}

/**
 * High-DPI 60fps interactive architectural vector field canvas.
 * Renders precision financial micro-vectors that respond smoothly to cursor
 * proximity with zero-gravity spring physics and subtle autonomous settlement waves.
 * Automatically pauses when scrolled out of view and honors prefers-reduced-motion.
 */
export const HeroVectorCanvas: React.FC<HeroVectorCanvasProps> = ({
  className,
  pointerX = null,
  pointerY = null,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef<{ x: number | null; y: number | null }>({
    x: pointerX,
    y: pointerY,
  });

  useEffect(() => {
    pointerRef.current = { x: pointerX, y: pointerY };
  }, [pointerX, pointerY]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId: number | null = null;
    let inViewport = true;

    // Smoothed cursor state for weightless zero-gravity feel
    let smoothX = -9999;
    let smoothY = -9999;
    let cursorStrength = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      const spacing = width < 640 ? 44 : 38;
      const cols = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;
      const offsetX = (width - (cols - 1) * spacing) * 0.5;
      const offsetY = (height - (rows - 1) * spacing) * 0.5;

      const targetX = pointerRef.current.x;
      const targetY = pointerRef.current.y;

      if (targetX !== null && targetY !== null) {
        if (smoothX < -1000) {
          smoothX = targetX;
          smoothY = targetY;
        } else {
          smoothX += (targetX - smoothX) * 0.11;
          smoothY += (targetY - smoothY) * 0.11;
        }
        cursorStrength += (1 - cursorStrength) * 0.09;
      } else {
        cursorStrength += (0 - cursorStrength) * 0.05;
      }

      const t = reducedMotion ? 0 : now * 0.0012;
      const influenceRadius = 250;
      const influenceRadiusSq = influenceRadius * influenceRadius;

      ctx.lineCap = 'round';

      for (let r = 0; r < rows; r++) {
        const py = offsetY + r * spacing;
        for (let c = 0; c < cols; c++) {
          const px = offsetX + c * spacing;

          // Subtle autonomous harmonic flow wave toward right-hand treasury stage
          const wavePhase = px * 0.0065 + py * 0.0055 - t * 1.45;
          const wavePulse = (Math.sin(wavePhase) + 1) * 0.5; // 0..1
          let angle = Math.sin(px * 0.004 + t * 0.7) * 0.38 - 0.22;
          let length = 4.5 + wavePulse * 2.4;
          let alpha = 0.17 + wavePulse * 0.11;
          let useBrandAccent = 0;
          let isTealNode = (r + c) % 3 === 0;

          if (cursorStrength > 0.01) {
            const dx = px - smoothX;
            const dy = py - smoothY;
            const distSq = dx * dx + dy * dy;

            if (distSq < influenceRadiusSq) {
              const dist = Math.sqrt(distSq);
              const proximity = Math.pow(1 - dist / influenceRadius, 1.85) * cursorStrength;

              // Swirl / flow vector alignment around cursor
              const radialAngle = Math.atan2(dy, dx) + 0.52;
              const diff = Math.atan2(
                Math.sin(radialAngle - angle),
                Math.cos(radialAngle - angle)
              );
              angle += diff * proximity * 0.92;
              length += proximity * 8.5;
              alpha = Math.min(0.82, alpha + proximity * 0.56);
              useBrandAccent = proximity;
            }
          }

          const halfLen = length * 0.5;
          const cos = Math.cos(angle) * halfLen;
          const sin = Math.sin(angle) * halfLen;

          ctx.beginPath();
          ctx.moveTo(px - cos, py - sin);
          ctx.lineTo(px + cos, py + sin);

          if (useBrandAccent > 0.14) {
            ctx.lineWidth = 1.35 + useBrandAccent * 0.75;
            if (isTealNode) {
              // #0F766E Recovery Teal
              ctx.strokeStyle = `rgba(15, 118, 110, ${alpha.toFixed(3)})`;
            } else {
              // #2563EB Collecta Primary Blue
              ctx.strokeStyle = `rgba(37, 99, 235, ${alpha.toFixed(3)})`;
            }
          } else if (wavePulse > 0.92 && (r * 7 + c * 11) % 5 === 0) {
            ctx.lineWidth = 1.35;
            ctx.strokeStyle = isTealNode
              ? `rgba(15, 118, 110, ${(alpha + 0.12).toFixed(3)})`
              : `rgba(37, 99, 235, ${(alpha + 0.12).toFixed(3)})`;
          } else {
            ctx.lineWidth = 1.15;
            // Precision architectural slate (#94A3B8)
            ctx.strokeStyle = `rgba(148, 163, 184, ${alpha.toFixed(3)})`;
          }

          ctx.stroke();
        }
      }

      if (!reducedMotion && inViewport) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    resize();
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    if (resizeObserver && canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    } else {
      window.addEventListener('resize', resize);
    }

    const visibilityObserver =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const visible = Boolean(entries[0]?.isIntersecting);
              inViewport = visible;
              if (visible && !reducedMotion && rafId === null) {
                rafId = window.requestAnimationFrame(drawFrame);
              } else if (!visible && rafId !== null) {
                window.cancelAnimationFrame(rafId);
                rafId = null;
              }
            },
            { threshold: 0.02 }
          )
        : null;

    if (visibilityObserver) {
      visibilityObserver.observe(canvas);
    }

    if (reducedMotion) {
      drawFrame(0);
    } else {
      rafId = window.requestAnimationFrame(drawFrame);
    }

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      visibilityObserver?.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={clsx('pointer-events-none select-none', className)}
    />
  );
};
