import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  FileText,
  GitMerge,
  Phone,
  Plus,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import {
  AlertBanner,
  Button,
  Card,
  DataTable,
  FileDropzone,
  Input,
  KpiCard,
  Modal,
  type PaginationMeta,
  Select,
  StatusBadge,
  Tabs,
  ToggleSwitch,
} from '../../components';
import { apiClient, type ApiEnvelope } from '../../services/apiClient';
import { formatMoney } from './AdminCollectionsOverview';

/* ============================================================================
   DEBTORS DIRECTORY (/admin/debtors) — COL-03
============================================================================ */
export const AdminDebtorsDirectory: React.FC = () => {
  const navigate = useNavigate();
  const [rows, setRows] = useState<any[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | undefined>();
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [dupOpen, setDupOpen] = useState(false);
  const [dupGroups, setDupGroups] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const [form, setForm] = useState({
    debtor_type: 'corporate',
    full_name: '',
    trade_name: '',
    national_id_type: 'tax_id',
    national_id: '',
    email: '',
    phone: '',
    city: '',
    industry_segment: '',
    risk_tier: 'medium',
    preferred_contact_channel: 'email',
    identity_verified: true,
  });

  const loadDebtors = useCallback(
    async (page = 1) => {
      setLoading(true);
      try {
        const res = await apiClient.get<ApiEnvelope<any[]>>('/admin/debtors', {
          params: {
            page,
            search: search || undefined,
            risk_tier: riskFilter || undefined,
            debtor_type: typeFilter || undefined,
          },
        });
        setRows(res.data.data);
        setMeta(res.data.meta);
      } finally {
        setLoading(false);
      }
    },
    [search, riskFilter, typeFilter]
  );

  useEffect(() => {
    loadDebtors(1);
  }, [loadDebtors]);

  const handleCreateDebtor = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setSaving(true);
    try {
      const res = await apiClient.post<ApiEnvelope<any>>('/admin/debtors', form);
      setCreateOpen(false);
      setMsg(`Debtor ${res.data.data.debtor_number} created.`);
      setForm({
        ...form,
        full_name: '',
        trade_name: '',
        national_id: '',
        email: '',
        phone: '',
      });
      loadDebtors(1);
    } catch (e: any) {
      setErr(e?.response?.data?.message || 'Unable to register debtor.');
    } finally {
      setSaving(false);
    }
  };

  const openDuplicateScanner = async () => {
    setDupOpen(true);
    try {
      const res = await apiClient.get<ApiEnvelope<any[]>>('/admin/debtors-duplicates');
      setDupGroups(res.data.data);
    } catch {
      setDupGroups([]);
    }
  };

  const handleMergePair = async (primaryId: number, duplicateId: number) => {
    setSaving(true);
    try {
      await apiClient.post('/admin/debtors-merge', {
        primary_debtor_id: primaryId,
        duplicate_debtor_id: duplicateId,
        reason: 'Consolidated duplicate debtor profile after tax ID and contact review',
      });
      setDupOpen(false);
      setMsg('Duplicate debtor merged cleanly into primary debtor record.');
      loadDebtors(1);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-grid-gap">
      <div className="flex flex-wrap items-center justify-between gap-unit-3">
        <div>
          <h1 className="font-h1 text-h1 text-heading">Debtors &amp; Customer Profiles</h1>
          <p className="font-small text-small text-body">
            Individual and corporate debtors, national/tax IDs (Cédula, RNC, EIN), guarantors, and duplicate merging.
          </p>
        </div>
        <div className="flex items-center gap-unit-2">
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<GitMerge className="w-4 h-4" strokeWidth={1.75} />}
            onClick={openDuplicateScanner}
          >
            Duplicate Check
          </Button>
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Plus className="w-4 h-4" strokeWidth={1.75} />}
            onClick={() => setCreateOpen(true)}
          >
            New Debtor
          </Button>
        </div>
      </div>

      {msg && <AlertBanner tone="success">{msg}</AlertBanner>}
      {err && <AlertBanner tone="danger">{err}</AlertBanner>}

      <DataTable
        title="Debtor Directory"
        loading={loading}
        rows={rows}
        rowKey={(r) => r.id}
        pagination={meta}
        onPageChange={loadDebtors}
        toolbar={
          <div className="flex flex-wrap items-center gap-unit-2">
            <Input
              placeholder="Search name, ID, RNC, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-60"
            />
            <Select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              options={[
                { value: '', label: 'All Types' },
                { value: 'corporate', label: 'Corporate' },
                { value: 'individual', label: 'Individual' },
              ]}
            />
            <Select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              options={[
                { value: '', label: 'All Risk Tiers' },
                { value: 'low', label: 'Low Risk' },
                { value: 'medium', label: 'Medium Risk' },
                { value: 'high', label: 'High Risk' },
                { value: 'critical', label: 'Critical Risk' },
              ]}
            />
          </div>
        }
        columns={[
          {
            key: 'debtor',
            header: 'Debtor / Number',
            render: (r) => (
              <div>
                <button
                  type="button"
                  onClick={() => navigate(`/admin/debtors/${r.id}`)}
                  className="font-semibold text-primary-blue hover:underline text-left"
                >
                  {r.full_name}
                </button>
                <p className="font-caption text-caption text-body tabular-nums">
                  {r.debtor_number} • {r.debtor_type}
                </p>
              </div>
            ),
          },
          {
            key: 'id_num',
            header: 'Identification',
            tabular: true,
            render: (r) =>
              r.national_id ? `${(r.national_id_type || 'ID').toUpperCase()}: ${r.national_id}` : '—',
          },
          {
            key: 'contact',
            header: 'Primary Contact',
            render: (r) => (
              <div className="font-small text-small">
                <p>{r.email || '—'}</p>
                <p className="font-caption text-caption text-body tabular-nums">{r.phone || ''}</p>
              </div>
            ),
          },
          {
            key: 'risk',
            header: 'Risk & Flags',
            render: (r) => (
              <div className="flex flex-wrap gap-1">
                <StatusBadge
                  tone={
                    r.risk_tier === 'critical'
                      ? 'danger'
                      : r.risk_tier === 'high'
                      ? 'warning'
                      : r.risk_tier === 'low'
                      ? 'success'
                      : 'info'
                  }
                >
                  {r.risk_tier}
                </StatusBadge>
                {r.has_active_dispute && (
                  <StatusBadge tone="danger" dot>
                    Disputed
                  </StatusBadge>
                )}
              </div>
            ),
          },
          {
            key: 'debts',
            header: 'Debts / Cases',
            align: 'right',
            tabular: true,
            render: (r) => `${r.debts_count ?? 0} / ${r.collection_cases_count ?? 0}`,
          },
          {
            key: 'outstanding',
            header: 'Total Outstanding',
            align: 'right',
            tabular: true,
            render: (r) => (
              <span className="font-semibold text-heading">
                {formatMoney(r.total_outstanding ?? 0)}
              </span>
            ),
          },
        ]}
      />

      {/* Register Debtor Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Register Debtor Profile"
        description="Supports corporate & individual debtors with jurisdiction-specific national or tax IDs."
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" loading={saving} onClick={handleCreateDebtor}>
              Save Debtor
            </Button>
          </>
        }
      >
        <form onSubmit={handleCreateDebtor} className="grid grid-cols-1 sm:grid-cols-2 gap-unit-3">
          <Select
            label="Debtor Type"
            value={form.debtor_type}
            onChange={(e) => setForm({ ...form, debtor_type: e.target.value })}
            options={[
              { value: 'corporate', label: 'Corporate / Commercial' },
              { value: 'individual', label: 'Individual / Consumer' },
            ]}
          />
          <Select
            label="Risk Tier"
            value={form.risk_tier}
            onChange={(e) => setForm({ ...form, risk_tier: e.target.value })}
            options={[
              { value: 'low', label: 'Low Risk' },
              { value: 'medium', label: 'Medium Risk' },
              { value: 'high', label: 'High Risk' },
              { value: 'critical', label: 'Critical Risk' },
            ]}
          />
          <Input
            label={form.debtor_type === 'corporate' ? 'Company Legal Name' : 'Full Legal Name'}
            required
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            placeholder="Harborline Freight Corp."
          />
          <Input
            label="Trade Name / DBA (Optional)"
            value={form.trade_name}
            onChange={(e) => setForm({ ...form, trade_name: e.target.value })}
          />
          <Select
            label="Identification Type"
            value={form.national_id_type}
            onChange={(e) => setForm({ ...form, national_id_type: e.target.value })}
            options={[
              { value: 'rnc', label: 'Dominican RNC' },
              { value: 'cedula', label: 'Dominican Cédula' },
              { value: 'ein', label: 'US EIN' },
              { value: 'ssn_last4', label: 'US SSN (Last 4)' },
              { value: 'nif', label: 'EU NIF / CIF' },
              { value: 'tax_id', label: 'National / Tax ID' },
            ]}
          />
          <Input
            label="ID / Tax Registration Number"
            tabular
            value={form.national_id}
            onChange={(e) => setForm({ ...form, national_id: e.target.value })}
            placeholder="RNC-131-84920-2"
          />
          <Input
            label="Primary Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="ap@harborline.com"
          />
          <Input
            label="Primary Phone"
            tabular
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+1 809 555 0144"
          />
          <Input
            label="City / Territory"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
          />
          <Select
            label="Preferred Contact Channel"
            value={form.preferred_contact_channel}
            onChange={(e) => setForm({ ...form, preferred_contact_channel: e.target.value })}
            options={[
              { value: 'email', label: 'Email' },
              { value: 'phone', label: 'Phone' },
              { value: 'whatsapp', label: 'WhatsApp Business' },
              { value: 'sms', label: 'SMS' },
            ]}
          />
        </form>
      </Modal>

      {/* Duplicate Detection & Merging Modal */}
      <Modal
        open={dupOpen}
        onClose={() => setDupOpen(false)}
        title="Duplicate Debtor Detection & Merge"
        description="Scans national IDs, tax IDs, emails, and phone numbers within your isolated tenant."
        size="lg"
      >
        {dupGroups.length === 0 ? (
          <AlertBanner tone="success" title="No Duplicate Profiles Found">
            All debtor profiles in your workspace have unique identifiers and contact records.
          </AlertBanner>
        ) : (
          <div className="space-y-unit-3">
            {dupGroups.map((g, idx) => (
              <Card key={idx} className="space-y-unit-2">
                <div className="flex items-center justify-between">
                  <StatusBadge tone="warning">
                    Matched on {g.matched_on}: {g.matched_value}
                  </StatusBadge>
                  {g.debtors.length >= 2 && (
                    <Button
                      variant="primary"
                      size="sm"
                      loading={saving}
                      onClick={() => handleMergePair(g.debtors[0].id, g.debtors[1].id)}
                    >
                      Merge #{g.debtors[1].debtor_number} → #{g.debtors[0].debtor_number}
                    </Button>
                  )}
                </div>
                <ul className="font-small text-small text-heading space-y-1">
                  {g.debtors.map((d: any) => (
                    <li key={d.id} className="tabular-nums">
                      • <strong>{d.debtor_number}</strong> — {d.full_name} ({d.email || d.national_id})
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
};

/* ============================================================================
   DEBTOR 360 DETAIL SCREEN (/admin/debtors/:id) — COL-03
============================================================================ */
export const AdminDebtorDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [payload, setPayload] = useState<any>(null);
  const [tab, setTab] = useState<'debts' | 'contacts' | 'guarantors' | 'docs'>('debts');
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  const [contactOpen, setContactOpen] = useState(false);
  const [contactForm, setContactForm] = useState({
    contact_name: '',
    role_relationship: 'billing_ap',
    channel: 'email',
    value: '',
    is_authorized: true,
  });

  const [relOpen, setRelOpen] = useState(false);
  const [relForm, setRelForm] = useState({
    related_name: '',
    relationship_type: 'guarantor',
    national_id: '',
    email: '',
    phone: '',
    liability_percentage: '100',
  });

  const loadDetail = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await apiClient.get<ApiEnvelope<any>>(`/admin/debtors/${id}`);
      setPayload(res.data.data);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const debtor = payload?.debtor;
  const summary = payload?.financial_summary;

  const handleAddContact = async () => {
    if (!id) return;
    await apiClient.post(`/admin/debtors/${id}/contacts`, contactForm);
    setContactOpen(false);
    setMsg('Authorized contact added.');
    loadDetail();
  };

  const handleAddGuarantor = async () => {
    if (!id) return;
    await apiClient.post(`/admin/debtors/${id}/relationships`, {
      ...relForm,
      liability_percentage: Number(relForm.liability_percentage),
    });
    setRelOpen(false);
    setMsg('Guarantor / co-debtor recorded.');
    loadDetail();
  };

  const handleUploadDoc = async (file: File) => {
    if (!id) return;
    const fd = new FormData();
    fd.append('document_type', 'contract');
    fd.append('title', file.name);
    fd.append('file', file);
    await apiClient.post(`/admin/debtors/${id}/documents`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    setMsg(`Document "${file.name}" uploaded securely.`);
    loadDetail();
  };

  const handleRecordConsent = async (consentType: string) => {
    if (!id) return;
    await apiClient.post('/admin/consents', {
      debtor_id: Number(id),
      consent_type: consentType,
      granted: true,
      lawful_basis: 'explicit_consent',
      evidence_note: 'Recorded via Creditor Admin Debtor 360 Workspace',
    });
    setMsg(`Explicit consent (${consentType}) logged in compliance trail.`);
    loadDetail();
  };

  if (loading && !debtor) {
    return <p className="font-body text-body text-body">Loading debtor profile...</p>;
  }

  if (!debtor) {
    return <AlertBanner tone="danger">Debtor profile not found.</AlertBanner>;
  }

  return (
    <div className="space-y-grid-gap">
      <div className="flex flex-wrap items-center justify-between gap-unit-3">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => navigate('/admin/debtors')}
            className="inline-flex items-center gap-unit-1 font-label text-label text-primary-blue hover:underline"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
            Back to Debtors
          </button>
          <div className="flex flex-wrap items-center gap-unit-2">
            <h1 className="font-h1 text-h1 text-heading">{debtor.full_name}</h1>
            <StatusBadge tone="primary">{debtor.debtor_number}</StatusBadge>
            <StatusBadge tone={debtor.has_active_dispute ? 'danger' : 'teal'} dot>
              {debtor.has_active_dispute ? 'Dispute Hold' : debtor.risk_tier + ' risk'}
            </StatusBadge>
          </div>
          <p className="font-small text-small text-body tabular-nums">
            {debtor.national_id ? `${debtor.national_id_type?.toUpperCase()}: ${debtor.national_id} • ` : ''}
            {debtor.email || 'No email'} • {debtor.phone || 'No phone'}
          </p>
        </div>

        <div className="flex gap-unit-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate(`/admin/receivables?new=1&debtor_id=${debtor.id}`)}
          >
            + Add Receivable
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate(`/admin/cases?new=1&debtor_id=${debtor.id}`)}
          >
            Open Collection Case
          </Button>
        </div>
      </div>

      {msg && <AlertBanner tone="success">{msg}</AlertBanner>}

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-grid-gap">
        <KpiCard label="Total Outstanding" value={formatMoney(summary?.total_outstanding ?? 0)} />
        <KpiCard label="Registered Debts" value={summary?.total_debts_count ?? 0} />
        <KpiCard label="Active Cases" value={summary?.active_cases_count ?? 0} />
        <KpiCard
          label="Open Disputes"
          value={summary?.open_disputes_count ?? 0}
          deltaTone={(summary?.open_disputes_count ?? 0) > 0 ? 'danger' : 'success'}
        />
      </div>

      <Tabs
        activeId={tab}
        onChange={(t) => setTab(t as any)}
        tabs={[
          { id: 'debts', label: 'Debts & Cases', count: debtor.debts?.length ?? 0 },
          { id: 'contacts', label: 'Authorized Contacts', count: debtor.contacts?.length ?? 0 },
          { id: 'guarantors', label: 'Guarantors & Co-Debtors', count: debtor.relationships?.length ?? 0 },
          { id: 'docs', label: 'Documents & Consents', count: debtor.documents?.length ?? 0 },
        ]}
      />

      {tab === 'debts' && (
        <DataTable
          title="Debtor Obligations"
          rows={debtor.debts ?? []}
          rowKey={(d: any) => d.id}
          columns={[
            { key: 'ref', header: 'Reference', tabular: true, render: (d: any) => d.reference_number },
            { key: 'due', header: 'Due Date', tabular: true, render: (d: any) => d.due_date },
            {
              key: 'bucket',
              header: 'Aging',
              render: (d: any) => <StatusBadge tone="warning">{d.aging_bucket}</StatusBadge>,
            },
            {
              key: 'prin',
              header: 'Principal',
              align: 'right',
              tabular: true,
              render: (d: any) => formatMoney(d.balance?.principal_balance ?? 0, d.currency_code),
            },
            {
              key: 'int_pen',
              header: 'Int. + Pen. + Fees',
              align: 'right',
              tabular: true,
              render: (d: any) =>
                formatMoney(
                  Number(d.balance?.interest_balance ?? 0) +
                    Number(d.balance?.penalties_balance ?? 0) +
                    Number(d.balance?.fees_balance ?? 0),
                  d.currency_code
                ),
            },
            {
              key: 'tot',
              header: 'Total Balance',
              align: 'right',
              tabular: true,
              render: (d: any) => (
                <span className="font-semibold">
                  {formatMoney(d.balance?.total_outstanding ?? 0, d.currency_code)}
                </span>
              ),
            },
          ]}
        />
      )}

      {tab === 'contacts' && (
        <DataTable
          title="Contact Channels & Opt-Out Preferences"
          rows={debtor.contacts ?? []}
          rowKey={(c: any) => c.id}
          toolbar={
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Phone className="w-4 h-4" strokeWidth={1.75} />}
              onClick={() => setContactOpen(true)}
            >
              Add Contact
            </Button>
          }
          columns={[
            { key: 'name', header: 'Contact Person', render: (c: any) => c.contact_name },
            { key: 'role', header: 'Role', render: (c: any) => c.role_relationship },
            {
              key: 'ch',
              header: 'Channel',
              render: (c: any) => <StatusBadge tone="primary">{c.channel}</StatusBadge>,
            },
            { key: 'val', header: 'Address / Number', tabular: true, render: (c: any) => c.value },
            {
              key: 'auth',
              header: 'Status',
              render: (c: any) => (
                <StatusBadge tone={c.opted_out ? 'danger' : 'success'} dot>
                  {c.opted_out ? 'Opted Out' : 'Authorized'}
                </StatusBadge>
              ),
            },
          ]}
        />
      )}

      {tab === 'guarantors' && (
        <DataTable
          title="Authorized Guarantors & Co-Debtors"
          rows={debtor.relationships ?? []}
          rowKey={(r: any) => r.id}
          toolbar={
            <Button
              variant="primary"
              size="sm"
              leftIcon={<UserPlus className="w-4 h-4" strokeWidth={1.75} />}
              onClick={() => setRelOpen(true)}
            >
              Add Guarantor / Co-Debtor
            </Button>
          }
          columns={[
            { key: 'name', header: 'Name / Entity', render: (r: any) => r.related_name },
            {
              key: 'type',
              header: 'Relationship',
              render: (r: any) => <StatusBadge tone="teal">{r.relationship_type}</StatusBadge>,
            },
            { key: 'nid', header: 'National / Tax ID', tabular: true, render: (r: any) => r.national_id || '—' },
            { key: 'contact', header: 'Email / Phone', render: (r: any) => r.email || r.phone || '—' },
            {
              key: 'liab',
              header: 'Liability %',
              align: 'right',
              tabular: true,
              render: (r: any) => `${r.liability_percentage}%`,
            },
          ]}
        />
      )}

      {tab === 'docs' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-grid-gap">
          <Card className="lg:col-span-6 space-y-unit-3">
            <div className="flex items-center gap-unit-2">
              <FileText className="w-5 h-5 text-primary-blue" strokeWidth={1.75} />
              <h3 className="font-h3 text-h3 text-heading">Supporting Evidence Vault</h3>
            </div>
            <FileDropzone
              label="Upload signed contract, invoice PDF, or ID verification"
              onFileSelect={handleUploadDoc}
            />
            <ul className="divide-y divide-border font-small text-small">
              {(debtor.documents ?? []).map((doc: any) => (
                <li key={doc.id} className="py-unit-2 flex items-center justify-between">
                  <span className="font-medium text-heading">{doc.title}</span>
                  <StatusBadge tone="neutral">{doc.document_type}</StatusBadge>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="lg:col-span-6 space-y-unit-3">
            <div className="flex items-center gap-unit-2">
              <ShieldCheck className="w-5 h-5 text-teal" strokeWidth={1.75} />
              <h3 className="font-h3 text-h3 text-heading">Explicit Consents &amp; Lawful Basis</h3>
            </div>
            <div className="flex flex-wrap gap-unit-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => handleRecordConsent('communication_whatsapp')}
              >
                + Record WhatsApp Consent
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => handleRecordConsent('marketplace_disclosure')}
              >
                + Record Agency Referral Basis
              </Button>
            </div>
            <ul className="divide-y divide-border font-small text-small">
              {(debtor.consents ?? []).map((c: any) => (
                <li key={c.id} className="py-unit-2 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-heading">{c.consent_type}</p>
                    <p className="font-caption text-caption text-body">{c.lawful_basis}</p>
                  </div>
                  <StatusBadge tone={c.granted ? 'success' : 'danger'} dot>
                    {c.granted ? 'Granted' : 'Revoked'}
                  </StatusBadge>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      )}

      {/* Add Contact Modal */}
      <Modal
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        title="Add Authorized Contact"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setContactOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleAddContact}>
              Save Contact
            </Button>
          </>
        }
      >
        <div className="space-y-unit-3">
          <Input
            label="Contact Person Name"
            required
            value={contactForm.contact_name}
            onChange={(e) => setContactForm({ ...contactForm, contact_name: e.target.value })}
          />
          <Select
            label="Channel"
            value={contactForm.channel}
            onChange={(e) => setContactForm({ ...contactForm, channel: e.target.value })}
            options={[
              { value: 'email', label: 'Email' },
              { value: 'phone', label: 'Phone' },
              { value: 'whatsapp', label: 'WhatsApp' },
              { value: 'sms', label: 'SMS' },
            ]}
          />
          <Input
            label="Email or Phone Value"
            required
            value={contactForm.value}
            onChange={(e) => setContactForm({ ...contactForm, value: e.target.value })}
          />
          <ToggleSwitch
            checked={contactForm.is_authorized}
            onChange={(v) => setContactForm({ ...contactForm, is_authorized: v })}
            label="Authorized for collection notices"
          />
        </div>
      </Modal>

      {/* Add Guarantor Modal */}
      <Modal
        open={relOpen}
        onClose={() => setRelOpen(false)}
        title="Add Guarantor or Co-Debtor"
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setRelOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleAddGuarantor}>
              Record Relationship
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-unit-3">
          <Input
            label="Guarantor / Co-Debtor Name"
            required
            value={relForm.related_name}
            onChange={(e) => setRelForm({ ...relForm, related_name: e.target.value })}
          />
          <Select
            label="Relationship Type"
            value={relForm.relationship_type}
            onChange={(e) => setRelForm({ ...relForm, relationship_type: e.target.value })}
            options={[
              { value: 'guarantor', label: 'Authorized Guarantor' },
              { value: 'co_debtor', label: 'Joint Co-Debtor' },
              { value: 'parent_company', label: 'Parent Company' },
            ]}
          />
          <Input
            label="National / Tax ID"
            value={relForm.national_id}
            onChange={(e) => setRelForm({ ...relForm, national_id: e.target.value })}
          />
          <Input
            label="Liability Percentage (%)"
            type="number"
            tabular
            value={relForm.liability_percentage}
            onChange={(e) => setRelForm({ ...relForm, liability_percentage: e.target.value })}
          />
          <Input
            label="Email"
            type="email"
            value={relForm.email}
            onChange={(e) => setRelForm({ ...relForm, email: e.target.value })}
          />
          <Input
            label="Phone"
            value={relForm.phone}
            onChange={(e) => setRelForm({ ...relForm, phone: e.target.value })}
          />
        </div>
      </Modal>
    </div>
  );
};
