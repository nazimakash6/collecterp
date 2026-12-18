import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import clsx from 'clsx';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
} from 'lucide-react';
import { apiClient } from '../../services/apiClient';

export const ResetPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const params = useParams<{ token?: string }>();
  const [searchParams] = useSearchParams();

  const targetEmail = searchParams.get('email') || '';
  const resetToken = params.token || searchParams.get('token') || '';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);

  const hasMinLength12 = password.length >= 12;
  const hasComplexChars =
    /[A-Z]/.test(password) && /\d/.test(password) && /[^A-Za-z0-9]/.test(password);

  const strength = useMemo(() => {
    if (!password) return { score: 0, barClass: 'bg-border' };
    let pts = 0;
    if (password.length >= 8) pts += 1;
    if (hasMinLength12) pts += 1;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password) && /\d/.test(password)) pts += 1;
    if (/[^A-Za-z0-9]/.test(password)) pts += 1;

    const score = Math.min(4, Math.max(1, pts));
    const barClass =
      score <= 1 ? 'bg-danger' : score === 2 ? 'bg-warning' : 'bg-success';
    return { score, barClass };
  }, [password, hasMinLength12]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError('New password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!targetEmail || !resetToken) {
      setError('Invalid or missing reset link parameters. Please request a new reset link.');
      return;
    }

    setLoading(true);
    try {
      await apiClient.post('/auth/reset-password', {
        email: targetEmail.trim(),
        token: resetToken.trim(),
        password,
        password_confirmation: confirmPassword,
      });
      setCompleted(true);
    } catch (err: any) {
      const errs = err?.response?.data?.errors;
      const firstErr = errs ? (Object.values(errs)[0] as string[])?.[0] : null;
      setError(
        firstErr ||
          err?.response?.data?.message ||
          'Unable to update password. The reset link may have expired.'
      );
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
      </header>

      <main className="flex-1 flex items-center justify-center py-8">
        <div className="w-full max-w-[440px] bg-card-background border border-border rounded-card p-8 space-y-6">
          <div>
            <h1 className="font-h1 text-h1 text-heading">Set a new password</h1>
            <p className="font-body text-body text-body mt-unit-1">
              Choose a strong password{' '}
              {targetEmail ? (
                <>
                  for <span className="font-semibold text-heading">{targetEmail}</span>.
                </>
              ) : (
                'for your Collecta ERP account.'
              )}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="p-unit-3 rounded bg-danger-tint border border-danger/25 text-danger-text font-small text-small flex items-start gap-unit-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.75} />
              <span>{error}</span>
            </div>
          )}

          {completed ? (
            <div className="space-y-unit-4">
              <div
                role="status"
                className="flex items-start gap-unit-2 p-unit-3 rounded bg-success-tint border border-success/25 text-success-text font-small text-small"
              >
                <CheckCircle2
                  className="w-4 h-4 text-success shrink-0 mt-0.5"
                  strokeWidth={1.75}
                />
                <span>Your password has been updated. All prior sessions have been revoked.</span>
              </div>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="w-full h-input-height rounded bg-primary-blue hover:bg-blue-hover text-on-primary font-button text-button transition-colors duration-state-change"
              >
                Continue to Sign In
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-unit-4" noValidate>
              {/* New Password */}
              <div className="flex flex-col gap-unit-1">
                <label htmlFor="rp-pw" className="font-label text-label text-heading">
                  New password
                </label>
                <div className="relative flex items-center">
                  <input
                    id="rp-pw"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="w-full h-input-height px-unit-3 pr-10 rounded border border-border bg-card-background font-body text-body text-heading placeholder:text-muted focus:border-primary-blue focus-visible:ring-2 focus-visible:ring-primary-blue focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide new password' : 'Show new password'}
                    className="absolute right-unit-3 text-body hover:text-heading focus-visible:ring-2 focus-visible:ring-primary-blue rounded p-0.5"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                    )}
                  </button>
                </div>

                <div className="grid grid-cols-4 gap-1 mt-unit-2">
                  {[1, 2, 3, 4].map((seg) => (
                    <div
                      key={seg}
                      className={clsx(
                        'h-1.5 rounded-full transition-colors duration-state-change',
                        strength.score >= seg ? strength.barClass : 'bg-border'
                      )}
                    />
                  ))}
                </div>
              </div>

              <ul className="bg-secondary-background rounded p-unit-3 space-y-unit-1 font-caption text-caption text-heading">
                <li className="flex items-center gap-unit-2">
                  <Check
                    className={clsx(
                      'w-3.5 h-3.5 shrink-0',
                      hasMinLength12 ? 'text-success' : 'text-muted'
                    )}
                    strokeWidth={1.75}
                  />
                  <span className={hasMinLength12 ? 'text-heading' : 'text-body'}>
                    At least 12 characters
                  </span>
                </li>
                <li className="flex items-center gap-unit-2">
                  <Check
                    className={clsx(
                      'w-3.5 h-3.5 shrink-0',
                      hasComplexChars ? 'text-success' : 'text-muted'
                    )}
                    strokeWidth={1.75}
                  />
                  <span className={hasComplexChars ? 'text-heading' : 'text-body'}>
                    Includes uppercase, number &amp; special symbol
                  </span>
                </li>
              </ul>

              {/* Confirm New Password with Show/Hide Icon */}
              <div className="flex flex-col gap-unit-1">
                <label htmlFor="rp-confirm-pw" className="font-label text-label text-heading">
                  Confirm new password
                </label>
                <div className="relative flex items-center">
                  <input
                    id="rp-confirm-pw"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat new password"
                    className={clsx(
                      'w-full h-input-height px-unit-3 pr-10 rounded bg-card-background font-body text-body text-heading placeholder:text-muted focus:outline-none transition-colors duration-state-change',
                      confirmPassword.length > 0 && confirmPassword === password
                        ? 'border border-success focus:border-success focus-visible:ring-2 focus-visible:ring-success'
                        : 'border border-border focus:border-primary-blue focus-visible:ring-2 focus-visible:ring-primary-blue'
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={
                      showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                    }
                    className="absolute right-unit-3 text-body hover:text-heading focus-visible:ring-2 focus-visible:ring-primary-blue rounded p-0.5"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                    )}
                  </button>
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
                {loading && <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.75} />}
                <span>{loading ? 'Updating Password...' : 'Update Password'}</span>
              </button>
            </form>
          )}
        </div>
      </main>

      <footer className="text-center font-caption text-caption text-body">
        SOC 2 Type II Secured Authentication
      </footer>
    </div>
  );
};

export default ResetPasswordPage;
