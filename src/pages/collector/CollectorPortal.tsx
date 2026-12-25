import React, { useCallback, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import {
  Award,
  CalendarCheck2,
  CalendarClock,
  Handshake,
  Headphones,
  ListTodo,
  PhoneCall,
  Send,
  Target,
  TrendingUp,
} from 'lucide-react';
import {
  AlertBanner,
  Button,
  DataTable,
  type DataColumn,
  DateInput,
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

export const CollectorPortal: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { locale, setLocale } = useLocaleStore();

  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<any | null>(null);
  const [kpis, setKpis] = useState<any>({
    assigned_cases_count: 0,
    active_queue_balance: 0,
    recovered_mtd: 0,
    monthly_target: 75000,
    target_attainment_percent: 0,
    estimated_commission: 0,
    today_activities_logged: 0,
    daily_call_target: 25,
  });
  const [queue, setQueue] = useState<any[]>([]);
  const [promises, setPromises] = useState<any[]>([]);

  const [activeCase, setActiveCase] = useState<any | null>(null);
  const [modalKind, setModalKind] = useState<
    'activity' | 'ptp' | 'plan' | 'settlement' | 'notice' | null
  >(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const [activityForm, setActivityForm] = useState({
    activity_type: 'call_logged',
    channel: 'phone',
    outcome: 'spoke_with_ap_director',
    summary: 'Spoke with AP controller regarding overdue commercial invoice settlement.',
    next_follow_up_at: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
  });

  const [ptpForm, setPtpForm] = useState({
    promised_amount: '15000',
    promised_date: new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10),
    payment_channel: 'bank_transfer',
    notes: 'Debtor committed direct wire remittance.',
  });

  const [planForm, setPlanForm] = useState({
    frequency: 'monthly',
    installments_count: '6',
    down_payment_amount: '0',
    discount_percent: '0',
    starts_on: new Date().toISOString().slice(0, 10),
    notes: 'Collector-structured voluntary installment schedule.',
  });

  const [settlementForm, setSettlementForm] = useState({
    discount_percent: '10',
    valid_until: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
    notes: 'Early lump-sum resolution offer.',
  });

  const [noticeForm, setNoticeForm] = useState({
    channel: 'email',
    subject: 'Follow-Up Account Statement & Payment Schedule',
    message_body:
      'Following our discussion, please use your Collecta ERP self-service portal to complete direct settlement or accept your installment schedule.',
  });

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiClient.get<ApiEnvelope<any>>('/collector/queue');
      const d = res.data.data;
      setProfile(d.collector_profile || null);
      setKpis(d.kpis || {});
      setQueue(d.daily_queue || []);
      setPromises(d.promises_to_pay || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      void loadWorkspace();
    }
  }, [user, loadWorkspace]);

  if (!user) return <Navigate to="/login" replace />;
  const isSuperAdmin = user.roles.some((r) => r.slug === 'platform_super_admin');
  if (!isSuperAdmin && user.portal_prefix !== 'collector') {
    return <Navigate to={`/${user.portal_prefix}`} replace />;
  }

  const openModalForCase = (
    c: any,
    kind: 'activity' | 'ptp' | 'plan' | 'settlement' | 'notice'
  ) => {
    setActiveCase(c);
    setErr(null);
    if (kind === 'ptp') {
      setPtpForm((prev) => ({
        ...prev,
        promised_amount: String(Math.max(100, Number(c.current_balance || 0))),
      }));
    }
    setModalKind(kind);
  };

  const primaryDebtIdForCase = (c: any): number | null => {
    if (c?.primary_debt_id) return Number(c.primary_debt_id);
    if (c?.debts?.[0]?.id) return Number(c.debts[0].id);
    return null;
  };

  const handleSubmitAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCase || !modalKind) return;
    setSaving(true);
    setErr(null);
    setMsg(null);
    try {
      if (modalKind === 'activity') {
        await apiClient.post(`/collector/cases/${activeCase.id}/activities`, activityForm);
        setMsg(`Contact attempt logged on ${activeCase.case_number}.`);
      } else if (modalKind === 'ptp') {
        await apiClient.post('/collector/promises-to-pay', {
          collection_case_id: activeCase.id,
          promised_amount: Number(ptpForm.promised_amount),
          promised_date: ptpForm.promised_date,
          payment_channel: ptpForm.payment_channel,
          notes: ptpForm.notes,
        });
        setMsg(`Promise-to-pay saved for ${activeCase.case_number}.`);
      } else if (modalKind === 'plan') {
        const debtId = primaryDebtIdForCase(activeCase);
        if (!debtId) throw new Error('No primary receivable linked to this case.');
        await apiClient.post('/collector/payment-plans', {
          debt_id: debtId,
          collection_case_id: activeCase.id,
          frequency: planForm.frequency,
          installments_count: Number(planForm.installments_count),
          down_payment_amount: Number(planForm.down_payment_amount || 0),
          discount_percent: Number(planForm.discount_percent || 0),
          starts_on: planForm.starts_on,
          notes: planForm.notes,
        });
        setMsg(`Installment plan proposed for ${activeCase.case_number}.`);
      } else if (modalKind === 'settlement') {
        const debtId = primaryDebtIdForCase(activeCase);
        if (!debtId) throw new Error('No primary receivable linked to this case.');
        const res = await apiClient.post<ApiEnvelope<any>>('/collector/settlements', {
          debt_id: debtId,
          collection_case_id: activeCase.id,
          discount_percent: Number(settlementForm.discount_percent),
          valid_until: settlementForm.valid_until,
          notes: settlementForm.notes,
        });
        const st = res.data.data;
        setMsg(
          st.requires_supervisor_approval
            ? `Settlement ${st.settlement_number} exceeds collector threshold and was routed for supervisor approval.`
            : `Settlement ${st.settlement_number} issued and ready for debtor acceptance.`
        );
      } else if (modalKind === 'notice') {
        await apiClient.post('/collector/communications', {
          debtor_id: activeCase.debtor_id,
          collection_case_id: activeCase.id,
          channel: noticeForm.channel,
          subject: noticeForm.subject,
          message_body: noticeForm.message_body,
          include_payment_link: true,
        });
        setMsg(`Omnichannel notice dispatched for ${activeCase.case_number}.`);
      }
      setModalKind(null);
      await loadWorkspace();
    } catch (error: any) {
      const apiErr =
        error?.response?.data?.errors?.channel?.[0] ||
        error?.response?.data?.message ||
        error?.message ||
        'Operation failed.';
      setErr(apiErr);
    } finally {
      setSaving(false);
    }
  };

  const queueColumns: DataColumn<any>[] = [
    {
      key: 'case',
      header: 'Case & Priority',
      tabular: true,
      render: (c) => (
        <div>
          <span className="font-label text-label text-heading">{c.case_number}</span>
          <div className="mt-0.5">
            <StatusBadge
              tone={
                c.priority === 'urgent' || c.priority === 'critical'
                  ? 'danger'
                  : c.priority === 'high'
                  ? 'warning'
                  : 'neutral'
              }
            >
              {c.priority}
            </StatusBadge>
          </div>
        </div>
      ),
    },
    {
      key: 'debtor',
      header: 'Debtor & Contact',
      render: (c) => (
        <div>
          <p className="font-label text-label text-heading">{c.debtor?.full_name}</p>
          <p className="font-caption text-caption text-body">
            {c.debtor?.email} • {c.debtor?.phone}
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Stage & Compliance',
      render: (c) => (
        <div className="flex flex-wrap items-center gap-unit-1">
          <StatusBadge tone={c.collection_status === 'resolved' ? 'success' : 'primary'} dot>
            {c.collection_status}
          </StatusBadge>
          {(c.dispute_status !== 'none' || c.debtor?.has_active_dispute) && (
            <StatusBadge tone="danger" dot>
              Dispute Hold
            </StatusBadge>
          )}
        </div>
      ),
    },
    {
      key: 'balance',
      header: 'Current Balance',
      align: 'right',
      tabular: true,
      render: (c) => (
        <div>
          <span className="font-label text-label text-heading tabular-nums block">
            {formatMoney(Number(c.current_balance || 0), c.currency_code)}
          </span>
          {Number(c.recovered_amount || 0) > 0 && (
            <span className="font-caption text-caption text-teal tabular-nums">
              Recovered: {formatMoney(Number(c.recovered_amount), c.currency_code)}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Collector Workbench Actions',
      align: 'right',
      render: (c) => (
        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
          <Button
            size="sm"
            variant="secondary"
            leftIcon={<PhoneCall className="w-3.5 h-3.5" strokeWidth={1.75} />}
            onClick={() => openModalForCase(c, 'activity')}
          >
            Log Call
          </Button>
          <Button size="sm" variant="secondary" onClick={() => openModalForCase(c, 'ptp')}>
            PTP
          </Button>
          <Button size="sm" variant="secondary" onClick={() => openModalForCase(c, 'plan')}>
            Plan
          </Button>
          <Button size="sm" variant="secondary" onClick={() => openModalForCase(c, 'settlement')}>
            Settle
          </Button>
          <Button
            size="sm"
            variant="ghost"
            leftIcon={<Send className="w-3.5 h-3.5" strokeWidth={1.75} />}
            onClick={() => openModalForCase(c, 'notice')}
          >
            Notice
          </Button>
        </div>
      ),
    },
  ];

  const promiseColumns: DataColumn<any>[] = [
    {
      key: 'case',
      header: 'Case #',
      tabular: true,
      render: (p) => (
        <span className="font-label text-label text-heading">
          {p.collection_case?.case_number}
        </span>
      ),
    },
    {
      key: 'debtor',
      header: 'Debtor',
      render: (p) => <span className="font-label text-label text-heading">{p.debtor?.full_name}</span>,
    },
    {
      key: 'date',
      header: 'Promised Date',
      tabular: true,
      render: (p) => <span className="tabular-nums">{p.promised_date}</span>,
    },
    {
      key: 'amount',
      header: 'Promised Amount',
      align: 'right',
      tabular: true,
      render: (p) => (
        <span className="font-label text-label text-heading tabular-nums">
          {formatMoney(Number(p.promised_amount || 0), p.currency_code)}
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

  const navItems = [
    {
      to: '/collector',
      label: 'Daily Work Queue',
      icon: <ListTodo className="w-5 h-5" strokeWidth={1.75} />,
      end: true,
    },
    {
      to: '/collector/promises',
      label: 'Promises to Pay',
      icon: <CalendarCheck2 className="w-5 h-5" strokeWidth={1.75} />,
    },
  ];

  const DailyQueueView = (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-unit-4">
        <div>
          <p className="font-label text-label text-primary-blue uppercase tracking-wider">
            Section 8 • Internal Collector Desk ({profile?.employee_code || 'COL-101'})
          </p>
          <h1 className="font-h1 text-h1 text-heading mt-0.5">
            Prioritized Daily Recovery Queue
          </h1>
          <p className="font-small text-small text-body mt-1">
            Authority threshold: up to {profile?.max_discount_percent ?? 10}% settlement discount &{' '}
            {profile?.max_installment_months ?? 12} installment months (higher terms auto-route to
            supervisor).
          </p>
        </div>
        <StatusBadge tone="teal" dot>
          {profile?.team?.name || 'US Commercial Recovery Desk'}
        </StatusBadge>
      </div>

      {msg && <AlertBanner tone="success">{msg}</AlertBanner>}
      {err && <AlertBanner tone="danger">{err}</AlertBanner>}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-grid-gap">
        <KpiCard
          label="Active Queue Balance"
          value={formatMoney(Number(kpis.active_queue_balance || 0), 'USD')}
          delta={`${kpis.assigned_cases_count || 0} Assigned Cases`}
          deltaTone="primary"
          icon={<Headphones className="w-5 h-5" strokeWidth={1.75} />}
        />
        <KpiCard
          label="Recovered MTD"
          value={formatMoney(Number(kpis.recovered_mtd || 0), 'USD')}
          delta={`${kpis.target_attainment_percent || 0}% of ${formatMoney(
            Number(kpis.monthly_target || 0),
            'USD'
          )}`}
          deltaTone="teal"
          icon={<TrendingUp className="w-5 h-5" strokeWidth={1.75} />}
        />
        <KpiCard
          label="Estimated Commission"
          value={formatMoney(Number(kpis.estimated_commission || 0), 'USD')}
          delta={`${profile?.commission_rate_percent ?? 3.5}% Incentive Rate`}
          deltaTone="success"
          icon={<Award className="w-5 h-5" strokeWidth={1.75} />}
        />
        <KpiCard
          label="Today's Outreach Logged"
          value={`${kpis.today_activities_logged || 0} / ${kpis.daily_call_target || 25}`}
          delta="Respecting Quiet Hours"
          deltaTone="info"
          icon={<Target className="w-5 h-5" strokeWidth={1.75} />}
        />
      </div>

      <DataTable
        title="Assigned Collection Cases"
        subtitle="Disputed accounts automatically display a compliance hold and block external dunning"
        columns={queueColumns}
        rows={queue}
        rowKey={(c) => c.id}
        loading={loading}
      />
    </div>
  );

  const PromisesView = (
    <div className="space-y-6">
      <div>
        <p className="font-label text-label text-primary-blue uppercase tracking-wider">
          COL-11 • Collector Follow-Up Commitments
        </p>
        <h1 className="font-h1 text-h1 text-heading mt-0.5">Promises-to-Pay Tracker</h1>
      </div>
      <DataTable
        title="Scheduled Debtor Payment Commitments"
        subtitle="Automatically marked fulfilled when verified direct creditor payment allocates"
        columns={promiseColumns}
        rows={promises}
        rowKey={(p) => p.id}
        loading={loading}
      />
    </div>
  );

  return (
    <PortalShell
      portalTitle="Internal Collector Desk"
      portalBadge="/collector"
      navItems={navItems}
      userName={user.name}
      userEmail={user.email}
      tenantName={user.tenant?.name ?? 'Creditor Organization'}
      locale={locale}
      onLocaleChange={setLocale}
      onLogout={async () => {
        await logout();
        navigate('/login');
      }}
    >
      <Routes>
        <Route index element={DailyQueueView} />
        <Route path="promises" element={PromisesView} />
        <Route path="*" element={<Navigate to="/collector" replace />} />
      </Routes>

      {/* Unified Collector Workbench Action Modal */}
      <Modal
        open={Boolean(modalKind && activeCase)}
        onClose={() => setModalKind(null)}
        title={
          modalKind === 'activity'
            ? `Log Contact Attempt — ${activeCase?.case_number}`
            : modalKind === 'ptp'
            ? `Record Promise to Pay — ${activeCase?.case_number}`
            : modalKind === 'plan'
            ? `Propose Installment Plan — ${activeCase?.case_number}`
            : modalKind === 'settlement'
            ? `Offer Settlement — ${activeCase?.case_number}`
            : `Send Debtor Notice — ${activeCase?.case_number}`
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalKind(null)}>
              Cancel
            </Button>
            <Button type="submit" form="collector-action-form" loading={saving}>
              Confirm Action
            </Button>
          </>
        }
      >
        <form id="collector-action-form" onSubmit={handleSubmitAction} className="space-y-unit-4">
          {err && <AlertBanner tone="danger">{err}</AlertBanner>}

          {modalKind === 'activity' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-unit-4">
                <Select
                  label="Activity Type"
                  value={activityForm.activity_type}
                  onChange={(e) =>
                    setActivityForm({ ...activityForm, activity_type: e.target.value })
                  }
                  options={[
                    { value: 'call_logged', label: 'Phone Call Logged' },
                    { value: 'negotiation_note', label: 'Negotiation Note' },
                    { value: 'email_sent', label: 'Email Follow-Up' },
                  ]}
                />
                <Input
                  label="Outcome"
                  required
                  value={activityForm.outcome}
                  onChange={(e) => setActivityForm({ ...activityForm, outcome: e.target.value })}
                />
              </div>
              <Input
                label="Call / Interaction Summary"
                required
                value={activityForm.summary}
                onChange={(e) => setActivityForm({ ...activityForm, summary: e.target.value })}
              />
              <DateInput
                label="Next Follow-Up Date"
                value={activityForm.next_follow_up_at}
                onChange={(e) =>
                  setActivityForm({ ...activityForm, next_follow_up_at: e.target.value })
                }
              />
            </>
          )}

          {modalKind === 'ptp' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-unit-4">
                <Input
                  label={`Promised Amount (${activeCase?.currency_code || 'USD'})`}
                  type="number"
                  step="0.01"
                  tabular
                  required
                  value={ptpForm.promised_amount}
                  onChange={(e) => setPtpForm({ ...ptpForm, promised_amount: e.target.value })}
                />
                <DateInput
                  label="Promised Settlement Date"
                  required
                  value={ptpForm.promised_date}
                  onChange={(e) => setPtpForm({ ...ptpForm, promised_date: e.target.value })}
                />
              </div>
              <Select
                label="Expected Payment Channel"
                value={ptpForm.payment_channel}
                onChange={(e) => setPtpForm({ ...ptpForm, payment_channel: e.target.value })}
                options={[
                  { value: 'bank_transfer', label: 'Direct Bank Transfer / Wire' },
                  { value: 'card', label: 'Online Card' },
                  { value: 'check', label: 'Commercial Check' },
                ]}
              />
              <Input
                label="Notes"
                value={ptpForm.notes}
                onChange={(e) => setPtpForm({ ...ptpForm, notes: e.target.value })}
              />
            </>
          )}

          {modalKind === 'plan' && (
            <>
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
                  max={36}
                  tabular
                  required
                  value={planForm.installments_count}
                  onChange={(e) =>
                    setPlanForm({ ...planForm, installments_count: e.target.value })
                  }
                />
                <DateInput
                  label="First Due Date"
                  required
                  value={planForm.starts_on}
                  onChange={(e) => setPlanForm({ ...planForm, starts_on: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-unit-4">
                <Input
                  label="Down Payment"
                  type="number"
                  step="0.01"
                  tabular
                  value={planForm.down_payment_amount}
                  onChange={(e) =>
                    setPlanForm({ ...planForm, down_payment_amount: e.target.value })
                  }
                />
                <Input
                  label={`Discount % (Max ${profile?.max_discount_percent ?? 10}% auto)`}
                  type="number"
                  step="0.5"
                  tabular
                  value={planForm.discount_percent}
                  onChange={(e) => setPlanForm({ ...planForm, discount_percent: e.target.value })}
                />
              </div>
              <Input
                label="Notes"
                value={planForm.notes}
                onChange={(e) => setPlanForm({ ...planForm, notes: e.target.value })}
              />
            </>
          )}

          {modalKind === 'settlement' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-unit-4">
                <Input
                  label={`Discount % (>${profile?.max_discount_percent ?? 10}% requires supervisor)`}
                  type="number"
                  step="0.5"
                  min={1}
                  max={75}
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
                label="Settlement Terms Note"
                value={settlementForm.notes}
                onChange={(e) => setSettlementForm({ ...settlementForm, notes: e.target.value })}
              />
            </>
          )}

          {modalKind === 'notice' && (
            <>
              <Select
                label="Channel"
                value={noticeForm.channel}
                onChange={(e) => setNoticeForm({ ...noticeForm, channel: e.target.value })}
                options={[
                  { value: 'email', label: 'Email (with Direct Payment Link)' },
                  { value: 'sms', label: 'SMS' },
                  { value: 'whatsapp', label: 'WhatsApp' },
                  { value: 'portal_message', label: 'Debtor Self-Service Portal Message' },
                ]}
              />
              <Input
                label="Subject"
                value={noticeForm.subject}
                onChange={(e) => setNoticeForm({ ...noticeForm, subject: e.target.value })}
              />
              <div className="flex flex-col gap-unit-1">
                <label className="font-label text-label text-heading">Message</label>
                <textarea
                  rows={4}
                  required
                  value={noticeForm.message_body}
                  onChange={(e) => setNoticeForm({ ...noticeForm, message_body: e.target.value })}
                  className="w-full p-unit-3 rounded border border-border bg-card-background font-body text-body text-heading focus:outline-none focus:border-primary-blue"
                />
              </div>
            </>
          )}
        </form>
      </Modal>

      {/* Quick shortcut footer badge */}
      <div className="hidden" aria-hidden="true">
        <CalendarClock />
        <Handshake />
      </div>
    </PortalShell>
  );
};

export default CollectorPortal;
