import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import {
  AlertCircle,
  BarChart3,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Workflow,
} from 'lucide-react';
import { apiClient, type ApiEnvelope } from '../../services/apiClient';
import { type SessionUser, useAuthStore } from '../../stores/authStore';

interface LoginApiResponse {
  mfa_required: boolean;
  email?: string;
  dev_otp_preview?: string | null;
  access_token?: string;
  redirect_to?: string;
  user?: SessionUser;
}

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const setSession = useAuthStore((s) => s.setSession);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [ssoNotice, setSsoNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // MFA step state (triggered automatically if user has mfa_enabled = true)
  const [mfaStep, setMfaStep] = useState(false);
  const [mfaCode, setMfaCode] = useState('');
  const [devOtpPreview, setDevOtpPreview] = useState<string | null>(null);

  const handleSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setApiError(null);
    setSsoNotice(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setEmailError('Enter a valid work email address.');
      return;
    }
    setEmailError(null);

    if (!password) {
      setPasswordError('Enter your password.');
      return;
    }
    setPasswordError(null);

    setLoading(true);
    try {
      const res = await apiClient.post<ApiEnvelope<LoginApiResponse>>('/auth/login', {
        email: trimmedEmail,
        password,
        remember: rememberMe,
        device_name: 'collecta-web-spa',
      });

      const payload = res.data.data;
      if (payload.mfa_required) {
        setMfaStep(true);
        setDevOtpPreview(payload.dev_otp_preview ?? null);
      } else if (payload.access_token && payload.user) {
        setSession(payload.access_token, payload.user);
        navigate(payload.redirect_to || `/${payload.user.portal_prefix}`);
      }
    } catch (err: any) {
      if (!err?.response) {
        setApiError(
          'Unable to reach the Collecta ERP API server (http://localhost:8000). Please ensure the Laravel backend server is running.'
        );
      } else {
        const serverMsg =
          err?.response?.data?.errors?.email?.[0] ||
          err?.response?.data?.errors?.password?.[0] ||
          err?.response?.data?.message ||
          'Unable to sign in. Please verify your credentials and try again.';
        setApiError(serverMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyMfa = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setApiError(null);
    setLoading(true);
    try {
      const res = await apiClient.post<ApiEnvelope<LoginApiResponse>>('/auth/mfa/verify', {
        email: email.trim(),
        code: mfaCode.trim(),
        device_name: 'collecta-web-spa',
      });

      const payload = res.data.data;
      if (payload.access_token && payload.user) {
        setSession(payload.access_token, payload.user);
        navigate(payload.redirect_to || `/${payload.user.portal_prefix}`);
      }
    } catch (err: any) {
      setApiError(
        err?.response?.data?.errors?.code?.[0] ||
          err?.response?.data?.message ||
          'Invalid or expired verification code.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSsoClick = (provider: 'Apple' | 'Google' | 'Microsoft') => {
    setApiError(null);
    setSsoNotice(
      `${provider} OAuth 2.0 / OIDC SSO will activate once enterprise client credentials are configured on the API subdomain.`
    );
  };

  return (
    <div className="min-h-screen bg-main-background font-body text-body antialiased flex flex-col lg:flex-row">
      {/* Left Brand Panel (Navy #10243A with restrained Blue & Teal accents) */}
      <aside className="lg:w-[48%] bg-primary-navy text-on-primary p-content-pad lg:p-12 flex flex-col justify-between relative overflow-hidden">
        {/* Subtle Abstract Financial Workflow SVG Illustration */}
        <svg
          className="absolute -bottom-16 -right-16 w-[440px] h-[440px] opacity-25 pointer-events-none"
          viewBox="0 0 400 400"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <rect x="40" y="60" width="220" height="1" fill="#618BFF" fillOpacity="0.35" />
          <rect x="40" y="130" width="280" height="1" fill="#618BFF" fillOpacity="0.25" />
          <rect x="40" y="200" width="320" height="1" fill="#64BAB0" fillOpacity="0.3" />
          <path
            d="M56 260C116 260 132 180 192 180C252 180 264 108 336 108"
            stroke="#2563EB"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M56 304C128 304 162 232 224 232C284 232 302 156 356 156"
            stroke="#0F766E"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle cx="192" cy="180" r="6" fill="#2563EB" />
          <circle cx="336" cy="108" r="6" fill="#0F766E" />
          <circle cx="224" cy="232" r="5" fill="#0F766E" />
        </svg>

        <div className="relative z-10">
          {/* Collecta ERP Logo */}
          <Link to="/" className="inline-flex items-center gap-unit-3 mb-12 focus:outline-none">
            <svg
              width="36"
              height="36"
              viewBox="0 0 32 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <rect width="32" height="32" rx="8" fill="#1E3148" />
              <rect x="7" y="9" width="10" height="3.5" rx="1.75" fill="#FFFFFF" />
              <rect x="7" y="14.5" width="7" height="3.5" rx="1.75" fill="#94A3B8" />
              <path
                d="M12.5 22.5H19.5C22.2614 22.5 24.5 20.2614 24.5 17.5V11.5"
                stroke="#618BFF"
                strokeWidth="2.75"
                strokeLinecap="round"
              />
              <path
                d="M21.5 13.5L24.5 10.5L27.5 13.5"
                stroke="#64BAB0"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="9.5" cy="22.5" r="2.25" fill="#64BAB0" />
            </svg>
            <div className="flex items-baseline gap-unit-2">
              <span className="font-h2 text-h2 text-on-primary tracking-tight">Collecta</span>
              <span className="font-label text-label text-on-primary/80 tracking-wider uppercase">
                ERP
              </span>
            </div>
          </Link>

          <div className="max-w-md space-y-unit-4">
            <h1 className="font-display text-display-mobile lg:text-display text-on-primary">
              Collections management, made simpler.
            </h1>
            <p className="font-body-large text-body-large text-on-primary/80">
              Centralize commercial receivables, automate dunning workflows, and place aged
              portfolios with vetted recovery agencies in one unified ERP.
            </p>
          </div>

          {/* Three Product Benefit Highlights */}
          <ul className="mt-10 space-y-unit-4 max-w-md">
            <li className="flex items-start gap-unit-3">
              <span className="mt-0.5 w-8 h-8 rounded bg-on-primary/10 border border-on-primary/15 flex items-center justify-center shrink-0 text-on-primary">
                <BarChart3 className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div>
                <p className="font-label text-label text-on-primary">
                  Manage receivables intelligently.
                </p>
                <p className="font-small text-small text-on-primary/75">
                  Real-time aging buckets, DSO forecasting, and ledger reconciliation.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-unit-3">
              <span className="mt-0.5 w-8 h-8 rounded bg-on-primary/10 border border-on-primary/15 flex items-center justify-center shrink-0 text-on-primary">
                <Workflow className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div>
                <p className="font-label text-label text-on-primary">
                  Automate collection operations.
                </p>
                <p className="font-small text-small text-on-primary/75">
                  Rule-based payment reminders, dispute routing, and promise-to-pay tracking.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-unit-3">
              <span className="mt-0.5 w-8 h-8 rounded bg-on-primary/10 border border-on-primary/15 flex items-center justify-center shrink-0 text-on-primary">
                <ShieldCheck className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div>
                <p className="font-label text-label text-on-primary">
                  Connect with verified recovery professionals.
                </p>
                <p className="font-small text-small text-on-primary/75 text-balance">
                  Competitive marketplace bidding with transparent contingency SLAs.
                </p>
              </div>
            </li>
          </ul>
        </div>

        <div className="relative z-10 pt-8 mt-8 border-t border-on-primary/15 flex flex-wrap items-center justify-between gap-unit-2 font-caption text-caption text-on-primary/75">
          <span>SOC 2 Type II • ISO 27001</span>
          <span>Recover More. Resolve Debt. Simplify Collections.</span>
        </div>
      </aside>

      {/* Right Authentication Panel */}
      <main className="flex-1 flex flex-col justify-between p-content-pad lg:p-12 bg-main-background">
        <div className="flex-1 flex items-center justify-center">
          <div className="w-full max-w-[440px] bg-card-background border border-border rounded-card p-8 shadow-sm">
            <header className="mb-6">
              <h2 className="font-h1 text-h1 text-heading">
                {mfaStep ? 'Verify your identity' : 'Welcome back'}
              </h2>
              <p className="font-body text-body text-body mt-unit-1">
                {mfaStep
                  ? `Enter the 6-digit verification code sent to ${email}.`
                  : 'Sign in to your Collecta ERP workspace to manage receivables.'}
              </p>
            </header>

            {apiError && (
              <div
                role="alert"
                className="mb-unit-4 p-unit-3 rounded bg-danger-tint border border-danger/25 text-danger-text font-small text-small flex items-start gap-unit-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.75} />
                <span>{apiError}</span>
              </div>
            )}

            {ssoNotice && (
              <div
                role="status"
                className="mb-unit-4 p-unit-3 rounded bg-info-tint border border-info/25 text-info-text font-small text-small"
              >
                {ssoNotice}
              </div>
            )}

            {devOtpPreview && mfaStep && (
              <div
                role="status"
                className="mb-unit-4 p-unit-3 rounded bg-primary-tint text-primary-text font-small text-small tabular-nums"
              >
                Local dev code: <strong>{devOtpPreview}</strong>
              </div>
            )}

            {!mfaStep ? (
              <form onSubmit={handleSignIn} className="space-y-unit-4" noValidate>
                {/* Work Email */}
                <label className="flex flex-col gap-unit-1">
                  <span className="font-label text-label text-heading">Work email</span>
                  <div className="relative flex items-center">
                    <Mail
                      className="w-4 h-4 text-body absolute left-unit-3 pointer-events-none"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (emailError) setEmailError(null);
                      }}
                      placeholder="name@company.com"
                      required
                      aria-invalid={emailError ? 'true' : undefined}
                      className={clsx(
                        'w-full h-input-height pl-9 pr-unit-3 rounded bg-card-background font-body text-body text-heading placeholder:text-muted focus-visible:ring-2 focus-visible:ring-primary-blue focus:outline-none transition-colors duration-state-change',
                        emailError
                          ? 'border border-danger focus:border-danger'
                          : 'border border-border focus:border-primary-blue'
                      )}
                    />
                  </div>
                  {emailError && (
                    <span className="font-caption text-caption text-danger-text" role="alert">
                      {emailError}
                    </span>
                  )}
                </label>

                {/* Password with Show/Hide */}
                <div className="flex flex-col gap-unit-1">
                  <label htmlFor="login-password" className="font-label text-label text-heading">
                    Password
                  </label>
                  <div className="relative flex items-center">
                    <Lock
                      className="w-4 h-4 text-body absolute left-unit-3 pointer-events-none"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (passwordError) setPasswordError(null);
                      }}
                      placeholder="Enter your password"
                      required
                      aria-invalid={passwordError ? 'true' : undefined}
                      className={clsx(
                        'w-full h-input-height pl-9 pr-10 rounded bg-card-background font-body text-body text-heading placeholder:text-muted focus-visible:ring-2 focus-visible:ring-primary-blue focus:outline-none transition-colors duration-state-change',
                        passwordError
                          ? 'border border-danger focus:border-danger'
                          : 'border border-border focus:border-primary-blue'
                      )}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-unit-3 text-body hover:text-heading focus-visible:ring-2 focus-visible:ring-primary-blue rounded p-0.5"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                      ) : (
                        <Eye className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  {passwordError && (
                    <span className="font-caption text-caption text-danger-text" role="alert">
                      {passwordError}
                    </span>
                  )}
                </div>

                {/* Remember me & Forgot password */}
                <div className="flex items-center justify-between pt-unit-1">
                  <label className="inline-flex items-center gap-unit-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded-sm border-border text-primary-blue focus:ring-primary-blue"
                    />
                    <span className="font-small text-small text-body">Remember me</span>
                  </label>
                  <Link
                    to="/forgot-password"
                    className="font-label text-label text-primary-blue hover:text-blue-hover"
                  >
                    Forgot password?
                  </Link>
                </div>

                {/* Primary Sign In Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className={clsx(
                    'w-full h-input-height px-unit-4 rounded text-on-primary font-button text-button transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-blue focus-visible:ring-offset-2 inline-flex items-center justify-center gap-unit-2',
                    loading
                      ? 'bg-blue-hover cursor-wait'
                      : 'bg-primary-blue hover:bg-blue-hover'
                  )}
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.75} />}
                  <span>{loading ? 'Signing in...' : 'Sign In'}</span>
                </button>

                <div className="relative flex items-center py-unit-2">
                  <div className="flex-grow border-t border-border" />
                  <span className="px-unit-3 font-caption text-caption text-body">
                    or continue with
                  </span>
                  <div className="flex-grow border-t border-border" />
                </div>

                {/* SSO Icon Buttons: Apple, Google, Microsoft */}
                <div className="grid grid-cols-3 gap-unit-3">
                  <button
                    type="button"
                    aria-label="Apple"
                    title="Apple"
                    onClick={() => handleSsoClick('Apple')}
                    className="h-input-height rounded bg-card-background border border-border text-heading hover:bg-secondary-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-blue inline-flex items-center justify-center transition-colors duration-state-change"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01ZM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25Z" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    aria-label="Google"
                    title="Google"
                    onClick={() => handleSsoClick('Google')}
                    className="h-input-height rounded bg-card-background border border-border text-heading hover:bg-secondary-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-blue inline-flex items-center justify-center transition-colors duration-state-change"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                      />
                    </svg>
                  </button>
                  <button
                    type="button"
                    aria-label="Microsoft"
                    title="Microsoft"
                    onClick={() => handleSsoClick('Microsoft')}
                    className="h-input-height rounded bg-card-background border border-border text-heading hover:bg-secondary-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-blue inline-flex items-center justify-center transition-colors duration-state-change"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                      <rect x="2" y="2" width="9.5" height="9.5" fill="#F25022" />
                      <rect x="12.5" y="2" width="9.5" height="9.5" fill="#7FBA00" />
                      <rect x="2" y="12.5" width="9.5" height="9.5" fill="#00A4EF" />
                      <rect x="12.5" y="12.5" width="9.5" height="9.5" fill="#FFB900" />
                    </svg>
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleVerifyMfa} className="space-y-unit-4" noValidate>
                <label className="flex flex-col gap-unit-1">
                  <span className="font-label text-label text-heading">
                    6-digit verification code
                  </span>
                  <div className="relative flex items-center">
                    <KeyRound
                      className="w-4 h-4 text-body absolute left-unit-3 pointer-events-none"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={mfaCode}
                      onChange={(e) => setMfaCode(e.target.value)}
                      placeholder="000000"
                      required
                      className="w-full h-input-height pl-9 pr-unit-3 rounded border border-border bg-card-background font-body text-body text-heading tabular-nums tracking-widest focus:border-primary-blue focus-visible:ring-2 focus-visible:ring-primary-blue focus:outline-none"
                    />
                  </div>
                </label>

                <div className="flex gap-unit-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMfaStep(false);
                      setMfaCode('');
                      setApiError(null);
                    }}
                    className="h-input-height px-unit-4 rounded bg-card-background border border-border text-heading font-button text-button hover:bg-secondary-background"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 h-input-height px-unit-4 rounded bg-primary-blue hover:bg-blue-hover text-on-primary font-button text-button inline-flex items-center justify-center gap-unit-2"
                  >
                    {loading && <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.75} />}
                    <span>{loading ? 'Verifying...' : 'Verify & Sign In'}</span>
                  </button>
                </div>
              </form>
            )}

            <p className="mt-6 text-center font-small text-small text-body">
              New to Collecta ERP?{' '}
              <Link
                to="/signup"
                className="font-label text-label text-primary-blue hover:text-blue-hover"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>

        <footer className="pt-6 flex items-center justify-center gap-unit-4 font-caption text-caption text-body">
          <Link to="/resources" className="hover:text-heading">
            Privacy Policy
          </Link>
          <span aria-hidden="true">•</span>
          <Link to="/resources" className="hover:text-heading">
            Terms of Service
          </Link>
          <span aria-hidden="true">•</span>
          <span>© 2026 Collecta ERP</span>
        </footer>
      </main>
    </div>
  );
};

export default LoginPage;
