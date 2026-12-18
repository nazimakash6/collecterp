import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import clsx from 'clsx';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Loader2,
  Mail,
} from 'lucide-react';
import { apiClient, type ApiEnvelope } from '../../services/apiClient';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [devResetToken, setDevResetToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes('@')) {
      setError('Enter a valid work email address.');
      return;
    }

    setLoading(true);
    try {
      const res = await apiClient.post<ApiEnvelope<{ dev_reset_token?: string | null }>>(
        '/auth/forgot-password',
        { email: trimmed }
      );
      setDevResetToken(res.data.data?.dev_reset_token ?? null);
      setSent(true);
    } catch (err: any) {
      const validationMsg = err?.response?.data?.errors?.email?.[0];
      if (validationMsg) {
        setError(validationMsg);
      } else {
        // Preserve non-enumerating security posture if offline in local preview
        setSent(true);
      }
    } finally {
      setLoading(false);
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

        <Link
          to="/login"
          className="font-label text-label text-primary-blue hover:text-blue-hover inline-flex items-center gap-unit-1"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
          <span>Back to Sign In</span>
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center py-8">
        <div className="w-full max-w-[440px] bg-card-background border border-border rounded-card p-8 space-y-6">
          <div className="w-12 h-12 rounded-card bg-primary-tint text-primary-blue flex items-center justify-center">
            <KeyRound className="w-6 h-6" strokeWidth={1.75} aria-hidden="true" />
          </div>

          <div>
            <h1 className="font-h1 text-h1 text-heading">Reset your password</h1>
            <p className="font-body text-body text-body mt-unit-1">
              Enter the work email associated with your Collecta ERP account and we&apos;ll send a
              secure reset link.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-unit-4" noValidate>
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
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError(null);
                    if (sent) setSent(false);
                  }}
                  placeholder="name@company.com"
                  required
                  aria-invalid={error ? 'true' : undefined}
                  className={clsx(
                    'w-full h-input-height pl-9 pr-unit-3 rounded bg-card-background font-body text-body text-heading placeholder:text-muted focus-visible:ring-2 focus-visible:ring-primary-blue focus:outline-none transition-colors duration-state-change',
                    error
                      ? 'border border-danger focus:border-danger'
                      : 'border border-border focus:border-primary-blue'
                  )}
                />
              </div>
              {error && (
                <span
                  role="alert"
                  className="font-caption text-caption text-danger-text inline-flex items-center gap-1"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                  {error}
                </span>
              )}
            </label>

            {/* Success Feedback State */}
            {sent && (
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
                  If an account matches this email, a reset link has been sent (valid for 15
                  minutes).
                  {devResetToken && (
                    <Link
                      to={`/reset-password?email=${encodeURIComponent(email.trim())}&token=${encodeURIComponent(devResetToken)}`}
                      className="block mt-1 font-semibold underline text-primary-blue"
                    >
                      Open Reset Password Page (Local Dev Preview) →
                    </Link>
                  )}
                </span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className={clsx(
                'w-full h-input-height rounded text-on-primary font-button text-button transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-blue focus-visible:ring-offset-2 inline-flex items-center justify-center gap-unit-2',
                loading ? 'bg-blue-hover cursor-wait' : 'bg-primary-blue hover:bg-blue-hover'
              )}
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.75} />}
              <span>{loading ? 'Sending...' : 'Send Reset Link'}</span>
            </button>
          </form>
        </div>
      </main>

      <footer className="text-center font-caption text-caption text-body">
        Need help? Contact{' '}
        <a
          href="mailto:security@collectaerp.com"
          className="text-primary-blue font-semibold hover:text-blue-hover"
        >
          security@collectaerp.com
        </a>
      </footer>
    </div>
  );
};

export default ForgotPasswordPage;
