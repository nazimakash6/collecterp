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
      sm: variant === 'icon' ? 'w-9 h-9' : 'h-9 px-unit-3 font-small text-small font-semibold',
      md: variant === 'icon' ? 'w-input-height h-input-height' : 'h-input-height px-unit-4 font-button text-button',
      lg: variant === 'icon' ? 'w-12 h-12' : 'h-12 px-6 font-button text-button',
    };

    const variantStyles: Record<ButtonVariant, string> = {
      primary:
        'bg-primary-blue text-on-primary hover:bg-blue-hover active:bg-blue-hover border border-transparent',
      secondary:
        'bg-card-background text-heading border border-border hover:bg-secondary-background active:bg-secondary-background',
      ghost:
        'bg-transparent text-primary-blue hover:bg-primary-tint active:bg-primary-tint border border-transparent',
      outline:
        'bg-transparent text-primary-blue border border-primary-blue hover:bg-primary-tint active:bg-primary-tint',
      destructive:
        'bg-danger text-on-primary hover:bg-danger/90 active:bg-danger/95 border border-transparent',
      link: 'bg-transparent text-primary-blue underline hover:text-blue-hover px-unit-2 border-0',
      icon: 'bg-card-background text-heading border border-border hover:bg-secondary-background justify-center p-0',
    };

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        className={clsx(
          'inline-flex items-center justify-center gap-unit-2 rounded transition-colors duration-state-change ease-state-change select-none',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-blue focus-visible:ring-offset-2',
          sizeStyles[size],
          isDisabled
            ? 'bg-secondary-background border border-border text-muted cursor-not-allowed pointer-events-none no-underline'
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
