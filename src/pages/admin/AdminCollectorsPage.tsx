import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  Headphones,
  Plus,
  ShieldAlert,
  Target,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  AlertBanner,
  Button,
  Checkbox,
  DataTable,
  type DataColumn,
  Input,
  KpiCard,
  Modal,
  Select,
  StatusBadge,
  Tabs,
} from '../../components';
import { apiClient, type ApiEnvelope } from '../../services/apiClient';
import { formatMoney } from './AdminCollectionsOverview';

export const AdminCollectorsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('collectors');
  const [loading, setLoading] = useState(true);
  const [teams, setTeams] = useState<any[]>([]);
  const [collectors, setCollectors] = useState<any[]>([]);
  const [complaints, setComplaints] = useState<any[]>([]);
  const [debtors, setDebtors] = useState<any[]>([]);

  const [collectorModalOpen, setCollectorModalOpen] = useState(false);
  const [teamModalOpen, setTeamModalOpen] = useState(false);
  const [complaintModalOpen, setComplaintModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const [collectorForm, setCollectorForm] = useState({
    name: '',
    email: '',
    employee_code: 'COL-102',
    collector_team_id: '',
    territory: 'US Midwest & West',
    portfolio_segment: 'Commercial B2B (31–90 DPD)',
    max_discount_percent: '10',
    max_installment_months: '12',
    monthly_target_amount: '75000',
    commission_rate_percent: '3.5',
    daily_call_target: '25',
    is_supervisor: false,
  });

  const [teamForm, setTeamForm] = useState({
    code: 'US-KEY',
    name: 'Strategic Key Accounts Desk',
    territory: 'National Enterprise',
    currency_code: 'USD',
    monthly_target_amount: '250000',
  });

  const [complaintForm, setComplaintForm] = useState({
    debtor_id: '',
    category: 'communication_frequency',
    severity: 'medium',
    description: '',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [colRes, debtorsRes] = await Promise.all([
        apiClient.get<ApiEnvelope<any>>('/admin/collectors'),
        apiClient.get<ApiEnvelope<any[]>>('/admin/debtors', { params: { per_page: 100 } }),
      ]);
      const d = colRes.data.data;
      setTeams(d.teams || []);
      setCollectors(d.collectors || []);
      setComplaints(d.complaints || []);
      setDebtors(debtorsRes.data.data || []);

      if (d.teams?.[0] && !collectorForm.collector_team_id) {
        setCollectorForm((prev) => ({ ...prev, collector_team_id: String(d.teams[0].id) }));
      }
      if (debtorsRes.data.data?.[0] && !complaintForm.debtor_id) {
        setComplaintForm((prev) => ({ ...prev, debtor_id: String(debtorsRes.data.data[0].id) }));
      }
    } finally {
      setLoading(false);
    }
  }, [collectorForm.collector_team_id, complaintForm.debtor_id]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleCreateCollector = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErr(null);
    try {
      await apiClient.post('/admin/collectors', {
        name: collectorForm.name,
        email: collectorForm.email,
        employee_code: collectorForm.employee_code,
        collector_team_id: collectorForm.collector_team_id
          ? Number(collectorForm.collector_team_id)
          : null,
        territory: collectorForm.territory,
        portfolio_segment: collectorForm.portfolio_segment,
        max_discount_percent: Number(collectorForm.max_discount_percent),
        max_installment_months: Number(collectorForm.max_installment_months),
        monthly_target_amount: Number(collectorForm.monthly_target_amount),
        commission_rate_percent: Number(collectorForm.commission_rate_percent),
        daily_call_target: Number(collectorForm.daily_call_target),
        is_supervisor: collectorForm.is_supervisor,
      });
      setCollectorModalOpen(false);
      setMsg('Internal collector provisioned with dedicated /collector workspace access.');
      setCollectorForm((prev) => ({
        ...prev,
        name: '',
        email: '',
        employee_code: `COL-${102 + collectors.length}`,
      }));
      await loadData();
    } catch (error: any) {
      setErr(error?.response?.data?.message || 'Failed to provision collector profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErr(null);
    try {
      await apiClient.post('/admin/collector-teams', {
        ...teamForm,
        monthly_target_amount: Number(teamForm.monthly_target_amount),
      });
      setTeamModalOpen(false);
      setMsg('Internal recovery team created.');
      await loadData();
    } catch (error: any) {
      setErr(error?.response?.data?.message || 'Failed to create collector team.');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErr(null);
    try {
      await apiClient.post('/admin/complaints', {
        debtor_id: Number(complaintForm.debtor_id),
        category: complaintForm.category,
        severity: complaintForm.severity,
        description: complaintForm.description,
      });
      setComplaintModalOpen(false);
      setMsg('QA compliance complaint logged for supervisory review.');
      setComplaintForm((prev) => ({ ...prev, description: '' }));
      await loadData();
    } catch (error: any) {
      setErr(error?.response?.data?.message || 'Failed to record QA complaint.');
    } finally {
      setSaving(false);
    }
  };

  const totalPortfolio = collectors.reduce((acc, c) => acc + Number(c.portfolio_balance || 0), 0);
  const totalRecovered = collectors.reduce((acc, c) => acc + Number(c.recovered_total || 0), 0);
  const totalCommission = collectors.reduce((acc, c) => acc + Number(c.earned_commission || 0), 0);

  const collectorColumns: DataColumn<any>[] = [
    {
      key: 'code',
      header: 'Code',
      tabular: true,
      render: (c) => <span className="font-label text-label text-heading">{c.employee_code}</span>,
    },
    {
      key: 'user',
      header: 'Collector & Team',
      render: (c) => (
        <div>
          <p className="font-label text-label text-heading">{c.user?.name}</p>
          <p className="font-caption text-caption text-body">
            {c.team?.name || 'Unassigned Team'} • {c.user?.email}
          </p>
        </div>
      ),
    },
    {
      key: 'authority',
      header: 'Negotiation Authority',
      tabular: true,
      render: (c) => (
        <div className="space-y-0.5">
          <StatusBadge tone={c.is_supervisor ? 'primary' : 'neutral'}>
            Max {c.max_discount_percent}% Discount • {c.max_installment_months}m
          </StatusBadge>
        </div>
      ),
    },
    {
      key: 'cases',
      header: 'Active Queue',
      align: 'right',
      tabular: true,
      render: (c) => (
        <span className="font-label text-label text-heading tabular-nums">
          {c.assigned_cases_count || 0} cases
        </span>
      ),
    },
    {
      key: 'portfolio',
      header: 'Queue Balance',
      align: 'right',
      tabular: true,
      render: (c) => (
        <span className="font-body text-body text-heading tabular-nums">
          {formatMoney(Number(c.portfolio_balance || 0), 'USD')}
        </span>
      ),
    },
    {
      key: 'recovered',
      header: 'Recovered MTD',
      align: 'right',
      tabular: true,
      render: (c) => (
        <span className="font-label text-label text-teal tabular-nums">
          {formatMoney(Number(c.recovered_total || 0), 'USD')}
        </span>
      ),
    },
    {
      key: 'commission',
      header: 'Commission Accrued',
      align: 'right',
      tabular: true,
      render: (c) => (
        <span className="font-label text-label text-primary-blue tabular-nums">
          {formatMoney(Number(c.earned_commission || 0), 'USD')} ({c.commission_rate_percent}%)
        </span>
      ),
    },
  ];

  const teamColumns: DataColumn<any>[] = [
    {
      key: 'code',
      header: 'Team Code',
      tabular: true,
      render: (t) => <span className="font-label text-label text-heading">{t.code}</span>,
    },
    {
      key: 'name',
      header: 'Desk Name & Territory',
      render: (t) => (
        <div>
          <p className="font-label text-label text-heading">{t.name}</p>
          <p className="font-caption text-caption text-body">{t.territory || 'Global'}</p>
        </div>
      ),
    },
    {
      key: 'supervisor',
      header: 'Supervisor',
      render: (t) => (
        <span className="font-small text-small text-heading">
          {t.supervisor?.name || 'Creditor Admin'}
        </span>
      ),
    },
    {
      key: 'target',
      header: 'Monthly Recovery Target',
      align: 'right',
      tabular: true,
      render: (t) => (
        <span className="font-label text-label text-heading tabular-nums">
          {formatMoney(Number(t.monthly_target_amount || 0), t.currency_code || 'USD')}
        </span>
      ),
    },
  ];

  const complaintColumns: DataColumn<any>[] = [
    {
      key: 'number',
      header: 'QA Ticket',
      tabular: true,
      render: (q) => <span className="font-label text-label text-heading">{q.complaint_number}</span>,
    },
    {
      key: 'debtor',
      header: 'Debtor / Case',
      render: (q) => (
        <div>
          <p className="font-label text-label text-heading">{q.debtor?.full_name}</p>
          <p className="font-caption text-caption text-body tabular-nums">
            {q.collection_case?.case_number || q.debtor?.debtor_number}
          </p>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (q) => (
        <span className="font-small text-small text-heading">
          {String(q.category).replace(/_/g, ' ')}
        </span>
      ),
    },
    {
      key: 'severity',
      header: 'Severity',
      render: (q) => (
        <StatusBadge
          tone={
            q.severity === 'critical' || q.severity === 'high'
              ? 'danger'
              : q.severity === 'medium'
              ? 'warning'
              : 'info'
          }
          dot
        >
          {q.severity}
        </StatusBadge>
      ),
    },
    {
      key: 'status',
      header: 'QA Status',
      render: (q) => (
        <StatusBadge tone={q.status === 'resolved' ? 'success' : 'warning'}>{q.status}</StatusBadge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-unit-4">
        <div>
          <p className="font-label text-label text-primary-blue uppercase tracking-wider">
            COL-08 • Internal Collector Teams, Authority Limits & QA Governance
          </p>
          <h1 className="font-h1 text-h1 text-heading mt-0.5">
            Internal Collectors & Recovery Desks
          </h1>
          <p className="font-small text-small text-body mt-1">
            Configure collector negotiation thresholds, monthly targets, internal commission rates,
            and compliance QA reviews.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-unit-2">
          <Button
            variant="secondary"
            leftIcon={<ShieldAlert className="w-4 h-4" strokeWidth={1.75} />}
            onClick={() => setComplaintModalOpen(true)}
          >
            Log QA Review
          </Button>
          <Button
            variant="secondary"
            leftIcon={<Users className="w-4 h-4" strokeWidth={1.75} />}
            onClick={() => setTeamModalOpen(true)}
          >
            New Team
          </Button>
          <Button
            variant="primary"
            leftIcon={<Plus className="w-4 h-4" strokeWidth={1.75} />}
            onClick={() => setCollectorModalOpen(true)}
          >
            Provision Collector
          </Button>
        </div>
      </div>

      {msg && <AlertBanner tone="success">{msg}</AlertBanner>}
      {err && <AlertBanner tone="danger">{err}</AlertBanner>}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-grid-gap">
        <KpiCard
          label="Active Collectors"
          value={collectors.length}
          delta={`${teams.length} Recovery Desks`}
          deltaTone="primary"
          icon={<Headphones className="w-5 h-5" strokeWidth={1.75} />}
        />
        <KpiCard
          label="Assigned Queue Balance"
          value={formatMoney(totalPortfolio, 'USD')}
          delta="Internal Worklists"
          deltaTone="info"
          icon={<Target className="w-5 h-5" strokeWidth={1.75} />}
        />
        <KpiCard
          label="Internal Recovered MTD"
          value={formatMoney(totalRecovered, 'USD')}
          delta="Verified Direct Receipts"
          deltaTone="teal"
          icon={<TrendingUp className="w-5 h-5" strokeWidth={1.75} />}
        />
        <KpiCard
          label="Accrued Collector Commissions"
          value={formatMoney(totalCommission, 'USD')}
          delta="Performance Incentive"
          deltaTone="success"
          icon={<Award className="w-5 h-5" strokeWidth={1.75} />}
        />
      </div>

      <Tabs
        activeId={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: 'collectors', label: 'Internal Collectors', count: collectors.length },
          { id: 'teams', label: 'Recovery Teams', count: teams.length },
          { id: 'qa', label: 'QA & Compliance Reviews', count: complaints.length },
        ]}
      />

      {activeTab === 'collectors' && (
        <DataTable
          title="Internal Collector Roster & Negotiation Limits"
          subtitle="Settlements or installment terms exceeding a collector's authority automatically route for supervisor approval"
          columns={collectorColumns}
          rows={collectors}
          rowKey={(c) => c.id}
          loading={loading}
        />
      )}

      {activeTab === 'teams' && (
        <DataTable
          title="Internal Recovery Desks & Territories"
          columns={teamColumns}
          rows={teams}
          rowKey={(t) => t.id}
          loading={loading}
        />
      )}

      {activeTab === 'qa' && (
        <DataTable
          title="Quality Assurance & Debtor Conduct Reviews"
          columns={complaintColumns}
          rows={complaints}
          rowKey={(q) => q.id}
          loading={loading}
        />
      )}

      {/* Provision Collector Modal */}
      <Modal
        open={collectorModalOpen}
        onClose={() => setCollectorModalOpen(false)}
        title="Provision Internal Collector"
        description="Creates or links an internal collector account with dedicated /collector workspace access."
        footer={
          <>
            <Button variant="secondary" onClick={() => setCollectorModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="provision-collector-form" loading={saving}>
              Provision Collector
            </Button>
          </>
        }
      >
        <form id="provision-collector-form" onSubmit={handleCreateCollector} className="space-y-unit-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-unit-4">
            <Input
              label="Full Name"
              required
              placeholder="Daniel Ortiz"
              value={collectorForm.name}
              onChange={(e) => setCollectorForm({ ...collectorForm, name: e.target.value })}
            />
            <Input
              label="Work Email"
              type="email"
              required
              placeholder="daniel.ortiz@apexcreditor.com"
              value={collectorForm.email}
              onChange={(e) => setCollectorForm({ ...collectorForm, email: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-unit-4">
            <Input
              label="Employee Code"
              required
              tabular
              value={collectorForm.employee_code}
              onChange={(e) =>
                setCollectorForm({ ...collectorForm, employee_code: e.target.value })
              }
            />
            <Select
              label="Recovery Team"
              value={collectorForm.collector_team_id}
              onChange={(e) =>
                setCollectorForm({ ...collectorForm, collector_team_id: e.target.value })
              }
              options={[
                { value: '', label: '— General Desk —' },
                ...teams.map((t) => ({ value: String(t.id), label: `${t.code} — ${t.name}` })),
              ]}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-unit-3">
            <Input
              label="Max Discount (%)"
              type="number"
              step="0.5"
              tabular
              required
              value={collectorForm.max_discount_percent}
              onChange={(e) =>
                setCollectorForm({ ...collectorForm, max_discount_percent: e.target.value })
              }
            />
            <Input
              label="Max Months"
              type="number"
              tabular
              required
              value={collectorForm.max_installment_months}
              onChange={(e) =>
                setCollectorForm({ ...collectorForm, max_installment_months: e.target.value })
              }
            />
            <Input
              label="Commission (%)"
              type="number"
              step="0.25"
              tabular
              required
              value={collectorForm.commission_rate_percent}
              onChange={(e) =>
                setCollectorForm({ ...collectorForm, commission_rate_percent: e.target.value })
              }
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-unit-4">
            <Input
              label="Monthly Target (USD)"
              type="number"
              tabular
              required
              value={collectorForm.monthly_target_amount}
              onChange={(e) =>
                setCollectorForm({ ...collectorForm, monthly_target_amount: e.target.value })
              }
            />
            <Input
              label="Daily Contact Target"
              type="number"
              tabular
              required
              value={collectorForm.daily_call_target}
              onChange={(e) =>
                setCollectorForm({ ...collectorForm, daily_call_target: e.target.value })
              }
            />
          </div>
          <Checkbox
            label="Grant Team Supervisor approval privileges"
            checked={collectorForm.is_supervisor}
            onChange={(e) =>
              setCollectorForm({ ...collectorForm, is_supervisor: e.target.checked })
            }
          />
        </form>
      </Modal>

      {/* New Team Modal */}
      <Modal
        open={teamModalOpen}
        onClose={() => setTeamModalOpen(false)}
        title="Create Internal Collector Team"
        footer={
          <>
            <Button variant="secondary" onClick={() => setTeamModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="create-team-form" loading={saving}>
              Create Team
            </Button>
          </>
        }
      >
        <form id="create-team-form" onSubmit={handleCreateTeam} className="space-y-unit-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-unit-4">
            <Input
              label="Team Code"
              required
              value={teamForm.code}
              onChange={(e) => setTeamForm({ ...teamForm, code: e.target.value })}
            />
            <Input
              label="Monthly Target"
              type="number"
              tabular
              required
              value={teamForm.monthly_target_amount}
              onChange={(e) =>
                setTeamForm({ ...teamForm, monthly_target_amount: e.target.value })
              }
            />
          </div>
          <Input
            label="Team Name"
            required
            value={teamForm.name}
            onChange={(e) => setTeamForm({ ...teamForm, name: e.target.value })}
          />
          <Input
            label="Territory / Segment"
            value={teamForm.territory}
            onChange={(e) => setTeamForm({ ...teamForm, territory: e.target.value })}
          />
        </form>
      </Modal>

      {/* Log QA Complaint Modal */}
      <Modal
        open={complaintModalOpen}
        onClose={() => setComplaintModalOpen(false)}
        title="Log QA & Compliance Conduct Review"
        footer={
          <>
            <Button variant="secondary" onClick={() => setComplaintModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="create-qa-form" loading={saving}>
              Submit QA Ticket
            </Button>
          </>
        }
      >
        <form id="create-qa-form" onSubmit={handleCreateComplaint} className="space-y-unit-4">
          <Select
            label="Debtor Account"
            required
            value={complaintForm.debtor_id}
            onChange={(e) => setComplaintForm({ ...complaintForm, debtor_id: e.target.value })}
            options={debtors.map((d) => ({
              value: String(d.id),
              label: `${d.debtor_number} — ${d.full_name}`,
            }))}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-unit-4">
            <Select
              label="Category"
              value={complaintForm.category}
              onChange={(e) => setComplaintForm({ ...complaintForm, category: e.target.value })}
              options={[
                { value: 'communication_frequency', label: 'Communication Frequency' },
                { value: 'quiet_hours_inquiry', label: 'Quiet Hours Inquiry' },
                { value: 'statement_clarification', label: 'Statement Clarification' },
                { value: 'agent_conduct', label: 'Collector Conduct Audit' },
              ]}
            />
            <Select
              label="Severity"
              value={complaintForm.severity}
              onChange={(e) => setComplaintForm({ ...complaintForm, severity: e.target.value })}
              options={[
                { value: 'low', label: 'Low' },
                { value: 'medium', label: 'Medium' },
                { value: 'high', label: 'High' },
                { value: 'critical', label: 'Critical' },
              ]}
            />
          </div>
          <div className="flex flex-col gap-unit-1">
            <label className="font-label text-label text-heading">QA Findings / Description</label>
            <textarea
              rows={3}
              required
              value={complaintForm.description}
              onChange={(e) => setComplaintForm({ ...complaintForm, description: e.target.value })}
              className="w-full p-unit-3 rounded border border-border bg-card-background font-body text-body text-heading focus:outline-none focus:border-primary-blue"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};
