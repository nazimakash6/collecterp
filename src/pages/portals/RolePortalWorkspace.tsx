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
} from '../../components';
import { useLocaleStore } from '../../i18n/useLocaleStore';
import { apiClient, type ApiEnvelope } from '../../services/apiClient';
import { type PortalPrefix, useAuthStore } from '../../stores/authStore';

const PORTAL_CONFIG: Record<
  Exclude<PortalPrefix, 'super-admin'>,
  {
    title: string;
    subtitle: string;
    capabilities: string[];
  }
> = {
  admin: {
    title: 'Creditor Workspace',
    subtitle:
      'Manage accounts receivable, aging cohorts, automated dunning, payment plans, and external placements.',
    capabilities: [
      'Portfolio Aging & Analytics',
      'Organization & Policy Controls',
      'Debtor CRM & Duplicate Merge',
      'Multi-Bucket Receivables',
      'Collection Case Management',
    ],
  },
  collector: {
    title: 'Collector Desk',
    subtitle:
      'Work assigned daily queues, log contact outcomes, schedule promises-to-pay, and structure installment plans.',
    capabilities: [
      'Prioritized Daily Worklist',
      'Promises-to-Pay Follow-Up',
      'Installment & Settlement Proposals',
      'Omnichannel Debtor Notices',
    ],
  },
  agency: {
    title: 'Agency Partner Portal',
    subtitle:
      'Evaluate anonymized portfolio mandates, execute contingency contracts, manage collector desks, and review verified commission statements.',
    capabilities: [
      'Agency Credentials & Jurisdiction Licenses',
      'Anonymized Mandate & RFP Review',
      'Active Placement Contracts & Staff Queues',
      'Verified Contingency Fee Statements',
    ],
  },
  legal: {
    title: 'Legal & Mediation Counsel',
    subtitle:
      'Review human-authorized commercial referrals, submit stage fee quotations, track court milestones, and manage privileged vaults.',
    capabilities: [
      'Authorized Legal Referrals & Evidentiary Dossiers',
      'Stage Fee Quotations',
      'Hearings, Filings & Mediation Calendar',
      'Privileged Document Vault',
    ],
  },
  debtor: {
    title: 'Debtor Self-Service',
    subtitle:
      'Inspect itemized statements across creditors, pay directly online, upload wire receipts, or request an installment schedule.',
    capabilities: [
      'Multi-Creditor Statement Overview',
      'Voluntary Installment Schedules',
      'Direct Online Payment & Wire Proof Upload',
      'Formal Disputes & Optional FiBUIN Referral',
    ],
  },
  auditor: {
    title: 'Compliance & Audit Desk',
    subtitle:
      'Read-only inspection of immutable audit logs, channel consents, dispute holds, quiet-hour adherence, and retention records.',
    capabilities: [
      'Immutable Financial & Access Audit Trail',
      'Debtor Consent & Lawful-Basis Registry',
      'Dispute Hold & Quiet-Hour Verification',
      'Regulatory Examination Exports',
    ],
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
      setErr('Enter your current password to update Multi-Factor Authentication.');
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
      label: 'Workspace Overview',
      icon: <LayoutDashboard className="w-5 h-5" strokeWidth={1.75} />,
      end: true,
      group: 'Workspace',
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
      <div className="space-y-6">
        <div>
          <h1 className="font-h1 text-h1 text-heading">{cfg.title}</h1>
          <p className="font-small text-small text-body mt-1">{cfg.subtitle}</p>
        </div>

        {msg && <AlertBanner tone="success">{msg}</AlertBanner>}
        {err && <AlertBanner tone="danger">{err}</AlertBanner>}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-grid-gap">
          <KpiCard
            label="Organization Account"
            value={user.tenant?.name ?? 'Active Organization'}
            delta={user.tenant?.status ?? 'active'}
            deltaTone="success"
            subtitle={`ID #${workspaceInfo?.isolated_tenant_id ?? user.tenant?.id ?? '1'}`}
            icon={iconByPrefix}
          />
          <KpiCard
            label="Settlement Currency & Locale"
            value={user.tenant?.base_currency_code ?? 'USD'}
            delta={(user.tenant?.default_language_code ?? 'en').toUpperCase()}
            deltaTone="primary"
            subtitle={user.tenant?.timezone ?? 'UTC'}
          />
          <KpiCard
            label="Role Access Scope"
            value={`${user.permissions.length} scopes`}
            delta={user.roles[0]?.name ?? portalPrefix}
            deltaTone="teal"
            subtitle="Case-level ACL enforced"
            icon={<Lock className="w-5 h-5" strokeWidth={1.75} />}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-grid-gap">
          <Card className="lg:col-span-7 space-y-4">
            <div>
              <h2 className="font-h3 text-h3 text-heading">Assigned Operational Capabilities</h2>
              <p className="font-small text-small text-body mt-1">
                Your organization profile, tenant isolation boundary, and role permissions are active.
              </p>
            </div>
            <div className="divide-y divide-border border-t border-border">
              {cfg.capabilities.map((cap) => (
                <div key={cap} className="py-3 flex items-center justify-between text-[13.5px]">
                  <span className="font-medium text-heading">{cap}</span>
                  <StatusBadge tone="teal" dot>
                    Provisioned
                  </StatusBadge>
                </div>
              ))}
            </div>
          </Card>

          <Card className="lg:col-span-5 space-y-3.5">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-primary-blue" strokeWidth={1.75} />
              <h2 className="font-h3 text-h3 text-heading">Multi-Factor Authentication</h2>
            </div>
            <p className="font-small text-small text-body">
              Require a 6-digit verification challenge at sign-in to protect sensitive financial and case records.
            </p>
            <Input
              label="Current password"
              type="password"
              value={mfaPassword}
              onChange={(e) => setMfaPassword(e.target.value)}
              placeholder="Confirm password to change MFA"
            />
            <div className="flex items-center justify-between pt-1">
              <ToggleSwitch
                checked={user.mfa_enabled}
                disabled={mfaSaving}
                onChange={handleToggleMfa}
                label={user.mfa_enabled ? 'MFA active' : 'MFA off'}
              />
              <Button
                variant="secondary"
                size="sm"
                loading={mfaSaving}
                onClick={() => handleToggleMfa(!user.mfa_enabled)}
              >
                {user.mfa_enabled ? 'Turn off' : 'Turn on'}
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </PortalShell>
  );
};
