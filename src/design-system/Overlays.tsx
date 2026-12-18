import React, { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { Check, Search, X } from 'lucide-react';

export type ModalSize = 'sm' | 'md' | 'lg';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  size?: ModalSize;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

const MODAL_WIDTHS: Record<ModalSize, string> = {
  sm: 'max-w-[400px]',
  md: 'max-w-[560px]',
  lg: 'max-w-[720px]',
};

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  description,
  size = 'md',
  footer,
  children,
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    const firstFocusable = dialogRef.current?.querySelector<HTMLElement>(
      'input:not([disabled]), select:not([disabled]), button:not([disabled])'
    );
    firstFocusable?.focus();

    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-unit-4 bg-[#10243A]/45 transition-opacity duration-surface-enter ease-surface-enter"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="collecta-modal-title"
        className={clsx(
          'w-full rounded-card bg-card-background border border-border shadow-modal max-h-[85vh] flex flex-col overflow-hidden transition-transform duration-surface-enter ease-surface-enter',
          MODAL_WIDTHS[size]
        )}
      >
        <div className="px-card-pad py-unit-4 border-b border-border flex items-start justify-between gap-unit-3">
          <div>
            <h2 id="collecta-modal-title" className="font-h3 text-h3 text-heading">
              {title}
            </h2>
            {description && <p className="font-small text-small text-body mt-0.5">{description}</p>}
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="w-9 h-9 rounded inline-flex items-center justify-center text-body hover:bg-secondary-background hover:text-heading transition-colors duration-state-change"
          >
            <X className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>
        <div className="p-card-pad overflow-y-auto flex-1">{children}</div>
        {footer && (
          <div className="px-card-pad py-unit-4 border-t border-border bg-main-background flex items-center justify-end gap-unit-2">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export interface DropdownMenuItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  active?: boolean;
  disabled?: boolean;
  danger?: boolean;
  dividerBefore?: boolean;
  onSelect: () => void;
}

export const DropdownMenu: React.FC<{
  trigger: React.ReactNode;
  items: DropdownMenuItem[];
  align?: 'left' | 'right';
}> = ({ trigger, items, align = 'right' }) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const closeOnOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', closeOnOutside);
    return () => document.removeEventListener('mousedown', closeOnOutside);
  }, [open]);

  return (
    <div ref={containerRef} className="relative inline-block">
      <div onClick={() => setOpen((o) => !o)}>{trigger}</div>
      {open && (
        <div
          role="menu"
          className={clsx(
            'absolute z-40 mt-unit-1 min-w-[220px] rounded border border-border bg-card-background p-unit-1 shadow-overlay space-y-0.5 transition-opacity duration-surface-exit ease-surface-exit',
            align === 'right' ? 'right-0' : 'left-0'
          )}
        >
          {items.map((item) => (
            <React.Fragment key={item.id}>
              {item.dividerBefore && <div className="border-t border-border my-unit-1" />}
              <button
                type="button"
                role="menuitem"
                disabled={item.disabled}
                onClick={() => {
                  if (!item.disabled) {
                    item.onSelect();
                    setOpen(false);
                  }
                }}
                className={clsx(
                  'w-full h-9 px-unit-3 rounded font-small text-small flex items-center justify-between gap-unit-2 transition-colors duration-state-change',
                  item.disabled
                    ? 'bg-main-background text-muted cursor-not-allowed'
                    : item.active
                    ? 'bg-primary-tint text-primary-text font-semibold'
                    : item.danger
                    ? 'text-danger-text hover:bg-danger-tint'
                    : 'text-heading hover:bg-secondary-background'
                )}
              >
                <span className="inline-flex items-center gap-unit-2 truncate">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                {item.active && <Check className="w-4 h-4 shrink-0" strokeWidth={1.75} />}
              </button>
            </React.Fragment>
          ))}
        </div>
      )}
    </div>
  );
};

export const Tooltip: React.FC<{ content: string; children: React.ReactNode }> = ({
  content,
  children,
}) => (
  <span className="relative group inline-flex">
    {children}
    <span
      role="tooltip"
      className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-surface-exit ease-surface-exit absolute left-full ml-unit-2 top-1/2 -translate-y-1/2 z-50 px-unit-2 py-unit-1 rounded-md bg-primary-navy text-on-primary font-caption text-caption whitespace-nowrap shadow-overlay"
    >
      {content}
    </span>
  </span>
);

export interface CommandAction {
  id: string;
  label: string;
  section: string;
  hint?: string;
  onSelect: () => void;
}

export const CommandPalette: React.FC<{
  open: boolean;
  onClose: () => void;
  actions: CommandAction[];
}> = ({ open, onClose, actions }) => {
  const [query, setQuery] = useState('');

  if (!open) return null;

  const filtered = actions.filter(
    (a) =>
      a.label.toLowerCase().includes(query.toLowerCase()) ||
      a.section.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <Modal open={open} onClose={onClose} title="Quick Navigation & Commands" size="md">
      <div className="space-y-unit-3">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-body absolute left-unit-3" strokeWidth={1.75} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to module, tenant, compliance rule, or plan..."
            className="w-full h-input-height pl-9 pr-unit-3 rounded border border-border font-body text-body text-heading focus:outline-none focus:border-primary-blue focus:ring-2 focus:ring-primary-blue/20"
          />
        </div>
        <div className="max-h-72 overflow-y-auto divide-y divide-border border border-border rounded">
          {filtered.length === 0 ? (
            <p className="p-unit-4 font-small text-small text-body text-center">No matching commands found.</p>
          ) : (
            filtered.map((action) => (
              <button
                key={action.id}
                type="button"
                onClick={() => {
                  action.onSelect();
                  onClose();
                }}
                className="w-full px-unit-4 py-unit-3 flex items-center justify-between text-left hover:bg-primary-tint/50 transition-colors"
              >
                <div>
                  <span className="font-caption text-caption text-primary-blue font-semibold uppercase tracking-wider block">
                    {action.section}
                  </span>
                  <span className="font-body text-body text-heading font-medium">{action.label}</span>
                </div>
                {action.hint && (
                  <span className="font-caption text-caption text-body tabular-nums">{action.hint}</span>
                )}
              </button>
            ))
          )}
        </div>
      </div>
    </Modal>
  );
};
