import React, { useCallback, useEffect, useState } from 'react';
import {
  BookOpenCheck,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  FileCheck2,
  Handshake,
  Plus,
  Receipt as ReceiptIcon,
  RotateCcw,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import {
  AlertBanner,
  Button,
  Checkbox,
  DataTable,
  type DataColumn,
  DateInput,
  FileDropzone,
  Input,
  KpiCard,
  Modal,
  Select,
  StatusBadge,
  Tabs,
} from '../../components';
import { apiClient, type ApiEnvelope } from '../../services/apiClient';
import { formatMoney } from './AdminCollectionsOverview';

/* ============================================================================
   1. PAYMENT PLANS, SETTLEMENTS & PROMISES-TO-PAY (/admin/payment-plans) — COL-11
============================================================================ */
export const AdminPlansAndSettlementsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('plans');
  const [loading, setLoading] = useState(true);
  const [plans, setPlans] = useState<any[]>([]);
  const [settlements, setSettlements] = useState<any[]>([]);
  const [promises, setPromises] = useState<any[]>([]);
  const [policyLimits, setPolicyLimits] = useState<any>({
    max_collector_discount_percent: 10,
    supervisor_approval_discount_percent: 20,
    max_installment_months: 12,
  });
  const [debts, setDebts] = useState<any[]>([]);

  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [settlementModalOpen, setSettlementModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const [planForm, setPlanForm] = useState({
    debt_id: '',
    frequency: 'monthly',
    installments_count: '6',
    down_payment_amount: '0',
    discount_percent: '0',
    grace_period_days: '5',
    starts_on: new Date().toISOString().slice(0, 10),
    notes: '',
  });

  const [settlementForm, setSettlementForm] = useState({
    debt_id: '',
    discount_percent: '10',
    valid_until: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
    notes: 'Authorized voluntary lump-sum payoff offer.',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [plansRes, debtsRes] = await Promise.all([
        apiClient.get<ApiEnvelope<any>>('/admin/payment-plans'),
        apiClient.get<ApiEnvelope<any[]>>('/admin/debts', { params: { per_page: 100 } }),
      ]);
      const d = plansRes.data.data;
      setPlans(d.payment_plans || []);
      setSettlements(d.settlements || []);
      setPromises(d.promises_to_pay || []);
      if (d.policy_limits) setPolicyLimits(d.policy_limits);

      const openDebts = (debtsRes.data.data || []).filter(
        (x: any) => Number(x.balance?.total_outstanding ?? x.original_principal) > 0
      );
      setDebts(openDebts);

      if (openDebts[0] && !planForm.debt_id) {
        setPlanForm((prev) => ({ ...prev, debt_id: String(openDebts[0].id) }));
        setSettlementForm((prev) => ({ ...prev, debt_id: String(openDebts[0].id) }));
      }
    } finally {
      setLoading(false);
    }
  }, [planForm.debt_id]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleCreatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErr(null);
    try {
      await apiClient.post('/admin/payment-plans', {
        debt_id: Number(planForm.debt_id),
        frequency: planForm.frequency,
        installments_count: Number(planForm.installments_count),
        down_payment_amount: Number(planForm.down_payment_amount || 0),
        discount_percent: Number(planForm.discount_percent || 0),
        grace_period_days: Number(planForm.grace_period_days || 5),
        starts_on: planForm.starts_on,
        notes: planForm.notes || null,
      });
      setPlanModalOpen(false);
      setMsg('Installment payment plan created with deterministic penny-exact schedule.');
      await loadData();
    } catch (error: any) {
      setErr(error?.response?.data?.message || 'Failed to create payment plan.');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateSettlement = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErr(null);
    try {
      await apiClient.post('/admin/settlements', {
        debt_id: Number(settlementForm.debt_id),
        discount_percent: Number(settlementForm.discount_percent),
        valid_until: settlementForm.valid_until,
        notes: settlementForm.notes,
      });
      setSettlementModalOpen(false);
      setMsg('Discounted settlement offer created.');
      await loadData();
    } catch (error: any) {
      setErr(error?.response?.data?.message || 'Failed to create settlement proposal.');
    } finally {
      setSaving(false);
    }
  };

  const handlePlanDecision = async (planId: number, decision: 'approve' | 'cancel') => {
    setErr(null);
    try {
      await apiClient.patch(`/admin/payment-plans/${planId}/decision`, { decision });
      setMsg(`Payment plan ${decision === 'approve' ? 'approved' : 'cancelled'}.`);
      await loadData();
    } catch (error: any) {
      setErr(error?.response?.data?.message || 'Unable to update payment plan.');
    }
  };

  const handleSettlementDecision = async (settlementId: number, decision: 'approve' | 'reject') => {
    setErr(null);
    try {
      await apiClient.patch(`/admin/settlements/${settlementId}/decision`, { decision });
      setMsg(`Settlement proposal ${decision === 'approve' ? 'approved for debtor acceptance' : 'rejected'}.`);
      await loadData();
    } catch (error: any) {
      setErr(error?.response?.data?.message || 'Unable to update settlement.');
    }
  };

  const scheduledVolume = plans
    .filter((p) => p.status === 'active')
    .reduce((acc, p) => acc + Number(p.remaining_amount || 0), 0);
  const pendingSettlementsCount = settlements.filter(
    (s) => s.status === 'pending_supervisor_approval'
  ).length;

  const planColumns: DataColumn<any>[] = [
    {
      key: 'plan_number',
      header: 'Plan #',
      tabular: true,
      render: (p) => (
        <div>
          <span className="font-label text-label text-heading">{p.plan_number}</span>
          <span className="font-caption text-caption text-body block tabular-nums">
            {p.debt?.reference_number}
          </span>
        </div>
      ),
    },
    {
      key: 'debtor',
      header: 'Debtor',
      render: (p) => <span className="font-label text-label text-heading">{p.debtor?.full_name}</span>,
    },
    {
      key: 'terms',
      header: 'Schedule',
      tabular: true,
      render: (p) => (
        <span className="font-small text-small text-heading tabular-nums">
          {p.installments_count} × {p.frequency} (starts {p.starts_on})
        </span>
      ),
    },
    {
      key: 'total',
      header: 'Scheduled Total',
      align: 'right',
      tabular: true,
      render: (p) => (
        <span className="font-label text-label text-heading tabular-nums">
          {formatMoney(Number(p.total_scheduled_amount), p.currency_code)}
        </span>
      ),
    },
    {
      key: 'remaining',
      header: 'Remaining',
      align: 'right',
      tabular: true,
      render: (p) => (
        <span className="font-label text-label text-primary-blue tabular-nums">
          {formatMoney(Number(p.remaining_amount), p.currency_code)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (p) => (
        <StatusBadge
          tone={
            p.status === 'active' || p.status === 'completed'
              ? 'success'
              : p.status === 'pending_approval'
              ? 'warning'
              : 'neutral'
          }
          dot
        >
          {p.status}
        </StatusBadge>
      ),
    },
    {
      key: 'actions',
      header: 'Decision',
      align: 'right',
      render: (p) =>
        p.status === 'pending_approval' ? (
          <div className="inline-flex items-center gap-unit-2">
            <Button size="sm" variant="primary" onClick={() => handlePlanDecision(p.id, 'approve')}>
              Approve
            </Button>
            <Button size="sm" variant="ghost" onClick={() => handlePlanDecision(p.id, 'cancel')}>
              Reject
            </Button>
          </div>
        ) : (
          <span className="font-caption text-caption text-muted tabular-nums">
            {p.installments?.filter((i: any) => i.status === 'paid').length || 0}/
            {p.installments_count} paid
          </span>
        ),
    },
  ];

  const settlementColumns: DataColumn<any>[] = [
    {
      key: 'number',
      header: 'Settlement #',
      tabular: true,
      render: (s) => (
        <div>
          <span className="font-label text-label text-heading">{s.settlement_number}</span>
          <span className="font-caption text-caption text-body block tabular-nums">
            {s.debt?.reference_number}
          </span>
        </div>
      ),
    },
    {
      key: 'debtor',
      header: 'Debtor',
      render: (s) => <span className="font-label text-label text-heading">{s.debtor?.full_name}</span>,
    },
    {
      key: 'before',
      header: 'Prior Balance',
      align: 'right',
      tabular: true,
      render: (s) => (
        <span className="font-small text-small text-body tabular-nums">
          {formatMoney(Number(s.outstanding_before), s.currency_code)}
        </span>
      ),
    },
    {
      key: 'discount',
      header: 'Remission',
      align: 'right',
      tabular: true,
      render: (s) => (
        <StatusBadge tone={s.requires_supervisor_approval ? 'warning' : 'teal'}>
          -{s.discount_percent}% ({formatMoney(Number(s.discount_amount), s.currency_code)})
        </StatusBadge>
      ),
    },
    {
      key: 'agreed',
      header: 'Agreed Payoff',
      align: 'right',
      tabular: true,
      render: (s) => (
        <span className="font-label text-label text-heading tabular-nums">
          {formatMoney(Number(s.agreed_settlement_amount), s.currency_code)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (s) => (
        <StatusBadge
          tone={
            s.status === 'fulfilled' || s.status === 'accepted'
              ? 'success'
              : s.status === 'pending_supervisor_approval'
              ? 'warning'
              : s.status === 'rejected'
              ? 'danger'
              : 'info'
          }
          dot
        >
          {s.status}
        </StatusBadge>
      ),
    },
    {
      key: 'actions',
      header: 'Supervisor Action',
      align: 'right',
      render: (s) =>
        s.status === 'pending_supervisor_approval' ? (
          <div className="inline-flex items-center gap-unit-2">
            <Button
              size="sm"
              variant="primary"
              onClick={() => handleSettlementDecision(s.id, 'approve')}
            >
              Approve
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => handleSettlementDecision(s.id, 'reject')}
            >
              Reject
            </Button>
          </div>
        ) : (
          <span className="font-caption text-caption text-body tabular-nums">
            Valid thru {s.valid_until}
          </span>
        ),
    },
  ];

  const promiseColumns: DataColumn<any>[] = [
    {
      key: 'debtor',
      header: 'Debtor & Case',
      render: (p) => (
        <div>
          <p className="font-label text-label text-heading">{p.debtor?.full_name}</p>
          <p className="font-caption text-caption text-body tabular-nums">
            {p.collection_case?.case_number}
          </p>
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Promised Date',
      tabular: true,
      render: (p) => (
        <span className="font-label text-label text-heading tabular-nums">{p.promised_date}</span>
      ),
    },
    {
      key: 'channel',
      header: 'Channel',
      render: (p) => <StatusBadge tone="neutral">{p.payment_channel}</StatusBadge>,
    },
    {
      key: 'amount',
      header: 'Promised Amount',
      align: 'right',
      tabular: true,
      render: (p) => (
        <span className="font-label text-label text-heading tabular-nums">
          {formatMoney(Number(p.promised_amount), p.currency_code)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (p) => (
        <StatusBadge tone={p.status === 'fulfilled' ? 'success' : 'warning'} dot>
          {p.status}
        </StatusBadge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-unit-4">
        <div>
          <p className="font-label text-label text-primary-blue uppercase tracking-wider">
            COL-11 • Structured Installments, Settlements & Promises-to-Pay
          </p>
          <h1 className="font-h1 text-h1 text-heading mt-0.5">
            Payment Plans & Discounted Settlements
          </h1>
          <p className="font-small text-small text-body mt-1">
            Collector threshold: {policyLimits.max_collector_discount_percent}% max discount •{' '}
            {policyLimits.max_installment_months} max months before mandatory supervisor approval.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-unit-2">
          <Button
            variant="secondary"
            leftIcon={<Handshake className="w-4 h-4" strokeWidth={1.75} />}
            onClick={() => setSettlementModalOpen(true)}
          >
            Propose Settlement
          </Button>
          <Button
            variant="primary"
            leftIcon={<Plus className="w-4 h-4" strokeWidth={1.75} />}
            onClick={() => setPlanModalOpen(true)}
          >
            Create Payment Plan
          </Button>
        </div>
      </div>

      {msg && <AlertBanner tone="success">{msg}</AlertBanner>}
      {err && <AlertBanner tone="danger">{err}</AlertBanner>}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-grid-gap">
        <KpiCard
          label="Active Payment Plans"
          value={plans.filter((p) => p.status === 'active').length}
          delta={`${plans.length} Total Plans`}
          deltaTone="primary"
          icon={<CalendarClock className="w-5 h-5" strokeWidth={1.75} />}
        />
        <KpiCard
          label="Remaining Scheduled Balance"
          value={formatMoney(scheduledVolume, 'USD')}
          delta="Installment Commitments"
          deltaTone="teal"
          icon={<FileCheck2 className="w-5 h-5" strokeWidth={1.75} />}
        />
        <KpiCard
          label="Pending Supervisor Approvals"
          value={pendingSettlementsCount}
          delta={pendingSettlementsCount > 0 ? 'Action Required' : 'Queue Clear'}
          deltaTone={pendingSettlementsCount > 0 ? 'warning' : 'success'}
          icon={<Handshake className="w-5 h-5" strokeWidth={1.75} />}
        />
        <KpiCard
          label="Tracked Promises-to-Pay"
          value={promises.length}
          delta="Auto-Verified on Receipt"
          deltaTone="info"
          icon={<CheckCircle2 className="w-5 h-5" strokeWidth={1.75} />}
        />
      </div>

      <Tabs
        activeId={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: 'plans', label: 'Installment Plans', count: plans.length },
          { id: 'settlements', label: 'Discounted Settlements', count: settlements.length },
          { id: 'promises', label: 'Promises to Pay', count: promises.length },
        ]}
      />

      {activeTab === 'plans' && (
        <DataTable
          title="Installment Payment Schedules"
          subtitle="Weekly, biweekly, and monthly plans with down payments, grace periods, and automatic payment waterfall tracking"
          columns={planColumns}
          rows={plans}
          rowKey={(p) => p.id}
          loading={loading}
        />
      )}

      {activeTab === 'settlements' && (
        <DataTable
          title="Discounted Lump-Sum Settlement Proposals"
          subtitle="Supervisor approval required whenever remission exceeds collector authority"
          columns={settlementColumns}
          rows={settlements}
          rowKey={(s) => s.id}
          loading={loading}
        />
      )}

      {activeTab === 'promises' && (
        <DataTable
          title="Debtor Promises-to-Pay Commitments"
          columns={promiseColumns}
          rows={promises}
          rowKey={(p) => p.id}
          loading={loading}
        />
      )}

      {/* Create Payment Plan Modal */}
      <Modal
        open={planModalOpen}
        onClose={() => setPlanModalOpen(false)}
        title="Create Installment Payment Plan"
        description="Generates an exact penny-reconciled installment schedule."
        footer={
          <>
            <Button variant="secondary" onClick={() => setPlanModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="create-plan-form" loading={saving}>
              Create Plan
            </Button>
          </>
        }
      >
        <form id="create-plan-form" onSubmit={handleCreatePlan} className="space-y-unit-4">
          <Select
            label="Target Receivable Obligation"
            required
            value={planForm.debt_id}
            onChange={(e) => setPlanForm({ ...planForm, debt_id: e.target.value })}
            options={debts.map((d) => ({
              value: String(d.id),
              label: `${d.reference_number} — ${d.debtor?.full_name} (${formatMoney(
                Number(d.balance?.total_outstanding ?? d.original_principal),
                d.currency_code
              )})`,
            }))}
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-unit-3">
            <Select
              label="Frequency"
              value={planForm.frequency}
              onChange={(e) => setPlanForm({ ...planForm, frequency: e.target.value })}
              options={[
                { value: 'weekly', label: 'Weekly' },
                { value: 'biweekly', label: 'Biweekly' },
                { value: 'monthly', label: 'Monthly' },
              ]}
            />
            <Input
              label="Installments"
              type="number"
              min={2}
              max={60}
              tabular
              required
              value={planForm.installments_count}
              onChange={(e) => setPlanForm({ ...planForm, installments_count: e.target.value })}
            />
            <DateInput
              label="First Due Date"
              required
              value={planForm.starts_on}
              onChange={(e) => setPlanForm({ ...planForm, starts_on: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-unit-3">
            <Input
              label="Down Payment"
              type="number"
              step="0.01"
              tabular
              value={planForm.down_payment_amount}
              onChange={(e) => setPlanForm({ ...planForm, down_payment_amount: e.target.value })}
            />
            <Input
              label="Discount (%)"
              type="number"
              step="0.5"
              tabular
              value={planForm.discount_percent}
              onChange={(e) => setPlanForm({ ...planForm, discount_percent: e.target.value })}
            />
            <Input
              label="Grace Days"
              type="number"
              tabular
              value={planForm.grace_period_days}
              onChange={(e) => setPlanForm({ ...planForm, grace_period_days: e.target.value })}
            />
          </div>
          <Input
            label="Terms & Notes"
            value={planForm.notes}
            onChange={(e) => setPlanForm({ ...planForm, notes: e.target.value })}
            placeholder="Voluntary restructuring agreement..."
          />
        </form>
      </Modal>

      {/* Propose Settlement Modal */}
      <Modal
        open={settlementModalOpen}
        onClose={() => setSettlementModalOpen(false)}
        title="Propose Discounted Settlement"
        description="Offer a time-bounded lump-sum remission to close the receivable."
        footer={
          <>
            <Button variant="secondary" onClick={() => setSettlementModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="create-settlement-form" loading={saving}>
              Create Settlement Offer
            </Button>
          </>
        }
      >
        <form id="create-settlement-form" onSubmit={handleCreateSettlement} className="space-y-unit-4">
          <Select
            label="Target Receivable Obligation"
            required
            value={settlementForm.debt_id}
            onChange={(e) => setSettlementForm({ ...settlementForm, debt_id: e.target.value })}
            options={debts.map((d) => ({
              value: String(d.id),
              label: `${d.reference_number} — ${d.debtor?.full_name} (${formatMoney(
                Number(d.balance?.total_outstanding ?? d.original_principal),
                d.currency_code
              )})`,
            }))}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-unit-4">
            <Input
              label="Remission Discount (%)"
              type="number"
              step="0.5"
              min={1}
              max={90}
              tabular
              required
              value={settlementForm.discount_percent}
              onChange={(e) =>
                setSettlementForm({ ...settlementForm, discount_percent: e.target.value })
              }
            />
            <DateInput
              label="Offer Valid Until"
              required
              value={settlementForm.valid_until}
              onChange={(e) =>
                setSettlementForm({ ...settlementForm, valid_until: e.target.value })
              }
            />
          </div>
          <Input
            label="Notes"
            value={settlementForm.notes}
            onChange={(e) => setSettlementForm({ ...settlementForm, notes: e.target.value })}
          />
        </form>
      </Modal>
    </div>
  );
};

/* ============================================================================
   2. DIRECT PAYMENTS, RECEIPTS, DOUBLE-ENTRY GL & RECONCILIATION (/admin/payments)
============================================================================ */
export const AdminPaymentsAndAccountingPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('payments');
  const [loading, setLoading] = useState(true);
  const [kpis, setKpis] = useState<any>({
    verified_direct_volume: 0,
    pending_verification_count: 0,
    active_payment_links_count: 0,
    refunded_total: 0,
  });
  const [payments, setPayments] = useState<any[]>([]);
  const [receipts, setReceipts] = useState<any[]>([]);
  const [ledgerSummary, setLedgerSummary] = useState<any>({
    total_posted_debits: 0,
    total_posted_credits: 0,
    is_trial_balance_valid: true,
    unreconciled_entries_count: 0,
    direct_creditor_bank_net: 0,
  });
  const [journalEntries, setJournalEntries] = useState<any[]>([]);
  const [reconciliations, setReconciliations] = useState<any[]>([]);
  const [debts, setDebts] = useState<any[]>([]);

  const [payModalOpen, setPayModalOpen] = useState(false);
  const [recModalOpen, setRecModalOpen] = useState(false);
  const [refundTarget, setRefundTarget] = useState<any | null>(null);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const [payForm, setPayForm] = useState({
    debt_id: '',
    payment_mode: 'online',
    payment_method: 'bank_transfer',
    amount: '15000',
    gateway_reference: '',
    generate_link_only: false,
    notes: '',
  });

  const [recForm, setRecForm] = useState({
    period_start: new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10),
    period_end: new Date().toISOString().slice(0, 10),
    currency_code: 'USD',
    statement_balance: '25000',
    notes: 'Monthly JPMorgan Commercial Treasury statement match.',
  });

  const [refundForm, setRefundForm] = useState({
    amount: '',
    reason: 'Duplicate wire remittance adjustment',
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [payRes, glRes, debtsRes] = await Promise.all([
        apiClient.get<ApiEnvelope<any>>('/admin/payments'),
        apiClient.get<ApiEnvelope<any>>('/admin/accounting/ledger'),
        apiClient.get<ApiEnvelope<any[]>>('/admin/debts', { params: { per_page: 100 } }),
      ]);

      const pd = payRes.data.data;
      setKpis(pd.kpis || {});
      setPayments(pd.payments || []);
      setReceipts(pd.receipts || []);

      const gd = glRes.data.data;
      setLedgerSummary(gd.summary || {});
      setJournalEntries(gd.journal_entries || []);
      setReconciliations(gd.reconciliations || []);
      if (gd.summary?.direct_creditor_bank_net !== undefined) {
        setRecForm((prev) => ({
          ...prev,
          statement_balance: String(gd.summary.direct_creditor_bank_net),
        }));
      }

      const allDebts = debtsRes.data.data || [];
      setDebts(allDebts);
      if (allDebts[0] && !payForm.debt_id) {
        setPayForm((prev) => ({ ...prev, debt_id: String(allDebts[0].id) }));
      }
    } finally {
      setLoading(false);
    }
  }, [payForm.debt_id]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErr(null);
    try {
      const fd = new FormData();
      fd.append('debt_id', payForm.debt_id);
      fd.append('payment_mode', payForm.payment_mode);
      fd.append('payment_method', payForm.payment_method);
      fd.append('amount', payForm.amount);
      if (payForm.gateway_reference) fd.append('gateway_reference', payForm.gateway_reference);
      if (payForm.generate_link_only) fd.append('generate_link_only', '1');
      if (payForm.notes) fd.append('notes', payForm.notes);
      if (proofFile) fd.append('proof_file', proofFile);

      await apiClient.post('/admin/payments', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setPayModalOpen(false);
      setProofFile(null);
      setMsg(
        payForm.generate_link_only
          ? 'Direct creditor payment link generated.'
          : payForm.payment_mode === 'offline'
          ? 'Offline payment logged and queued for verification.'
          : 'Online payment verified, waterfall allocated, receipt issued, and GL posted.'
      );
      await loadAll();
    } catch (error: any) {
      setErr(error?.response?.data?.message || 'Failed to record payment.');
    } finally {
      setSaving(false);
    }
  };

  const handleVerifyOffline = async (paymentId: number, decision: 'verify' | 'reject') => {
    setErr(null);
    try {
      await apiClient.patch(`/admin/payments/${paymentId}/verify`, { decision });
      setMsg(
        decision === 'verify'
          ? 'Offline payment verified: waterfall allocated (Fees → Penalties → Interest → Principal) & GL journal posted.'
          : 'Offline payment proof rejected.'
      );
      await loadAll();
    } catch (error: any) {
      setErr(error?.response?.data?.message || 'Verification failed.');
    }
  };

  const handleRefund = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refundTarget) return;
    setSaving(true);
    setErr(null);
    try {
      await apiClient.post(`/admin/payments/${refundTarget.id}/refund`, {
        amount: Number(refundForm.amount),
        reason: refundForm.reason,
      });
      setRefundTarget(null);
      setMsg('Refund processed, receivable balance restored, and reversal GL entry posted.');
      await loadAll();
    } catch (error: any) {
      setErr(error?.response?.data?.message || 'Unable to process refund.');
    } finally {
      setSaving(false);
    }
  };

  const handleRunReconciliation = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErr(null);
    try {
      const res = await apiClient.post<ApiEnvelope<any>>('/admin/accounting/reconciliations', {
        ...recForm,
        statement_balance: Number(recForm.statement_balance),
      });
      setRecModalOpen(false);
      const rec = res.data.data;
      setMsg(
        `Reconciliation ${rec.reconciliation_number} completed: ${String(rec.status).toUpperCase()} (Difference: ${formatMoney(
          Number(rec.difference_amount),
          rec.currency_code
        )}).`
      );
      await loadAll();
    } catch (error: any) {
      setErr(error?.response?.data?.message || 'Reconciliation failed.');
    } finally {
      setSaving(false);
    }
  };

  const paymentColumns: DataColumn<any>[] = [
    {
      key: 'number',
      header: 'Payment #',
      tabular: true,
      render: (p) => (
        <div>
          <span className="font-label text-label text-heading">{p.payment_number}</span>
          <span className="font-caption text-caption text-body block tabular-nums">
            {p.debt?.reference_number}
          </span>
        </div>
      ),
    },
    {
      key: 'debtor',
      header: 'Debtor',
      render: (p) => <span className="font-label text-label text-heading">{p.debtor?.full_name}</span>,
    },
    {
      key: 'method',
      header: 'Mode & Channel',
      render: (p) => (
        <div className="flex items-center gap-unit-1">
          <StatusBadge tone={p.payment_mode === 'online' ? 'primary' : 'neutral'}>
            {p.payment_mode}
          </StatusBadge>
          <span className="font-caption text-caption text-body">{p.payment_method}</span>
        </div>
      ),
    },
    {
      key: 'custody',
      header: 'Settlement Custody',
      render: () => (
        <StatusBadge tone="teal" dot>
          Direct to Creditor
        </StatusBadge>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      tabular: true,
      render: (p) => (
        <span className="font-label text-label text-heading tabular-nums">
          {formatMoney(Number(p.amount), p.currency_code)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (p) => (
        <StatusBadge
          tone={
            p.status === 'verified' || p.status === 'reconciled'
              ? 'success'
              : p.status === 'pending_verification'
              ? 'warning'
              : p.status === 'rejected' || p.status === 'refunded'
              ? 'danger'
              : 'info'
          }
          dot
        >
          {p.status}
        </StatusBadge>
      ),
    },
    {
      key: 'actions',
      header: 'Treasury Action',
      align: 'right',
      render: (p) =>
        p.status === 'pending_verification' || p.status === 'pending_link' ? (
          <div className="inline-flex items-center gap-unit-2">
            <Button size="sm" variant="primary" onClick={() => handleVerifyOffline(p.id, 'verify')}>
              Verify & Allocate
            </Button>
            <Button size="sm" variant="ghost" onClick={() => handleVerifyOffline(p.id, 'reject')}>
              Reject
            </Button>
          </div>
        ) : p.status === 'verified' || p.status === 'reconciled' ? (
          <Button
            size="sm"
            variant="secondary"
            leftIcon={<RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />}
            onClick={() => {
              setRefundTarget(p);
              setRefundForm({ amount: String(p.amount), reason: 'Authorized overpayment refund' });
            }}
          >
            Refund
          </Button>
        ) : (
          <span className="font-caption text-caption text-muted">—</span>
        ),
    },
  ];

  const receiptColumns: DataColumn<any>[] = [
    {
      key: 'receipt',
      header: 'Receipt #',
      tabular: true,
      render: (r) => <span className="font-label text-label text-heading">{r.receipt_number}</span>,
    },
    {
      key: 'debtor',
      header: 'Debtor',
      render: (r) => <span className="font-small text-small text-heading">{r.debtor?.full_name}</span>,
    },
    {
      key: 'waterfall',
      header: 'Waterfall Allocation (Fees →Penalties →Interest →Principal)',
      tabular: true,
      render: (r) => {
        const w = r.payload_snapshot?.waterfall;
        if (!w) return <span className="font-caption text-caption text-muted">Standard Receipt</span>;
        return (
          <span className="font-caption text-caption text-body tabular-nums">
            Fees: {formatMoney(Number(w.allocated_to_fees || 0), r.currency_code)} • Pen:{' '}
            {formatMoney(Number(w.allocated_to_penalties || 0), r.currency_code)} • Int:{' '}
            {formatMoney(Number(w.allocated_to_interest || 0), r.currency_code)} • Prin:{' '}
            {formatMoney(Number(w.allocated_to_principal || 0), r.currency_code)}
          </span>
        );
      },
    },
    {
      key: 'amount',
      header: 'Total Allocated',
      align: 'right',
      tabular: true,
      render: (r) => (
        <span className="font-label text-label text-teal tabular-nums">
          {formatMoney(Number(r.amount), r.currency_code)}
        </span>
      ),
    },
  ];

  const journalColumns: DataColumn<any>[] = [
    {
      key: 'entry_number',
      header: 'Journal #',
      tabular: true,
      render: (j) => (
        <div>
          <span className="font-label text-label text-heading">{j.entry_number}</span>
          <span className="font-caption text-caption text-body block tabular-nums">
            {j.entry_date}
          </span>
        </div>
      ),
    },
    {
      key: 'source',
      header: 'Source',
      render: (j) => <StatusBadge tone="primary">{j.source_type}</StatusBadge>,
    },
    {
      key: 'lines',
      header: 'Double-Entry Account Postings',
      render: (j) => (
        <div className="space-y-0.5">
          <p className="font-small text-small text-heading font-medium">{j.memo}</p>
          {(j.lines || []).map((ln: any) => (
            <p key={ln.id} className="font-caption text-caption text-body tabular-nums">
              [{ln.account_code}] {ln.account_name}:{' '}
              {Number(ln.debit_amount) > 0
                ? `Dr ${formatMoney(Number(ln.debit_amount), j.currency_code)}`
                : `Cr ${formatMoney(Number(ln.credit_amount), j.currency_code)}`}
            </p>
          ))}
        </div>
      ),
    },
    {
      key: 'debit',
      header: 'Total Debit',
      align: 'right',
      tabular: true,
      render: (j) => (
        <span className="font-label text-label text-heading tabular-nums">
          {formatMoney(Number(j.total_debit), j.currency_code)}
        </span>
      ),
    },
    {
      key: 'credit',
      header: 'Total Credit',
      align: 'right',
      tabular: true,
      render: (j) => (
        <span className="font-label text-label text-heading tabular-nums">
          {formatMoney(Number(j.total_credit), j.currency_code)}
        </span>
      ),
    },
  ];

  const recColumns: DataColumn<any>[] = [
    {
      key: 'num',
      header: 'Reconciliation #',
      tabular: true,
      render: (r) => (
        <span className="font-label text-label text-heading">{r.reconciliation_number}</span>
      ),
    },
    {
      key: 'period',
      header: 'Statement Period',
      tabular: true,
      render: (r) => (
        <span className="font-small text-small text-heading tabular-nums">
          {r.period_start} → {r.period_end}
        </span>
      ),
    },
    {
      key: 'statement',
      header: 'Statement Balance',
      align: 'right',
      tabular: true,
      render: (r) => formatMoney(Number(r.statement_balance), r.currency_code),
    },
    {
      key: 'ledger',
      header: 'GL 1010 Balance',
      align: 'right',
      tabular: true,
      render: (r) => formatMoney(Number(r.ledger_balance), r.currency_code),
    },
    {
      key: 'diff',
      header: 'Variance',
      align: 'right',
      tabular: true,
      render: (r) => (
        <span className="font-label text-label text-heading tabular-nums">
          {formatMoney(Number(r.difference_amount), r.currency_code)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <StatusBadge tone={r.status === 'balanced' ? 'success' : 'warning'} dot>
          {r.status}
        </StatusBadge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-unit-4">
        <div>
          <p className="font-label text-label text-primary-blue uppercase tracking-wider">
            COL-12 & COL-13 • Non-Custodial Payments, Waterfall Allocation & Double-Entry GL
          </p>
          <h1 className="font-h1 text-h1 text-heading mt-0.5">
            Payments, Receipts & Accounting Reconciliation
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-unit-2">
          <Button
            variant="secondary"
            leftIcon={<Scale className="w-4 h-4" strokeWidth={1.75} />}
            onClick={() => setRecModalOpen(true)}
          >
            Run Bank Reconciliation
          </Button>
          <Button
            variant="primary"
            leftIcon={<Plus className="w-4 h-4" strokeWidth={1.75} />}
            onClick={() => setPayModalOpen(true)}
          >
            Record Payment / Pay Link
          </Button>
        </div>
      </div>

      <AlertBanner tone="info" title="Non-Custodial Direct Settlement Boundary">
        All online and offline debtor payments settle directly into your verified creditor bank
        account or merchant gateway. Collecta ERP never holds or custodies third-party funds.
      </AlertBanner>

      {msg && <AlertBanner tone="success">{msg}</AlertBanner>}
      {err && <AlertBanner tone="danger">{err}</AlertBanner>}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-grid-gap">
        <KpiCard
          label="Verified Direct Volume"
          value={formatMoney(Number(kpis.verified_direct_volume || 0), 'USD')}
          delta="Settled to Creditor"
          deltaTone="teal"
          icon={<CreditCard className="w-5 h-5" strokeWidth={1.75} />}
        />
        <KpiCard
          label="Pending Offline Verification"
          value={kpis.pending_verification_count || 0}
          delta={kpis.pending_verification_count > 0 ? 'Proofs Awaiting Review' : 'All Verified'}
          deltaTone={kpis.pending_verification_count > 0 ? 'warning' : 'success'}
          icon={<ShieldCheck className="w-5 h-5" strokeWidth={1.75} />}
        />
        <KpiCard
          label="GL Trial Balance"
          value={formatMoney(Number(ledgerSummary.total_posted_debits || 0), 'USD')}
          delta={ledgerSummary.is_trial_balance_valid ? 'Balanced (Dr = Cr)' : 'Discrepancy'}
          deltaTone={ledgerSummary.is_trial_balance_valid ? 'success' : 'danger'}
          icon={<BookOpenCheck className="w-5 h-5" strokeWidth={1.75} />}
        />
        <KpiCard
          label="Issued Official Receipts"
          value={receipts.length}
          delta={`${ledgerSummary.unreconciled_entries_count || 0} Unreconciled JEs`}
          deltaTone="primary"
          icon={<ReceiptIcon className="w-5 h-5" strokeWidth={1.75} />}
        />
      </div>

      <Tabs
        activeId={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: 'payments', label: 'Payments & Offline Proofs', count: payments.length },
          { id: 'receipts', label: 'Waterfall Receipts', count: receipts.length },
          { id: 'journal', label: 'Double-Entry GL Journal', count: journalEntries.length },
          { id: 'reconciliations', label: 'Statement Reconciliations', count: reconciliations.length },
        ]}
      />

      {activeTab === 'payments' && (
        <DataTable
          title="Direct Creditor Payment Register"
          subtitle="Verify offline deposit proofs to trigger automatic waterfall bucket clearance and GL posting"
          columns={paymentColumns}
          rows={payments}
          rowKey={(p) => p.id}
          loading={loading}
        />
      )}

      {activeTab === 'receipts' && (
        <DataTable
          title="Immutable Payment Receipts & Bucket Allocation"
          columns={receiptColumns}
          rows={receipts}
          rowKey={(r) => r.id}
          loading={loading}
        />
      )}

      {activeTab === 'journal' && (
        <DataTable
          title="Double-Entry General Ledger Postings"
          subtitle="Balanced debit/credit journal lines across 1010 Bank, 1200 AR Principal, 4110–4130 Interest/Penalties/Fees, and 5210 Settlement Discounts"
          columns={journalColumns}
          rows={journalEntries}
          rowKey={(j) => j.id}
          loading={loading}
        />
      )}

      {activeTab === 'reconciliations' && (
        <DataTable
          title="Bank & Merchant Statement Reconciliations"
          columns={recColumns}
          rows={reconciliations}
          rowKey={(r) => r.id}
          loading={loading}
        />
      )}

      {/* Record Payment Modal */}
      <Modal
        open={payModalOpen}
        onClose={() => setPayModalOpen(false)}
        title="Record Direct Payment or Generate Pay Link"
        description="Online payments allocate immediately; offline proofs enter the verification queue."
        footer={
          <>
            <Button variant="secondary" onClick={() => setPayModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="record-payment-form" loading={saving}>
              Submit Payment
            </Button>
          </>
        }
      >
        <form id="record-payment-form" onSubmit={handleRecordPayment} className="space-y-unit-4">
          <Select
            label="Receivable Obligation"
            required
            value={payForm.debt_id}
            onChange={(e) => setPayForm({ ...payForm, debt_id: e.target.value })}
            options={debts.map((d) => ({
              value: String(d.id),
              label: `${d.reference_number} — ${d.debtor?.full_name} (Bal: ${formatMoney(
                Number(d.balance?.total_outstanding ?? 0),
                d.currency_code
              )})`,
            }))}
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-unit-3">
            <Select
              label="Payment Mode"
              value={payForm.payment_mode}
              onChange={(e) => setPayForm({ ...payForm, payment_mode: e.target.value })}
              options={[
                { value: 'online', label: 'Online Direct Gateway' },
                { value: 'offline', label: 'Offline Proof / Slip' },
              ]}
            />
            <Select
              label="Method"
              value={payForm.payment_method}
              onChange={(e) => setPayForm({ ...payForm, payment_method: e.target.value })}
              options={[
                { value: 'bank_transfer', label: 'Bank Transfer / Wire' },
                { value: 'card', label: 'Corporate Card' },
                { value: 'payment_link', label: 'Direct Payment Link' },
                { value: 'deposit', label: 'Treasury Deposit Slip' },
                { value: 'check', label: 'Commercial Check' },
                { value: 'cash', label: 'Cash Receipt' },
              ]}
            />
            <Input
              label="Amount"
              type="number"
              step="0.01"
              tabular
              required
              value={payForm.amount}
              onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })}
            />
          </div>
          <Input
            label="Gateway / Bank Reference"
            placeholder="ACH-9920184 or Check #4401"
            value={payForm.gateway_reference}
            onChange={(e) => setPayForm({ ...payForm, gateway_reference: e.target.value })}
          />
          {payForm.payment_mode === 'offline' && (
            <FileDropzone
              label={proofFile ? `Selected: ${proofFile.name}` : 'Upload bank deposit or wire slip'}
              acceptHint="PDF, PNG, JPG (max 10MB)"
              onFileSelect={setProofFile}
            />
          )}
          <Checkbox
            label="Generate shareable direct creditor payment link only (do not mark paid yet)"
            checked={payForm.generate_link_only}
            onChange={(e) => setPayForm({ ...payForm, generate_link_only: e.target.checked })}
          />
        </form>
      </Modal>

      {/* Run Reconciliation Modal */}
      <Modal
        open={recModalOpen}
        onClose={() => setRecModalOpen(false)}
        title="Run Treasury Statement Reconciliation"
        description="Matches posted GL Account 1010 receipts against your creditor bank statement balance."
        footer={
          <>
            <Button variant="secondary" onClick={() => setRecModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="run-rec-form" loading={saving}>
              Execute Reconciliation
            </Button>
          </>
        }
      >
        <form id="run-rec-form" onSubmit={handleRunReconciliation} className="space-y-unit-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-unit-4">
            <DateInput
              label="Period Start"
              required
              value={recForm.period_start}
              onChange={(e) => setRecForm({ ...recForm, period_start: e.target.value })}
            />
            <DateInput
              label="Period End"
              required
              value={recForm.period_end}
              onChange={(e) => setRecForm({ ...recForm, period_end: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-unit-4">
            <Select
              label="Currency"
              value={recForm.currency_code}
              onChange={(e) => setRecForm({ ...recForm, currency_code: e.target.value })}
              options={[
                { value: 'USD', label: 'USD — US Dollar' },
                { value: 'DOP', label: 'DOP — Dominican Peso' },
                { value: 'EUR', label: 'EUR — Euro' },
              ]}
            />
            <Input
              label="Bank Statement Net Receipts"
              type="number"
              step="0.01"
              tabular
              required
              value={recForm.statement_balance}
              onChange={(e) => setRecForm({ ...recForm, statement_balance: e.target.value })}
            />
          </div>
          <Input
            label="Audit Notes"
            value={recForm.notes}
            onChange={(e) => setRecForm({ ...recForm, notes: e.target.value })}
          />
        </form>
      </Modal>

      {/* Refund Modal */}
      <Modal
        open={Boolean(refundTarget)}
        onClose={() => setRefundTarget(null)}
        title={`Process Refund — ${refundTarget?.payment_number ?? ''}`}
        description="Posts a balanced GL reversal entry and restores the receivable principal balance."
        footer={
          <>
            <Button variant="secondary" onClick={() => setRefundTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" form="refund-payment-form" variant="destructive" loading={saving}>
              Confirm Refund
            </Button>
          </>
        }
      >
        <form id="refund-payment-form" onSubmit={handleRefund} className="space-y-unit-4">
          <Input
            label="Refund Amount"
            type="number"
            step="0.01"
            tabular
            required
            value={refundForm.amount}
            onChange={(e) => setRefundForm({ ...refundForm, amount: e.target.value })}
          />
          <Input
            label="Reason for Refund"
            required
            value={refundForm.reason}
            onChange={(e) => setRefundForm({ ...refundForm, reason: e.target.value })}
          />
        </form>
      </Modal>
    </div>
  );
};
