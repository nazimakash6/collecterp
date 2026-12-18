import React, { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Building2,
  FileCheck2,
  Gavel,
  KeyRound,
  LayoutDashboard,
  Lock,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  AlertBanner,
  Button,
  Card,
  Input,
  KpiCard,
  PortalShell,
  StatusBadge,
  ToggleSwitch,
} from '../../design-system';
import { useLocaleStore } from '../../i18n/useLocaleStore';
import { apiClient, type ApiEnvelope } from '../../services/apiClient';
import { type PortalPrefix, useAuthStore } from '../../stores/authStore';

const PORTAL_CONFIG: Record<
  Exclude<PortalPrefix, 'super-admin'>,
  {
    title: string;
    subtitle: string;
    upcomingWave: string;
    modules: string[];
  }
> = {
  admin: {
    title: 'Creditor Administration',
    subtitle: 'Manage accounts receivable, aging portfolios, automated reminders, payment plans, and marketplace hiring.',
    upcomingWave: 'Wave 02 — Core Collections (Creditors, Debtors, Receivables & Cases)',
    modules: ['COL-01 Dashboard', 'COL-02 Creditor Settings', 'COL-03 Debtors', 'COL-04 Receivables', 'COL-05 Portfolio Aging', 'COL-06 Collection Cases'],
  },
  collector: {
    title: 'Internal Collector Workspace',
    subtitle: 'Daily assigned case queues, call notes, promises-to-pay, negotiation limits, and collector KPIs.',
    upcomingWave: 'Wave 03 — Internal Collector Queues, Workflows & Payment Plans',
    modules: ['COL-06 Assigned Cases', 'COL-08 Daily Work Queue', 'COL-11 Payment Plans & PTP', 'COL-15 Multi-Channel Notices'],
  },
  agency: {
    title: 'Collection Agency & Specialist Portal',
    subtitle: 'Review anonymized referrals, accept contracts, assign external collector staff, and track verified commissions.',
    upcomingWave: 'Wave 04 — Collections Marketplace, Contracts & Commission Billing',
    modules: ['COL-09 Agency Profile & Licenses', 'Anonymized Case Referrals', 'Active Recovery Contracts', 'COL-14 Commission Statements'],
  },
  legal: {
    title: 'Legal Professional & Mediation Portal',
    subtitle: 'Handle authorized legal referrals, fee quotations, court schedules, settlements, and privileged document vaults.',
    upcomingWave: 'Wave 05 — Legal Services Marketplace & Privileged Case Vault',
    modules: ['COL-10 Legal Referrals & Quotes', 'Court & Hearing Schedule', 'Privileged Legal Vault', 'Mediated Settlements & Judgments'],
  },
  debtor: {
    title: 'Debtor Self-Service Back-Office',
    subtitle: 'Review verified obligations, download statements, pay online, upload payment proof, or request voluntary payment plans.',
    upcomingWave: 'Wave 03 — Debtor Back-Office, Payment Plans & Optional FiBUIN Link',
    modules: ['My Obligations & Creditors', 'COL-11 Voluntary Installment Plans', 'COL-12 Pay Online / Upload Proof', 'Disputes & Optional FiBUIN Consent'],
  },
  auditor: {
    title: 'Compliance & Audit Center',
    subtitle: 'Read-only inspection of immutable audit logs, consents, disputes, contact limits, and regulatory retention.',
    upcomingWave: 'Wave 04 — Compliance Center, Dispute Audits & Regulatory Exports',
    modules: ['COL-17 Immutable Audit Logs', 'Consent & Lawful-Basis Registry', 'Dispute & Quiet-Hour Verification', 'COL-16 Compliance Exports'],
  },
};

export const RolePortalWorkspace: React.FC<{
  portalPrefix: Exclude<PortalPrefix, 'super-admin'>;
}> = ({ portalPrefix }) => {
  const navigate = useNavigate();
  const { user, setSession, token, logout } = useAuthStore();
  const { locale, setLocale } = useLocaleStore();

  const [workspaceInfo, setWorkspaceInfo] = useState<any>(null);
  const [mfaPassword, setMfaPassword] = useState('');
  const [mfaSaving, setMfaSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    apiClient
      .get<ApiEnvelope<any>>(`/${portalPrefix}/workspace`)
      .then((res) => setWorkspaceInfo(res.data.data))
      .catch(() => {});
  }, [portalPrefix]);

  if (!user) return <Navigate to="/login" replace />;

  const isSuperAdmin = user.roles.some((r) => r.slug === 'platform_super_admin');
  if (!isSuperAdmin && user.portal_prefix !== portalPrefix) {
    return <Navigate to={`/${user.portal_prefix}`} replace />;
  }

  const cfg = PORTAL_CONFIG[portalPrefix];

  const handleToggleMfa = async (nextState: boolean) => {
    if (!mfaPassword) {
      setErr('Enter your current password to toggle Multi-Factor Authentication.');
      return;
    }
    setErr(null);
    setMfaSaving(true);
    try {
      const res = await apiClient.post<ApiEnvelope<any>>('/auth/mfa/toggle', {
        enabled: nextState,
        current_password: mfaPassword,
      });
      if (token) setSession(token, res.data.data);
      setMfaPassword('');
      setMsg(`Multi-Factor Authentication ${nextState ? 'enabled' : 'disabled'}.`);
    } catch (e: any) {
      setErr(e?.response?.data?.errors?.current_password?.[0] || 'Failed to update MFA.');
    } finally {
      setMfaSaving(false);
    }
  };

  const navItems = [
    {
      to: `/${portalPrefix}`,
      label: 'Workspace Foundation',
      icon: <LayoutDashboard className="w-5 h-5" strokeWidth={1.75} />,
      end: true,
    },
  ];

  const iconByPrefix = {
    admin: <Building2 className="w-5 h-5" strokeWidth={1.75} />,
    collector: <Users className="w-5 h-5" strokeWidth={1.75} />,
    agency: <Briefcase className="w-5 h-5" strokeWidth={1.75} />,
    legal: <Gavel className="w-5 h-5" strokeWidth={1.75} />,
    debtor: <FileCheck2 className="w-5 h-5" strokeWidth={1.75} />,
    auditor: <ShieldCheck className="w-5 h-5" strokeWidth={1.75} />,
  }[portalPrefix];

  return (
    <PortalShell
      portalTitle={cfg.title}
      portalBadge={`/${portalPrefix}`}
      navItems={navItems}
      userName={user.name}
      userEmail={user.email}
      tenantName={user.tenant?.name}
      locale={locale}
      onLocaleChange={setLocale}
      onLogout={async () => {
        await logout();
        navigate('/login');
      }}
    >
      <div className="space-y-grid-gap">
        <div>
          <StatusBadge tone="teal" dot>
            Wave 01 Foundation Active • Tenant Isolation Enforced
          </StatusBadge>
          <h1 className="font-h1 text-h1 text-heading mt-unit-2">{cfg.title}</h1>
          <p className="font-body text-body text-body mt-0.5">{cfg.subtitle}</p>
        </div>

        {msg && <AlertBanner tone="success">{msg}</AlertBanner>}
        {err && <AlertBanner tone="danger">{err}</AlertBanner>}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-grid-gap">
          <KpiCard
            label="Isolated Tenant ID"
            value={`#${workspaceInfo?.isolated_tenant_id ?? user.tenant?.id ?? 'Global'}`}
            delta={user.tenant?.status ?? 'active'}
            deltaTone="success"
            subtitle={user.tenant?.name}
            icon={iconByPrefix}
          />
          <KpiCard
            label="Base Currency & Locale"
            value={user.tenant?.base_currency_code ?? 'USD'}
            delta={(user.tenant?.default_language_code ?? 'en').toUpperCase()}
            deltaTone="primary"
            subtitle={user.tenant?.timezone ?? 'UTC'}
          />
          <KpiCard
            label="Granted Permissions"
            value={user.permissions.length}
            delta={user.roles[0]?.name ?? portalPrefix}
            deltaTone="teal"
            subtitle="RBAC & Case-Level ACL Ready"
            icon={<Lock className="w-5 h-5" strokeWidth={1.75} />}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-grid-gap">
          <Card className="lg:col-span-7 space-y-unit-3">
            <h3 className="font-h3 text-h3 text-heading">
              Portal Namespace Architecture (`/{portalPrefix}/*`)
            </h3>
            <p className="font-small text-small text-body">
              Authentication, tenant-scoped PostgreSQL context, cross-subdomain REST API security, and the Brand Design System shell are active for this portal. Scheduled operational screens unlock in <strong>{cfg.upcomingWave}</strong>:
            </p>
            <div className="flex flex-wrap gap-unit-2 pt-unit-1">
              {cfg.modules.map((m) => (
                <StatusBadge key={m} tone="primary">
                  {m}
                </StatusBadge>
              ))}
            </div>
          </Card>

          <Card className="lg:col-span-5 space-y-unit-3">
            <div className="flex items-center gap-unit-2">
              <KeyRound className="w-5 h-5 text-primary-blue" strokeWidth={1.75} />
              <h3 className="font-h3 text-h3 text-heading">Account MFA Security</h3>
            </div>
            <p className="font-small text-small text-body">
              Protect financial & debtor operations with 6-digit Multi-Factor Authentication challenges on login.
            </p>
            <Input
              label="Confirm Current Password"
              type="password"
              value={mfaPassword}
              onChange={(e) => setMfaPassword(e.target.value)}
              placeholder="Enter password to toggle MFA"
            />
            <div className="flex items-center justify-between pt-unit-1">
              <ToggleSwitch
                checked={user.mfa_enabled}
                disabled={mfaSaving}
                onChange={handleToggleMfa}
                label={user.mfa_enabled ? 'MFA Enabled' : 'MFA Disabled'}
              />
              <Button
                variant="secondary"
                size="sm"
                loading={mfaSaving}
                onClick={() => handleToggleMfa(!user.mfa_enabled)}
              >
                {user.mfa_enabled ? 'Disable MFA' : 'Enable MFA'}
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </PortalShell>
  );
};
