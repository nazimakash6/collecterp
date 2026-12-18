import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import clsx from 'clsx';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  MessageSquarePlus,
  Plus,
  UserCheck,
} from 'lucide-react';
import {
  AlertBanner,
  Button,
  Card,
  DataTable,
  DateInput,
  Input,
  KpiCard,
  Modal,
  type PaginationMeta,
  Select,
  StatusBadge,
} from '../../design-system';
import { apiClient, type ApiEnvelope } from '../../services/apiClient';
import { formatMoney } from './AdminCollectionsOverview';

const LIFECYCLE_STAGES = [
  'overdue',
  'assigned',
  'contacted',
  'negotiating',
  'resolved',
] as const;

/* ============================================================================
   COLLECTION CASES LIST (/admin/cases) — COL-06
============================================================================ */
export const AdminCasesListPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [rows, setRows] = useState<any[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | undefined>();
  const [debtors, setDebtors] = useState<any[]>([]);
  const [debtorDebts, setDebtorDebts] = useState<any[]>([]);
  const [collectors, setCollectors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [statusFilter, setStatusFilter] = useState('');
  const [disputeFilter, setDisputeFilter] = useState('');
  const [search, setSearch] = useState('');

  const [createOpen, setCreateOpen] = useState(searchParams.get('new') === '1');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const [form, setForm] = useState({
    debtor_id: searchParams.get('debtor_id') || '',
    selected_debt_ids: [] as number[],
    assigned_collector_id: '',
    priority: 'normal',
    next_action: 'Initial overdue outreach & statement verification',
  });

  const loadCases = useCallback(
    async (page = 1) => {
      setLoading(true);
      try {
        const [casesRes, debtorsRes, rosterRes] = await Promise.all([
          apiClient.get<ApiEnvelope<any[]>>('/admin/collection-cases', {
            params: {
              page,
              collection_status: statusFilter || undefined,
              dispute_status: disputeFilter || undefined,
              search: search || undefined,
            },
          }),
          apiClient.get<ApiEnvelope<any[]>>('/admin/debtors', { params: { per_page: 100 } }),
          apiClient.get<ApiEnvelope<any[]>>('/admin/collectors-roster'),
        ]);
        setRows(casesRes.data.data);
        setMeta(casesRes.data.meta);
        setDebtors(debtorsRes.data.data);
        setCollectors(rosterRes.data.data);
      } finally {
        setLoading(false);
      }
    },
    [statusFilter, disputeFilter, search]
  );

  useEffect(() => {
    loadCases(1);
  }, [loadCases]);

  useEffect(() => {
    if (!createOpen || !form.debtor_id) {
      setDebtorDebts([]);
      return;
    }
    apiClient
      .get<ApiEnvelope<any[]>>('/admin/debts', {
        params: { debtor_id: form.debtor_id, per_page: 50 },
      })
      .then((res) => {
        setDebtorDebts(res.data.data);
        setForm((prev) => ({
          ...prev,
          selected_debt_ids: res.data.data.map((d: any) => d.id),
        }));
      });
  }, [createOpen, form.debtor_id]);

  const handleCreateCase = async () => {
    setErr(null);
    setSaving(true);
    try {
      const res = await apiClient.post<ApiEnvelope<any>>('/admin/collection-cases', {
        debtor_id: Number(form.debtor_id),
        debt_ids: form.selected_debt_ids,
        assigned_collector_id: form.assigned_collector_id
          ? Number(form.assigned_collector_id)
          : undefined,
        priority: form.priority,
        next_action: form.next_action,
      });
      setCreateOpen(false);
      setSearchParams({});
      setMsg(`Case ${res.data.data.case_number} opened.`);
      loadCases(1);
    } catch (e: any) {
      const errs = e?.response?.data?.errors;
      const firstErr = errs ? (Object.values(errs)[0] as string[])?.[0] : null;
      setErr(firstErr || e?.response?.data?.message || 'Unable to create case.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-grid-gap">
      <div className="flex flex-wrap items-center justify-between gap-unit-3">
        <div>
          <h1 className="font-h1 text-h1 text-heading">Collection Cases</h1>
          <p className="font-small text-small text-body">
            Single or grouped obligations managed with independent collection status and dispute status.
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          leftIcon={<Plus className="w-4 h-4" strokeWidth={1.75} />}
          onClick={() => setCreateOpen(true)}
        >
          Open Collection Case
        </Button>
      </div>

      {msg && <AlertBanner tone="success">{msg}</AlertBanner>}
      {err && <AlertBanner tone="danger">{err}</AlertBanner>}

      <DataTable
        title="Active & Historical Cases"
        loading={loading}
        rows={rows}
        rowKey={(r) => r.id}
        pagination={meta}
        onPageChange={loadCases}
        toolbar={
          <div className="flex flex-wrap items-center gap-unit-2">
            <Input
              placeholder="Search case #, debtor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-52"
            />
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={[
                { value: '', label: 'All Collection Statuses' },
                { value: 'overdue', label: 'Overdue' },
                { value: 'assigned', label: 'Assigned' },
                { value: 'contacted', label: 'Contacted' },
                { value: 'negotiating', label: 'Negotiating' },
                { value: 'partially_paid', label: 'Partially Paid' },
                { value: 'resolved', label: 'Resolved' },
                { value: 'legal_recovery', label: 'Legal Recovery' },
                { value: 'written_off', label: 'Written Off' },
              ]}
            />
            <Select
              value={disputeFilter}
              onChange={(e) => setDisputeFilter(e.target.value)}
              options={[
                { value: '', label: 'All Dispute States' },
                { value: 'none', label: 'No Dispute' },
                { value: 'open', label: 'Dispute Open' },
                { value: 'verified_paused', label: 'Verified & Paused' },
              ]}
            />
          </div>
        }
        columns={[
          {
            key: 'case_no',
            header: 'Case #',
            tabular: true,
            render: (r) => (
              <button
                type="button"
                onClick={() => navigate(`/admin/cases/${r.id}`)}
                className="font-semibold text-primary-blue hover:underline"
              >
                {r.case_number}
              </button>
            ),
          },
          {
            key: 'debtor',
            header: 'Debtor',
            render: (r) => (
              <div>
                <p className="font-medium text-heading">{r.debtor?.full_name}</p>
                <p className="font-caption text-caption text-body tabular-nums">
                  {r.debts_count ?? 1} obligation(s)
                </p>
              </div>
            ),
          },
          {
            key: 'c_status',
            header: 'Collection Status',
            render: (r) => (
              <StatusBadge
                tone={
                  r.collection_status === 'resolved'
                    ? 'success'
                    : r.collection_status === 'negotiating'
                    ? 'teal'
                    : r.collection_status === 'overdue'
                    ? 'warning'
                    : 'primary'
                }
                dot
              >
                {r.collection_status}
              </StatusBadge>
            ),
          },
          {
            key: 'd_status',
            header: 'Dispute Status',
            render: (r) => (
              <StatusBadge tone={r.dispute_status === 'none' ? 'neutral' : 'danger'}>
                {r.dispute_status}
              </StatusBadge>
            ),
          },
          {
            key: 'collector',
            header: 'Collector',
            render: (r) => r.assigned_collector?.name ?? 'Unassigned',
          },
          {
            key: 'next',
            header: 'Next Action',
            render: (r) => (
              <span className="font-small text-small text-body block max-w-[200px] truncate">
                {r.next_action || '—'}
              </span>
            ),
          },
          {
            key: 'bal',
            header: 'Current Balance',
            align: 'right',
            tabular: true,
            render: (r) => (
              <span className="font-semibold text-heading">
                {formatMoney(r.current_balance, r.currency_code)}
              </span>
            ),
          },
        ]}
      />

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Open New Collection Case"
        description="Group one or multiple obligations of the same currency under a single collection case."
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              loading={saving}
              disabled={form.selected_debt_ids.length === 0}
              onClick={handleCreateCase}
            >
              Create Case
            </Button>
          </>
        }
      >
        <div className="space-y-unit-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-unit-3">
            <Select
              label="Debtor"
              required
              value={form.debtor_id}
              onChange={(e) => setForm({ ...form, debtor_id: e.target.value })}
              options={[
                { value: '', label: 'Select debtor...' },
                ...debtors.map((d) => ({
                  value: d.id,
                  label: `${d.full_name} (${d.debtor_number})`,
                })),
              ]}
            />
            <Select
              label="Assign Internal Collector (Optional)"
              value={form.assigned_collector_id}
              onChange={(e) => setForm({ ...form, assigned_collector_id: e.target.value })}
              options={[
                { value: '', label: 'Leave Unassigned' },
                ...collectors.map((c) => ({ value: c.id, label: `${c.name} (${c.email})` })),
              ]}
            />
          </div>

          {debtorDebts.length > 0 && (
            <div className="border border-border rounded p-unit-3 space-y-unit-2">
              <p className="font-label text-label text-heading">
                Select Obligations to Group into Case
              </p>
              {debtorDebts.map((d) => {
                const checked = form.selected_debt_ids.includes(d.id);
                return (
                  <label
                    key={d.id}
                    className="flex items-center justify-between py-1 font-small text-small cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-unit-2">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {
                          setForm((prev) => ({
                            ...prev,
                            selected_debt_ids: checked
                              ? prev.selected_debt_ids.filter((id) => id !== d.id)
                              : [...prev.selected_debt_ids, d.id],
                          }));
                        }}
                        className="w-4 h-4 rounded-sm border-border text-primary-blue"
                      />
                      <span className="font-medium text-heading tabular-nums">
                        {d.reference_number}
                      </span>
                      <span className="text-body">(Due {d.due_date})</span>
                    </span>
                    <span className="font-semibold text-heading tabular-nums">
                      {formatMoney(d.balance?.total_outstanding ?? 0, d.currency_code)}
                    </span>
                  </label>
                );
              })}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-unit-3">
            <Select
              label="Priority"
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
              options={[
                { value: 'low', label: 'Low' },
                { value: 'normal', label: 'Normal' },
                { value: 'high', label: 'High' },
                { value: 'critical', label: 'Critical' },
              ]}
            />
            <Input
              label="Next Planned Action"
              value={form.next_action}
              onChange={(e) => setForm({ ...form, next_action: e.target.value })}
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};

/* ============================================================================
   CASE DETAIL WORKSPACE (/admin/cases/:id) — COL-06
============================================================================ */
export const AdminCaseDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [payload, setPayload] = useState<any>(null);
  const [collectors, setCollectors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  const [assignOpen, setAssignOpen] = useState(false);
  const [assigneeId, setAssigneeId] = useState('');

  const [stageOpen, setStageOpen] = useState(false);
  const [stageForm, setStageForm] = useState({
    collection_status: 'contacted',
    next_action: '',
    follow_up_at: '',
    notes: '',
  });

  const [actForm, setActForm] = useState({
    activity_type: 'call_logged',
    channel: 'phone',
    outcome: 'spoke_with_debtor',
    summary: '',
  });

  const [disputeOpen, setDisputeOpen] = useState(false);
  const [disputeForm, setDisputeForm] = useState({
    reason_category: 'goods_services_dispute',
    disputed_amount: '',
    description: '',
  });

  const loadDetail = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const [cRes, rRes] = await Promise.all([
        apiClient.get<ApiEnvelope<any>>(`/admin/collection-cases/${id}`),
        apiClient.get<ApiEnvelope<any[]>>('/admin/collectors-roster'),
      ]);
      setPayload(cRes.data.data);
      setCollectors(rRes.data.data);
      const c = cRes.data.data.case;
      setStageForm({
        collection_status: c.collection_status,
        next_action: c.next_action || '',
        follow_up_at: c.follow_up_at ? String(c.follow_up_at).slice(0, 10) : '',
        notes: '',
      });
      setAssigneeId(c.assigned_collector_id ? String(c.assigned_collector_id) : '');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const c = payload?.case;
  const prof = payload?.profitability;

  const handleAssign = async () => {
    if (!id || !assigneeId) return;
    await apiClient.post(`/admin/collection-cases/${id}/assign`, {
      assignment_type: 'internal_collector',
      assignee_user_id: Number(assigneeId),
    });
    setAssignOpen(false);
    setMsg('Collector assignment updated.');
    loadDetail();
  };

  const handleTransition = async () => {
    if (!id) return;
    await apiClient.patch(`/admin/collection-cases/${id}/stage`, {
      ...stageForm,
      follow_up_at: stageForm.follow_up_at || null,
    });
    setStageOpen(false);
    setMsg('Case collection status updated.');
    loadDetail();
  };

  const handleLogActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !actForm.summary.trim()) return;
    await apiClient.post(`/admin/collection-cases/${id}/activities`, actForm);
    setActForm({ ...actForm, summary: '' });
    setMsg('Contact / negotiation activity logged.');
    loadDetail();
  };

  const handleRaiseDispute = async () => {
    if (!c) return;
    await apiClient.post('/admin/disputes', {
      debtor_id: c.debtor_id,
      collection_case_id: c.id,
      debt_id: c.primary_debt_id,
      reason_category: disputeForm.reason_category,
      disputed_amount: disputeForm.disputed_amount ? Number(disputeForm.disputed_amount) : null,
      pauses_collections: true,
      description: disputeForm.description,
    });
    setDisputeOpen(false);
    setMsg('Dispute flagged. Automated collection communications paused on this case.');
    loadDetail();
  };

  if (loading && !c) {
    return <p className="font-body text-body text-body">Loading case workspace...</p>;
  }

  if (!c) {
    return <AlertBanner tone="danger">Collection case not found.</AlertBanner>;
  }

  const activeStageIdx = LIFECYCLE_STAGES.indexOf(c.collection_status as any);

  return (
    <div className="space-y-grid-gap">
      <div className="flex flex-wrap items-center justify-between gap-unit-3">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => navigate('/admin/cases')}
            className="inline-flex items-center gap-unit-1 font-label text-label text-primary-blue hover:underline"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
            Back to Collection Cases
          </button>
          <div className="flex flex-wrap items-center gap-unit-2">
            <h1 className="font-h1 text-h1 text-heading tabular-nums">{c.case_number}</h1>
            <StatusBadge tone="primary" dot>
              Collection: {c.collection_status}
            </StatusBadge>
            <StatusBadge tone={c.dispute_status === 'none' ? 'neutral' : 'danger'}>
              Dispute: {c.dispute_status}
            </StatusBadge>
          </div>
          <p className="font-small text-small text-body">
            Debtor: <strong>{c.debtor?.full_name}</strong> ({c.debtor?.debtor_number}) • Collector:{' '}
            <strong>{c.assigned_collector?.name ?? 'Unassigned'}</strong>
          </p>
        </div>

        <div className="flex flex-wrap gap-unit-2">
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<UserCheck className="w-4 h-4" strokeWidth={1.75} />}
            onClick={() => setAssignOpen(true)}
          >
            Assign Collector
          </Button>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<AlertTriangle className="w-4 h-4" strokeWidth={1.75} />}
            onClick={() => setDisputeOpen(true)}
          >
            Flag Dispute
          </Button>
          <Button variant="primary" size="sm" onClick={() => setStageOpen(true)}>
            Update Stage
          </Button>
        </div>
      </div>

      {msg && <AlertBanner tone="success">{msg}</AlertBanner>}

      {/* Case Lifecycle Stepper (Appendix A Page 16) */}
      <Card className="py-unit-4">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-unit-2">
          {LIFECYCLE_STAGES.map((st, idx) => {
            const reached = activeStageIdx >= idx;
            return (
              <div
                key={st}
                className={clsx(
                  'p-unit-3 rounded border text-center uppercase font-table text-table-header transition-colors',
                  reached
                    ? 'bg-primary-tint border-primary-blue text-primary-text'
                    : 'bg-secondary-background border-border text-body'
                )}
              >
                {st}
              </div>
            );
          })}
        </div>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-grid-gap">
        <KpiCard
          label="Original Case Amount"
          value={formatMoney(prof?.original_amount ?? c.original_amount, c.currency_code)}
        />
        <KpiCard
          label="Current Balance"
          value={formatMoney(c.current_balance, c.currency_code)}
          deltaTone="warning"
        />
        <KpiCard
          label="Verified Recovered"
          value={formatMoney(prof?.recovered_amount ?? 0, c.currency_code)}
          deltaTone="teal"
        />
        <KpiCard
          label="Net Case Yield"
          value={formatMoney(prof?.net_recovery_yield ?? 0, c.currency_code)}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-grid-gap">
        {/* Left: Linked Obligations */}
        <div className="lg:col-span-6 space-y-grid-gap">
          <DataTable
            title="Linked Obligations"
            compact
            rows={c.debts ?? []}
            rowKey={(d: any) => d.id}
            columns={[
              { key: 'ref', header: 'Ref #', tabular: true, render: (d: any) => d.reference_number },
              { key: 'due', header: 'Due Date', tabular: true, render: (d: any) => d.due_date },
              {
                key: 'bal',
                header: 'Outstanding',
                align: 'right',
                tabular: true,
                render: (d: any) =>
                  formatMoney(d.balance?.total_outstanding ?? 0, d.currency_code),
              },
            ]}
          />
        </div>

        {/* Right: Activity & Contact Timeline */}
        <Card className="lg:col-span-6 space-y-unit-4">
          <div className="flex items-center gap-unit-2">
            <MessageSquarePlus className="w-5 h-5 text-primary-blue" strokeWidth={1.75} />
            <h3 className="font-h3 text-h3 text-heading">Log Contact or Negotiation Activity</h3>
          </div>

          <form onSubmit={handleLogActivity} className="space-y-unit-3">
            <div className="grid grid-cols-2 gap-unit-2">
              <Select
                label="Activity Type"
                value={actForm.activity_type}
                onChange={(e) => setActForm({ ...actForm, activity_type: e.target.value })}
                options={[
                  { value: 'call_logged', label: 'Phone Call Logged' },
                  { value: 'email_sent', label: 'Email Notice Sent' },
                  { value: 'whatsapp_sent', label: 'WhatsApp Message' },
                  { value: 'negotiation_note', label: 'Negotiation Note' },
                ]}
              />
              <Input
                label="Outcome"
                value={actForm.outcome}
                onChange={(e) => setActForm({ ...actForm, outcome: e.target.value })}
              />
            </div>
            <Input
              label="Activity Summary"
              required
              value={actForm.summary}
              onChange={(e) => setActForm({ ...actForm, summary: e.target.value })}
              placeholder="Spoke with AP controller; requested 3-installment schedule proposal."
            />
            <Button type="submit" variant="primary" size="sm">
              Record Activity
            </Button>
          </form>

          <div className="border-t border-border pt-unit-3 space-y-unit-2 max-h-64 overflow-y-auto">
            {(c.activities ?? []).map((a: any) => (
              <div key={a.id} className="p-unit-3 rounded bg-main-background border border-border">
                <div className="flex items-center justify-between font-caption text-caption text-body">
                  <span className="font-semibold text-primary-blue uppercase">
                    {a.activity_type}
                  </span>
                  <span className="tabular-nums">
                    {new Date(a.created_at).toLocaleString()}
                  </span>
                </div>
                <p className="font-small text-small text-heading mt-1">{a.summary}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Assign Collector Modal */}
      <Modal
        open={assignOpen}
        onClose={() => setAssignOpen(false)}
        title="Assign Internal Collector"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAssignOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleAssign}>
              Assign Case
            </Button>
          </>
        }
      >
        <Select
          label="Internal Collector / Team Member"
          value={assigneeId}
          onChange={(e) => setAssigneeId(e.target.value)}
          options={[
            { value: '', label: 'Select user...' },
            ...collectors.map((u) => ({ value: u.id, label: `${u.name} (${u.email})` })),
          ]}
        />
      </Modal>

      {/* Update Stage Modal */}
      <Modal
        open={stageOpen}
        onClose={() => setStageOpen(false)}
        title="Transition Case Collection Status"
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setStageOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleTransition}>
              Save Transition
            </Button>
          </>
        }
      >
        <div className="space-y-unit-3">
          <Select
            label="Collection Status"
            value={stageForm.collection_status}
            onChange={(e) => setStageForm({ ...stageForm, collection_status: e.target.value })}
            options={[
              { value: 'overdue', label: 'Overdue' },
              { value: 'assigned', label: 'Assigned' },
              { value: 'contacted', label: 'Contacted' },
              { value: 'negotiating', label: 'Negotiating' },
              { value: 'partially_paid', label: 'Partially Paid' },
              { value: 'resolved', label: 'Resolved' },
              { value: 'suspended', label: 'Suspended' },
              { value: 'legal_recovery', label: 'Legal Recovery' },
              { value: 'written_off', label: 'Written Off' },
              { value: 'closed_without_recovery', label: 'Closed Without Recovery' },
            ]}
          />
          <Input
            label="Next Action"
            value={stageForm.next_action}
            onChange={(e) => setStageForm({ ...stageForm, next_action: e.target.value })}
          />
          <DateInput
            label="Follow-Up Date"
            value={stageForm.follow_up_at}
            onChange={(e) => setStageForm({ ...stageForm, follow_up_at: e.target.value })}
          />
        </div>
      </Modal>

      {/* Flag Dispute Modal */}
      <Modal
        open={disputeOpen}
        onClose={() => setDisputeOpen(false)}
        title="Flag Formal Debtor Dispute"
        description="Updates case dispute_status independently and pauses automated reminders."
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDisputeOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleRaiseDispute}>
              Record Dispute &amp; Pause
            </Button>
          </>
        }
      >
        <div className="space-y-unit-3">
          <Select
            label="Dispute Reason"
            value={disputeForm.reason_category}
            onChange={(e) => setDisputeForm({ ...disputeForm, reason_category: e.target.value })}
            options={[
              { value: 'goods_services_dispute', label: 'Goods / Services Delivery Dispute' },
              { value: 'incorrect_amount', label: 'Incorrect Balance / Calculation' },
              { value: 'already_paid', label: 'Claimed Already Paid' },
              { value: 'unauthorized_fee', label: 'Disputed Fee / Penalty' },
              { value: 'identity_fraud', label: 'Identity / Fraud Claim' },
            ]}
          />
          <Input
            label={`Disputed Amount (${c.currency_code})`}
            type="number"
            tabular
            value={disputeForm.disputed_amount}
            onChange={(e) => setDisputeForm({ ...disputeForm, disputed_amount: e.target.value })}
          />
          <Input
            label="Debtor Claim Description"
            required
            value={disputeForm.description}
            onChange={(e) => setDisputeForm({ ...disputeForm, description: e.target.value })}
          />
        </div>
      </Modal>
    </div>
  );
};

/* ============================================================================
   DISPUTES REGISTRY (/admin/disputes) — COL-17
============================================================================ */
export const AdminDisputesPage: React.FC = () => {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [resolving, setResolving] = useState<any | null>(null);
  const [resForm, setResForm] = useState({ status: 'resolved', resolution_notes: '' });
  const [msg, setMsg] = useState<string | null>(null);

  const loadDisputes = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiClient.get<ApiEnvelope<any[]>>('/admin/disputes');
      setRows(res.data.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDisputes();
  }, [loadDisputes]);

  const handleResolve = async () => {
    if (!resolving) return;
    await apiClient.patch(`/admin/disputes/${resolving.id}/resolve`, resForm);
    setResolving(null);
    setMsg('Dispute resolution recorded.');
    loadDisputes();
  };

  return (
    <div className="space-y-grid-gap">
      <div>
        <h1 className="font-h1 text-h1 text-heading">Disputes &amp; Outreach Holds</h1>
        <p className="font-small text-small text-body">
          Review debtor disputes, verify supporting evidence, and lift or sustain collection holds.
        </p>
      </div>

      {msg && <AlertBanner tone="success">{msg}</AlertBanner>}

      <DataTable
        title="Dispute Queue"
        loading={loading}
        rows={rows}
        rowKey={(d) => d.id}
        columns={[
          { key: 'num', header: 'Dispute #', tabular: true, render: (d) => d.dispute_number },
          { key: 'debtor', header: 'Debtor', render: (d) => d.debtor?.full_name },
          { key: 'case', header: 'Case #', tabular: true, render: (d) => d.collection_case?.case_number ?? '—' },
          { key: 'cat', header: 'Reason', render: (d) => d.reason_category },
          {
            key: 'amt',
            header: 'Disputed Amount',
            align: 'right',
            tabular: true,
            render: (d) =>
              d.disputed_amount ? formatMoney(d.disputed_amount, d.debt?.currency_code) : 'Full',
          },
          {
            key: 'st',
            header: 'Status',
            render: (d) => (
              <StatusBadge
                tone={d.status === 'resolved' ? 'success' : d.status === 'rejected' ? 'neutral' : 'danger'}
                dot
              >
                {d.status}
              </StatusBadge>
            ),
          },
          {
            key: 'act',
            header: 'Review',
            align: 'right',
            render: (d) => (
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.75} />}
                onClick={() => {
                  setResolving(d);
                  setResForm({ status: 'resolved', resolution_notes: d.resolution_notes || '' });
                }}
              >
                Review
              </Button>
            ),
          },
        ]}
      />

      <Modal
        open={Boolean(resolving)}
        onClose={() => setResolving(null)}
        title={`Review Dispute: ${resolving?.dispute_number ?? ''}`}
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setResolving(null)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleResolve}>
              Save Determination
            </Button>
          </>
        }
      >
        <div className="space-y-unit-3">
          <Select
            label="Determination Status"
            value={resForm.status}
            onChange={(e) => setResForm({ ...resForm, status: e.target.value })}
            options={[
              { value: 'under_review', label: 'Under Investigation (Keep Paused)' },
              { value: 'verified_valid', label: 'Verified Valid Dispute (Keep Paused)' },
              { value: 'rejected', label: 'Unfounded / Evidence Provided (Resume Case)' },
              { value: 'resolved', label: 'Resolved via Credit / Adjustment' },
            ]}
          />
          <Input
            label="Resolution Notes & Evidence Reference"
            required
            value={resForm.resolution_notes}
            onChange={(e) => setResForm({ ...resForm, resolution_notes: e.target.value })}
            placeholder="Provided signed POD receipt #44B to debtor AP team."
          />
        </div>
      </Modal>
    </div>
  );
};
