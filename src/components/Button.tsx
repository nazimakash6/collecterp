import React from 'react';
import clsx from 'clsx';
import { Loader2 } from 'lucide-react';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'ghost'
  | 'outline'
  | 'destructive'
  | 'link'
  | 'icon';

export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      leftIcon,
      rightIcon,
      disabled,
      className,
      children,
      type = 'button',
      ...rest
    },
    ref
  ) => {
    const isDisabled = disabled || loading;

    const sizeStyles: Record<ButtonSize, string> = {
      sm: variant === 'icon' ? 'w-9 h-9' : 'h-9 px-3.5 text-[13px] leading-[18px] font-semibold',
      md:
        variant === 'icon'
          ? 'w-input-height h-input-height'
          : 'h-input-height px-4 font-button text-button',
      lg: variant === 'icon' ? 'w-12 h-12' : 'h-12 px-6 text-[14.5px] leading-[20px] font-semibold',
    };

    const variantStyles: Record<ButtonVariant, string> = {
      primary:
        'bg-primary-blue text-on-primary border border-[#1D4ED8] shadow-[0_1px_2px_rgba(16,36,58,0.16),inset_0_1px_0_rgba(255,255,255,0.2)] hover:bg-blue-hover active:translate-y-[0.5px]',
      secondary:
        'bg-card-background text-heading border border-border shadow-[0_1px_2px_rgba(16,36,58,0.05)] hover:bg-secondary-background/80 hover:border-[#CBD5E1] active:translate-y-[0.5px]',
      ghost:
        'bg-transparent text-primary-blue hover:bg-primary-tint/70 active:bg-primary-tint border border-transparent',
      outline:
        'bg-card-background/80 text-primary-blue border border-primary-blue/40 hover:border-primary-blue hover:bg-primary-tint/50 active:translate-y-[0.5px]',
      destructive:
        'bg-danger text-on-primary border border-[#B91C1C] shadow-[0_1px_2px_rgba(16,36,58,0.14),inset_0_1px_0_rgba(255,255,255,0.18)] hover:bg-danger/90 active:translate-y-[0.5px]',
      link: 'bg-transparent text-primary-blue underline hover:text-blue-hover px-2 border-0',
      icon: 'bg-card-background text-heading border border-border shadow-[0_1px_2px_rgba(16,36,58,0.04)] hover:bg-secondary-background justify-center p-0',
    };

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        className={clsx(
          'inline-flex items-center justify-center gap-2 rounded transition-all duration-state-change ease-state-change select-none',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-blue focus-visible:ring-offset-2',
          sizeStyles[size],
          isDisabled
            ? 'bg-secondary-background border border-border text-muted cursor-not-allowed pointer-events-none no-underline shadow-none'
            : variantStyles[variant],
          className
        )}
        {...rest}
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin shrink-0" strokeWidth={1.75} />
        ) : (
          leftIcon && <span className="shrink-0 inline-flex">{leftIcon}</span>
        )}
        {children}
        {!loading && rightIcon && <span className="shrink-0 inline-flex">{rightIcon}</span>}
      </button>
    );
  }
);

Button.displayName = 'Button';
