import React from 'react';
import clsx from 'clsx';

export interface CollectaLogoProps {
  variant?: 'light' | 'inverse';
  size?: 24 | 32 | 40 | 44 | 48 | 56;
  iconOnly?: boolean;
  subtitle?: string;
  className?: string;
}

/**
 * Collecta ERP Geometric Brand Mark & Wordmark
 * Ledger planes + workflow bridge (#2563EB) + upward recovery vector (#0F766E).
 * Strictly avoids dollar signs, coins, columns, or gradients.
 */
export const CollectaLogo: React.FC<CollectaLogoProps> = ({
  variant = 'light',
  size = 32,
  iconOnly = false,
  subtitle,
  className,
}) => {
  const isInverse = variant === 'inverse';

  return (
    <div className={clsx('inline-flex items-center gap-unit-3 select-none', className)}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Collecta ERP Logo Mark"
        className="shrink-0"
      >
        <rect width="32" height="32" rx="8" fill={isInverse ? '#1E3148' : '#10243A'} />
        <rect x="7" y="9" width="10" height="3.5" rx="1.75" fill="#FFFFFF" />
        <rect x="7" y="14.5" width="7" height="3.5" rx="1.75" fill="#94A3B8" />
        <path
          d="M12.5 22.5H19.5C22.2614 22.5 24.5 20.2614 24.5 17.5V11.5"
          stroke={isInverse ? '#618BFF' : '#2563EB'}
          strokeWidth="2.75"
          strokeLinecap="round"
        />
        <path
          d="M21.5 13.5L24.5 10.5L27.5 13.5"
          stroke={isInverse ? '#64BAB0' : '#0F766E'}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="9.5" cy="22.5" r="2.25" fill={isInverse ? '#64BAB0' : '#0F766E'} />
      </svg>

      {!iconOnly && (
        <div className="min-w-0">
          <div className="flex items-baseline gap-unit-2 leading-none">
            <span
              className={clsx(
                'font-h3 text-h3 font-bold tracking-tight',
                isInverse ? 'text-on-primary' : 'text-primary-navy'
              )}
            >
              Collecta
            </span>
            <span
              className={clsx(
                'font-label text-label font-semibold tracking-wider uppercase',
                isInverse ? 'text-on-primary/80' : 'text-primary-blue'
              )}
            >
              ERP
            </span>
          </div>
          {subtitle && (
            <p
              className={clsx(
                'font-caption text-caption mt-0.5 truncate',
                isInverse ? 'text-on-primary/70' : 'text-body'
              )}
            >
              {subtitle}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
