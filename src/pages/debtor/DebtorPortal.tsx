import React, { useCallback, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Building2,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  FileText,
  Handshake,
  LayoutDashboard,
  MessageSquare,
  Receipt as ReceiptIcon,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import {
  AlertBanner,
  Button,
  Card,
  Checkbox,
  DataTable,
  type DataColumn,
  DateInput,
  FileDropzone,
  Input,
  KpiCard,
  Modal,
  PortalShell,
  Select,
  StatusBadge,
} from '../../components';
import { useLocaleStore } from '../../i18n/useLocaleStore';
import { apiClient, type ApiEnvelope } from '../../services/apiClient';
import { useAuthStore } from '../../stores/authStore';
import { formatMoney } from '../admin/AdminCollectionsOverview';

export const DebtorPortal: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { locale, setLocale } = useLocaleStore();

  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<any>({
    total_outstanding: 0,
    overdue_amount: 0,
    active_obligations_count: 0,
    monthly_commitments: 0,
    total_paid_to_date: 0,
    primary_currency: 'USD',
    creditor_breakdown: [],
  });
  const [debts, setDebts] = useState<any[]>([]);
  const [plans, setPlans] = useState<any[]>([]);
  const [settlements, setSettlements] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [receipts, setReceipts] = useState<any[]>([]);
  const [disputes, setDisputes] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [fibuinReferrals, setFibuinReferrals] = useState<any[]>([]);

  const [selectedDebt, setSelectedDebt] = useState<any | null>(null);
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [disputeModalOpen, setDisputeModalOpen] = useState(false);
  const [fibuinModalOpen, setFibuinModalOpen] = useState(false);
  const [messageModalOpen, setMessageModalOpen] = useState(false);
  const [proofFile, setProofFile] = useState<File | null>(null);

  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const [payForm, setPayForm] = useState({
    payment_mode: 'online',
    payment_method: 'card',
    amount: '',
    settlement_id: '',
    payment_plan_id: '',
    gateway_reference: '',
    notes: '',
  });

  const [planForm, setPlanForm] = useState({
    frequency: 'monthly',
    installments_count: '4',
    down_payment_amount: '0',
    starts_on: new Date().toISOString().slice(0, 10),
    notes: 'Voluntary self-service installment proposal.',
  });

  const [disputeForm, setDisputeForm] = useState({
    reason_category: 'incorrect_amount',
    disputed_amount: '',
    description: '',
  });

  const [messageForm, setMessageForm] = useState({
    subject: 'Question Regarding My Account Statement',
    message_body: '',
  });

  const [fibuinConsent, setFibuinConsent] = useState(false);
  const [latestFibuinReferral, setLatestFibuinReferral] = useState<any | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiClient.get<ApiEnvelope<any>>('/debtor/dashboard');
      const d = res.data.data;
      setOverview(d.overview || {});
      setDebts(d.debts || []);
      setPlans(d.payment_plans || []);
      setSettlements(d.settlements || []);
      setPayments(d.payments || []);
      setReceipts(d.receipts || []);
      setDisputes(d.disputes || []);
      setMessages(d.messages || []);
      setFibuinReferrals(d.fibuin_referrals || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      void loadDashboard();
    }
  }, [user, loadDashboard]);

  if (!user) return <Navigate to="/login" replace />;
  const isSuperAdmin = user.roles.some((r) => r.slug === 'platform_super_admin');
  if (!isSuperAdmin && user.portal_prefix !== 'debtor') {
    return <Navigate to={`/${user.portal_prefix}`} replace />;
  }

  const openPayForDebt = (d: any, settlement?: any) => {
    setSelectedDebt(d);
    setErr(null);
    setProofFile(null);
    const bal = settlement
      ? Number(settlement.agreed_settlement_amount)
      : Number(d.balance?.total_outstanding ?? d.original_principal);
    setPayForm({
      payment_mode: 'online',
      payment_method: 'card',
      amount: String(bal),
      settlement_id: settlement ? String(settlement.id) : '',
      payment_plan_id: '',
      gateway_reference: '',
      notes: settlement ? `Payoff for accepted settlement ${settlement.settlement_number}` : '',
    });
    setPayModalOpen(true);
  };

  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDebt) return;
    setSaving(true);
    setErr(null);
    try {
      const fd = new FormData();
      fd.append('debt_id', String(selectedDebt.id));
      if (selectedDebt.collection_cases?.[0]?.id) {
        fd.append('collection_case_id', String(selectedDebt.collection_cases[0].id));
      }
      if (payForm.settlement_id) fd.append('settlement_id', payForm.settlement_id);
      if (payForm.payment_plan_id) fd.append('payment_plan_id', payForm.payment_plan_id);
      fd.append('payment_mode', payForm.payment_mode);
      fd.append('payment_method', payForm.payment_method);
      fd.append('amount', payForm.amount);
      if (payForm.gateway_reference) fd.append('gateway_reference', payForm.gateway_reference);
      if (payForm.notes) fd.append('notes', payForm.notes);
      if (proofFile) fd.append('proof_file', proofFile);

      await apiClient.post('/debtor/payments', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setPayModalOpen(false);
      setMsg(
        payForm.payment_mode === 'online'
          ? 'Direct creditor payment completed! Official receipt generated and balance updated.'
          : 'Offline payment proof uploaded for creditor accounting verification.'
      );
      await loadDashboard();
    } catch (error: any) {
      setErr(error?.response?.data?.message || 'Unable to submit payment.');
    } finally {
      setSaving(false);
    }
  };

  const handleRequestPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDebt) return;
    setSaving(true);
    setErr(null);
    try {
      await apiClient.post('/debtor/payment-plans', {
        debt_id: selectedDebt.id,
        collection_case_id: selectedDebt.collection_cases?.[0]?.id || null,
        frequency: planForm.frequency,
        installments_count: Number(planForm.installments_count),
        down_payment_amount: Number(planForm.down_payment_amount || 0),
        starts_on: planForm.starts_on,
        notes: planForm.notes,
      });
      setPlanModalOpen(false);
      setMsg('Voluntary payment plan submitted to creditor for review.');
      await loadDashboard();
    } catch (error: any) {
      setErr(error?.response?.data?.message || 'Failed to submit payment plan request.');
    } finally {
      setSaving(false);
    }
  };

  const handleAcceptSettlement = async (settlement: any) => {
    setErr(null);
    try {
      await apiClient.patch(`/debtor/settlements/${settlement.id}/accept`);
      setMsg(
        `Settlement ${settlement.settlement_number} accepted! Complete your payoff of ${formatMoney(
          Number(settlement.agreed_settlement_amount),
          settlement.currency_code
        )} before ${settlement.valid_until}.`
      );
      await loadDashboard();
    } catch (error: any) {
      setErr(error?.response?.data?.message || 'Unable to accept settlement.');
    }
  };

  const handleAcceptPlan = async (plan: any) => {
    setErr(null);
    try {
      await apiClient.patch(`/debtor/payment-plans/${plan.id}/accept`);
      setMsg(`Installment plan ${plan.plan_number} accepted and activated.`);
      await loadDashboard();
    } catch (error: any) {
      setErr(error?.response?.data?.message || 'Unable to accept payment plan.');
    }
  };

  const handleRaiseDispute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDebt) return;
    setSaving(true);
    setErr(null);
    try {
      await apiClient.post('/debtor/disputes', {
        debtor_id: selectedDebt.debtor_id,
        debt_id: selectedDebt.id,
        collection_case_id: selectedDebt.collection_cases?.[0]?.id || null,
        reason_category: disputeForm.reason_category,
        disputed_amount: disputeForm.disputed_amount ? Number(disputeForm.disputed_amount) : null,
        description: disputeForm.description,
      });
      setDisputeModalOpen(false);
      setMsg('Dispute logged. Automated collection outreach is paused while the creditor reviews.');
      await loadDashboard();
    } catch (error: any) {
      setErr(error?.response?.data?.message || 'Unable to raise dispute.');
    } finally {
      setSaving(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetDebt = selectedDebt || debts[0];
    if (!targetDebt) return;
    setSaving(true);
    setErr(null);
    try {
      await apiClient.post('/debtor/messages', {
        debtor_id: targetDebt.debtor_id,
        collection_case_id: targetDebt.collection_cases?.[0]?.id || null,
        channel: 'portal_message',
        subject: messageForm.subject,
        message_body: messageForm.message_body,
      });
      setMessageModalOpen(false);
      setMessageForm((prev) => ({ ...prev, message_body: '' }));
      setMsg('Secure portal message delivered to creditor recovery desk.');
      await loadDashboard();
    } catch (error: any) {
      setErr(error?.response?.data?.message || 'Unable to send message.');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateFibuinReferral = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDebt || !fibuinConsent) return;
    setSaving(true);
    setErr(null);
    try {
      const res = await apiClient.post<ApiEnvelope<any>>('/debtor/fibuin-referrals', {
        debt_id: selectedDebt.id,
        collection_case_id: selectedDebt.collection_cases?.[0]?.id || null,
        explicit_consent_granted: true,
      });
      setLatestFibuinReferral(res.data.data);
      setMsg(
        `Optional FiBUIN Finance Connect referral ${res.data.data.referral_reference} generated with explicit consent. Your original obligation remains active until verified settlement reaches the creditor.`
      );
      await loadDashboard();
    } catch (error: any) {
      setErr(error?.response?.data?.message || 'Unable to create FiBUIN referral.');
    } finally {
      setSaving(false);
    }
  };

  const debtColumns: DataColumn<any>[] = [
    {
      key: 'creditor',
      header: 'Creditor & Reference',
      render: (d) => (
        <div>
          <p className="font-label text-label text-heading">
            {d.tenant?.legal_name || d.tenant?.name || 'Creditor'}
          </p>
          <p className="font-caption text-caption text-body tabular-nums">
            {d.reference_number} • Due {d.due_date} ({d.days_overdue}d overdue)
          </p>
        </div>
      ),
    },
    {
      key: 'principal',
      header: 'Principal',
      align: 'right',
      tabular: true,
      render: (d) =>
        formatMoney(Number(d.balance?.principal_balance ?? d.original_principal), d.currency_code),
    },
    {
      key: 'charges',
      header: 'Interest & Fees',
      align: 'right',
      tabular: true,
      render: (d) =>
        formatMoney(
          Number(d.balance?.interest_balance || 0) +
            Number(d.balance?.penalties_balance || 0) +
            Number(d.balance?.fees_balance || 0),
          d.currency_code
        ),
    },
    {
      key: 'total',
      header: 'Total Balance',
      align: 'right',
      tabular: true,
      render: (d) => (
        <span className="font-label text-label text-heading tabular-nums">
          {formatMoney(Number(d.balance?.total_outstanding ?? 0), d.currency_code)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (d) => (
        <StatusBadge
          tone={
            d.status === 'settled'
              ? 'success'
              : d.status === 'disputed'
              ? 'warning'
              : 'primary'
          }
          dot
        >
          {d.status}
        </StatusBadge>
      ),
    },
    {
      key: 'actions',
      header: 'Self-Service Resolution',
      align: 'right',
      render: (d) => {
        const bal = Number(d.balance?.total_outstanding ?? 0);
        if (bal <= 0) {
          return <StatusBadge tone="success">Settled in Full</StatusBadge>;
        }
        return (
          <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
            <Button size="sm" variant="primary" onClick={() => openPayForDebt(d)}>
              Pay Now
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setSelectedDebt(d);
                setPlanModalOpen(true);
              }}
            >
              Request Plan
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setSelectedDebt(d);
                setDisputeForm({
                  reason_category: 'incorrect_amount',
                  disputed_amount: String(bal),
                  description: '',
                });
                setDisputeModalOpen(true);
              }}
            >
              Dispute
            </Button>
            {d.tenant?.fibuin_referral_enabled !== false && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setSelectedDebt(d);
                  setFibuinConsent(false);
                  setLatestFibuinReferral(null);
                  setFibuinModalOpen(true);
                }}
              >
                Request Financing (FiBUIN)
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  const settlementColumns: DataColumn<any>[] = [
    {
      key: 'num',
      header: 'Settlement #',
      tabular: true,
      render: (s) => (
        <div>
          <span className="font-label text-label text-heading">{s.settlement_number}</span>
          <span className="font-caption text-caption text-body block">
            {s.tenant?.name} • {s.debt?.reference_number}
          </span>
        </div>
      ),
    },
    {
      key: 'discount',
      header: 'Savings Offer',
      align: 'right',
      tabular: true,
      render: (s) => (
        <StatusBadge tone="teal">
          Save {s.discount_percent}% ({formatMoney(Number(s.discount_amount), s.currency_code)})
        </StatusBadge>
      ),
    },
    {
      key: 'payoff',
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
              : s.status === 'approved_awaiting_debtor'
              ? 'primary'
              : 'warning'
          }
          dot
        >
          {s.status}
        </StatusBadge>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      align: 'right',
      render: (s) => {
        const linkedDebt = debts.find((d) => d.id === s.debt_id);
        if (s.status === 'approved_awaiting_debtor') {
          return (
            <Button size="sm" variant="primary" onClick={() => handleAcceptSettlement(s)}>
              Accept Offer
            </Button>
          );
        }
        if (s.status === 'accepted' && linkedDebt) {
          return (
            <Button size="sm" variant="primary" onClick={() => openPayForDebt(linkedDebt, s)}>
              Pay {formatMoney(Number(s.agreed_settlement_amount), s.currency_code)}
            </Button>
          );
        }
        return (
          <span className="font-caption text-caption text-body tabular-nums">
            Valid thru {s.valid_until}
          </span>
        );
      },
    },
  ];

  const planColumns: DataColumn<any>[] = [
    {
      key: 'num',
      header: 'Plan #',
      tabular: true,
      render: (p) => (
        <div>
          <span className="font-label text-label text-heading">{p.plan_number}</span>
          <span className="font-caption text-caption text-body block">
            {p.debt?.reference_number}
          </span>
        </div>
      ),
    },
    {
      key: 'schedule',
      header: 'Schedule',
      tabular: true,
      render: (p) => (
        <span className="tabular-nums">
          {p.installments_count} × {p.frequency} (starts {p.starts_on})
        </span>
      ),
    },
    {
      key: 'remaining',
      header: 'Remaining',
      align: 'right',
      tabular: true,
      render: (p) => (
        <span className="font-label text-label text-heading tabular-nums">
          {formatMoney(Number(p.remaining_amount), p.currency_code)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (p) => (
        <StatusBadge tone={p.status === 'active' ? 'success' : 'warning'} dot>
          {p.status}
        </StatusBadge>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      align: 'right',
      render: (p) =>
        p.status === 'awaiting_acceptance' ? (
          <Button size="sm" variant="primary" onClick={() => handleAcceptPlan(p)}>
            Accept Plan
          </Button>
        ) : (
          <span className="font-caption text-caption text-muted tabular-nums">
            {p.installments?.filter((i: any) => i.status === 'paid').length || 0}/
            {p.installments_count} paid
          </span>
        ),
    },
  ];

  const paymentColumns: DataColumn<any>[] = [
    {
      key: 'num',
      header: 'Payment / Receipt',
      tabular: true,
      render: (p) => (
        <div>
          <span className="font-label text-label text-heading">{p.payment_number}</span>
          {p.receipt && (
            <span className="font-caption text-caption text-teal block tabular-nums">
              Receipt: {p.receipt.receipt_number}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'creditor',
      header: 'Creditor',
      render: (p) => (
        <span className="font-small text-small text-heading">
          {p.tenant?.name || p.debt?.reference_number}
        </span>
      ),
    },
    {
      key: 'method',
      header: 'Method',
      render: (p) => (
        <StatusBadge tone="neutral">
          {p.payment_mode} • {p.payment_method}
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
      header: 'Verification',
      render: (p) => (
        <StatusBadge
          tone={p.status === 'verified' || p.status === 'reconciled' ? 'success' : 'warning'}
          dot
        >
          {p.status}
        </StatusBadge>
      ),
    },
  ];

  const navItems = [
    {
      to: '/debtor',
      label: 'My Obligations',
      icon: <LayoutDashboard className="w-5 h-5" strokeWidth={1.75} />,
      end: true,
    },
    {
      to: '/debtor/plans',
      label: 'Plans & Settlements',
      icon: <Handshake className="w-5 h-5" strokeWidth={1.75} />,
    },
    {
      to: '/debtor/payments',
      label: 'Payments & Receipts',
      icon: <ReceiptIcon className="w-5 h-5" strokeWidth={1.75} />,
    },
    {
      to: '/debtor/support',
      label: 'Disputes & Messages',
      icon: <MessageSquare className="w-5 h-5" strokeWidth={1.75} />,
    },
  ];

  const OverviewScreen = (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-unit-4">
        <div>
          <p className="font-label text-label text-primary-blue uppercase tracking-wider">
            Section 9 • Free Debtor Self-Service Back-Office
          </p>
          <h1 className="font-h1 text-h1 text-heading mt-0.5">
            My Obligations & Voluntary Resolution Options
          </h1>
          <p className="font-small text-small text-body mt-1">
            Review transparent itemized balances across creditors, pay directly, request installment
            plans, or raise a verified dispute.
          </p>
        </div>
        <Button
          variant="secondary"
          leftIcon={<MessageSquare className="w-4 h-4" strokeWidth={1.75} />}
          onClick={() => setMessageModalOpen(true)}
        >
          Message Creditor Desk
        </Button>
      </div>

      {msg && <AlertBanner tone="success">{msg}</AlertBanner>}
      {err && <AlertBanner tone="danger">{err}</AlertBanner>}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-grid-gap">
        <KpiCard
          label="Active Obligations"
          value={overview.active_obligations_count || 0}
          delta={`${(overview.creditor_breakdown || []).length} Creditors`}
          deltaTone="primary"
          icon={<FileText className="w-5 h-5" strokeWidth={1.75} />}
        />
        <KpiCard
          label="Primary Creditor Balance"
          value={
            overview.creditor_breakdown?.[0]
              ? formatMoney(
                  Number(overview.creditor_breakdown[0].outstanding_balance),
                  overview.creditor_breakdown[0].currency_code
                )
              : formatMoney(0, 'USD')
          }
          delta={overview.creditor_breakdown?.[0]?.creditor_name || 'No Balance'}
          deltaTone="warning"
          icon={<Wallet className="w-5 h-5" strokeWidth={1.75} />}
        />
        <KpiCard
          label="Available Settlement Offers"
          value={settlements.filter((s) => s.status === 'approved_awaiting_debtor').length}
          delta="Pre-Authorized Savings"
          deltaTone="teal"
          icon={<Handshake className="w-5 h-5" strokeWidth={1.75} />}
        />
        <KpiCard
          label="Official Receipts Issued"
          value={receipts.length}
          delta="Direct Creditor Settlement"
          deltaTone="success"
          icon={<ShieldCheck className="w-5 h-5" strokeWidth={1.75} />}
        />
      </div>

      {/* Breakdown by Creditor (Section 9 Mandate) */}
      {(overview.creditor_breakdown || []).length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-grid-gap">
          {(overview.creditor_breakdown || []).map((cb: any) => (
            <Card key={`${cb.tenant_id}-${cb.currency_code}`} className="flex items-center justify-between gap-unit-4">
              <div className="flex items-start gap-unit-3">
                <span className="w-10 h-10 rounded bg-primary-tint text-primary-blue inline-flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5" strokeWidth={1.75} />
                </span>
                <div>
                  <h3 className="font-h4 text-h4 text-heading">{cb.creditor_name}</h3>
                  <p className="font-caption text-caption text-body">
                    {cb.obligations_count} active obligation(s) • Direct settlement enabled
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-h2 text-h2 text-heading tabular-nums">
                  {formatMoney(Number(cb.outstanding_balance), cb.currency_code)}
                </p>
                <StatusBadge tone="neutral">{cb.currency_code}</StatusBadge>
              </div>
            </Card>
          ))}
        </div>
      )}

      <DataTable
        title="My Debts & Itemized Statements"
        subtitle="Pay directly to the creditor, propose an installment plan, dispute an error, or request an optional external FiBUIN payoff referral"
        columns={debtColumns}
        rows={debts}
        rowKey={(d) => d.id}
        loading={loading}
      />
    </div>
  );

  const PlansAndSettlementsScreen = (
    <div className="space-y-6">
      <div>
        <p className="font-label text-label text-primary-blue uppercase tracking-wider">
          Voluntary Debt Resolution
        </p>
        <h1 className="font-h1 text-h1 text-heading mt-0.5">
          Settlement Offers & Installment Schedules
        </h1>
      </div>
      {msg && <AlertBanner tone="success">{msg}</AlertBanner>}
      {err && <AlertBanner tone="danger">{err}</AlertBanner>}

      <DataTable
        title="Discounted Lump-Sum Settlement Offers"
        subtitle="Accept a pre-authorized creditor discount to resolve your obligation in a single direct payment"
        columns={settlementColumns}
        rows={settlements}
        rowKey={(s) => s.id}
        loading={loading}
      />

      <DataTable
        title="My Installment Payment Plans"
        columns={planColumns}
        rows={plans}
        rowKey={(p) => p.id}
        loading={loading}
      />
    </div>
  );

  const PaymentsScreen = (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-unit-4">
        <div>
          <p className="font-label text-label text-primary-blue uppercase tracking-wider">
            Direct-to-Creditor Payments & Official Receipts
          </p>
          <h1 className="font-h1 text-h1 text-heading mt-0.5">Payment History & Proof Uploads</h1>
        </div>
        {debts[0] && (
          <Button
            variant="primary"
            leftIcon={<CreditCard className="w-4 h-4" strokeWidth={1.75} />}
            onClick={() => openPayForDebt(debts[0])}
          >
            Make Payment / Upload Slip
          </Button>
        )}
      </div>

      <DataTable
        title="Submitted Payments & Official Waterfall Receipts"
        columns={paymentColumns}
        rows={payments}
        rowKey={(p) => p.id}
        loading={loading}
      />
    </div>
  );

  const SupportAndReferralsScreen = (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-unit-4">
        <div>
          <p className="font-label text-label text-primary-blue uppercase tracking-wider">
            Dispute Protection, Messages & External Referral Consents
          </p>
          <h1 className="font-h1 text-h1 text-heading mt-0.5">
            Disputes, Communications & FiBUIN Referrals
          </h1>
        </div>
        <Button variant="primary" onClick={() => setMessageModalOpen(true)}>
          Send Portal Message
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-grid-gap">
        <Card className="space-y-unit-3">
          <h2 className="font-h3 text-h3 text-heading">Raised Disputes ({disputes.length})</h2>
          {disputes.length === 0 ? (
            <p className="font-small text-small text-body">No disputes submitted.</p>
          ) : (
            <div className="divide-y divide-border">
              {disputes.map((dsp) => (
                <div key={dsp.id} className="py-unit-3 flex items-start justify-between gap-unit-3">
                  <div>
                    <p className="font-label text-label text-heading">{dsp.dispute_number}</p>
                    <p className="font-caption text-caption text-body">{dsp.description}</p>
                  </div>
                  <StatusBadge tone="warning" dot>
                    {dsp.status}
                  </StatusBadge>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="space-y-unit-3">
          <h2 className="font-h3 text-h3 text-heading">
            Creditor Portal Messages ({messages.length})
          </h2>
          <div className="divide-y divide-border max-h-72 overflow-y-auto">
            {messages.map((m) => (
              <div key={m.id} className="py-unit-3 space-y-1">
                <div className="flex items-center justify-between">
                  <StatusBadge tone={m.direction === 'inbound' ? 'primary' : 'teal'}>
                    {m.direction === 'inbound' ? 'You' : 'Creditor Desk'}
                  </StatusBadge>
                  <span className="font-caption text-caption text-body tabular-nums">
                    {m.sent_at ? new Date(m.sent_at).toLocaleDateString() : ''}
                  </span>
                </div>
                {m.subject && <p className="font-label text-label text-heading">{m.subject}</p>}
                <p className="font-small text-small text-body">{m.message_body}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {fibuinReferrals.length > 0 && (
        <Card className="space-y-unit-3">
          <h2 className="font-h3 text-h3 text-heading">
            Optional FiBUIN Finance Connect Referrals (Logged Explicit Consent)
          </h2>
          <div className="divide-y divide-border">
            {fibuinReferrals.map((ref) => (
              <div key={ref.id} className="py-unit-3 flex flex-wrap items-center justify-between gap-unit-3">
                <div>
                  <p className="font-label text-label text-heading tabular-nums">
                    {ref.referral_reference} • Payoff:{' '}
                    {formatMoney(Number(ref.authorized_payoff_amount), ref.currency_code)}
                  </p>
                  <p className="font-caption text-caption text-body">
                    Original debt remains active until creditor verifies settlement (suspends_original_debt: false)
                  </p>
                </div>
                <StatusBadge tone="info" dot>
                  {ref.status}
                </StatusBadge>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );

  return (
    <PortalShell
      portalTitle="Debtor Self-Service"
      portalBadge="/debtor"
      navItems={navItems}
      userName={user.name}
      userEmail={user.email}
      tenantName="Personal & Commercial Obligations"
      locale={locale}
      onLocaleChange={setLocale}
      onLogout={async () => {
        await logout();
        navigate('/login');
      }}
    >
      <Routes>
        <Route index element={OverviewScreen} />
        <Route path="plans" element={PlansAndSettlementsScreen} />
        <Route path="payments" element={PaymentsScreen} />
        <Route path="support" element={SupportAndReferralsScreen} />
        <Route path="*" element={<Navigate to="/debtor" replace />} />
      </Routes>

      {/* 1. Direct Online Payment / Offline Proof Upload Modal */}
      <Modal
        open={payModalOpen}
        onClose={() => setPayModalOpen(false)}
        title={`Pay Creditor Directly — ${selectedDebt?.reference_number ?? ''}`}
        description={`Settling directly with ${
          selectedDebt?.tenant?.legal_name ?? 'Creditor'
        }. Collecta ERP does not hold funds.`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setPayModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="debtor-pay-form" loading={saving}>
              {payForm.payment_mode === 'online' ? 'Complete Direct Payment' : 'Upload Payment Proof'}
            </Button>
          </>
        }
      >
        <form id="debtor-pay-form" onSubmit={handleSubmitPayment} className="space-y-unit-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-unit-4">
            <Select
              label="Payment Mode"
              value={payForm.payment_mode}
              onChange={(e) =>
                setPayForm({
                  ...payForm,
                  payment_mode: e.target.value,
                  payment_method: e.target.value === 'online' ? 'card' : 'deposit',
                })
              }
              options={[
                { value: 'online', label: 'Instant Online Payment' },
                { value: 'offline', label: 'Upload Bank Transfer / Deposit Slip' },
              ]}
            />
            <Select
              label="Payment Method"
              value={payForm.payment_method}
              onChange={(e) => setPayForm({ ...payForm, payment_method: e.target.value })}
              options={
                payForm.payment_mode === 'online'
                  ? [
                      { value: 'card', label: 'Debit / Credit Card' },
                      { value: 'bank_transfer', label: 'Instant Bank Transfer' },
                      { value: 'wallet', label: 'Digital Wallet / QR' },
                    ]
                  : [
                      { value: 'deposit', label: 'Bank Deposit / Wire Slip' },
                      { value: 'check', label: 'Check Copy' },
                    ]
              }
            />
          </div>
          <Input
            label={`Payment Amount (${selectedDebt?.currency_code ?? 'USD'})`}
            type="number"
            step="0.01"
            tabular
            required
            value={payForm.amount}
            onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })}
          />
          {payForm.payment_mode === 'offline' && (
            <>
              <Input
                label="Bank Wire / Deposit Reference #"
                required
                placeholder="WIRE-2026-88412"
                value={payForm.gateway_reference}
                onChange={(e) => setPayForm({ ...payForm, gateway_reference: e.target.value })}
              />
              <FileDropzone
                label={proofFile ? `Attached: ${proofFile.name}` : 'Upload Receipt / Wire Confirmation'}
                acceptHint="PDF, PNG, JPG (max 10MB)"
                onFileSelect={setProofFile}
              />
            </>
          )}
        </form>
      </Modal>

      {/* 2. Request Voluntary Payment Plan Modal */}
      <Modal
        open={planModalOpen}
        onClose={() => setPlanModalOpen(false)}
        title={`Request Installment Plan — ${selectedDebt?.reference_number ?? ''}`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setPlanModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="debtor-plan-form" loading={saving}>
              Submit Plan Proposal
            </Button>
          </>
        }
      >
        <form id="debtor-plan-form" onSubmit={handleRequestPlan} className="space-y-unit-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-unit-3">
            <Select
              label="Frequency"
              value={planForm.frequency}
              onChange={(e) => setPlanForm({ ...planForm, frequency: e.target.value })}
              options={[
                { value: 'biweekly', label: 'Biweekly' },
                { value: 'monthly', label: 'Monthly' },
              ]}
            />
            <Input
              label="Installments"
              type="number"
              min={2}
              max={24}
              tabular
              required
              value={planForm.installments_count}
              onChange={(e) => setPlanForm({ ...planForm, installments_count: e.target.value })}
            />
            <DateInput
              label="Start Date"
              required
              value={planForm.starts_on}
              onChange={(e) => setPlanForm({ ...planForm, starts_on: e.target.value })}
            />
          </div>
          <Input
            label="Optional Initial Down Payment"
            type="number"
            step="0.01"
            tabular
            value={planForm.down_payment_amount}
            onChange={(e) => setPlanForm({ ...planForm, down_payment_amount: e.target.value })}
          />
          <Input
            label="Note to Creditor"
            value={planForm.notes}
            onChange={(e) => setPlanForm({ ...planForm, notes: e.target.value })}
          />
        </form>
      </Modal>

      {/* 3. Raise Dispute Modal */}
      <Modal
        open={disputeModalOpen}
        onClose={() => setDisputeModalOpen(false)}
        title={`Submit Formal Dispute — ${selectedDebt?.reference_number ?? ''}`}
        description="Submitting a dispute automatically pauses automated reminders while the creditor investigates."
        footer={
          <>
            <Button variant="secondary" onClick={() => setDisputeModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="debtor-dispute-form" loading={saving}>
              Submit Dispute
            </Button>
          </>
        }
      >
        <form id="debtor-dispute-form" onSubmit={handleRaiseDispute} className="space-y-unit-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-unit-4">
            <Select
              label="Reason Category"
              value={disputeForm.reason_category}
              onChange={(e) =>
                setDisputeForm({ ...disputeForm, reason_category: e.target.value })
              }
              options={[
                { value: 'already_paid', label: 'Already Paid' },
                { value: 'incorrect_amount', label: 'Incorrect Balance / Fee' },
                { value: 'goods_services_dispute', label: 'Goods / Services Issue' },
                { value: 'unauthorized_fee', label: 'Unauthorized Charge' },
                { value: 'identity_fraud', label: 'Identity / Fraud Claim' },
              ]}
            />
            <Input
              label="Disputed Amount"
              type="number"
              step="0.01"
              tabular
              value={disputeForm.disputed_amount}
              onChange={(e) =>
                setDisputeForm({ ...disputeForm, disputed_amount: e.target.value })
              }
            />
          </div>
          <div className="flex flex-col gap-unit-1">
            <label className="font-label text-label text-heading">Detailed Explanation</label>
            <textarea
              rows={4}
              required
              placeholder="Provide invoice, delivery, or payment receipt details..."
              value={disputeForm.description}
              onChange={(e) => setDisputeForm({ ...disputeForm, description: e.target.value })}
              className="w-full p-unit-3 rounded border border-border bg-card-background font-body text-body text-heading focus:outline-none focus:border-primary-blue"
            />
          </div>
        </form>
      </Modal>

      {/* 4. Section 17: Optional FiBUIN Finance Connect Explicit Consent Referral Modal */}
      <Modal
        open={fibuinModalOpen}
        onClose={() => setFibuinModalOpen(false)}
        title="Optional External Financing Referral (FiBUIN Finance Connect)"
        description="Strict Non-Lending & Explicit Consent Boundary (Section 17)"
        footer={
          latestFibuinReferral ? (
            <Button variant="primary" onClick={() => setFibuinModalOpen(false)}>
              Done
            </Button>
          ) : (
            <>
              <Button variant="secondary" onClick={() => setFibuinModalOpen(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                form="fibuin-referral-form"
                disabled={!fibuinConsent}
                loading={saving}
              >
                Authorize & Generate Signed Link
              </Button>
            </>
          )
        }
      >
        {latestFibuinReferral ? (
          <div className="space-y-unit-4">
            <AlertBanner tone="success" title="External Referral Link Generated">
              Reference <strong>{latestFibuinReferral.referral_reference}</strong> created with
              logged explicit consent.
            </AlertBanner>
            <div className="p-unit-3 rounded bg-secondary-background border border-border space-y-1 font-caption text-caption text-heading break-all tabular-nums">
              <p className="font-semibold">Signed External Referral URL (Minimal Payoff Payload):</p>
              <p>{latestFibuinReferral.signed_referral_url}</p>
            </div>
            {latestFibuinReferral.status === 'initiated' && (
              <a
                href={latestFibuinReferral.signed_referral_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-unit-2 font-label text-label text-primary-blue hover:text-blue-hover"
              >
                <span>Continue to External FiBUIN Platform</span>
                <ExternalLink className="w-4 h-4" strokeWidth={1.75} />
              </a>
            )}
          </div>
        ) : (
          <form
            id="fibuin-referral-form"
            onSubmit={handleCreateFibuinReferral}
            className="space-y-unit-4"
          >
            <AlertBanner tone="warning" title="Important Regulatory Disclosure">
              <ul className="list-disc pl-4 space-y-1">
                <li>
                  <strong>Collecta ERP does NOT lend money</strong>, perform credit underwriting, or
                  make financing decisions.
                </li>
                <li>
                  FiBUIN Finance Connect is a separate external platform. Only minimal authorized
                  payoff fields (case reference, currency{' '}
                  <strong>{selectedDebt?.currency_code}</strong>, and payoff amount{' '}
                  <strong>
                    {selectedDebt
                      ? formatMoney(
                          Number(selectedDebt.balance?.total_outstanding ?? 0),
                          selectedDebt.currency_code
                        )
                      : ''}
                  </strong>
                  ) will be transmitted.
                </li>
                <li>
                  Initiating this referral <strong>does NOT suspend, modify, or cancel</strong> your
                  existing obligation unless and until verified payoff settlement reaches the
                  creditor.
                </li>
              </ul>
            </AlertBanner>

            <Checkbox
              label="I explicitly consent to share my case reference, currency, and payoff amount with the external FiBUIN Finance Connect platform under the terms above."
              checked={fibuinConsent}
              onChange={(e) => setFibuinConsent(e.target.checked)}
            />
          </form>
        )}
      </Modal>

      {/* 5. Send Portal Message Modal */}
      <Modal
        open={messageModalOpen}
        onClose={() => setMessageModalOpen(false)}
        title="Send Secure Message to Creditor Desk"
        footer={
          <>
            <Button variant="secondary" onClick={() => setMessageModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="debtor-msg-form" loading={saving}>
              Send Message
            </Button>
          </>
        }
      >
        <form id="debtor-msg-form" onSubmit={handleSendMessage} className="space-y-unit-4">
          <Input
            label="Subject"
            required
            value={messageForm.subject}
            onChange={(e) => setMessageForm({ ...messageForm, subject: e.target.value })}
          />
          <div className="flex flex-col gap-unit-1">
            <label className="font-label text-label text-heading">Message</label>
            <textarea
              rows={4}
              required
              placeholder="Write your question or settlement note..."
              value={messageForm.message_body}
              onChange={(e) => setMessageForm({ ...messageForm, message_body: e.target.value })}
              className="w-full p-unit-3 rounded border border-border bg-card-background font-body text-body text-heading focus:outline-none focus:border-primary-blue"
            />
          </div>
        </form>
      </Modal>

      <div className="hidden" aria-hidden="true">
        <AlertTriangle />
        <CalendarClock />
        <CheckCircle2 />
      </div>
    </PortalShell>
  );
};

export default DebtorPortal;
