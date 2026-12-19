import React, { useId } from 'react';
import clsx from 'clsx';
import { Calendar, UploadCloud } from 'lucide-react';

export interface FieldWrapperProps {
  id?: string;
  label?: string;
  helperText?: string;
  error?: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}

export const FieldWrapper: React.FC<FieldWrapperProps> = ({
  id,
  label,
  helperText,
  error,
  required,
  className,
  children,
}) => (
  <div className={clsx('flex flex-col gap-unit-1', className)}>
    {label && (
      <label htmlFor={id} className="font-label text-label text-heading">
        {label}
        {required && <span className="text-danger ml-0.5">*</span>}
      </label>
    )}
    {children}
    {error ? (
      <span id={id ? `${id}-error` : undefined} role="alert" className="font-caption text-caption text-danger-text">
        {error}
      </span>
    ) : (
      helperText && <span className="font-caption text-caption text-body">{helperText}</span>
    )}
  </div>
);

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  tabular?: boolean;
  leftIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, helperText, error, tabular, leftIcon, className, id: propId, required, ...rest }, ref) => {
    const autoId = useId();
    const id = propId ?? autoId;

    return (
      <FieldWrapper id={id} label={label} helperText={helperText} error={error} required={required}>
        <div className="relative flex items-center">
          {leftIcon && <span className="absolute left-unit-3 text-body pointer-events-none">{leftIcon}</span>}
          <input
            ref={ref}
            id={id}
            required={required}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            className={clsx(
              'w-full h-input-height rounded bg-card-background font-body text-body text-heading placeholder:text-muted',
              'transition-colors duration-state-change ease-state-change',
              'focus:outline-none focus:ring-2 focus:ring-primary-blue/20 focus:border-primary-blue',
              leftIcon ? 'pl-9 pr-unit-3' : 'px-unit-3',
              error ? 'border border-danger focus:border-danger focus:ring-danger/20' : 'border border-border',
              tabular && 'tabular-nums',
              rest.disabled && 'bg-secondary-background text-muted cursor-not-allowed',
              className
            )}
            {...rest}
          />
        </div>
      </FieldWrapper>
    );
  }
);
Input.displayName = 'Input';

export interface SelectOption {
  value: string | number;
  label: string;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  helperText?: string;
  error?: string;
  options: SelectOption[];
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, helperText, error, options, className, id: propId, required, ...rest }, ref) => {
    const autoId = useId();
    const id = propId ?? autoId;

    return (
      <FieldWrapper id={id} label={label} helperText={helperText} error={error} required={required}>
        <select
          ref={ref}
          id={id}
          required={required}
          aria-invalid={error ? 'true' : undefined}
          className={clsx(
            'w-full h-input-height px-unit-3 rounded bg-card-background font-body text-body text-heading',
            'transition-colors duration-state-change ease-state-change',
            'focus:outline-none focus:ring-2 focus:ring-primary-blue/20 focus:border-primary-blue',
            error ? 'border border-danger' : 'border border-border',
            className
          )}
          {...rest}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </FieldWrapper>
    );
  }
);
Select.displayName = 'Select';

export const DateInput = React.forwardRef<HTMLInputElement, Omit<InputProps, 'type' | 'leftIcon'>>(
  (props, ref) => (
    <Input
      ref={ref}
      type="date"
      tabular
      leftIcon={<Calendar className="w-4 h-4" strokeWidth={1.75} />}
      {...props}
    />
  )
);
DateInput.displayName = 'DateInput';

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
}

export const Checkbox: React.FC<CheckboxProps> = ({ label, className, ...rest }) => (
  <label className={clsx('inline-flex items-center gap-unit-2 cursor-pointer min-h-[28px]', className)}>
    <input
      type="checkbox"
      className="w-4 h-4 rounded-sm border-border text-primary-blue focus:ring-2 focus:ring-primary-blue"
      {...rest}
    />
    <span className="font-small text-small text-heading">{label}</span>
  </label>
);

export interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
}

export const ToggleSwitch: React.FC<ToggleSwitchProps> = ({ checked, onChange, label, disabled }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    disabled={disabled}
    onClick={() => !disabled && onChange(!checked)}
    className={clsx(
      'inline-flex items-center gap-unit-2 min-h-[36px] focus:outline-none group',
      disabled && 'opacity-60 cursor-not-allowed'
    )}
  >
    <span
      className={clsx(
        'w-9 h-5 rounded-full p-0.5 flex items-center transition-colors duration-state-change ease-state-change',
        'group-focus-visible:ring-2 group-focus-visible:ring-primary-blue group-focus-visible:ring-offset-2',
        checked ? 'bg-primary-blue justify-end' : 'bg-muted/50 justify-start'
      )}
    >
      <span className="w-4 h-4 rounded-full bg-card-background shadow-sm" />
    </span>
    {label && <span className="font-small text-small text-heading">{label}</span>}
  </button>
);

export interface FileDropzoneProps {
  label?: string;
  acceptHint?: string;
  onFileSelect?: (file: File) => void;
}

export const FileDropzone: React.FC<FileDropzoneProps> = ({
  label = 'Upload supporting document or receivables file',
  acceptHint = 'PDF, CSV or XLSX (max 10MB)',
  onFileSelect,
}) => {
  const inputId = useId();
  return (
    <label
      htmlFor={inputId}
      className="flex flex-col items-center justify-center gap-unit-2 p-card-pad rounded-card border border-dashed border-border bg-main-background hover:border-primary-blue hover:bg-primary-tint/20 transition-colors duration-state-change cursor-pointer text-center"
    >
      <UploadCloud className="w-6 h-6 text-primary-blue" strokeWidth={1.75} />
      <div>
        <p className="font-label text-label text-heading">{label}</p>
        <p className="font-caption text-caption text-body mt-0.5">{acceptHint}</p>
      </div>
      <input
        id={inputId}
        type="file"
        className="sr-only"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f && onFileSelect) onFileSelect(f);
        }}
      />
    </label>
  );
};
