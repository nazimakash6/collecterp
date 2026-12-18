import React, { useCallback, useEffect, useState } from 'react';
import { KeyRound, Plus } from 'lucide-react';
import {
  AlertBanner,
  Button,
  Card,
  DataTable,
  Input,
  Modal,
  Select,
  StatusBadge,
  Tabs,
  ToggleSwitch,
} from '../../design-system';
import { apiClient, type ApiEnvelope } from '../../services/apiClient';
import { useAuthStore } from '../../stores/authStore';

export const AdminSettingsPage: React.FC = () => {
  const { user, token, setSession } = useAuthStore();
  const [tab, setTab] = useState<'profile' | 'branches' | 'policy' | 'security'>('profile');
  const [creditor, setCreditor] = useState<any>(null);
  const [policy, setPolicy] = useState<any>(null);
  const [branches, setBranches] = useState<any[]>([]);
  const [branchOpen, setBranchOpen] = useState(false);
  const [branchForm, setBranchForm] = useState({
    code: '',
    name: '',
    territory: '',
    city: '',
    manager_name: '',
    contact_email: '',
  });
  const [mfaPassword, setMfaPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const loadCreditor = useCallback(async () => {
    const res = await apiClient.get<ApiEnvelope<any>>('/admin/creditor');
    const c = res.data.data;
    setCreditor(c);
    setPolicy(c.settings);
    setBranches(c.branches ?? []);
  }, []);

  useEffect(() => {
    loadCreditor();
  }, [loadCreditor]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!creditor) return;
    setSaving(true);
    setErr(null);
    try {
      await apiClient.put('/admin/creditor/profile', {
        creditor_type: creditor.creditor_type || 'corporate',
        industry: creditor.industry || 'b2b_services',
        legal_name: creditor.legal_name,
        trade_name: creditor.trade_name,
        tax_id: creditor.tax_id,
        registration_number: creditor.registration_number,
        primary_email: creditor.primary_email,
        primary_phone: creditor.primary_phone,
        city: creditor.city,
        state_region: creditor.state_region,
        default_currency_code: creditor.default_currency_code || 'USD',
        settlement_bank_name: creditor.settlement_bank_name,
        settlement_account_masked: creditor.settlement_account_masked,
        merchant_gateway_provider: creditor.merchant_gateway_provider,
      });
      setMsg('Creditor legal profile & direct settlement bank settings saved.');
      loadCreditor();
    } catch (e: any) {
      setErr(e?.response?.data?.message || 'Failed to save creditor profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleSavePolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!policy) return;
    setSaving(true);
    setErr(null);
    try {
      await apiClient.put('/admin/creditor/policy', {
        auto_create_case_days_overdue: Number(policy.auto_create_case_days_overdue),
        eligible_external_referral_days: Number(policy.eligible_external_referral_days),
        eligible_legal_referral_days: Number(policy.eligible_legal_referral_days),
        max_collector_discount_percent: Number(policy.max_collector_discount_percent),
        supervisor_approval_discount_percent: Number(policy.supervisor_approval_discount_percent),
        max_installment_months: Number(policy.max_installment_months),
        default_late_interest_annual_percent: Number(policy.default_late_interest_annual_percent),
        allow_partial_payments: Boolean(policy.allow_partial_payments),
        allow_external_marketplace_referral: Boolean(policy.allow_external_marketplace_referral),
        require_explicit_referral_authorization: Boolean(
          policy.require_explicit_referral_authorization
        ),
        allow_fibuin_referral_link: Boolean(policy.allow_fibuin_referral_link),
        pause_automation_on_dispute: Boolean(policy.pause_automation_on_dispute),
        stop_reminders_on_payment: Boolean(policy.stop_reminders_on_payment),
        policy_notes: policy.policy_notes || '',
      });
      setMsg('Collection policies, approval limits & referral boundaries saved.');
      loadCreditor();
    } catch (e: any) {
      setErr(e?.response?.data?.message || 'Failed to save collection policy.');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateBranch = async () => {
    setSaving(true);
    try {
      await apiClient.post('/admin/creditor/branches', branchForm);
      setBranchOpen(false);
      setBranchForm({
        code: '',
        name: '',
        territory: '',
        city: '',
        manager_name: '',
        contact_email: '',
      });
      setMsg('Branch workspace added.');
      loadCreditor();
    } finally {
      setSaving(false);
    }
  };

  const handleToggleMfa = async (next: boolean) => {
    if (!mfaPassword) {
      setErr('Enter your current password to update Multi-Factor Authentication.');
      return;
    }
    setErr(null);
    setSaving(true);
    try {
      const res = await apiClient.post<ApiEnvelope<any>>('/auth/mfa/toggle', {
        enabled: next,
        current_password: mfaPassword,
      });
      if (token) setSession(token, res.data.data);
      setMfaPassword('');
      setMsg(`Multi-Factor Authentication ${next ? 'enabled' : 'disabled'}.`);
    } catch (e: any) {
      setErr(e?.response?.data?.errors?.current_password?.[0] || 'MFA toggle failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-grid-gap">
      <div>
        <h1 className="font-h1 text-h1 text-heading">Creditor Configuration &amp; Policies</h1>
        <p className="font-small text-small text-body">
          Configure legal identity, direct-to-creditor merchant routing, branches, settlement thresholds, and security.
        </p>
      </div>

      {msg && <AlertBanner tone="success">{msg}</AlertBanner>}
      {err && <AlertBanner tone="danger">{err}</AlertBanner>}

      <Tabs
        activeId={tab}
        onChange={(id) => setTab(id as any)}
        tabs={[
          { id: 'profile', label: 'Creditor Profile & Direct Settlement' },
          { id: 'policy', label: 'Collection & Referral Policies' },
          { id: 'branches', label: 'Branches & Territories', count: branches.length },
          { id: 'security', label: 'Account MFA Security' },
        ]}
      />

      {tab === 'profile' && creditor && (
        <Card>
          <form onSubmit={handleSaveProfile} className="space-y-unit-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-unit-3">
              <Input
                label="Legal Entity Name"
                required
                value={creditor.legal_name || ''}
                onChange={(e) => setCreditor({ ...creditor, legal_name: e.target.value })}
              />
              <Input
                label="Trade / Display Name"
                value={creditor.trade_name || ''}
                onChange={(e) => setCreditor({ ...creditor, trade_name: e.target.value })}
              />
              <Input
                label="Tax ID / RNC / EIN"
                tabular
                value={creditor.tax_id || ''}
                onChange={(e) => setCreditor({ ...creditor, tax_id: e.target.value })}
              />
              <Select
                label="Industry Vertical"
                value={creditor.industry || 'b2b_services'}
                onChange={(e) => setCreditor({ ...creditor, industry: e.target.value })}
                options={[
                  { value: 'banking', label: 'Banking & Credit Union' },
                  { value: 'telecom', label: 'Telecommunications' },
                  { value: 'retail', label: 'Retail & Wholesale' },
                  { value: 'education', label: 'School / University' },
                  { value: 'healthcare', label: 'Healthcare Provider' },
                  { value: 'property_management', label: 'Property Management' },
                  { value: 'b2b_services', label: 'Commercial / B2B Services' },
                ]}
              />
              <Select
                label="Default Reporting Currency"
                value={creditor.default_currency_code || 'USD'}
                onChange={(e) =>
                  setCreditor({ ...creditor, default_currency_code: e.target.value })
                }
                options={[
                  { value: 'USD', label: 'USD ($)' },
                  { value: 'DOP', label: 'DOP (RD$)' },
                  { value: 'EUR', label: 'EUR (€)' },
                  { value: 'MXN', label: 'MXN ($)' },
                ]}
              />
              <Input
                label="AR Contact Email"
                type="email"
                value={creditor.primary_email || ''}
                onChange={(e) => setCreditor({ ...creditor, primary_email: e.target.value })}
              />
              <Input
                label="Direct Settlement Bank Name"
                value={creditor.settlement_bank_name || ''}
                onChange={(e) =>
                  setCreditor({ ...creditor, settlement_bank_name: e.target.value })
                }
                placeholder="Non-custodial direct creditor bank"
              />
              <Input
                label="Masked Account Reference"
                tabular
                value={creditor.settlement_account_masked || ''}
                onChange={(e) =>
                  setCreditor({ ...creditor, settlement_account_masked: e.target.value })
                }
                placeholder="****8841"
              />
              <Select
                label="Direct Merchant Gateway"
                value={creditor.merchant_gateway_provider || 'stripe_direct'}
                onChange={(e) =>
                  setCreditor({ ...creditor, merchant_gateway_provider: e.target.value })
                }
                options={[
                  { value: 'stripe_direct', label: 'Stripe Direct Merchant' },
                  { value: 'azul_dr', label: 'AZUL Dominican Republic' },
                  { value: 'ach_direct', label: 'Direct Bank / ACH Transfer' },
                ]}
              />
            </div>

            <Button type="submit" variant="primary" loading={saving}>
              Save Creditor Profile
            </Button>
          </form>
        </Card>
      )}

      {tab === 'policy' && policy && (
        <Card>
          <form onSubmit={handleSavePolicy} className="space-y-unit-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-unit-3">
              <Input
                label="Auto-Open Case (Days Overdue)"
                type="number"
                tabular
                value={policy.auto_create_case_days_overdue}
                onChange={(e) =>
                  setPolicy({ ...policy, auto_create_case_days_overdue: e.target.value })
                }
              />
              <Input
                label="External Agency Eligibility (Days)"
                type="number"
                tabular
                value={policy.eligible_external_referral_days}
                onChange={(e) =>
                  setPolicy({ ...policy, eligible_external_referral_days: e.target.value })
                }
              />
              <Input
                label="Legal Referral Eligibility (Days)"
                type="number"
                tabular
                value={policy.eligible_legal_referral_days}
                onChange={(e) =>
                  setPolicy({ ...policy, eligible_legal_referral_days: e.target.value })
                }
              />
              <Input
                label="Max Collector Discount (%)"
                type="number"
                step="0.5"
                tabular
                value={policy.max_collector_discount_percent}
                onChange={(e) =>
                  setPolicy({ ...policy, max_collector_discount_percent: e.target.value })
                }
              />
              <Input
                label="Supervisor Approval Discount (%)"
                type="number"
                step="0.5"
                tabular
                value={policy.supervisor_approval_discount_percent}
                onChange={(e) =>
                  setPolicy({
                    ...policy,
                    supervisor_approval_discount_percent: e.target.value,
                  })
                }
              />
              <Input
                label="Max Installment Plan (Months)"
                type="number"
                tabular
                value={policy.max_installment_months}
                onChange={(e) => setPolicy({ ...policy, max_installment_months: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-unit-3 pt-unit-3 border-t border-border">
              <ToggleSwitch
                checked={Boolean(policy.pause_automation_on_dispute)}
                onChange={(v) => setPolicy({ ...policy, pause_automation_on_dispute: v })}
                label="Pause automated collections on active debtor dispute"
              />
              <ToggleSwitch
                checked={Boolean(policy.stop_reminders_on_payment)}
                onChange={(v) => setPolicy({ ...policy, stop_reminders_on_payment: v })}
                label="Stop reminders immediately upon confirmed payment"
              />
              <ToggleSwitch
                checked={Boolean(policy.require_explicit_referral_authorization)}
                onChange={(v) =>
                  setPolicy({ ...policy, require_explicit_referral_authorization: v })
                }
                label="Require explicit approval before marketplace agency referral"
              />
              <ToggleSwitch
                checked={Boolean(policy.allow_fibuin_referral_link)}
                onChange={(v) => setPolicy({ ...policy, allow_fibuin_referral_link: v })}
                label="Display optional FiBUIN Finance Connect link to debtors (Consent-only)"
              />
            </div>

            <Button type="submit" variant="primary" loading={saving}>
              Save Collection Policies
            </Button>
          </form>
        </Card>
      )}

      {tab === 'branches' && (
        <>
          <DataTable
            title="Creditor Branches & Regional Units"
            rows={branches}
            rowKey={(b) => b.id}
            toolbar={
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Plus className="w-4 h-4" strokeWidth={1.75} />}
                onClick={() => setBranchOpen(true)}
              >
                Add Branch
              </Button>
            }
            columns={[
              { key: 'code', header: 'Branch Code', tabular: true, render: (b) => b.code },
              { key: 'name', header: 'Branch Name', render: (b) => b.name },
              { key: 'terr', header: 'Territory / City', render: (b) => b.territory || b.city || '—' },
              { key: 'mgr', header: 'Manager', render: (b) => b.manager_name || '—' },
              {
                key: 'hq',
                header: 'Role',
                render: (b) => (
                  <StatusBadge tone={b.is_headquarters ? 'primary' : 'teal'}>
                    {b.is_headquarters ? 'Headquarters' : 'Regional Branch'}
                  </StatusBadge>
                ),
              },
            ]}
          />

          <Modal
            open={branchOpen}
            onClose={() => setBranchOpen(false)}
            title="Add Creditor Branch"
            size="md"
            footer={
              <>
                <Button variant="secondary" onClick={() => setBranchOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" loading={saving} onClick={handleCreateBranch}>
                  Create Branch
                </Button>
              </>
            }
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-unit-3">
              <Input
                label="Branch Code"
                required
                value={branchForm.code}
                onChange={(e) => setBranchForm({ ...branchForm, code: e.target.value })}
                placeholder="MIA-02"
              />
              <Input
                label="Branch Name"
                required
                value={branchForm.name}
                onChange={(e) => setBranchForm({ ...branchForm, name: e.target.value })}
                placeholder="Miami Regional Hub"
              />
              <Input
                label="Territory"
                value={branchForm.territory}
                onChange={(e) => setBranchForm({ ...branchForm, territory: e.target.value })}
              />
              <Input
                label="City"
                value={branchForm.city}
                onChange={(e) => setBranchForm({ ...branchForm, city: e.target.value })}
              />
              <Input
                label="Manager Name"
                value={branchForm.manager_name}
                onChange={(e) => setBranchForm({ ...branchForm, manager_name: e.target.value })}
              />
              <Input
                label="Branch Email"
                type="email"
                value={branchForm.contact_email}
                onChange={(e) => setBranchForm({ ...branchForm, contact_email: e.target.value })}
              />
            </div>
          </Modal>
        </>
      )}

      {tab === 'security' && user && (
        <Card className="max-w-lg space-y-unit-4">
          <div className="flex items-center gap-unit-2">
            <KeyRound className="w-5 h-5 text-primary-blue" strokeWidth={1.75} />
            <h3 className="font-h3 text-h3 text-heading">Multi-Factor Authentication (MFA)</h3>
          </div>
          <p className="font-small text-small text-body">
            Require a 6-digit verification challenge whenever signing into your Creditor Admin account.
          </p>
          <Input
            label="Current Password"
            type="password"
            value={mfaPassword}
            onChange={(e) => setMfaPassword(e.target.value)}
            placeholder="Confirm your current password"
          />
          <div className="flex items-center justify-between">
            <ToggleSwitch
              checked={user.mfa_enabled}
              onChange={handleToggleMfa}
              label={user.mfa_enabled ? 'MFA Enabled' : 'MFA Disabled'}
            />
            <Button
              variant="secondary"
              size="sm"
              loading={saving}
              onClick={() => handleToggleMfa(!user.mfa_enabled)}
            >
              {user.mfa_enabled ? 'Disable MFA' : 'Enable MFA'}
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
};
