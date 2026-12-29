import React, { useState } from 'react';
import clsx from 'clsx';

export interface AgingBucketBar {
  label: string;
  amountFormatted: string;
  percentage: number;
  tone?: 'teal' | 'primary' | 'warning' | 'danger';
}

export const HorizontalAgingBars: React.FC<{ buckets: AgingBucketBar[] }> = ({ buckets }) => {
  const barColors = {
    teal: 'bg-teal',
    primary: 'bg-primary-blue',
    warning: 'bg-warning',
    danger: 'bg-danger',
  };

  return (
    <div className="space-y-2.5 tabular-nums">
      {buckets.map((b) => (
        <div
          key={b.label}
          className="group px-2.5 py-1.5 -mx-2.5 rounded-md hover:bg-main-background transition-colors duration-150 cursor-default"
        >
          <div className="flex items-center justify-between text-[13px] leading-[18px] mb-1.5">
            <span className="text-heading font-medium group-hover:text-primary-blue transition-colors">
              {b.label}
            </span>
            <div className="flex items-center gap-3">
              <span className="text-muted group-hover:text-heading text-[12px] font-medium transition-colors">
                {b.percentage}%
              </span>
              <span className="font-semibold text-heading group-hover:text-primary-blue min-w-[92px] text-right transition-colors">
                {b.amountFormatted}
              </span>
            </div>
          </div>
          <div className="h-2 bg-secondary-background rounded-full overflow-hidden border border-border/60">
            <div
              className={clsx(
                'h-full rounded-full transition-all duration-300 group-hover:brightness-110',
                barColors[b.tone ?? 'primary']
              )}
              style={{ width: `${Math.min(Math.max(b.percentage, 3), 100)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};

export interface TrendPoint {
  label: string;
  recovered: number;
  overdue?: number;
}

/**
 * Interactive SVG Financial Area Chart with live hover crosshair & telemetry callout.
 */
export const RecoveryTrajectoryChart: React.FC<{
  points: TrendPoint[];
  primaryLabel?: string;
  secondaryLabel?: string;
  height?: number;
}> = ({
  points,
  primaryLabel = 'Verified Direct Recovery',
  secondaryLabel = 'New Overdue Inflow',
  height = 176,
}) => {
  const safePoints =
    points.length >= 2
      ? points
      : [
          { label: 'Jul', recovered: 64, overdue: 92 },
          { label: 'Aug', recovered: 78, overdue: 88 },
          { label: 'Sep', recovered: 94, overdue: 85 },
          { label: 'Oct', recovered: 108, overdue: 79 },
          { label: 'Nov', recovered: 119, overdue: 74 },
          { label: 'Dec', recovered: 142, overdue: 68 },
        ];

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const maxVal = Math.max(
    ...safePoints.flatMap((p) => [p.recovered, p.overdue ?? 0]),
    1
  );

  const w = 520;
  const h = 160;
  const padX = 24;
  const padTop = 16;
  const padBottom = 28;
  const plotW = w - padX * 2;
  const plotH = h - padTop - padBottom;

  const toCoords = (val: number, idx: number) => {
    const x = padX + (idx / Math.max(safePoints.length - 1, 1)) * plotW;
    const y = padTop + plotH - (val / (maxVal * 1.12)) * plotH;
    return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
  };

  const primaryCoords = safePoints.map((p, idx) => toCoords(p.recovered, idx));
  const primaryPath = primaryCoords
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`)
    .join(' ');
  const areaPath = `${primaryPath} L ${primaryCoords[primaryCoords.length - 1].x} ${
    padTop + plotH
  } L ${primaryCoords[0].x} ${padTop + plotH} Z`;

  const hasSecondary = safePoints.some((p) => typeof p.overdue === 'number');
  const secondaryCoords = hasSecondary
    ? safePoints.map((p, idx) => toCoords(p.overdue ?? 0, idx))
    : [];
  const secondaryPath = secondaryCoords
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`)
    .join(' ');

  const activePoint = hoveredIdx !== null ? safePoints[hoveredIdx] : null;

  return (
    <div className="space-y-2.5 tabular-nums">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-body min-h-[20px]">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5 font-medium text-heading">
            <span className="w-3 h-0.5 bg-primary-blue inline-block rounded-full" />
            {primaryLabel}
          </span>
          {hasSecondary && (
            <span className="inline-flex items-center gap-1.5 text-body">
              <span className="w-3 h-0.5 bg-teal inline-block rounded-full" />
              {secondaryLabel}
            </span>
          )}
        </div>
        {activePoint ? (
          <span className="px-2 py-0.5 rounded bg-primary-navy text-white text-[11px] font-semibold">
            {activePoint.label}: ${activePoint.recovered}k recovered
            {typeof activePoint.overdue === 'number' ? ` • $${activePoint.overdue}k overdue` : ''}
          </span>
        ) : (
          <span className="text-[11px] text-muted font-medium">Hover points to inspect</span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${w} ${h}`}
        style={{ height }}
        className="w-full overflow-visible select-none"
        role="img"
        aria-label="Recovery Trajectory Financial Area Chart"
        onMouseLeave={() => setHoveredIdx(null)}
      >
        {[0, 0.33, 0.66, 1].map((ratio, idx) => {
          const y = Number((padTop + plotH * ratio).toFixed(1));
          return (
            <line
              key={idx}
              x1={padX}
              y1={y}
              x2={w - padX}
              y2={y}
              stroke="#E2E8F0"
              strokeWidth="1"
              strokeDasharray={idx < 3 ? '3 3' : undefined}
            />
          );
        })}

        <path d={areaPath} fill="#EEF0FF" />

        {hoveredIdx !== null && primaryCoords[hoveredIdx] && (
          <line
            x1={primaryCoords[hoveredIdx].x}
            y1={padTop}
            x2={primaryCoords[hoveredIdx].x}
            y2={padTop + plotH}
            stroke="#2563EB"
            strokeWidth="1.25"
            strokeDasharray="2 2"
          />
        )}

        {hasSecondary && (
          <path
            d={secondaryPath}
            fill="none"
            stroke="#0F766E"
            strokeWidth="2"
            strokeDasharray="4 3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        <path
          d={primaryPath}
          fill="none"
          stroke="#2563EB"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {primaryCoords.map((pt, idx) => {
          const isHovered = hoveredIdx === idx;
          const slotW = plotW / Math.max(safePoints.length - 1, 1);
          return (
            <g
              key={safePoints[idx].label}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredIdx(idx)}
            >
              <rect
                x={pt.x - slotW / 2}
                y={padTop}
                width={slotW}
                height={plotH + padBottom}
                fill="transparent"
              />
              {isHovered && (
                <circle cx={pt.x} cy={pt.y} r={9} fill="#2563EB" fillOpacity={0.14} />
              )}
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isHovered ? 5 : idx === primaryCoords.length - 1 ? 4.2 : 3.2}
                fill={isHovered ? '#2563EB' : '#FFFFFF'}
                stroke="#2563EB"
                strokeWidth="2.2"
              />
              <text
                x={pt.x}
                y={h - 6}
                textAnchor="middle"
                fill={isHovered ? '#172B4D' : '#64748B'}
                fontWeight={isHovered ? '700' : '500'}
                fontSize="11"
                fontFamily="Inter, sans-serif"
              >
                {safePoints[idx].label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export interface GroupedBarPoint {
  label: string;
  primary: number;
  secondary?: number;
}

export const GroupedBarChart: React.FC<{
  data: GroupedBarPoint[];
  primaryLabel?: string;
  secondaryLabel?: string;
}> = ({ data, primaryLabel = 'Recovered', secondaryLabel = 'Assigned' }) => {
  const maxVal = Math.max(...data.flatMap((d) => [d.primary, d.secondary ?? 0]), 1);

  return (
    <div className="space-y-unit-3 tabular-nums">
      <div className="flex items-center gap-unit-4 font-caption text-caption text-body">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-primary-blue" />
          {primaryLabel}
        </span>
        {data.some((d) => typeof d.secondary === 'number') && (
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-teal" />
            {secondaryLabel}
          </span>
        )}
      </div>

      <svg viewBox="0 0 360 150" className="w-full h-40" role="img" aria-label="Financial Grouped Bar Chart">
        <line x1="16" y1="20" x2="348" y2="20" stroke="#E2E8F0" strokeDasharray="3 3" />
        <line x1="16" y1="70" x2="348" y2="70" stroke="#E2E8F0" strokeDasharray="3 3" />
        <line x1="16" y1="120" x2="348" y2="120" stroke="#E2E8F0" />

        {data.map((d, idx) => {
          const slotWidth = 320 / Math.max(data.length, 1);
          const xBase = 24 + idx * slotWidth;
          const h1 = Math.max((d.primary / maxVal) * 96, 4);
          const h2 = typeof d.secondary === 'number' ? Math.max((d.secondary / maxVal) * 96, 4) : 0;

          return (
            <g key={d.label} className="hover:opacity-85 transition-opacity">
              <rect x={xBase} y={120 - h1} width={14} height={h1} rx={4} fill="#2563EB" />
              {typeof d.secondary === 'number' && (
                <rect x={xBase + 17} y={120 - h2} width={14} height={h2} rx={4} fill="#0F766E" />
              )}
              <text
                x={xBase + (typeof d.secondary === 'number' ? 15 : 7)}
                y={138}
                textAnchor="middle"
                fill="#475569"
                fontSize="11"
                fontFamily="Inter, sans-serif"
              >
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export interface DonutSlice {
  label: string;
  value: number;
  color: '#2563EB' | '#0F766E' | '#10243A' | '#94A3B8';
}

export const PortfolioDonutChart: React.FC<{
  slices: DonutSlice[];
  centerValue: string;
  centerLabel?: string;
}> = ({ slices, centerValue, centerLabel }) => {
  const total = Math.max(slices.reduce((sum, s) => sum + s.value, 0), 1);
  let cumulative = 0;

  return (
    <div className="flex flex-wrap items-center gap-unit-4 tabular-nums">
      <div className="relative w-28 h-28 flex items-center justify-center shrink-0">
        <svg width="112" height="112" viewBox="0 0 36 36" role="img" aria-label="Portfolio Distribution Donut">
          <circle cx="18" cy="18" r="14" fill="none" stroke="#E2E8F0" strokeWidth="4.5" />
          {slices.map((s) => {
            const pct = (s.value / total) * 88;
            const offset = 22 - cumulative;
            cumulative += pct;
            return (
              <circle
                key={s.label}
                cx="18"
                cy="18"
                r="14"
                fill="none"
                stroke={s.color}
                strokeWidth="4.5"
                strokeDasharray={`${pct} ${88 - pct}`}
                strokeDashoffset={offset}
                className="hover:opacity-80 transition-opacity"
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-2">
          <span className="font-h4 text-[13px] leading-[16px] text-heading font-bold truncate max-w-[78px]">
            {centerValue}
          </span>
          {centerLabel && (
            <span className="font-caption text-[10px] text-body mt-0.5">{centerLabel}</span>
          )}
        </div>
      </div>

      <div className="space-y-1.5 flex-1 min-w-[140px]">
        {slices.map((s) => {
          const pct = Math.round((s.value / total) * 100);
          return (
            <div
              key={s.label}
              className="flex items-center justify-between font-caption text-caption px-2 py-1 -mx-2 rounded hover:bg-main-background transition-colors"
            >
              <span className="inline-flex items-center gap-1.5 text-body">
                <span
                  className="w-2.5 h-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: s.color }}
                />
                <span>{s.label}</span>
              </span>
              <span className="font-semibold text-heading">
                {s.value.toLocaleString()} ({pct}%)
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
