import React, { useState } from 'react';
import clsx from 'clsx';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Inbox,
  Info,
} from 'lucide-react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  selected?: boolean;
  noPadding?: boolean;
  interactive?: boolean;
}

export const Card: React.FC<CardProps> = ({
  selected = false,
  noPadding = false,
  interactive = true,
  className,
  children,
  ...rest
}) => (
  <div
    className={clsx(
      'rounded-card surface-hairline transition-all duration-200',
      selected
        ? 'border-2 border-primary-blue bg-primary-tint/25'
        : 'border border-border bg-card-background hover:border-[#CBD5E1]',
      interactive && 'hover:shadow-[0_10px_24px_-8px_rgba(16,36,58,0.08)]',
      !noPadding && 'p-card-pad',
      className
    )}
    {...rest}
  >
    {children}
  </div>
);

export type SemanticTone =
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'primary'
  | 'teal'
  | 'neutral';

const BADGE_STYLES: Record<
  SemanticTone,
  { pill: string; dot: string; text: string; bar: string }
> = {
  success: {
    pill: 'bg-success-tint text-success-text border border-success/20',
    dot: 'bg-success',
    text: 'text-success-text',
    bar: 'bg-success',
  },
  warning: {
    pill: 'bg-warning-tint text-warning-text border border-warning/20',
    dot: 'bg-warning',
    text: 'text-warning-text',
    bar: 'bg-warning',
  },
  danger: {
    pill: 'bg-danger-tint text-danger-text border border-danger/20',
    dot: 'bg-danger',
    text: 'text-danger-text',
    bar: 'bg-danger',
  },
  info: {
    pill: 'bg-info-tint text-info-text border border-info/20',
    dot: 'bg-info',
    text: 'text-info-text',
    bar: 'bg-info',
  },
  primary: {
    pill: 'bg-primary-tint text-primary-text border border-primary-blue/20',
    dot: 'bg-primary-blue',
    text: 'text-primary-blue',
    bar: 'bg-primary-blue',
  },
  teal: {
    pill: 'bg-teal-tint text-teal-text border border-teal/20',
    dot: 'bg-teal',
    text: 'text-teal',
    bar: 'bg-teal',
  },
  neutral: {
    pill: 'bg-secondary-background border border-border text-heading',
    dot: 'bg-muted',
    text: 'text-body',
    bar: 'bg-muted',
  },
};

export interface StatusBadgeProps {
  tone?: SemanticTone;
  dot?: boolean;
  children: React.ReactNode;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  tone = 'neutral',
  dot = false,
  children,
  className,
}) => {
  const style = BADGE_STYLES[tone];
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11.5px] leading-[16px] font-semibold whitespace-nowrap',
        style.pill,
        className
      )}
    >
      {dot && (
        <span className={clsx('w-1.5 h-1.5 rounded-full shrink-0', style.dot)} aria-hidden="true" />
      )}
      {children}
    </span>
  );
};

export interface KpiCardProps {
  label: string;
  value: string | number;
  delta?: string;
  deltaTone?: SemanticTone;
  subtitle?: string;
  icon?: React.ReactNode;
}

export const KpiCard: React.FC<KpiCardProps> = ({
  label,
  value,
  delta,
  deltaTone = 'teal',
  subtitle,
  icon,
}) => {
  const toneStyle = BADGE_STYLES[deltaTone];
  return (
    <div className="group relative overflow-hidden rounded-card border border-border bg-card-background surface-hairline px-5 py-4 flex flex-col justify-between gap-2.5 hover:-translate-y-0.5 hover:border-primary-blue/35 hover:shadow-[0_12px_24px_-8px_rgba(16,36,58,0.09)] transition-all duration-200">
      <span
        className={clsx(
          'absolute top-0 left-0 right-0 h-[2.5px] opacity-80 group-hover:opacity-100 transition-opacity',
          toneStyle.bar
        )}
        aria-hidden="true"
      />
      <div className="flex items-center justify-between gap-2 pt-0.5">
        <span className="text-[12.5px] leading-[18px] font-medium text-body group-hover:text-heading transition-colors truncate">
          {label}
        </span>
        {icon && (
          <span
            className="w-7 h-7 rounded-md bg-main-background border border-border/80 text-heading/75 group-hover:bg-primary-tint group-hover:border-primary-blue/25 group-hover:text-primary-blue inline-flex items-center justify-center shrink-0 transition-colors [&>svg]:w-3.5 [&>svg]:h-3.5"
            aria-hidden="true"
          >
            {icon}
          </span>
        )}
      </div>

      <div>
        <p className="font-h2 text-[25px] leading-[32px] font-extrabold text-heading tabular-nums tracking-[-0.025em]">
          {value}
        </p>

        {(delta || subtitle) && (
          <div className="mt-2 pt-2 border-t border-border/70 flex items-center justify-between gap-2 text-[12px] leading-[16px]">
            {delta ? (
              <span
                className={clsx(
                  'inline-flex items-center gap-1.5 font-semibold truncate',
                  toneStyle.text
                )}
              >
                <span
                  className={clsx('w-1.5 h-1.5 rounded-full shrink-0', toneStyle.dot)}
                  aria-hidden="true"
                />
                <span className="truncate">{delta}</span>
              </span>
            ) : (
              <span />
            )}
            {subtitle && <span className="text-body tabular-nums truncate">{subtitle}</span>}
          </div>
        )}
      </div>
    </div>
  );
};

export interface AlertBannerProps {
  tone?: 'success' | 'warning' | 'danger' | 'info';
  title?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export const AlertBanner: React.FC<AlertBannerProps> = ({
  tone = 'info',
  title,
  children,
  action,
  className,
}) => {
  const toneMap = {
    success: {
      box: 'bg-success-tint border-success/25 text-success-text',
      icon: <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.75} />,
    },
    warning: {
      box: 'bg-warning-tint border-warning/25 text-warning-text',
      icon: <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.75} />,
    },
    danger: {
      box: 'bg-danger-tint border-danger/25 text-danger-text',
      icon: <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.75} />,
    },
    info: {
      box: 'bg-info-tint border-info/25 text-info-text',
      icon: <Info className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.75} />,
    },
  }[tone];

  return (
    <div
      role="status"
      className={clsx(
        'px-4 py-3 rounded border flex items-start justify-between gap-3',
        toneMap.box,
        className
      )}
    >
      <div className="flex items-start gap-2.5">
        {toneMap.icon}
        <div className="font-small text-small">
          {title && <p className="font-semibold mb-0.5">{title}</p>}
          <div>{children}</div>
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
};

export interface AccordionItem {
  id: string;
  title: string;
  content: React.ReactNode;
}

export const Accordion: React.FC<{ items: AccordionItem[]; defaultOpenId?: string }> = ({
  items,
  defaultOpenId,
}) => {
  const [openId, setOpenId] = useState<string | null>(defaultOpenId ?? items[0]?.id ?? null);

  return (
    <div className="border border-border rounded-card bg-card-background surface-hairline divide-y divide-border overflow-hidden">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenId(isOpen ? null : item.id)}
              className="w-full h-12 px-5 flex items-center justify-between text-left font-label text-label text-heading hover:bg-main-background transition-colors duration-state-change"
            >
              <span>{item.title}</span>
              {isOpen ? (
                <ChevronUp className="w-4 h-4 text-body shrink-0" strokeWidth={1.75} />
              ) : (
                <ChevronDown className="w-4 h-4 text-body shrink-0" strokeWidth={1.75} />
              )}
            </button>
            {isOpen && (
              <div className="px-5 py-4 bg-main-background/60 border-t border-border font-small text-[13.5px] leading-[21px] text-body">
                {item.content}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export const SkeletonBlock: React.FC<{ className?: string }> = ({ className }) => (
  <div
    className={clsx('animate-pulse bg-secondary-background rounded', className ?? 'h-4 w-full')}
  />
);

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, description, action }) => (
  <div className="py-10 px-6 rounded-card border border-dashed border-border bg-main-background/60 flex flex-col items-center justify-center text-center gap-2.5">
    <div className="w-10 h-10 rounded bg-card-background border border-border text-body inline-flex items-center justify-center">
      {icon ?? <Inbox className="w-5 h-5" strokeWidth={1.75} />}
    </div>
    <div className="max-w-md">
      <h3 className="font-h4 text-[15px] font-semibold text-heading">{title}</h3>
      <p className="font-small text-small text-body mt-0.5">{description}</p>
    </div>
    {action && <div className="mt-1">{action}</div>}
  </div>
);

export interface TabItem {
  id: string;
  label: string;
  count?: number;
}

export interface TabsProps {
  tabs: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
}

export const Tabs: React.FC<TabsProps> = ({ tabs, activeId, onChange }) => (
  <div
    role="tablist"
    className="border-b border-border flex items-center gap-5 overflow-x-auto"
  >
    {tabs.map((tab) => {
      const active = tab.id === activeId;
      return (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={active}
          onClick={() => onChange(tab.id)}
          className={clsx(
            'h-10 px-0.5 inline-flex items-center gap-2 border-b-2 text-[13.5px] font-semibold whitespace-nowrap transition-colors duration-state-change',
            active
              ? 'border-primary-blue text-heading'
              : 'border-transparent text-body hover:text-heading'
          )}
        >
          <span>{tab.label}</span>
          {typeof tab.count === 'number' && (
            <span
              className={clsx(
                'px-1.5 py-0.5 rounded text-[11px] leading-[14px] font-semibold tabular-nums',
                active
                  ? 'bg-primary-tint text-primary-text'
                  : 'bg-secondary-background text-body'
              )}
            >
              {tab.count}
            </span>
          )}
        </button>
      );
    })}
  </div>
);
