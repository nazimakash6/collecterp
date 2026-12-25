import React, { useCallback, useEffect, useState } from 'react';
import {
  BellRing,
  CheckCircle2,
  Clock,
  Mail,
  MessageSquare,
  Play,
  Plus,
  Send,
  ShieldAlert,
  Workflow as WorkflowIcon,
} from 'lucide-react';
import {
  AlertBanner,
  Button,
  Card,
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

export const AdminWorkflowsAndCommsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('rules');
  const [loading, setLoading] = useState(true);
  const [workflows, setWorkflows] = useState<any[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [scheduledActions, setScheduledActions] = useState<any[]>([]);
  const [communications, setCommunications] = useState<any[]>([]);
  const [debtors, setDebtors] = useState<any[]>([]);
  const [cases, setCases] = useState<any[]>([]);

  const [runningEval, setRunningEval] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const [ruleModalOpen, setRuleModalOpen] = useState(false);
  const [tplModalOpen, setTplModalOpen] = useState(false);
  const [sendModalOpen, setSendModalOpen] = useState(false);

  const [ruleForm, setRuleForm] = useState({
    workflow_id: '',
    day_offset: '10',
    trigger_event: 'aging_offset',
    action_type: 'send_reminder',
    channel: 'email',
    communication_template_id: '',
    requires_supervisor_approval: false,
  });

  const [tplForm, setTplForm] = useState({
    code: 'REM-CUSTOM',
    name: 'Custom Past-Due Follow-Up',
    channel: 'email',
    language_code: 'en',
    subject: 'Past-Due Commercial Balance Reminder',
    body_template:
      'Please review your commercial account statement and complete direct settlement via your debtor portal.',
    includes_payment_link: true,
  });

  const [sendForm, setSendForm] = useState({
    debtor_id: '',
    collection_case_id: '',
    channel: 'email',
    subject: 'Direct Creditor Account Statement & Payment Link',
    message_body:
      'Your receivable balance is past due. Please review your statement or select an installment schedule in your self-service portal.',
    include_payment_link: true,
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [wfRes, debtorsRes, casesRes] = await Promise.all([
        apiClient.get<ApiEnvelope<any>>('/admin/workflows'),
        apiClient.get<ApiEnvelope<any[]>>('/admin/debtors', { params: { per_page: 100 } }),
        apiClient.get<ApiEnvelope<any[]>>('/admin/collection-cases', { params: { per_page: 100 } }),
      ]);
      const payload = wfRes.data.data;
      setWorkflows(payload.workflows || []);
      setTemplates(payload.templates || []);
      setScheduledActions(payload.scheduled_actions || []);
      setCommunications(payload.recent_communications || []);
      setDebtors(debtorsRes.data.data || []);
      setCases(casesRes.data.data || []);

      if (payload.workflows?.[0] && !ruleForm.workflow_id) {
        setRuleForm((prev) => ({ ...prev, workflow_id: String(payload.workflows[0].id) }));
      }
      if (debtorsRes.data.data?.[0] && !sendForm.debtor_id) {
        setSendForm((prev) => ({ ...prev, debtor_id: String(debtorsRes.data.data[0].id) }));
      }
    } finally {
      setLoading(false);
    }
  }, [ruleForm.workflow_id, sendForm.debtor_id]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleRunEvaluation = async () => {
    setRunningEval(true);
    setMsg(null);
    setErr(null);
    try {
      const res = await apiClient.post<ApiEnvelope<any>>('/admin/workflows/evaluate');
      const d = res.data.data;
      setMsg(
        `Workflow cycle executed: ${d.evaluated_cases} cases evaluated • ${d.dispatched} reminders dispatched • ${d.paused_disputes} paused for active disputes • ${d.stopped_paid} stopped (paid/resolved).`
      );
      await loadAll();
    } catch (e: any) {
      setErr(e?.response?.data?.message || 'Unable to execute workflow cycle.');
    } finally {
      setRunningEval(false);
    }
  };

  const handleAddRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ruleForm.workflow_id) return;
    setSaving(true);
    setErr(null);
    try {
      await apiClient.post(`/admin/workflows/${ruleForm.workflow_id}/rules`, {
        day_offset: Number(ruleForm.day_offset),
        trigger_event: ruleForm.trigger_event,
        action_type: ruleForm.action_type,
        channel: ruleForm.channel,
        communication_template_id: ruleForm.communication_template_id
          ? Number(ruleForm.communication_template_id)
          : null,
        requires_supervisor_approval: ruleForm.requires_supervisor_approval,
      });
      setRuleModalOpen(false);
      setMsg('Workflow day-offset rule added successfully.');
      await loadAll();
    } catch (error: any) {
      setErr(error?.response?.data?.message || 'Failed to add workflow rule.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErr(null);
    try {
      await apiClient.post('/admin/templates', tplForm);
      setTplModalOpen(false);
      setMsg('Multilingual communication template saved.');
      await loadAll();
    } catch (error: any) {
      setErr(error?.response?.data?.message || 'Failed to save template.');
    } finally {
      setSaving(false);
    }
  };

  const handleSendNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErr(null);
    try {
      await apiClient.post('/admin/communications', {
        debtor_id: Number(sendForm.debtor_id),
        collection_case_id: sendForm.collection_case_id ? Number(sendForm.collection_case_id) : null,
        channel: sendForm.channel,
        subject: sendForm.subject,
        message_body: sendForm.message_body,
        include_payment_link: sendForm.include_payment_link,
      });
      setSendModalOpen(false);
      setMsg('Collection communication sent and logged with compliance check.');
      await loadAll();
    } catch (error: any) {
      const validationMsg =
        error?.response?.data?.errors?.channel?.[0] ||
        error?.response?.data?.message ||
        'Notice blocked by compliance restriction.';
      setErr(validationMsg);
    } finally {
      setSaving(false);
    }
  };

  const primaryWorkflow = workflows[0];
  const allRules: any[] = primaryWorkflow?.rules || [];

  const ruleColumns: DataColumn<any>[] = [
    {
      key: 'offset',
      header: 'Day Offset',
      tabular: true,
      render: (r) => (
        <StatusBadge
          tone={r.day_offset < 0 ? 'info' : r.day_offset >= 60 ? 'warning' : 'primary'}
          dot
        >
          {r.day_offset > 0 ? `+${r.day_offset}d` : `${r.day_offset}d`}
        </StatusBadge>
      ),
    },
    {
      key: 'action',
      header: 'Automated Action',
      render: (r) => (
        <span className="font-label text-label text-heading">
          {String(r.action_type).replace(/_/g, ' ').toUpperCase()}
        </span>
      ),
    },
    {
      key: 'channel',
      header: 'Channel',
      render: (r) => (
        <StatusBadge tone="neutral">{String(r.channel || 'internal').toUpperCase()}</StatusBadge>
      ),
    },
    {
      key: 'template',
      header: 'Linked Template',
      render: (r) =>
        r.template ? (
          <div>
            <span className="font-label text-label text-heading">{r.template.code}</span>
            <span className="font-caption text-caption text-body block">
              {r.template.name} ({String(r.template.language_code).toUpperCase()})
            </span>
          </div>
        ) : (
          <span className="font-caption text-caption text-muted">System Routing Action</span>
        ),
    },
    {
      key: 'gate',
      header: 'Governance Gate',
      render: (r) =>
        r.requires_supervisor_approval ? (
          <StatusBadge tone="warning" dot>
            Supervisor Approval Required
          </StatusBadge>
        ) : (
          <StatusBadge tone="teal">Auto-Dispatch</StatusBadge>
        ),
    },
  ];

  const templateColumns: DataColumn<any>[] = [
    {
      key: 'code',
      header: 'Template Code',
      tabular: true,
      render: (t) => <span className="font-label text-label text-heading">{t.code}</span>,
    },
    {
      key: 'name',
      header: 'Name & Subject',
      render: (t) => (
        <div>
          <p className="font-label text-label text-heading">{t.name}</p>
          {t.subject && <p className="font-caption text-caption text-body">{t.subject}</p>}
        </div>
      ),
    },
    {
      key: 'channel',
      header: 'Channel',
      render: (t) => <StatusBadge tone="primary">{String(t.channel).toUpperCase()}</StatusBadge>,
    },
    {
      key: 'lang',
      header: 'Locale',
      render: (t) => (
        <StatusBadge tone="neutral">{String(t.language_code).toUpperCase()}</StatusBadge>
      ),
    },
    {
      key: 'paylink',
      header: 'Direct Pay Link',
      render: (t) =>
        t.includes_payment_link ? (
          <StatusBadge tone="success" dot>
            Included
          </StatusBadge>
        ) : (
          <StatusBadge tone="neutral">Text Only</StatusBadge>
        ),
    },
  ];

  const commColumns: DataColumn<any>[] = [
    {
      key: 'sent_at',
      header: 'Timestamp',
      tabular: true,
      render: (c) => (
        <span className="font-caption text-caption text-body tabular-nums">
          {c.sent_at ? new Date(c.sent_at).toLocaleString() : '—'}
        </span>
      ),
    },
    {
      key: 'debtor',
      header: 'Debtor / Case',
      render: (c) => (
        <div>
          <p className="font-label text-label text-heading">{c.debtor?.full_name || 'Debtor'}</p>
          <p className="font-caption text-caption text-body tabular-nums">
            {c.collection_case?.case_number || c.debtor?.debtor_number}
          </p>
        </div>
      ),
    },
    {
      key: 'direction',
      header: 'Direction & Channel',
      render: (c) => (
        <div className="flex items-center gap-unit-2">
          <StatusBadge tone={c.direction === 'inbound' ? 'teal' : 'primary'}>
            {String(c.direction).toUpperCase()}
          </StatusBadge>
          <StatusBadge tone="neutral">{String(c.channel).toUpperCase()}</StatusBadge>
        </div>
      ),
    },
    {
      key: 'message',
      header: 'Subject & Content',
      render: (c) => (
        <div className="max-w-md">
          {c.subject && <p className="font-label text-label text-heading truncate">{c.subject}</p>}
          <p className="font-caption text-caption text-body line-clamp-2">{c.message_body}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Delivery',
      render: (c) => (
        <StatusBadge tone={c.delivery_status === 'delivered' ? 'success' : 'warning'} dot>
          {c.delivery_status}
        </StatusBadge>
      ),
    },
  ];

  const actionColumns: DataColumn<any>[] = [
    {
      key: 'case',
      header: 'Case / Debtor',
      render: (a) => (
        <div>
          <p className="font-label text-label text-heading tabular-nums">
            {a.collection_case?.case_number || '—'}
          </p>
          <p className="font-caption text-caption text-body">{a.debtor?.full_name}</p>
        </div>
      ),
    },
    {
      key: 'action_type',
      header: 'Action',
      render: (a) => (
        <span className="font-small text-small text-heading">
          {String(a.action_type).replace(/_/g, ' ')}
        </span>
      ),
    },
    {
      key: 'channel',
      header: 'Channel',
      render: (a) => <StatusBadge tone="neutral">{a.channel || 'internal'}</StatusBadge>,
    },
    {
      key: 'status',
      header: 'Compliance Execution State',
      render: (a) => {
        const tone =
          a.status === 'executed'
            ? 'success'
            : a.status === 'paused_dispute'
            ? 'warning'
            : a.status === 'stopped_paid'
            ? 'teal'
            : 'info';
        return (
          <StatusBadge tone={tone} dot>
            {a.status}
          </StatusBadge>
        );
      },
    },
    {
      key: 'scheduled_for',
      header: 'Scheduled / Executed',
      tabular: true,
      render: (a) => (
        <span className="font-caption text-caption text-body tabular-nums">
          {a.scheduled_for ? new Date(a.scheduled_for).toLocaleString() : '—'}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-unit-4">
        <div>
          <p className="font-label text-label text-primary-blue uppercase tracking-wider">
            COL-07 & COL-15 • Automated Dunning & Omnichannel Notices
          </p>
          <h1 className="font-h1 text-h1 text-heading mt-0.5">
            Workflows, Lifecycle Rules & Communications
          </h1>
          <p className="font-small text-small text-body mt-1">
            Enforces country quiet hours, frequency caps, automatic pause on verified disputes, and
            instant stop upon settlement.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-unit-2">
          <Button
            variant="secondary"
            leftIcon={<Send className="w-4 h-4" strokeWidth={1.75} />}
            onClick={() => setSendModalOpen(true)}
          >
            Send Notice
          </Button>
          <Button
            variant="secondary"
            leftIcon={<Plus className="w-4 h-4" strokeWidth={1.75} />}
            onClick={() => setRuleModalOpen(true)}
          >
            Add Day-Offset Rule
          </Button>
          <Button
            variant="primary"
            loading={runningEval}
            leftIcon={<Play className="w-4 h-4" strokeWidth={1.75} />}
            onClick={handleRunEvaluation}
          >
            Run Evaluation Cycle
          </Button>
        </div>
      </div>

      {msg && <AlertBanner tone="success">{msg}</AlertBanner>}
      {err && <AlertBanner tone="danger">{err}</AlertBanner>}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-grid-gap">
        <KpiCard
          label="Active Workflows"
          value={workflows.length}
          delta="Quiet Hours Active"
          deltaTone="teal"
          icon={<WorkflowIcon className="w-5 h-5" strokeWidth={1.75} />}
        />
        <KpiCard
          label="Lifecycle Rules (-5d to +90d)"
          value={allRules.length}
          delta="Auto-Pause on Dispute"
          deltaTone="primary"
          icon={<Clock className="w-5 h-5" strokeWidth={1.75} />}
        />
        <KpiCard
          label="Approved Templates"
          value={templates.length}
          delta="EN / ES Multilingual"
          deltaTone="info"
          icon={<Mail className="w-5 h-5" strokeWidth={1.75} />}
        />
        <KpiCard
          label="Logged Communications"
          value={communications.length}
          delta="Audit Trail Verified"
          deltaTone="success"
          icon={<MessageSquare className="w-5 h-5" strokeWidth={1.75} />}
        />
      </div>

      {primaryWorkflow && (
        <Card className="space-y-unit-3">
          <div className="flex flex-wrap items-center justify-between gap-unit-3">
            <div>
              <div className="flex items-center gap-unit-2">
                <h2 className="font-h3 text-h3 text-heading">{primaryWorkflow.name}</h2>
                <StatusBadge tone="success" dot>
                  Default Policy
                </StatusBadge>
              </div>
              <p className="font-small text-small text-body mt-0.5">{primaryWorkflow.description}</p>
            </div>
            <div className="flex flex-wrap items-center gap-unit-2">
              <StatusBadge tone="teal">
                <CheckCircle2 className="w-3.5 h-3.5 mr-1 inline" strokeWidth={1.75} />
                Pause on Dispute
              </StatusBadge>
              <StatusBadge tone="primary">
                <BellRing className="w-3.5 h-3.5 mr-1 inline" strokeWidth={1.75} />
                Max {primaryWorkflow.max_contacts_per_day}/day • {primaryWorkflow.max_contacts_per_week}/week
              </StatusBadge>
              <StatusBadge tone="info">
                <ShieldAlert className="w-3.5 h-3.5 mr-1 inline" strokeWidth={1.75} />
                Stop on Payment
              </StatusBadge>
            </div>
          </div>
        </Card>
      )}

      <Tabs
        activeId={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: 'rules', label: 'Lifecycle Rules (-5d to +90d)', count: allRules.length },
          { id: 'templates', label: 'Multilingual Templates', count: templates.length },
          { id: 'communications', label: 'Communication Logs', count: communications.length },
          { id: 'scheduled', label: 'Execution & Pause Log', count: scheduledActions.length },
        ]}
      />

      {activeTab === 'rules' && (
        <DataTable
          title="Automated Dunning & Escalation Sequence"
          subtitle="Day offsets relative to invoice due date (-5 pre-due through +90 legal eligibility review)"
          columns={ruleColumns}
          rows={allRules}
          rowKey={(r) => r.id}
          loading={loading}
        />
      )}

      {activeTab === 'templates' && (
        <DataTable
          title="Approved Omnichannel Message Templates"
          subtitle="Email, SMS, WhatsApp, and Portal message templates with embedded direct payment links"
          columns={templateColumns}
          rows={templates}
          rowKey={(t) => t.id}
          loading={loading}
          toolbar={
            <Button
              size="sm"
              variant="secondary"
              leftIcon={<Plus className="w-4 h-4" strokeWidth={1.75} />}
              onClick={() => setTplModalOpen(true)}
            >
              New Template
            </Button>
          }
        />
      )}

      {activeTab === 'communications' && (
        <DataTable
          title="Omnichannel Outreach & Debtor Message Ledger"
          subtitle="Every outbound reminder and inbound debtor portal reply with delivery state"
          columns={commColumns}
          rows={communications}
          rowKey={(c) => c.id}
          loading={loading}
        />
      )}

      {activeTab === 'scheduled' && (
        <DataTable
          title="Automated Rule Evaluation & Pause History"
          subtitle="Shows dispatched actions alongside cases automatically paused for disputes or stopped upon payment"
          columns={actionColumns}
          rows={scheduledActions}
          rowKey={(a) => a.id}
          loading={loading}
        />
      )}

      {/* Add Day-Offset Rule Modal */}
      <Modal
        open={ruleModalOpen}
        onClose={() => setRuleModalOpen(false)}
        title="Add Automated Workflow Rule"
        description="Configure a day-offset trigger relative to invoice maturity."
        footer={
          <>
            <Button variant="secondary" onClick={() => setRuleModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="add-wf-rule-form" loading={saving}>
              Save Rule
            </Button>
          </>
        }
      >
        <form id="add-wf-rule-form" onSubmit={handleAddRule} className="space-y-unit-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-unit-4">
            <Input
              label="Day Offset (e.g. -3, 0, 15, 60)"
              type="number"
              tabular
              required
              value={ruleForm.day_offset}
              onChange={(e) => setRuleForm({ ...ruleForm, day_offset: e.target.value })}
            />
            <Select
              label="Action Type"
              value={ruleForm.action_type}
              onChange={(e) => setRuleForm({ ...ruleForm, action_type: e.target.value })}
              options={[
                { value: 'send_reminder', label: 'Send Reminder Notice' },
                { value: 'assign_internal_collector', label: 'Assign Internal Collector' },
                { value: 'offer_payment_plan', label: 'Offer Payment Plan' },
                { value: 'offer_settlement', label: 'Offer Discounted Settlement' },
                { value: 'flag_external_referral', label: 'Flag External Agency Referral' },
                { value: 'flag_legal_referral', label: 'Flag Legal Recovery Review' },
              ]}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-unit-4">
            <Select
              label="Channel"
              value={ruleForm.channel}
              onChange={(e) => setRuleForm({ ...ruleForm, channel: e.target.value })}
              options={[
                { value: 'email', label: 'Email' },
                { value: 'sms', label: 'SMS' },
                { value: 'whatsapp', label: 'WhatsApp' },
                { value: 'internal', label: 'Internal Routing' },
              ]}
            />
            <Select
              label="Communication Template"
              value={ruleForm.communication_template_id}
              onChange={(e) =>
                setRuleForm({ ...ruleForm, communication_template_id: e.target.value })
              }
              options={[
                { value: '', label: '— System Default / None —' },
                ...templates.map((t) => ({
                  value: String(t.id),
                  label: `${t.code} (${String(t.language_code).toUpperCase()}) — ${t.name}`,
                })),
              ]}
            />
          </div>
          <Checkbox
            label="Require supervisor approval before external/legal escalation"
            checked={ruleForm.requires_supervisor_approval}
            onChange={(e) =>
              setRuleForm({ ...ruleForm, requires_supervisor_approval: e.target.checked })
            }
          />
        </form>
      </Modal>

      {/* New Template Modal */}
      <Modal
        open={tplModalOpen}
        onClose={() => setTplModalOpen(false)}
        title="Create Communication Template"
        description="Define an approved multilingual template for automated or collector-assisted outreach."
        footer={
          <>
            <Button variant="secondary" onClick={() => setTplModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="add-tpl-form" loading={saving}>
              Save Template
            </Button>
          </>
        }
      >
        <form id="add-tpl-form" onSubmit={handleSaveTemplate} className="space-y-unit-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-unit-3">
            <Input
              label="Template Code"
              required
              value={tplForm.code}
              onChange={(e) => setTplForm({ ...tplForm, code: e.target.value })}
            />
            <Select
              label="Channel"
              value={tplForm.channel}
              onChange={(e) => setTplForm({ ...tplForm, channel: e.target.value })}
              options={[
                { value: 'email', label: 'Email' },
                { value: 'sms', label: 'SMS' },
                { value: 'whatsapp', label: 'WhatsApp' },
                { value: 'portal', label: 'Portal Message' },
              ]}
            />
            <Select
              label="Language"
              value={tplForm.language_code}
              onChange={(e) => setTplForm({ ...tplForm, language_code: e.target.value })}
              options={[
                { value: 'en', label: 'English (EN)' },
                { value: 'es', label: 'Español (ES)' },
                { value: 'fr', label: 'Français (FR)' },
                { value: 'pt', label: 'Português (PT)' },
              ]}
            />
          </div>
          <Input
            label="Template Name"
            required
            value={tplForm.name}
            onChange={(e) => setTplForm({ ...tplForm, name: e.target.value })}
          />
          <Input
            label="Email / Notice Subject"
            value={tplForm.subject}
            onChange={(e) => setTplForm({ ...tplForm, subject: e.target.value })}
          />
          <div className="flex flex-col gap-unit-1">
            <label className="font-label text-label text-heading">Message Body</label>
            <textarea
              rows={4}
              required
              value={tplForm.body_template}
              onChange={(e) => setTplForm({ ...tplForm, body_template: e.target.value })}
              className="w-full p-unit-3 rounded border border-border bg-card-background font-body text-body text-heading focus:outline-none focus:border-primary-blue"
            />
          </div>
          <Checkbox
            label="Embed direct-to-creditor self-service payment link"
            checked={tplForm.includes_payment_link}
            onChange={(e) => setTplForm({ ...tplForm, includes_payment_link: e.target.checked })}
          />
        </form>
      </Modal>

      {/* Send Communication Modal */}
      <Modal
        open={sendModalOpen}
        onClose={() => setSendModalOpen(false)}
        title="Dispatch Collection Notice"
        description="Compliance guardrails automatically block external outreach on disputed or Do-Not-Contact accounts."
        footer={
          <>
            <Button variant="secondary" onClick={() => setSendModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="send-comm-form" loading={saving}>
              Dispatch Notice
            </Button>
          </>
        }
      >
        <form id="send-comm-form" onSubmit={handleSendNotice} className="space-y-unit-4">
          <Select
            label="Debtor Account"
            required
            value={sendForm.debtor_id}
            onChange={(e) => setSendForm({ ...sendForm, debtor_id: e.target.value })}
            options={debtors.map((d) => ({
              value: String(d.id),
              label: `${d.debtor_number} — ${d.full_name}${d.has_active_dispute ? ' [DISPUTED]' : ''}`,
            }))}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-unit-4">
            <Select
              label="Linked Case (Optional)"
              value={sendForm.collection_case_id}
              onChange={(e) => setSendForm({ ...sendForm, collection_case_id: e.target.value })}
              options={[
                { value: '', label: '— General Account Notice —' },
                ...cases
                  .filter((c) => !sendForm.debtor_id || String(c.debtor_id) === sendForm.debtor_id)
                  .map((c) => ({
                    value: String(c.id),
                    label: `${c.case_number} (${c.collection_status})`,
                  })),
              ]}
            />
            <Select
              label="Channel"
              value={sendForm.channel}
              onChange={(e) => setSendForm({ ...sendForm, channel: e.target.value })}
              options={[
                { value: 'email', label: 'Email' },
                { value: 'sms', label: 'SMS' },
                { value: 'whatsapp', label: 'WhatsApp' },
                { value: 'portal_message', label: 'Debtor Portal Message' },
              ]}
            />
          </div>
          <Input
            label="Subject"
            value={sendForm.subject}
            onChange={(e) => setSendForm({ ...sendForm, subject: e.target.value })}
          />
          <div className="flex flex-col gap-unit-1">
            <label className="font-label text-label text-heading">Message Content</label>
            <textarea
              rows={4}
              required
              value={sendForm.message_body}
              onChange={(e) => setSendForm({ ...sendForm, message_body: e.target.value })}
              className="w-full p-unit-3 rounded border border-border bg-card-background font-body text-body text-heading focus:outline-none focus:border-primary-blue"
            />
          </div>
          <Checkbox
            label="Include direct creditor payment portal link"
            checked={sendForm.include_payment_link}
            onChange={(e) => setSendForm({ ...sendForm, include_payment_link: e.target.checked })}
          />
        </form>
      </Modal>
    </div>
  );
};
