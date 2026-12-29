import React, { useCallback, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import {
  Activity,
  Building2,
  CreditCard,
  Globe2,
  LayoutDashboard,
  Plus,
  RefreshCw,
  Settings2,
  ShieldAlert,
} from 'lucide-react';
import {
  AlertBanner,
  Button,
  Card,
  DataTable,
  DateInput,
  GroupedBarChart,
  Input,
  KpiCard,
  Modal,
  type PaginationMeta,
  PortalShell,
  PortfolioDonutChart,
  Select,
  StatusBadge,
  Tabs,
  ToggleSwitch,
} from '../../components';
import { useLocaleStore } from '../../i18n/useLocaleStore';
import { apiClient, type ApiEnvelope } from '../../services/apiClient';
import { useAuthStore } from '../../stores/authStore';

/* ============================================================================
   1. SUPER ADMIN OVERVIEW (/super-admin)
============================================================================ */
const SuperAdminOverview: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      const res = await apiClient.get<ApiEnvelope<any>>('/super-admin/overview');
      setData(res.data.data);
    } catch (e: any) {
      setErr(e?.response?.data?.message || 'Unable to load platform overview.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const kpis = data?.kpis ?? {
    total_tenants: 0,
    active_tenants: 0,
    pending_verifications: 0,
    total_users: 0,
    monthly_recurring_revenue_usd: 0,
    active_countries: 0,
    commission_validated_countries: 0,
  };

  const byType = data?.tenants_by_type ?? {};

  return (
    <div className="space-y-grid-gap">
      <div className="flex flex-wrap items-center justify-between gap-unit-3">
        <div>
          <h1 className="font-h1 text-h1 text-heading">Platform Governance Overview</h1>
          <p className="font-small text-small text-body">
            Global multi-tenant telemetry, jurisdiction compliance status, and SaaS subscription recurring revenue.
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          loading={loading}
          leftIcon={<RefreshCw className="w-4 h-4" strokeWidth={1.75} />}
          onClick={load}
        >
          Refresh Telemetry
        </Button>
      </div>

      {err && <AlertBanner tone="danger">{err}</AlertBanner>}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-grid-gap">
        <KpiCard
          label="Active & Trial Tenants"
          value={`${kpis.active_tenants} / ${kpis.total_tenants}`}
          delta={`${kpis.total_users} platform users`}
          deltaTone="primary"
          icon={<Building2 className="w-5 h-5" strokeWidth={1.75} />}
        />
        <KpiCard
          label="SaaS MRR (USD)"
          value={`$${Number(kpis.monthly_recurring_revenue_usd).toFixed(2)}`}
          delta="Recurring Subscriptions"
          deltaTone="teal"
          icon={<CreditCard className="w-5 h-5" strokeWidth={1.75} />}
        />
        <KpiCard
          label="Pending KYC Verifications"
          value={kpis.pending_verifications}
          delta={kpis.pending_verifications > 0 ? 'Action Required' : 'Queue Clear'}
          deltaTone={kpis.pending_verifications > 0 ? 'warning' : 'success'}
          icon={<ShieldAlert className="w-5 h-5" strokeWidth={1.75} />}
        />
        <KpiCard
          label="Active Jurisdictions"
          value={kpis.active_countries}
          delta={`${kpis.commission_validated_countries} commission-approved`}
          deltaTone="info"
          icon={<Globe2 className="w-5 h-5" strokeWidth={1.75} />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-grid-gap">
        <Card className="lg:col-span-5 space-y-unit-3">
          <h3 className="font-h3 text-h3 text-heading">Tenants by Ecosystem Segment</h3>
          <PortfolioDonutChart
            centerValue={String(kpis.total_tenants)}
            centerLabel="Tenants"
            slices={[
              { label: 'Creditors', value: Number(byType.creditor ?? 0), color: '#2563EB' },
              { label: 'Collection Agencies', value: Number(byType.agency ?? 0), color: '#0F766E' },
              { label: 'Legal Practices', value: Number(byType.legal_practice ?? 0), color: '#10243A' },
              { label: 'Debtor Workspaces', value: Number(byType.debtor_portal ?? 0), color: '#94A3B8' },
            ]}
          />
        </Card>

        <Card className="lg:col-span-7 space-y-unit-3">
          <h3 className="font-h3 text-h3 text-heading">Wave Roadmap & SaaS Capacity Baseline</h3>
          <GroupedBarChart
            primaryLabel="Active Subscriptions"
            secondaryLabel="Jurisdiction Rules"
            data={[
              { label: 'US', primary: 3, secondary: 1 },
              { label: 'DO', primary: 3, secondary: 1 },
              { label: 'ES', primary: 1, secondary: 1 },
              { label: 'MX', primary: 1, secondary: 1 },
            ]}
          />
        </Card>
      </div>

      <DataTable
        title="Recently Provisioned Tenants"
        subtitle="Latest creditor, agency, legal, and debtor workspaces across all countries"
        loading={loading}
        rows={data?.recent_tenants ?? []}
        rowKey={(r: any) => r.id}
        columns={[
          {
            key: 'name',
            header: 'Organization',
            render: (r: any) => (
              <div>
                <p className="font-semibold text-heading">{r.name}</p>
                <p className="font-caption text-caption text-body">{r.slug}</p>
              </div>
            ),
          },
          {
            key: 'type',
            header: 'Segment',
            render: (r: any) => <StatusBadge tone="primary">{r.tenant_type}</StatusBadge>,
          },
          {
            key: 'country',
            header: 'Jurisdiction',
            render: (r: any) => `${r.country?.name ?? 'Global'} (${r.base_currency_code})`,
          },
          {
            key: 'status',
            header: 'Status / KYC',
            render: (r: any) => (
              <div className="flex items-center gap-unit-1">
                <StatusBadge tone={r.status === 'active' ? 'success' : r.status === 'trial' ? 'info' : 'warning'} dot>
                  {r.status}
                </StatusBadge>
                <StatusBadge tone={r.verification_status === 'verified' ? 'teal' : 'warning'}>
                  {r.verification_status}
                </StatusBadge>
              </div>
            ),
          },
          {
            key: 'mrr',
            header: 'Plan (USD)',
            align: 'right',
            tabular: true,
            render: (r: any) =>
              r.active_subscription?.plan
                ? `${r.active_subscription.plan.name} ($${Number(r.active_subscription.plan.monthly_price_usd ?? 0).toFixed(2)})`
                : '—',
          },
        ]}
      />
    </div>
  );
};

/* ============================================================================
   2. TENANT MANAGEMENT (/super-admin/tenants)
============================================================================ */
const SuperAdminTenants: React.FC = () => {
  const [rows, setRows] = useState<any[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | undefined>();
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [govTenant, setGovTenant] = useState<any | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: '',
    tenant_type: 'creditor',
    tax_id: '',
    country_id: '2',
    base_currency_code: 'USD',
    default_language_code: 'en',
    plan_code: 'creditor-professional',
    admin_name: '',
    admin_email: '',
    admin_password: 'Collecta@2026',
  });

  const loadTenants = useCallback(
    async (page = 1) => {
      setLoading(true);
      try {
        const res = await apiClient.get<ApiEnvelope<any[]>>('/super-admin/tenants', {
          params: {
            page,
            search: search || undefined,
            tenant_type: typeFilter || undefined,
          },
        });
        setRows(res.data.data);
        setMeta(res.data.meta);
      } finally {
        setLoading(false);
      }
    },
    [search, typeFilter]
  );

  useEffect(() => {
    loadTenants(1);
  }, [loadTenants]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiClient.post('/super-admin/tenants', {
        ...form,
        country_id: Number(form.country_id),
      });
      setCreateOpen(false);
      setFeedback('New tenant workspace provisioned with isolated RBAC.');
      loadTenants(1);
    } finally {
      setSaving(false);
    }
  };

  const handleGovernanceSave = async () => {
    if (!govTenant) return;
    setSaving(true);
    try {
      await apiClient.patch(`/super-admin/tenants/${govTenant.id}/status`, {
        status: govTenant.status,
        verification_status: govTenant.verification_status,
        fibuin_referral_enabled: govTenant.fibuin_referral_enabled,
        optional_ai_enabled: govTenant.optional_ai_enabled,
      });
      setGovTenant(null);
      setFeedback('Tenant governance & boundary flags updated.');
      loadTenants(meta?.current_page ?? 1);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-grid-gap">
      <div className="flex flex-wrap items-center justify-between gap-unit-3">
        <div>
          <h1 className="font-h1 text-h1 text-heading">Multi-Tenant Workspaces</h1>
          <p className="font-small text-small text-body">
            Provision organizations, approve KYC verification, and govern FiBUIN referral & optional AI boundaries.
          </p>
        </div>
        <Button
          variant="primary"
          leftIcon={<Plus className="w-4 h-4" strokeWidth={1.75} />}
          onClick={() => setCreateOpen(true)}
        >
          Provision Tenant
        </Button>
      </div>

      {feedback && <AlertBanner tone="success">{feedback}</AlertBanner>}

      <DataTable
        title="Tenant Directory"
        loading={loading}
        rows={rows}
        rowKey={(r) => r.id}
        pagination={meta}
        onPageChange={loadTenants}
        toolbar={
          <div className="flex flex-wrap items-center gap-unit-2">
            <Input
              placeholder="Search name, slug, Tax ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-56"
            />
            <Select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              options={[
                { value: '', label: 'All Segments' },
                { value: 'creditor', label: 'Creditors' },
                { value: 'agency', label: 'Agencies' },
                { value: 'legal_practice', label: 'Legal Practices' },
                { value: 'debtor_portal', label: 'Debtor Portals' },
              ]}
            />
          </div>
        }
        columns={[
          {
            key: 'org',
            header: 'Workspace / Tax ID',
            render: (r) => (
              <div>
                <p className="font-semibold text-heading">{r.name}</p>
                <p className="font-caption text-caption text-body tabular-nums">
                  {r.tax_id || r.slug}
                </p>
              </div>
            ),
          },
          {
            key: 'segment',
            header: 'Type',
            render: (r) => <StatusBadge tone="primary">{r.tenant_type}</StatusBadge>,
          },
          {
            key: 'jurisdiction',
            header: 'Country / Currency',
            render: (r) => `${r.country?.iso2 ?? 'GL'} • ${r.base_currency_code}`,
          },
          {
            key: 'status',
            header: 'Status & KYC',
            render: (r) => (
              <div className="flex gap-1.5">
                <StatusBadge tone={r.status === 'active' ? 'success' : r.status === 'suspended' ? 'danger' : 'info'} dot>
                  {r.status}
                </StatusBadge>
                <StatusBadge tone={r.verification_status === 'verified' ? 'teal' : 'warning'}>
                  {r.verification_status}
                </StatusBadge>
              </div>
            ),
          },
          {
            key: 'boundaries',
            header: 'FiBUIN / Opt-AI',
            render: (r) => (
              <div className="font-caption text-caption space-x-1.5">
                <StatusBadge tone={r.fibuin_referral_enabled ? 'teal' : 'neutral'}>
                  FiBUIN: {r.fibuin_referral_enabled ? 'On' : 'Off'}
                </StatusBadge>
                <StatusBadge tone={r.optional_ai_enabled ? 'info' : 'neutral'}>
                  AI: {r.optional_ai_enabled ? 'Opt-In' : 'Off'}
                </StatusBadge>
              </div>
            ),
          },
          {
            key: 'users',
            header: 'Users',
            align: 'right',
            tabular: true,
            render: (r) => r.users_count ?? 1,
          },
          {
            key: 'actions',
            header: 'Govern',
            align: 'right',
            render: (r) => (
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<Settings2 className="w-3.5 h-3.5" strokeWidth={1.75} />}
                onClick={() => setGovTenant({ ...r })}
              >
                Manage
              </Button>
            ),
          },
        ]}
      />

      {/* Provision Tenant Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Provision Isolated Tenant Workspace"
        description="Creates organization tenant, subscription record, and primary administrator user."
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" loading={saving} onClick={handleCreate}>
              Create Workspace
            </Button>
          </>
        }
      >
        <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 gap-unit-3">
          <Input
            label="Organization Name"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <Select
            label="Segment"
            value={form.tenant_type}
            onChange={(e) => setForm({ ...form, tenant_type: e.target.value })}
            options={[
              { value: 'creditor', label: 'Creditor' },
              { value: 'agency', label: 'Collection Agency' },
              { value: 'independent_collector', label: 'Independent Collector' },
              { value: 'legal_practice', label: 'Legal Practice' },
            ]}
          />
          <Input
            label="Tax ID / RNC / EIN"
            value={form.tax_id}
            onChange={(e) => setForm({ ...form, tax_id: e.target.value })}
          />
          <Select
            label="Subscription Plan"
            value={form.plan_code}
            onChange={(e) => setForm({ ...form, plan_code: e.target.value })}
            options={[
              { value: 'creditor-starter', label: 'Starter ($29)' },
              { value: 'creditor-professional', label: 'Professional ($79)' },
              { value: 'creditor-business', label: 'Business ($149)' },
              { value: 'marketplace-agency', label: 'Agency ($99)' },
              { value: 'marketplace-legal', label: 'Legal ($29)' },
            ]}
          />
          <Select
            label="Base Currency"
            value={form.base_currency_code}
            onChange={(e) => setForm({ ...form, base_currency_code: e.target.value })}
            options={[
              { value: 'USD', label: 'USD ($)' },
              { value: 'DOP', label: 'DOP (RD$)' },
              { value: 'EUR', label: 'EUR (€)' },
            ]}
          />
          <Select
            label="Default Language"
            value={form.default_language_code}
            onChange={(e) => setForm({ ...form, default_language_code: e.target.value })}
            options={[
              { value: 'en', label: 'English (en)' },
              { value: 'es', label: 'Español (es)' },
            ]}
          />
          <Input
            label="Primary Admin Full Name"
            required
            value={form.admin_name}
            onChange={(e) => setForm({ ...form, admin_name: e.target.value })}
          />
          <Input
            label="Primary Admin Email"
            type="email"
            required
            value={form.admin_email}
            onChange={(e) => setForm({ ...form, admin_email: e.target.value })}
          />
        </form>
      </Modal>

      {/* Tenant Governance Modal */}
      <Modal
        open={Boolean(govTenant)}
        onClose={() => setGovTenant(null)}
        title={`Govern Tenant: ${govTenant?.name ?? ''}`}
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setGovTenant(null)}>
              Cancel
            </Button>
            <Button variant="primary" loading={saving} onClick={handleGovernanceSave}>
              Save Governance
            </Button>
          </>
        }
      >
        {govTenant && (
          <div className="space-y-unit-4">
            <Select
              label="Workspace Operational Status"
              value={govTenant.status}
              onChange={(e) => setGovTenant({ ...govTenant, status: e.target.value })}
              options={[
                { value: 'active', label: 'Active' },
                { value: 'trial', label: 'Trial' },
                { value: 'pending_verification', label: 'Pending Verification' },
                { value: 'suspended', label: 'Suspended' },
              ]}
            />
            <Select
              label="Business & License KYC Status"
              value={govTenant.verification_status}
              onChange={(e) =>
                setGovTenant({ ...govTenant, verification_status: e.target.value })
              }
              options={[
                { value: 'unverified', label: 'Unverified' },
                { value: 'pending', label: 'Pending Review' },
                { value: 'verified', label: 'Verified & Approved' },
                { value: 'rejected', label: 'Rejected' },
              ]}
            />
            <div className="pt-unit-2 border-t border-border space-y-unit-3">
              <ToggleSwitch
                checked={Boolean(govTenant.fibuin_referral_enabled)}
                onChange={(v) => setGovTenant({ ...govTenant, fibuin_referral_enabled: v })}
                label="Enable Optional FiBUIN Finance Connect Referral Link (Consent-Only)"
              />
              <ToggleSwitch
                checked={Boolean(govTenant.optional_ai_enabled)}
                onChange={(v) => setGovTenant({ ...govTenant, optional_ai_enabled: v })}
                label="Customer Cost-Authorized Optional AI Services (Advisory Only)"
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

/* ============================================================================
   3. LOCALIZATION, COMPLIANCE RULES & CURRENCIES (/super-admin/localization)
============================================================================ */
const SuperAdminLocalization: React.FC = () => {
  const [tab, setTab] = useState<'countries' | 'fx'>('countries');
  const [countries, setCountries] = useState<any[]>([]);
  const [currencies, setCurrencies] = useState<any[]>([]);
  const [rates, setRates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editCountry, setEditCountry] = useState<any | null>(null);
  const [ruleForm, setRuleForm] = useState<any>(null);
  const [fxForm, setFxForm] = useState({
    base_currency_code: 'USD',
    target_currency_code: 'DOP',
    rate: '60.40',
    effective_date: new Date().toISOString().slice(0, 10),
  });
  const [msg, setMsg] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [cRes, fxRes] = await Promise.all([
        apiClient.get<ApiEnvelope<any[]>>('/super-admin/countries'),
        apiClient.get<ApiEnvelope<{ currencies: any[]; exchange_rates: any[] }>>(
          '/super-admin/currencies-rates'
        ),
      ]);
      setCountries(cRes.data.data);
      setCurrencies(fxRes.data.data.currencies);
      setRates(fxRes.data.data.exchange_rates);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const openRuleModal = (c: any) => {
    const r = c.compliance_rules?.[0] ?? {
      quiet_hours_start: '20:00:00',
      quiet_hours_end: '08:00:00',
      max_contacts_per_day: 2,
      max_contacts_per_week: 5,
      allow_weekend_contact: false,
      allow_holiday_contact: false,
      requires_explicit_consent: true,
      consumer_debt_agency_license_required: true,
      pause_on_dispute: true,
      data_retention_months: 84,
      allowed_channels: ['email', 'sms', 'whatsapp', 'phone'],
      regulatory_framework: '',
    };
    setEditCountry(c);
    setRuleForm({
      ...r,
      commissions_legally_validated: Boolean(c.commissions_legally_validated),
    });
  };

  const saveCompliance = async () => {
    if (!editCountry || !ruleForm) return;
    await apiClient.put(`/super-admin/countries/${editCountry.id}/compliance`, ruleForm);
    setEditCountry(null);
    setMsg(`Compliance & commission validation updated for ${editCountry.name}.`);
    loadAll();
  };

  const saveFx = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiClient.post('/super-admin/exchange-rates', {
      ...fxForm,
      rate: Number(fxForm.rate),
    });
    setMsg(`Exchange rate ${fxForm.base_currency_code}/${fxForm.target_currency_code} recorded.`);
    loadAll();
  };

  return (
    <div className="space-y-grid-gap">
      <div>
        <h1 className="font-h1 text-h1 text-heading">Jurisdictions, Compliance & Multi-Currency</h1>
        <p className="font-small text-small text-body">
          Configure country-specific IDs, quiet hours, contact frequency caps, commission legal validation, and exchange-rate history.
        </p>
      </div>

      {msg && <AlertBanner tone="success">{msg}</AlertBanner>}

      <Tabs
        activeId={tab}
        onChange={(id) => setTab(id as 'countries' | 'fx')}
        tabs={[
          { id: 'countries', label: 'Jurisdiction Compliance Rules', count: countries.length },
          { id: 'fx', label: 'Currencies & FX Rates', count: currencies.length },
        ]}
      />

      {tab === 'countries' ? (
        <DataTable
          title="Configured Jurisdictions"
          loading={loading}
          rows={countries}
          rowKey={(c) => c.id}
          columns={[
            {
              key: 'country',
              header: 'Country',
              render: (c) => (
                <div>
                  <p className="font-semibold text-heading">
                    {c.name} ({c.iso2})
                  </p>
                  <p className="font-caption text-caption text-body">{c.region}</p>
                </div>
              ),
            },
            {
              key: 'ids',
              header: 'Local IDs & Tax',
              render: (c) => `${c.national_id_label} • ${c.tax_id_label} (${c.tax_rate_percent}%)`,
            },
            {
              key: 'limits',
              header: 'Quiet Hours & Caps',
              tabular: true,
              render: (c) => {
                const r = c.compliance_rules?.[0];
                return r
                  ? `${r.quiet_hours_start}–${r.quiet_hours_end} • ${r.max_contacts_per_day}/day, ${r.max_contacts_per_week}/wk`
                  : 'Default';
              },
            },
            {
              key: 'comm',
              header: 'Commissions Legal Gate',
              render: (c) => (
                <StatusBadge tone={c.commissions_legally_validated ? 'success' : 'warning'} dot>
                  {c.commissions_legally_validated ? 'Validated' : 'Pending Legal Sign-Off'}
                </StatusBadge>
              ),
            },
            {
              key: 'edit',
              header: 'Action',
              align: 'right',
              render: (c) => (
                <Button variant="secondary" size="sm" onClick={() => openRuleModal(c)}>
                  Configure Rules
                </Button>
              ),
            },
          ]}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-grid-gap">
          <Card className="lg:col-span-5 space-y-unit-4">
            <h3 className="font-h3 text-h3 text-heading">Record Exchange Rate</h3>
            <form onSubmit={saveFx} className="space-y-unit-3">
              <div className="grid grid-cols-2 gap-unit-2">
                <Select
                  label="Base Currency"
                  value={fxForm.base_currency_code}
                  onChange={(e) => setFxForm({ ...fxForm, base_currency_code: e.target.value })}
                  options={currencies.map((c) => ({ value: c.code, label: `${c.code} (${c.symbol})` }))}
                />
                <Select
                  label="Target Currency"
                  value={fxForm.target_currency_code}
                  onChange={(e) => setFxForm({ ...fxForm, target_currency_code: e.target.value })}
                  options={currencies
                    .filter((c) => c.code !== fxForm.base_currency_code)
                    .map((c) => ({ value: c.code, label: `${c.code} (${c.symbol})` }))}
                />
              </div>
              <Input
                label="Conversion Rate"
                type="number"
                step="0.0001"
                tabular
                required
                value={fxForm.rate}
                onChange={(e) => setFxForm({ ...fxForm, rate: e.target.value })}
              />
              <DateInput
                label="Effective Date"
                required
                value={fxForm.effective_date}
                onChange={(e) => setFxForm({ ...fxForm, effective_date: e.target.value })}
              />
              <Button type="submit" variant="primary" className="w-full">
                Publish FX Rate
              </Button>
            </form>
          </Card>

          <div className="lg:col-span-7">
            <DataTable
              title="Exchange Rate Ledger"
              compact
              loading={loading}
              rows={rates}
              rowKey={(r) => r.id}
              columns={[
                {
                  key: 'pair',
                  header: 'Currency Pair',
                  render: (r) => (
                    <span className="font-semibold">
                      {r.base_currency_code} → {r.target_currency_code}
                    </span>
                  ),
                },
                {
                  key: 'date',
                  header: 'Effective Date',
                  tabular: true,
                  render: (r) => r.effective_date,
                },
                {
                  key: 'rate',
                  header: 'Rate',
                  align: 'right',
                  tabular: true,
                  render: (r) => Number(r.rate).toFixed(4),
                },
                {
                  key: 'inv',
                  header: 'Inverse',
                  align: 'right',
                  tabular: true,
                  render: (r) => Number(r.inverse_rate).toFixed(6),
                },
              ]}
            />
          </div>
        </div>
      )}

      <Modal
        open={Boolean(editCountry && ruleForm)}
        onClose={() => setEditCountry(null)}
        title={`Compliance Rules: ${editCountry?.name ?? ''}`}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditCountry(null)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={saveCompliance}>
              Save Jurisdiction Policy
            </Button>
          </>
        }
      >
        {ruleForm && (
          <div className="space-y-unit-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-unit-3">
              <Input
                label="Quiet Start (HH:MM:SS)"
                tabular
                value={ruleForm.quiet_hours_start}
                onChange={(e) => setRuleForm({ ...ruleForm, quiet_hours_start: e.target.value })}
              />
              <Input
                label="Quiet End (HH:MM:SS)"
                tabular
                value={ruleForm.quiet_hours_end}
                onChange={(e) => setRuleForm({ ...ruleForm, quiet_hours_end: e.target.value })}
              />
              <Input
                label="Max Contacts / Day"
                type="number"
                tabular
                value={ruleForm.max_contacts_per_day}
                onChange={(e) =>
                  setRuleForm({ ...ruleForm, max_contacts_per_day: Number(e.target.value) })
                }
              />
              <Input
                label="Max Contacts / Week"
                type="number"
                tabular
                value={ruleForm.max_contacts_per_week}
                onChange={(e) =>
                  setRuleForm({ ...ruleForm, max_contacts_per_week: Number(e.target.value) })
                }
              />
            </div>

            <Input
              label="Regulatory Framework Reference"
              value={ruleForm.regulatory_framework || ''}
              onChange={(e) => setRuleForm({ ...ruleForm, regulatory_framework: e.target.value })}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-unit-3 pt-unit-2 border-t border-border">
              <ToggleSwitch
                checked={Boolean(ruleForm.pause_on_dispute)}
                onChange={(v) => setRuleForm({ ...ruleForm, pause_on_dispute: v })}
                label="Mandatory Auto-Pause on Debtor Dispute"
              />
              <ToggleSwitch
                checked={Boolean(ruleForm.requires_explicit_consent)}
                onChange={(v) => setRuleForm({ ...ruleForm, requires_explicit_consent: v })}
                label="Require Explicit Data & Channel Consent"
              />
              <ToggleSwitch
                checked={Boolean(ruleForm.consumer_debt_agency_license_required)}
                onChange={(v) =>
                  setRuleForm({ ...ruleForm, consumer_debt_agency_license_required: v })
                }
                label="Require Agency License for Consumer Debt"
              />
              <ToggleSwitch
                checked={Boolean(ruleForm.commissions_legally_validated)}
                onChange={(v) =>
                  setRuleForm({ ...ruleForm, commissions_legally_validated: v })
                }
                label="Contingency Commissions Permitted by Local Law"
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

/* ============================================================================
   4. SUBSCRIPTION PLANS (/super-admin/plans)
============================================================================ */
const SuperAdminPlans: React.FC = () => {
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<any | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiClient.get<ApiEnvelope<any[]>>('/super-admin/plans');
      setPlans(res.data.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const savePlan = async () => {
    if (!editing) return;
    await apiClient.put(`/super-admin/plans/${editing.id}`, {
      name: editing.name,
      monthly_price_usd: editing.is_custom_pricing ? null : Number(editing.monthly_price_usd),
      marketplace_commission_share_percent: Number(editing.marketplace_commission_share_percent),
      is_active: editing.is_active,
    });
    setEditing(null);
    setMsg('Subscription plan pricing & platform commission share updated.');
    load();
  };

  return (
    <div className="space-y-grid-gap">
      <div>
        <h1 className="font-h1 text-h1 text-heading">SaaS & Marketplace Plans</h1>
        <p className="font-small text-small text-body">
          Manage recurring creditor tiers, marketplace memberships, and Collecta ERP’s permitted agency fee share.
        </p>
      </div>

      {msg && <AlertBanner tone="success">{msg}</AlertBanner>}

      <DataTable
        title="Global Plan Catalog"
        loading={loading}
        rows={plans}
        rowKey={(p) => p.id}
        columns={[
          {
            key: 'name',
            header: 'Plan Name',
            render: (p) => (
              <div>
                <p className="font-semibold text-heading">{p.name}</p>
                <p className="font-caption text-caption text-body">{p.code}</p>
              </div>
            ),
          },
          {
            key: 'aud',
            header: 'Audience',
            render: (p) => <StatusBadge tone="primary">{p.target_audience}</StatusBadge>,
          },
          {
            key: 'price',
            header: 'Monthly USD',
            align: 'right',
            tabular: true,
            render: (p) =>
              p.is_custom_pricing
                ? 'Custom'
                : `$${Number(p.monthly_price_usd ?? 0).toFixed(2)}`,
          },
          {
            key: 'share',
            header: 'Platform Fee Share',
            align: 'right',
            tabular: true,
            render: (p) => `${Number(p.marketplace_commission_share_percent).toFixed(1)}%`,
          },
          {
            key: 'subs',
            header: 'Active Tenants',
            align: 'right',
            tabular: true,
            render: (p) => p.active_subscriptions_count ?? 0,
          },
          {
            key: 'action',
            header: 'Configure',
            align: 'right',
            render: (p) => (
              <Button variant="secondary" size="sm" onClick={() => setEditing({ ...p })}>
                Edit Plan
              </Button>
            ),
          },
        ]}
      />

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={`Edit Plan: ${editing?.name ?? ''}`}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={savePlan}>
              Save Plan
            </Button>
          </>
        }
      >
        {editing && (
          <div className="space-y-unit-3">
            <Input
              label="Plan Display Name"
              value={editing.name}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
            />
            {!editing.is_custom_pricing && (
              <Input
                label="Monthly Price (USD)"
                type="number"
                step="1"
                tabular
                value={editing.monthly_price_usd ?? 0}
                onChange={(e) =>
                  setEditing({ ...editing, monthly_price_usd: e.target.value })
                }
              />
            )}
            <Input
              label="Platform Share of Agency Fee (%)"
              type="number"
              step="0.5"
              tabular
              value={editing.marketplace_commission_share_percent}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  marketplace_commission_share_percent: e.target.value,
                })
              }
            />
            <ToggleSwitch
              checked={Boolean(editing.is_active)}
              onChange={(v) => setEditing({ ...editing, is_active: v })}
              label="Plan Active for New Signups"
            />
          </div>
        )}
      </Modal>
    </div>
  );
};

/* ============================================================================
   5. IMMUTABLE AUDIT LOGS & RBAC MATRIX (/super-admin/audit-logs)
============================================================================ */
const SuperAdminAuditAndRbac: React.FC = () => {
  const [tab, setTab] = useState<'audit' | 'rbac'>('audit');
  const [logs, setLogs] = useState<any[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | undefined>();
  const [roles, setRoles] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadAudit = useCallback(
    async (page = 1) => {
      setLoading(true);
      try {
        const [aRes, rRes] = await Promise.all([
          apiClient.get<ApiEnvelope<any[]>>('/super-admin/audit-logs', {
            params: { page, search: search || undefined },
          }),
          apiClient.get<ApiEnvelope<{ roles: any[] }>>('/super-admin/rbac/matrix'),
        ]);
        setLogs(aRes.data.data);
        setMeta(aRes.data.meta);
        setRoles(rRes.data.data.roles);
      } finally {
        setLoading(false);
      }
    },
    [search]
  );

  useEffect(() => {
    loadAudit(1);
  }, [loadAudit]);

  return (
    <div className="space-y-grid-gap">
      <div>
        <h1 className="font-h1 text-h1 text-heading">Immutable Audit Trail & RBAC Matrix</h1>
        <p className="font-small text-small text-body">
          Append-only compliance ledger and 12-role permission boundaries across all 7 route-prefixed portals.
        </p>
      </div>

      <Tabs
        activeId={tab}
        onChange={(id) => setTab(id as 'audit' | 'rbac')}
        tabs={[
          { id: 'audit', label: 'Immutable Audit Logs', count: meta?.total },
          { id: 'rbac', label: '12 System Roles & Permissions', count: roles.length },
        ]}
      />

      {tab === 'audit' ? (
        <DataTable
          title="Append-Only Compliance Events"
          loading={loading}
          rows={logs}
          rowKey={(l) => l.id}
          pagination={meta}
          onPageChange={loadAudit}
          toolbar={
            <Input
              placeholder="Filter event, module, IP..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-64"
            />
          }
          columns={[
            {
              key: 'time',
              header: 'Timestamp (UTC)',
              tabular: true,
              render: (l) => new Date(l.created_at).toLocaleString(),
            },
            {
              key: 'event',
              header: 'Event',
              render: (l) => <span className="font-semibold text-heading">{l.event}</span>,
            },
            {
              key: 'module',
              header: 'Module',
              render: (l) => <StatusBadge tone="teal">{l.module}</StatusBadge>,
            },
            {
              key: 'actor',
              header: 'Actor',
              render: (l) =>
                l.actor ? `${l.actor.name} (${l.actor.email})` : 'System / Guest',
            },
            {
              key: 'tenant',
              header: 'Tenant Context',
              render: (l) => l.tenant?.name ?? 'Global Platform',
            },
            {
              key: 'ip',
              header: 'IP Address',
              align: 'right',
              tabular: true,
              render: (l) => l.ip_address || '—',
            },
          ]}
        />
      ) : (
        <DataTable
          title="Role-Based Access Control Matrix"
          loading={loading}
          rows={roles}
          rowKey={(r) => r.id}
          columns={[
            {
              key: 'role',
              header: 'Role Name',
              render: (r) => (
                <div>
                  <p className="font-semibold text-heading">{r.name}</p>
                  <p className="font-caption text-caption text-body">{r.description}</p>
                </div>
              ),
            },
            {
              key: 'prefix',
              header: 'Route Prefix',
              render: (r) => <StatusBadge tone="primary">/{r.portal_prefix}/*</StatusBadge>,
            },
            {
              key: 'perms',
              header: 'Granted Permissions',
              align: 'right',
              tabular: true,
              render: (r) => `${r.permissions?.length ?? 0} capabilities`,
            },
          ]}
        />
      )}
    </div>
  );
};

/* ============================================================================
   SUPER ADMIN SHELL ROUTER (/super-admin/*)
============================================================================ */
export const SuperAdminPortal: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { locale, setLocale } = useLocaleStore();

  if (!user) return <Navigate to="/login" replace />;

  const navItems = [
    {
      to: '/super-admin',
      label: 'Overview',
      icon: <LayoutDashboard className="w-5 h-5" strokeWidth={1.75} />,
      end: true,
      group: 'Platform',
    },
    {
      to: '/super-admin/tenants',
      label: 'Organizations & KYC',
      icon: <Building2 className="w-5 h-5" strokeWidth={1.75} />,
      group: 'Platform',
    },
    {
      to: '/super-admin/localization',
      label: 'Jurisdictions & FX',
      icon: <Globe2 className="w-5 h-5" strokeWidth={1.75} />,
      group: 'Commercial & Rules',
    },
    {
      to: '/super-admin/plans',
      label: 'Subscription Plans',
      icon: <CreditCard className="w-5 h-5" strokeWidth={1.75} />,
      group: 'Commercial & Rules',
    },
    {
      to: '/super-admin/audit-logs',
      label: 'Audit Trail & RBAC',
      icon: <Activity className="w-5 h-5" strokeWidth={1.75} />,
      group: 'Security',
    },
  ];

  return (
    <PortalShell
      portalTitle="Super Admin"
      portalBadge="/super-admin"
      navItems={navItems}
      userName={user.name}
      userEmail={user.email}
      tenantName={user.tenant?.name ?? 'Collecta ERP Global HQ'}
      locale={locale}
      onLocaleChange={setLocale}
      onLogout={async () => {
        await logout();
        navigate('/login');
      }}
    >
      <Routes>
        <Route index element={<SuperAdminOverview />} />
        <Route path="tenants" element={<SuperAdminTenants />} />
        <Route path="localization" element={<SuperAdminLocalization />} />
        <Route path="plans" element={<SuperAdminPlans />} />
        <Route path="audit-logs" element={<SuperAdminAuditAndRbac />} />
        <Route path="*" element={<Navigate to="/super-admin" replace />} />
      </Routes>
    </PortalShell>
  );
};
