import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import clsx from 'clsx';
import { AlertCircle, CheckCircle2, KeyRound, Loader2, ShieldCheck, Smartphone } from 'lucide-react';
import { apiClient, type ApiEnvelope } from '../../services/apiClient';
import { type SessionUser, useAuthStore } from '../../stores/authStore';

const TOTP_LENGTH = 6;

export interface TwoFactorAuthPageProps {
  /** Optional email address associated with the pending login challenge. */
  defaultEmail?: string;
  /** Optional custom verification handler overriding the default /auth/mfa/verify API call. */
  onVerify?: (payload: {
    code: string;
    trustDevice: boolean;
    isBackupCode: boolean;
    email?: string;
  }) => Promise<void> | void;
}

interface LocationState {
  email?: string;
  devOtpPreview?: string | null;
}

interface MfaVerifyApiResponse {
  access_token?: string;
  redirect_to?: string;
  user?: SessionUser;
}

function formatTotpDisplay(rawDigits: string): string {
  const digits = rawDigits.replace(/\D/g, '').slice(0, TOTP_LENGTH);
  if (digits.length <= 3) {
    return digits;
  }
  return `${digits.slice(0, 3)} ${digits.slice(3)}`;
}

export const TwoFactorAuthPage: React.FC<TwoFactorAuthPageProps> = ({
  defaultEmail = '',
  onVerify,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const user = useAuthStore((s) => s.user);
  const setSession = useAuthStore((s) => s.setSession);

  const locationState = (location.state as LocationState | null) ?? null;
  const targetEmail =
    searchParams.get('email')?.trim() ||
    locationState?.email?.trim() ||
    user?.email ||
    defaultEmail.trim();
  const devOtpPreview = locationState?.devOtpPreview ?? null;

  const [code, setCode] = useState<string>('');
  const [trustDevice, setTrustDevice] = useState<boolean>(true);
  const [useBackupCode, setUseBackupCode] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [verified, setVerified] = useState<boolean>(false);

  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Two-Factor Authentication — Collecta ERP';
    return () => {
      document.title = previousTitle;
    };
  }, []);

  const handleCodeChange = (rawValue: string) => {
    setError(null);
    if (useBackupCode) {
      const sanitized = rawValue.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 16);
      setCode(sanitized);
      return;
    }

    const digitsOnly = rawValue.replace(/\D/g, '').slice(0, TOTP_LENGTH);
    setCode(digitsOnly);
  };

  const handleToggleBackupMode = () => {
    setUseBackupCode((prev) => !prev);
    setCode('');
    setError(null);
    window.setTimeout(() => {
      inputRef.current?.focus();
    }, 0);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const trimmedCode = code.trim();
    if (!useBackupCode && trimmedCode.length !== TOTP_LENGTH) {
      setError('Enter the 6-digit code from your authenticator app.');
      inputRef.current?.focus();
      return;
    }
    if (useBackupCode && trimmedCode.replace(/-/g, '').length < 6) {
      setError('Enter a valid backup recovery code.');
      inputRef.current?.focus();
      return;
    }

    setLoading(true);
    try {
      if (onVerify) {
        await onVerify({
          code: trimmedCode,
          trustDevice,
          isBackupCode: useBackupCode,
          email: targetEmail || undefined,
        });
        setVerified(true);
        return;
      }

      if (targetEmail && !useBackupCode) {
        const res = await apiClient.post<ApiEnvelope<MfaVerifyApiResponse>>('/auth/mfa/verify', {
          email: targetEmail,
          code: trimmedCode,
          device_name: trustDevice ? 'collecta-web-spa-trusted-30d' : 'collecta-web-spa',
        });

        const payload = res.data.data;
        if (payload.access_token && payload.user) {
          setSession(payload.access_token, payload.user);
          navigate(payload.redirect_to || `/${payload.user.portal_prefix}`);
          return;
        }
      }

      setVerified(true);
    } catch (err: unknown) {
      const apiErr = err as {
        response?: { data?: { message?: string; errors?: { code?: string[]; email?: string[] } } };
        message?: string;
      };
      setError(
        apiErr?.response?.data?.errors?.code?.[0] ||
          apiErr?.response?.data?.errors?.email?.[0] ||
          apiErr?.response?.data?.message ||
          (err instanceof Error ? err.message : null) ||
          'Invalid or expired verification code.'
      );
    } finally {
      setLoading(false);
    }
  };

  const displayValue = useBackupCode ? code : formatTotpDisplay(code);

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

        <span className="inline-flex items-center gap-unit-1 px-unit-3 py-unit-1 rounded-full bg-primary-tint text-primary-text font-caption text-caption font-semibold">
          <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
          2FA Required
        </span>
      </header>

      <main className="flex-1 flex items-center justify-center py-8">
        <div className="w-full max-w-[440px] bg-card-background border border-border rounded-card p-8 space-y-6">
          <div className="w-12 h-12 rounded-card bg-primary-tint text-primary-blue flex items-center justify-center">
            {useBackupCode ? (
              <KeyRound className="w-6 h-6" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Smartphone className="w-6 h-6" strokeWidth={1.75} aria-hidden="true" />
            )}
          </div>

          <div>
            <h1 className="font-h1 text-h1 text-heading">
              {verified ? 'Session authorized' : 'Two-factor authentication'}
            </h1>
            <p className="font-body text-body text-body mt-unit-1">
              {verified
                ? 'Your identity has been verified for this Collecta ERP session.'
                : useBackupCode
                  ? 'Enter one of your single-use backup recovery codes to authorize this session.'
                  : 'Enter the 6-digit code from your authenticator app to authorize this session.'}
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

          {devOtpPreview && !verified && !useBackupCode && (
            <div
              role="status"
              className="p-unit-3 rounded bg-primary-tint text-primary-text font-small text-small tabular-nums"
            >
              Local dev code: <strong>{devOtpPreview}</strong>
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
                  Two-factor verification succeeded.
                  {trustDevice ? ' This device will be trusted for 30 days.' : ''}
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
          ) : (
            <form onSubmit={handleSubmit} className="space-y-unit-4" noValidate>
              <label className="flex flex-col gap-unit-1">
                <span className="font-label text-label text-heading">
                  {useBackupCode ? 'Backup recovery code' : 'Authenticator code'}
                </span>
                <input
                  ref={inputRef}
                  type="text"
                  inputMode={useBackupCode ? 'text' : 'numeric'}
                  autoComplete={useBackupCode ? 'off' : 'one-time-code'}
                  maxLength={useBackupCode ? 16 : 7}
                  value={displayValue}
                  onChange={(e) => handleCodeChange(e.target.value)}
                  placeholder={useBackupCode ? 'XXXX-XXXX' : '000 000'}
                  aria-invalid={error ? 'true' : undefined}
                  className={clsx(
                    'h-12 px-unit-4 text-center font-h2 text-h2 text-heading tracking-widest tabular-nums rounded border bg-card-background focus-visible:ring-2 focus-visible:ring-primary-blue focus:outline-none transition-colors duration-state-change',
                    error ? 'border-danger focus:border-danger' : 'border-border focus:border-primary-blue'
                  )}
                />
              </label>

              <label className="inline-flex items-center gap-unit-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={trustDevice}
                  onChange={(e) => setTrustDevice(e.target.checked)}
                  className="w-4 h-4 rounded-sm border-border text-primary-blue focus:ring-primary-blue"
                />
                <span className="font-small text-small text-body">
                  Trust this device for 30 days
                </span>
              </label>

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
                <span>{loading ? 'Verifying...' : 'Verify & Sign In'}</span>
              </button>

              <div className="pt-unit-3 border-t border-border text-center">
                <button
                  type="button"
                  onClick={handleToggleBackupMode}
                  className="font-label text-label text-primary-blue hover:text-blue-hover"
                >
                  {useBackupCode
                    ? 'Use authenticator app code instead'
                    : 'Use a backup recovery code instead'}
                </button>
              </div>
            </form>
          )}
        </div>
      </main>

      <footer className="text-center font-caption text-caption text-body">
        Protected by hardware-grade TOTP encryption
      </footer>
    </div>
  );
};

export default TwoFactorAuthPage;
