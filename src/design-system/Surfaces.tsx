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
}

export const Card: React.FC<CardProps> = ({
  selected = false,
  noPadding = false,
  className,
  children,
  ...rest
}) => (
  <div
    className={clsx(
      'rounded-card transition-colors duration-state-change',
      selected
        ? 'border-2 border-primary-blue bg-primary-tint/30'
        : 'border border-border bg-card-background',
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

const BADGE_STYLES: Record<SemanticTone, { pill: string; dot: string }> = {
  success: { pill: 'bg-success-tint text-success-text', dot: 'bg-success' },
  warning: { pill: 'bg-warning-tint text-warning-text', dot: 'bg-warning' },
  danger: { pill: 'bg-danger-tint text-danger-text', dot: 'bg-danger' },
  info: { pill: 'bg-info-tint text-info-text', dot: 'bg-info' },
  primary: { pill: 'bg-primary-tint text-primary-text', dot: 'bg-primary-blue' },
  teal: { pill: 'bg-teal-tint text-teal-text', dot: 'bg-teal' },
  neutral: {
    pill: 'bg-secondary-background border border-border text-heading',
    dot: 'bg-body',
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
        'inline-flex items-center gap-1.5 px-unit-2 py-unit-1 rounded-full font-caption text-caption font-semibold whitespace-nowrap',
        style.pill,
        className
      )}
    >
      {dot && <span className={clsx('w-1.5 h-1.5 rounded-full shrink-0', style.dot)} aria-hidden="true" />}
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
}) => (
  <Card className="flex flex-col justify-between gap-unit-3">
    <div className="flex items-start justify-between gap-unit-2">
      <span className="font-label text-label text-body">{label}</span>
      {icon && (
        <span className="w-9 h-9 rounded bg-secondary-background text-primary-blue inline-flex items-center justify-center shrink-0">
          {icon}
        </span>
      )}
    </div>
    <div>
      <p className="font-h1 text-h1 text-heading tabular-nums tracking-tight">{value}</p>
      <div className="flex items-center gap-unit-2 mt-unit-1">
        {delta && (
          <StatusBadge tone={deltaTone} dot>
            {delta}
          </StatusBadge>
        )}
        {subtitle && <span className="font-caption text-caption text-body">{subtitle}</span>}
      </div>
    </div>
  </Card>
);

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
      icon: <CheckCircle2 className="w-5 h-5 shrink-0" strokeWidth={1.75} />,
    },
    warning: {
      box: 'bg-warning-tint border-warning/25 text-warning-text',
      icon: <AlertTriangle className="w-5 h-5 shrink-0" strokeWidth={1.75} />,
    },
    danger: {
      box: 'bg-danger-tint border-danger/25 text-danger-text',
      icon: <AlertCircle className="w-5 h-5 shrink-0" strokeWidth={1.75} />,
    },
    info: {
      box: 'bg-info-tint border-info/25 text-info-text',
      icon: <Info className="w-5 h-5 shrink-0" strokeWidth={1.75} />,
    },
  }[tone];

  return (
    <div
      role="status"
      className={clsx(
        'p-unit-4 rounded border flex items-start justify-between gap-unit-3',
        toneMap.box,
        className
      )}
    >
      <div className="flex items-start gap-unit-3">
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
    <div className="border border-border rounded-card bg-card-background divide-y divide-border overflow-hidden">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenId(isOpen ? null : item.id)}
              className="w-full h-12 px-unit-4 flex items-center justify-between text-left font-label text-label text-heading hover:bg-secondary-background transition-colors duration-state-change"
            >
              <span>{item.title}</span>
              {isOpen ? (
                <ChevronUp className="w-4 h-4 text-body" strokeWidth={1.75} />
              ) : (
                <ChevronDown className="w-4 h-4 text-body" strokeWidth={1.75} />
              )}
            </button>
            {isOpen && (
              <div className="p-unit-4 bg-main-background border-t border-border font-small text-small text-body">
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
  <div className={clsx('animate-pulse bg-secondary-background rounded', className ?? 'h-4 w-full')} />
);

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, description, action }) => (
  <div className="p-content-pad rounded-card border border-dashed border-border bg-main-background flex flex-col items-center justify-center text-center gap-unit-3">
    <div className="w-12 h-12 rounded-card bg-card-background border border-border text-primary-blue inline-flex items-center justify-center">
      {icon ?? <Inbox className="w-6 h-6" strokeWidth={1.75} />}
    </div>
    <div className="max-w-md">
      <h3 className="font-h4 text-h4 text-heading">{title}</h3>
      <p className="font-small text-small text-body mt-unit-1">{description}</p>
    </div>
    {action && <div className="mt-unit-1">{action}</div>}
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
  <div role="tablist" className="border-b border-border flex items-center gap-unit-4 overflow-x-auto">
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
            'h-11 px-unit-1 inline-flex items-center gap-unit-2 border-b-2 font-label text-label whitespace-nowrap transition-colors duration-state-change',
            active
              ? 'border-primary-blue text-primary-blue'
              : 'border-transparent text-body hover:text-heading'
          )}
        >
          <span>{tab.label}</span>
          {typeof tab.count === 'number' && (
            <span
              className={clsx(
                'px-unit-2 py-0.5 rounded-full font-caption text-caption font-semibold tabular-nums',
                active ? 'bg-primary-tint text-primary-text' : 'bg-secondary-background text-body'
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
