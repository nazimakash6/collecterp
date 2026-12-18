import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import clsx from 'clsx';
import { AlertCircle, CheckCircle2, Loader2, Mail, MailCheck } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';

const CODE_LENGTH = 6;
const DEFAULT_EMAIL = 'claire.vance@apexlogistics.com';
const DEFAULT_RESEND_SECONDS = 42;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface VerifyEmailPageProps {
  /** Fallback email displayed when none is passed via URL query, router state, or session store. */
  defaultEmail?: string;
  /** Initial resend cooldown in seconds. */
  initialResendSeconds?: number;
  /** Optional async verification handler for API integration. */
  onVerify?: (code: string, email: string) => Promise<void> | void;
  /** Optional async resend handler for API integration. */
  onResend?: (email: string) => Promise<void> | void;
}

interface LocationState {
  email?: string;
}

function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds);
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const VerifyEmailPage: React.FC<VerifyEmailPageProps> = ({
  defaultEmail = DEFAULT_EMAIL,
  initialResendSeconds = DEFAULT_RESEND_SECONDS,
  onVerify,
  onResend,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const user = useAuthStore((s) => s.user);

  const locationState = (location.state as LocationState | null) ?? null;
  const resolvedInitialEmail =
    searchParams.get('email')?.trim() ||
    locationState?.email?.trim() ||
    user?.email ||
    defaultEmail;

  const [email, setEmail] = useState<string>(resolvedInitialEmail);
  const [draftEmail, setDraftEmail] = useState<string>(resolvedInitialEmail);
  const [editingEmail, setEditingEmail] = useState<boolean>(false);

  const [digits, setDigits] = useState<string[]>(() => Array<string>(CODE_LENGTH).fill(''));
  const [secondsLeft, setSecondsLeft] = useState<number>(initialResendSeconds);

  const [loading, setLoading] = useState<boolean>(false);
  const [resending, setResending] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [verified, setVerified] = useState<boolean>(false);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Verify Your Email — Collecta ERP';
    return () => {
      document.title = previousTitle;
    };
  }, []);

  useEffect(() => {
    if (verified || editingEmail || secondsLeft <= 0) {
      return undefined;
    }

    const timerId = window.setTimeout(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => window.clearTimeout(timerId);
  }, [secondsLeft, verified, editingEmail]);

  const focusDigit = (index: number) => {
    const target = inputRefs.current[index];
    if (target) {
      target.focus();
      target.select();
    }
  };

  const handleDigitChange = (index: number, rawValue: string) => {
    const cleaned = rawValue.replace(/\D/g, '');
    setError(null);
    setStatusNotice(null);

    if (!cleaned) {
      setDigits((prev) => {
        const next = [...prev];
        next[index] = '';
        return next;
      });
      return;
    }

    if (cleaned.length === 1) {
      setDigits((prev) => {
        const next = [...prev];
        next[index] = cleaned;
        return next;
      });
      if (index < CODE_LENGTH - 1) {
        focusDigit(index + 1);
      }
      return;
    }

    // Support multi-character autofill or rapid entry across consecutive inputs
    setDigits((prev) => {
      const next = [...prev];
      const chars = cleaned.slice(0, CODE_LENGTH - index).split('');
      chars.forEach((char, offset) => {
        next[index + offset] = char;
      });
      return next;
    });

    const nextFocusIndex = Math.min(index + cleaned.length, CODE_LENGTH - 1);
    focusDigit(nextFocusIndex);
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (digits[index]) {
        e.preventDefault();
        setError(null);
        setDigits((prev) => {
          const next = [...prev];
          next[index] = '';
          return next;
        });
      } else if (index > 0) {
        e.preventDefault();
        setError(null);
        setDigits((prev) => {
          const next = [...prev];
          next[index - 1] = '';
          return next;
        });
        focusDigit(index - 1);
      }
      return;
    }

    if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      focusDigit(index - 1);
      return;
    }

    if (e.key === 'ArrowRight' && index < CODE_LENGTH - 1) {
      e.preventDefault();
      focusDigit(index + 1);
    }
  };

  const handlePaste = (index: number, e: React.ClipboardEvent<HTMLInputElement>) => {
    const pastedDigits = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, CODE_LENGTH);
    if (!pastedDigits) {
      return;
    }

    e.preventDefault();
    setError(null);
    setStatusNotice(null);

    const startIndex = pastedDigits.length === CODE_LENGTH ? 0 : index;
    const next = [...digits];
    const chars = pastedDigits.slice(0, CODE_LENGTH - startIndex).split('');
    chars.forEach((char, offset) => {
      next[startIndex + offset] = char;
    });
    setDigits(next);

    const firstEmpty = next.findIndex((val) => !val);
    focusDigit(firstEmpty === -1 ? CODE_LENGTH - 1 : firstEmpty);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setStatusNotice(null);

    const code = digits.join('');
    if (code.length < CODE_LENGTH) {
      setError('Enter the complete 6-digit verification code.');
      const firstEmptyIndex = digits.findIndex((d) => !d);
      focusDigit(firstEmptyIndex === -1 ? 0 : firstEmptyIndex);
      return;
    }

    setLoading(true);
    try {
      if (onVerify) {
        await onVerify(code, email);
      }
      setVerified(true);
    } catch (err: unknown) {
      const apiErr = err as {
        response?: { data?: { message?: string; errors?: { code?: string[] } } };
        message?: string;
      };
      setError(
        apiErr?.response?.data?.errors?.code?.[0] ||
          apiErr?.response?.data?.message ||
          (err instanceof Error ? err.message : null) ||
          'Invalid or expired verification code.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (secondsLeft > 0 || resending) {
      return;
    }

    setError(null);
    setStatusNotice(null);
    setResending(true);
    try {
      if (onResend) {
        await onResend(email);
      }
      setDigits(Array<string>(CODE_LENGTH).fill(''));
      setSecondsLeft(initialResendSeconds);
      setStatusNotice(`A new 6-digit verification code was sent to ${email}.`);
      window.setTimeout(() => focusDigit(0), 0);
    } catch (err: unknown) {
      const apiErr = err as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      setError(
        apiErr?.response?.data?.message ||
          (err instanceof Error ? err.message : null) ||
          'Unable to resend verification code. Please try again.'
      );
    } finally {
      setResending(false);
    }
  };

  const handleSaveEmail = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setStatusNotice(null);

    const trimmed = draftEmail.trim();
    if (!EMAIL_PATTERN.test(trimmed)) {
      setError('Enter a valid work email address.');
      return;
    }

    setResending(true);
    try {
      if (onResend && trimmed !== email) {
        await onResend(trimmed);
      }
      setEmail(trimmed);
      setEditingEmail(false);
      setDigits(Array<string>(CODE_LENGTH).fill(''));
      setSecondsLeft(initialResendSeconds);
      setStatusNotice(`Verification code sent to ${trimmed}.`);
      window.setTimeout(() => focusDigit(0), 0);
    } catch (err: unknown) {
      const apiErr = err as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      setError(
        apiErr?.response?.data?.message ||
          (err instanceof Error ? err.message : null) ||
          'Unable to update email address. Please try again.'
      );
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-main-background font-body text-body antialiased flex flex-col justify-between p-content-pad">
      <header className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <Link to="/login" className="inline-flex items-center gap-unit-3 focus:outline-none">
          <svg
            width="32"
            height="32"
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <rect width="32" height="32" rx="8" fill="#10243A" />
            <rect x="7" y="9" width="10" height="3.5" rx="1.75" fill="#FFFFFF" />
            <rect x="7" y="14.5" width="7" height="3.5" rx="1.75" fill="#94A3B8" />
            <path
              d="M12.5 22.5H19.5C22.2614 22.5 24.5 20.2614 24.5 17.5V11.5"
              stroke="#2563EB"
              strokeWidth="2.75"
              strokeLinecap="round"
            />
            <path
              d="M21.5 13.5L24.5 10.5L27.5 13.5"
              stroke="#0F766E"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="9.5" cy="22.5" r="2.25" fill="#0F766E" />
          </svg>
          <span className="font-h3 text-h3 text-primary-navy">
            Collecta <span className="text-primary-blue">ERP</span>
          </span>
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center py-8">
        <div className="w-full max-w-[460px] bg-card-background border border-border rounded-card p-8 space-y-6">
          <div className="w-12 h-12 rounded-card bg-teal-tint text-teal flex items-center justify-center">
            <MailCheck className="w-6 h-6" strokeWidth={1.75} aria-hidden="true" />
          </div>

          <div>
            <h1 className="font-h1 text-h1 text-heading">
              {verified ? 'Email verified' : 'Check your inbox'}
            </h1>
            <p className="font-body text-body text-body mt-unit-1">
              {verified ? (
                <>
                  Your work email <span className="font-semibold text-heading">{email}</span> has
                  been confirmed.
                </>
              ) : (
                <>
                  We sent a 6-digit verification code to{' '}
                  <span className="font-semibold text-heading">{email}</span>.
                </>
              )}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="p-unit-3 rounded bg-danger-tint border border-danger/25 text-danger-text font-small text-small flex items-start gap-unit-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.75} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {statusNotice && !error && (
            <div
              role="status"
              className="p-unit-3 rounded bg-teal-tint border border-teal/25 text-teal-text font-small text-small flex items-start gap-unit-2"
            >
              <CheckCircle2
                className="w-4 h-4 text-teal shrink-0 mt-0.5"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>{statusNotice}</span>
            </div>
          )}

          {verified ? (
            <div className="space-y-unit-4">
              <div
                role="status"
                className="flex items-start gap-unit-2 p-unit-3 rounded bg-success-tint border border-success/25 text-success-text font-small text-small"
              >
                <CheckCircle2
                  className="w-4 h-4 text-success shrink-0 mt-0.5"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>
                  Your email address is verified and your Collecta ERP workspace is ready.
                </span>
              </div>
              <button
                type="button"
                onClick={() => navigate(user ? `/${user.portal_prefix}` : '/login')}
                className="w-full h-input-height rounded bg-primary-blue hover:bg-blue-hover text-on-primary font-button text-button transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-blue focus-visible:ring-offset-2"
              >
                {user ? 'Continue to Workspace' : 'Continue to Sign In'}
              </button>
            </div>
          ) : editingEmail ? (
            <form onSubmit={handleSaveEmail} className="space-y-unit-4" noValidate>
              <label className="flex flex-col gap-unit-1">
                <span className="font-label text-label text-heading">Work email</span>
                <div className="relative flex items-center">
                  <Mail
                    className="w-4 h-4 text-body absolute left-unit-3 pointer-events-none"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <input
                    type="email"
                    autoComplete="email"
                    value={draftEmail}
                    onChange={(e) => {
                      setDraftEmail(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="name@company.com"
                    required
                    className="w-full h-input-height pl-9 pr-unit-3 rounded border border-border bg-card-background font-body text-body text-heading placeholder:text-muted focus:border-primary-blue focus-visible:ring-2 focus-visible:ring-primary-blue focus:outline-none transition-colors duration-state-change"
                  />
                </div>
              </label>

              <div className="flex gap-unit-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingEmail(false);
                    setDraftEmail(email);
                    setError(null);
                  }}
                  className="h-input-height px-unit-4 rounded bg-card-background border border-border text-heading font-button text-button hover:bg-secondary-background transition-colors duration-state-change"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resending}
                  className={clsx(
                    'flex-1 h-input-height px-unit-4 rounded text-on-primary font-button text-button transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-blue focus-visible:ring-offset-2 inline-flex items-center justify-center gap-unit-2',
                    resending ? 'bg-blue-hover cursor-wait' : 'bg-primary-blue hover:bg-blue-hover'
                  )}
                >
                  {resending && (
                    <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.75} aria-hidden="true" />
                  )}
                  <span>{resending ? 'Sending...' : 'Update & Send Code'}</span>
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6" noValidate>
              <div className="space-y-unit-2">
                <span id="verification-code-label" className="font-label text-label text-heading block">
                  Verification code
                </span>
                <div
                  role="group"
                  aria-labelledby="verification-code-label"
                  className="grid grid-cols-6 gap-unit-2"
                >
                  {digits.map((digit, index) => (
                    <input
                      key={index}
                      ref={(el) => {
                        inputRefs.current[index] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      autoComplete={index === 0 ? 'one-time-code' : 'off'}
                      maxLength={1}
                      value={digit}
                      placeholder="•"
                      aria-label={`Digit ${index + 1}`}
                      onChange={(e) => handleDigitChange(index, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(index, e)}
                      onPaste={(e) => handlePaste(index, e)}
                      onFocus={(e) => e.currentTarget.select()}
                      className={clsx(
                        'h-12 text-center font-h3 text-h3 text-heading tabular-nums rounded border bg-card-background focus:border-primary-blue focus-visible:ring-2 focus-visible:ring-primary-blue focus:outline-none transition-colors duration-state-change',
                        digit ? 'border-primary-blue' : 'border-border'
                      )}
                    />
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={clsx(
                  'w-full h-input-height rounded text-on-primary font-button text-button transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-blue focus-visible:ring-offset-2 inline-flex items-center justify-center gap-unit-2',
                  loading ? 'bg-blue-hover cursor-wait' : 'bg-primary-blue hover:bg-blue-hover'
                )}
              >
                {loading && (
                  <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.75} aria-hidden="true" />
                )}
                <span>{loading ? 'Verifying...' : 'Verify Email'}</span>
              </button>

              <div className="flex items-center justify-between pt-unit-2 border-t border-border font-small text-small">
                {secondsLeft > 0 ? (
                  <span className="text-body tabular-nums">
                    Resend available in {formatCountdown(secondsLeft)}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleResendCode}
                    disabled={resending}
                    className="font-label text-label text-primary-blue hover:text-blue-hover disabled:opacity-60"
                  >
                    {resending ? 'Sending code...' : 'Resend code'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setDraftEmail(email);
                    setEditingEmail(true);
                    setError(null);
                    setStatusNotice(null);
                  }}
                  className="font-label text-label text-primary-blue hover:text-blue-hover"
                >
                  Change email
                </button>
              </div>
            </form>
          )}
        </div>
      </main>

      <footer className="text-center font-caption text-caption text-body">
        Didn&apos;t receive it? Check your corporate spam quarantine.
      </footer>
    </div>
  );
};

export default VerifyEmailPage;
