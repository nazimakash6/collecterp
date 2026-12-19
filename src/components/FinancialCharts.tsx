import React from 'react';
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
    <div className="space-y-unit-3 tabular-nums">
      {buckets.map((b) => (
        <div key={b.label}>
          <div className="flex items-center justify-between font-small text-small mb-1">
            <span className="text-heading font-medium">{b.label}</span>
            <div className="flex items-center gap-unit-3">
              <span className="text-body">{b.percentage}%</span>
              <span className="font-semibold text-heading min-w-[90px] text-right">
                {b.amountFormatted}
              </span>
            </div>
          </div>
          <div className="h-2.5 bg-secondary-background rounded-full overflow-hidden">
            <div
              className={clsx('h-full rounded-full transition-all duration-surface-enter', barColors[b.tone ?? 'primary'])}
              style={{ width: `${Math.min(Math.max(b.percentage, 2), 100)}%` }}
            />
          </div>
        </div>
      ))}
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
            <g key={d.label}>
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
            const pct = (s.value / total) * 88; // circumference of r=14 is ~87.96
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
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
          <span className="font-h4 text-h4 text-heading font-bold">{centerValue}</span>
          {centerLabel && <span className="font-caption text-[10px] text-body">{centerLabel}</span>}
        </div>
      </div>

      <div className="space-y-1.5 flex-1 min-w-[140px]">
        {slices.map((s) => {
          const pct = Math.round((s.value / total) * 100);
          return (
            <div key={s.label} className="flex items-center justify-between font-caption text-caption">
              <span className="inline-flex items-center gap-1.5 text-body">
                <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: s.color }} />
                <span>{s.label}</span>
              </span>
              <span className="font-semibold text-heading">
                {s.value} ({pct}%)
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
