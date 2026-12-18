import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import clsx from 'clsx';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { apiClient, type ApiEnvelope } from '../../services/apiClient';
import { type SessionUser, useAuthStore } from '../../stores/authStore';

interface RegisterApiResponse {
  mfa_required: boolean;
  access_token?: string;
  redirect_to?: string;
  user?: SessionUser;
}

function evaluatePasswordStrength(pw: string): {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  toneClass: string;
  barClass: string;
} {
  if (!pw) {
    return {
      score: 0,
      label: 'Use 8+ characters with letters, numbers & symbols',
      toneClass: 'text-body',
      barClass: 'bg-border',
    };
  }

  let pts = 0;
  if (pw.length >= 8) pts += 1;
  if (pw.length >= 12) pts += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw) && /\d/.test(pw)) pts += 1;
  if (/[^A-Za-z0-9]/.test(pw)) pts += 1;

  const score = Math.min(4, Math.max(1, pts)) as 1 | 2 | 3 | 4;

  if (score <= 1) {
    return {
      score,
      label: 'Weak password (minimum 8 characters)',
      toneClass: 'text-danger-text',
      barClass: 'bg-danger',
    };
  }
  if (score === 2) {
    return {
      score,
      label: 'Fair password — add uppercase, digits & symbol',
      toneClass: 'text-warning-text',
      barClass: 'bg-warning',
    };
  }
  if (score === 3) {
    return {
      score,
      label: 'Strong password (mixed case, digits & symbol)',
      toneClass: 'text-success-text',
      barClass: 'bg-success',
    };
  }
  return {
    score: 4,
    label: 'Strong password (12+ chars, symbol)',
    toneClass: 'text-success-text',
    barClass: 'bg-success',
  };
}

export const SignUpPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const setSession = useAuthStore((s) => s.setSession);

  const [accountType, setAccountType] = useState(searchParams.get('type') || 'creditor');
  const [planCode, setPlanCode] = useState(searchParams.get('plan') || 'creditor-professional');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [taxId, setTaxId] = useState('');
  const [countryIso2, setCountryIso2] = useState('US');
  const [currencyCode, setCurrencyCode] = useState('USD');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(true);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ssoNotice, setSsoNotice] = useState<string | null>(null);

  useEffect(() => {
    const defaultPlans: Record<string, string> = {
      creditor: 'creditor-professional',
      agency: 'marketplace-agency',
      independent_collector: 'collector-independent',
      legal_practice: 'marketplace-legal',
      debtor_portal: 'debtor-basic',
    };
    if (!searchParams.get('plan')) {
      setPlanCode(defaultPlans[accountType] || 'creditor-professional');
    }
  }, [accountType, searchParams]);

  const strength = useMemo(() => evaluatePasswordStrength(password), [password]);
  const hasConfirm = passwordConfirmation.length > 0;
  const passwordsMatch = hasConfirm && password === passwordConfirmation;

  const handleCountryChange = (iso: string) => {
    setCountryIso2(iso);
    const defaultCurrencies: Record<string, string> = {
      US: 'USD',
      DO: 'DOP',
      ES: 'EUR',
      DE: 'EUR',
      GB: 'GBP',
      MX: 'MXN',
      CA: 'CAD',
      AU: 'AUD',
    };
    setCurrencyCode(defaultCurrencies[iso] || 'USD');
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSsoNotice(null);

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== passwordConfirmation) {
      setError('Password confirmation does not match.');
      return;
    }
    if (!acceptTerms) {
      setError('Please accept the Terms of Service and Privacy Policy to continue.');
      return;
    }

    setLoading(true);
    try {
      const preferredLang = ['DO', 'ES', 'MX'].includes(countryIso2)
        ? 'es'
        : countryIso2 === 'DE'
        ? 'de'
        : 'en';

      const res = await apiClient.post<ApiEnvelope<RegisterApiResponse>>('/auth/register-trial', {
        organization_name: organizationName.trim(),
        account_type: accountType,
        plan_code: planCode,
        country_iso2: countryIso2,
        base_currency_code: currencyCode,
        preferred_language_code: preferredLang,
        tax_id: taxId.trim() || undefined,
        full_name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        password,
        password_confirmation: passwordConfirmation,
        accept_terms: acceptTerms,
      });

      const payload = res.data.data;
      if (payload.access_token && payload.user) {
        setSession(payload.access_token, payload.user);
        navigate(payload.redirect_to || `/${payload.user.portal_prefix}`);
      }
    } catch (err: any) {
      const errs = err?.response?.data?.errors;
      const firstErr = errs ? (Object.values(errs)[0] as string[])?.[0] : null;
      setError(firstErr || err?.response?.data?.message || 'Unable to provision workspace.');
    } finally {
      setLoading(false);
    }
  };

  const handleSsoClick = (provider: 'Apple' | 'Google' | 'Microsoft') => {
    setError(null);
    setSsoNotice(
      `${provider} OAuth 2.0 / OIDC onboarding will activate once enterprise SSO credentials are configured on the API subdomain.`
    );
  };

  const inputBaseClass =
    'h-input-height px-unit-3 rounded border border-border bg-card-background font-body text-body text-heading placeholder:text-muted focus:border-primary-blue focus-visible:ring-2 focus-visible:ring-primary-blue focus:outline-none transition-colors duration-state-change';

  return (
    <div className="min-h-screen bg-main-background font-body text-body antialiased flex flex-col lg:flex-row">
      {/* Left Brand Panel */}
      <aside className="lg:w-[40%] bg-primary-navy text-on-primary p-content-pad lg:p-12 flex flex-col justify-between">
        <div>
          <Link to="/" className="inline-flex items-center gap-unit-3 mb-10 focus:outline-none">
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
              <span className="font-h2 text-h2 text-on-primary">Collecta</span>
              <span className="font-label text-label text-on-primary/80 tracking-wider uppercase">
                ERP
              </span>
            </div>
          </Link>

          <h1 className="font-h1 text-h1 text-on-primary mb-unit-3">
            Start recovering more receivables today.
          </h1>
          <p className="font-body text-[14px] leading-[21px] text-white/85">
            Set up your enterprise workspace in minutes. Connect your ERP ledger, configure
            automated collections, or list aged invoices on the marketplace.
          </p>

          <div className="mt-10 p-5 rounded-card bg-on-primary/5 border border-on-primary/15 space-y-unit-3">
            <div className="flex items-center gap-unit-2 text-on-primary">
              <CheckCircle2
                className="w-4 h-4 text-[#64BAB0] shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span className="font-small text-small">
                14-day enterprise trial • No credit card required
              </span>
            </div>
            <div className="flex items-center gap-unit-2 text-on-primary">
              <CheckCircle2
                className="w-4 h-4 text-[#64BAB0] shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span className="font-small text-small">
                Native NetSuite, QuickBooks &amp; Zoho Books sync
              </span>
            </div>
            <div className="flex items-center gap-unit-2 text-on-primary">
              <CheckCircle2
                className="w-4 h-4 text-[#64BAB0] shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span className="font-small text-small">
                FDCPA &amp; GDPR compliant audit trails
              </span>
            </div>
          </div>
        </div>

        <p className="font-caption text-caption text-on-primary/75 pt-8">
          Recover More. Resolve Debt. Simplify Collections.
        </p>
      </aside>

      {/* Right Sign Up Form */}
      <main className="flex-1 flex items-center justify-center p-content-pad lg:p-10">
        <div className="w-full max-w-[560px] bg-card-background border border-border rounded-card p-8">
          <header className="mb-6">
            <h2 className="font-h1 text-h1 text-heading">Create your account</h2>
            <p className="font-body text-body text-body mt-unit-1">
              Enter your work details to provision your Collecta ERP organization.
            </p>
          </header>

          {error && (
            <div
              role="alert"
              className="mb-unit-4 p-unit-3 rounded bg-danger-tint border border-danger/25 text-danger-text font-small text-small flex items-start gap-unit-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.75} />
              <span>{error}</span>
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

          <form onSubmit={handleSubmit} className="space-y-unit-4" noValidate>
            {/* Workspace Type & Subscription Plan */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-unit-4">
              <label className="flex flex-col gap-unit-1">
                <span className="font-label text-label text-heading">Workspace Type</span>
                <select
                  value={accountType}
                  onChange={(e) => setAccountType(e.target.value)}
                  className={inputBaseClass}
                >
                  <option value="creditor">Creditor Company (/admin)</option>
                  <option value="agency">Collection Agency (/agency)</option>
                  <option value="independent_collector">Independent Collector (/agency)</option>
                  <option value="legal_practice">Legal Professional (/legal)</option>
                  <option value="debtor_portal">Debtor Self-Service (/debtor — Free)</option>
                </select>
              </label>

              <label className="flex flex-col gap-unit-1">
                <span className="font-label text-label text-heading">Subscription Tier</span>
                <select
                  value={planCode}
                  onChange={(e) => setPlanCode(e.target.value)}
                  className={inputBaseClass}
                >
                  <option value="creditor-starter">Creditor Starter — $29/mo</option>
                  <option value="creditor-professional">Creditor Professional — $79/mo</option>
                  <option value="creditor-business">Creditor Business — $149/mo</option>
                  <option value="marketplace-agency">Collection Agency — $99/mo</option>
                  <option value="collector-independent">Independent Collector — $19/mo</option>
                  <option value="marketplace-legal">Legal Professional — $29/mo</option>
                  <option value="debtor-basic">Debtor Self-Service — Free</option>
                </select>
              </label>
            </div>

            {/* Full Name & Work Email */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-unit-4">
              <label className="flex flex-col gap-unit-1">
                <span className="font-label text-label text-heading">Full Name</span>
                <input
                  type="text"
                  placeholder="Claire Vance"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={inputBaseClass}
                />
              </label>
              <label className="flex flex-col gap-unit-1">
                <span className="font-label text-label text-heading">Work Email</span>
                <input
                  type="email"
                  placeholder="claire@company.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputBaseClass}
                />
              </label>
            </div>

            {/* Phone & Company Name */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-unit-4">
              <label className="flex flex-col gap-unit-1">
                <span className="font-label text-label text-heading">Phone</span>
                <input
                  type="tel"
                  placeholder="+1 (415) 555-0192"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={clsx(inputBaseClass, 'tabular-nums')}
                />
              </label>
              <label className="flex flex-col gap-unit-1">
                <span className="font-label text-label text-heading">
                  {accountType === 'debtor_portal' ? 'Account / Household Name' : 'Company Name'}
                </span>
                <input
                  type="text"
                  placeholder="Apex Logistics LLC"
                  required
                  value={organizationName}
                  onChange={(e) => setOrganizationName(e.target.value)}
                  className={inputBaseClass}
                />
              </label>
            </div>

            {/* Country, Currency & Optional Tax ID */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-unit-4">
              <label className="sm:col-span-5 flex flex-col gap-unit-1">
                <span className="font-label text-label text-heading">Country</span>
                <select
                  value={countryIso2}
                  onChange={(e) => handleCountryChange(e.target.value)}
                  className={inputBaseClass}
                >
                  <option value="US">United States</option>
                  <option value="DO">Dominican Republic</option>
                  <option value="CA">Canada</option>
                  <option value="GB">United Kingdom</option>
                  <option value="DE">Germany</option>
                  <option value="ES">Spain</option>
                  <option value="MX">Mexico</option>
                  <option value="AU">Australia</option>
                </select>
              </label>

              <label className="sm:col-span-3 flex flex-col gap-unit-1">
                <span className="font-label text-label text-heading">Currency</span>
                <select
                  value={currencyCode}
                  onChange={(e) => setCurrencyCode(e.target.value)}
                  className={clsx(inputBaseClass, 'tabular-nums')}
                >
                  <option value="USD">USD ($)</option>
                  <option value="DOP">DOP (RD$)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="CAD">CAD ($)</option>
                  <option value="AUD">AUD ($)</option>
                  <option value="MXN">MXN ($)</option>
                </select>
              </label>

              <label className="sm:col-span-4 flex flex-col gap-unit-1">
                <span className="font-label text-label text-heading">Tax ID / RNC (Opt.)</span>
                <input
                  type="text"
                  placeholder="RNC / EIN"
                  value={taxId}
                  onChange={(e) => setTaxId(e.target.value)}
                  className={clsx(inputBaseClass, 'tabular-nums')}
                />
              </label>
            </div>

            {/* Password & Confirm Password with Live Strength & Match Indicators */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-unit-4">
              <div className="flex flex-col gap-unit-1">
                <label htmlFor="su-pw" className="font-label text-label text-heading">
                  Password
                </label>
                <input
                  id="su-pw"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Create a strong password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputBaseClass}
                />
                {/* 4-Segment Password Strength Indicator */}
                <div className="mt-unit-1 space-y-unit-1">
                  <div className="grid grid-cols-4 gap-1">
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
                  <span
                    className={clsx(
                      'font-caption text-caption font-medium block',
                      strength.toneClass
                    )}
                  >
                    {strength.label}
                  </span>
                </div>
              </div>

              <label className="flex flex-col gap-unit-1">
                <span className="font-label text-label text-heading">Confirm Password</span>
                <input
                  type="password"
                  autoComplete="new-password"
                  placeholder="Repeat password"
                  required
                  minLength={8}
                  value={passwordConfirmation}
                  onChange={(e) => setPasswordConfirmation(e.target.value)}
                  className={clsx(
                    'h-input-height px-unit-3 rounded bg-card-background font-body text-body text-heading placeholder:text-muted focus:outline-none transition-colors duration-state-change',
                    !hasConfirm
                      ? 'border border-border focus:border-primary-blue focus-visible:ring-2 focus-visible:ring-primary-blue'
                      : passwordsMatch
                      ? 'border border-success focus:border-success focus-visible:ring-2 focus-visible:ring-success'
                      : 'border border-danger focus:border-danger focus-visible:ring-2 focus-visible:ring-danger'
                  )}
                />
                {hasConfirm && (
                  <span
                    className={clsx(
                      'font-caption text-caption font-medium mt-unit-1',
                      passwordsMatch ? 'text-success-text' : 'text-danger-text'
                    )}
                  >
                    {passwordsMatch ? 'Passwords match' : 'Passwords do not match'}
                  </span>
                )}
              </label>
            </div>

            {/* Terms & Non-Custodial Acknowledgment */}
            <label className="flex items-start gap-unit-2 pt-unit-1 cursor-pointer">
              <input
                type="checkbox"
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
                required
                className="mt-1 w-4 h-4 rounded-sm border-border text-primary-blue focus:ring-primary-blue"
              />
              <span className="font-small text-small text-body">
                I agree to Collecta ERP&apos;s{' '}
                <Link to="/resources" className="text-primary-blue font-semibold hover:underline">
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link to="/resources" className="text-primary-blue font-semibold hover:underline">
                  Privacy Policy
                </Link>
                , acknowledging Collecta ERP is a non-custodial collections SaaS platform.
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
              {loading && <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.75} />}
              <span>{loading ? 'Provisioning Workspace...' : 'Create Account'}</span>
            </button>

            <div className="relative flex items-center py-unit-1">
              <div className="flex-grow border-t border-border" />
              <span className="px-unit-3 font-caption text-caption text-body">or</span>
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

          <p className="mt-6 text-center font-small text-small text-body">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-label text-label text-primary-blue hover:text-blue-hover"
            >
              Sign In
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
};

export default SignUpPage;
