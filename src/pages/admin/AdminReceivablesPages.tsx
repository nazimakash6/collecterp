import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Plus,
  SlidersHorizontal,
  Upload,
} from 'lucide-react';
import {
  AlertBanner,
  Button,
  Card,
  DataTable,
  DateInput,
  FileDropzone,
  HorizontalAgingBars,
  Input,
  Modal,
  type PaginationMeta,
  Select,
  StatusBadge,
  ToggleSwitch,
} from '../../design-system';
import { apiClient, type ApiEnvelope } from '../../services/apiClient';
import { formatMoney } from './AdminCollectionsOverview';

const SAMPLE_CSV = `reference_number,debtor_name,debtor_type,national_id,email,phone,debt_category,currency_code,issue_date,due_date,principal,interest,penalties,fees
AR-2026-9910,Meridian Wholesale SRL,corporate,RNC-130-77120-9,ap@meridianwholesale.do,+1-809-555-0192,commercial_b2b,DOP,2026-09-01,2026-10-01,185000,6200,2500,1200
AR-2026-9911,Pacific Coastal Freight,corporate,EIN-48-2201948,billing@pacificcoastal.com,+1-415-555-0148,commercial_b2b,USD,2026-10-15,2026-11-15,42500,850,400,250`;

/* ============================================================================
   ACCOUNTS RECEIVABLE & CSV IMPORT (/admin/receivables) — COL-04
============================================================================ */
export const AdminReceivablesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [rows, setRows] = useState<any[]>([]);
  const [debtors, setDebtors] = useState<any[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | undefined>();
  const [loading, setLoading] = useState(true);

  const [agingFilter, setAgingFilter] = useState(searchParams.get('bucket') || '');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');

  const [createOpen, setCreateOpen] = useState(searchParams.get('new') === '1');
  const [importOpen, setImportOpen] = useState(searchParams.get('import') === '1');
  const [adjustDebt, setAdjustDebt] = useState<any | null>(null);

  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const [form, setForm] = useState({
    debtor_id: searchParams.get('debtor_id') || '',
    reference_number: `AR-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 8999)}`,
    invoice_number: '',
    debt_category: 'commercial_b2b',
    currency_code: 'USD',
    issue_date: new Date(Date.now() - 45 * 86400000).toISOString().slice(0, 10),
    due_date: new Date(Date.now() - 15 * 86400000).toISOString().slice(0, 10),
    principal_amount: '25000',
    interest_accrued: '500',
    penalties_accrued: '250',
    fees_authorized: '150',
    auto_open_case: true,
  });

  const [csvText, setCsvText] = useState(SAMPLE_CSV);
  const [csvAutoCase, setCsvAutoCase] = useState(true);
  const [importSummary, setImportSummary] = useState<any | null>(null);

  const [adjForm, setAdjForm] = useState({
    adjustment_type: 'credit_note',
    target_bucket: 'principal',
    direction: 'decrease',
    amount: '500',
    reason: '',
    evidence_reference: '',
  });

  const loadReceivables = useCallback(
    async (page = 1) => {
      setLoading(true);
      try {
        const [debtsRes, debtorsRes] = await Promise.all([
          apiClient.get<ApiEnvelope<any[]>>('/admin/debts', {
            params: {
              page,
              aging_bucket: agingFilter || undefined,
              status: statusFilter || undefined,
              search: search || undefined,
            },
          }),
          apiClient.get<ApiEnvelope<any[]>>('/admin/debtors', { params: { per_page: 100 } }),
        ]);
        setRows(debtsRes.data.data);
        setMeta(debtsRes.data.meta);
        setDebtors(debtorsRes.data.data);
        if (!form.debtor_id && debtorsRes.data.data.length > 0) {
          setForm((prev) => ({ ...prev, debtor_id: String(debtorsRes.data.data[0].id) }));
        }
      } finally {
        setLoading(false);
      }
    },
    [agingFilter, statusFilter, search, form.debtor_id]
  );

  useEffect(() => {
    loadReceivables(1);
  }, [loadReceivables]);

  const handleCreateDebt = async () => {
    setErr(null);
    setSaving(true);
    try {
      await apiClient.post('/admin/debts', {
        ...form,
        debtor_id: Number(form.debtor_id),
        principal_amount: Number(form.principal_amount),
        interest_accrued: Number(form.interest_accrued || 0),
        penalties_accrued: Number(form.penalties_accrued || 0),
        fees_authorized: Number(form.fees_authorized || 0),
      });
      setCreateOpen(false);
      setSearchParams({});
      setMsg('Receivable registered with separate Principal, Interest, Penalty & Fee buckets.');
      loadReceivables(1);
    } catch (e: any) {
      const errs = e?.response?.data?.errors;
      const firstErr = errs ? (Object.values(errs)[0] as string[])?.[0] : null;
      setErr(firstErr || e?.response?.data?.message || 'Failed to register debt.');
    } finally {
      setSaving(false);
    }
  };

  const handleRunCsvImport = async (uploadedFile?: File) => {
    setErr(null);
    setSaving(true);
    try {
      let res;
      if (uploadedFile) {
        const fd = new FormData();
        fd.append('file', uploadedFile);
        fd.append('auto_open_overdue_cases', csvAutoCase ? '1' : '0');
        res = await apiClient.post<ApiEnvelope<any>>('/admin/debts/import', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        res = await apiClient.post<ApiEnvelope<any>>('/admin/debts/import', {
          csv_text: csvText,
          auto_open_overdue_cases: csvAutoCase,
        });
      }
      setImportSummary(res.data.data);
      setMsg(`Imported ${res.data.data.imported_count} receivable obligation(s).`);
      loadReceivables(1);
    } catch (e: any) {
      setErr(e?.response?.data?.message || 'CSV import failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleApplyAdjustment = async () => {
    if (!adjustDebt) return;
    setErr(null);
    setSaving(true);
    try {
      await apiClient.post(`/admin/debts/${adjustDebt.id}/adjustments`, {
        ...adjForm,
        amount: Number(adjForm.amount),
      });
      setAdjustDebt(null);
      setMsg('Balance adjustment / write-off applied and audited.');
      loadReceivables(meta?.current_page ?? 1);
    } catch (e: any) {
      setErr(e?.response?.data?.message || 'Adjustment failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-grid-gap">
      <div className="flex flex-wrap items-center justify-between gap-unit-3">
        <div>
          <h1 className="font-h1 text-h1 text-heading">Accounts Receivable</h1>
          <p className="font-small text-small text-body">
            Invoice-level obligations separating principal, interest, penalties, and authorized fees.
          </p>
        </div>
        <div className="flex items-center gap-unit-2">
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<Upload className="w-4 h-4" strokeWidth={1.75} />}
            onClick={() => {
              setImportSummary(null);
              setImportOpen(true);
            }}
          >
            CSV Bulk Import
          </Button>
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Plus className="w-4 h-4" strokeWidth={1.75} />}
            onClick={() => setCreateOpen(true)}
          >
            Register Debt
          </Button>
        </div>
      </div>

      {msg && <AlertBanner tone="success">{msg}</AlertBanner>}
      {err && <AlertBanner tone="danger">{err}</AlertBanner>}

      <DataTable
        title="Receivables Ledger"
        loading={loading}
        rows={rows}
        rowKey={(r) => r.id}
        pagination={meta}
        onPageChange={loadReceivables}
        toolbar={
          <div className="flex flex-wrap items-center gap-unit-2">
            <Input
              placeholder="Search ref, debtor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-52"
            />
            <Select
              value={agingFilter}
              onChange={(e) => setAgingFilter(e.target.value)}
              options={[
                { value: '', label: 'All Aging Buckets' },
                { value: 'current', label: 'Current' },
                { value: '1_30', label: '1–30 Days' },
                { value: '31_60', label: '31–60 Days' },
                { value: '61_90', label: '61–90 Days' },
                { value: '91_180', label: '91–180 Days' },
                { value: 'over_180', label: 'Over 180 Days' },
              ]}
            />
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={[
                { value: '', label: 'All Statuses' },
                { value: 'open', label: 'Open' },
                { value: 'in_collection', label: 'In Collection' },
                { value: 'disputed', label: 'Disputed' },
                { value: 'settled', label: 'Settled' },
                { value: 'written_off', label: 'Written Off' },
              ]}
            />
          </div>
        }
        columns={[
          {
            key: 'ref',
            header: 'Ref / Debtor',
            render: (r) => (
              <div>
                <p className="font-semibold text-heading tabular-nums">{r.reference_number}</p>
                <p className="font-caption text-caption text-body">{r.debtor?.full_name}</p>
              </div>
            ),
          },
          {
            key: 'due',
            header: 'Due / Aging',
            tabular: true,
            render: (r) => (
              <div>
                <p className="text-heading">{r.due_date}</p>
                <StatusBadge
                  tone={
                    r.days_overdue > 90
                      ? 'danger'
                      : r.days_overdue > 30
                      ? 'warning'
                      : r.days_overdue > 0
                      ? 'primary'
                      : 'teal'
                  }
                >
                  {r.days_overdue > 0 ? `${r.days_overdue}d past due` : 'Current'}
                </StatusBadge>
              </div>
            ),
          },
          {
            key: 'principal',
            header: 'Principal',
            align: 'right',
            tabular: true,
            render: (r) => formatMoney(r.balance?.principal_balance ?? 0, r.currency_code),
          },
          {
            key: 'interest',
            header: 'Interest',
            align: 'right',
            tabular: true,
            render: (r) => formatMoney(r.balance?.interest_balance ?? 0, r.currency_code),
          },
          {
            key: 'penalties_fees',
            header: 'Penalties + Fees',
            align: 'right',
            tabular: true,
            render: (r) =>
              formatMoney(
                Number(r.balance?.penalties_balance ?? 0) + Number(r.balance?.fees_balance ?? 0),
                r.currency_code
              ),
          },
          {
            key: 'total',
            header: 'Total Balance',
            align: 'right',
            tabular: true,
            render: (r) => (
              <span className="font-semibold text-heading">
                {formatMoney(r.balance?.total_outstanding ?? 0, r.currency_code)}
              </span>
            ),
          },
          {
            key: 'status',
            header: 'Status',
            render: (r) => (
              <StatusBadge
                tone={
                  r.status === 'settled'
                    ? 'success'
                    : r.status === 'disputed' || r.status === 'written_off'
                    ? 'danger'
                    : 'primary'
                }
                dot
              >
                {r.status}
              </StatusBadge>
            ),
          },
          {
            key: 'action',
            header: 'Adjust',
            align: 'right',
            render: (r) => (
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.75} />}
                onClick={() => setAdjustDebt(r)}
              >
                Adjust
              </Button>
            ),
          },
        ]}
      />

      {/* Register Debt Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Register Receivable Obligation"
        description="Principal, interest, penalties, and authorized fees are stored in separate balance buckets."
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" loading={saving} onClick={handleCreateDebt}>
              Save Receivable
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-unit-3">
          <Select
            label="Debtor"
            required
            value={form.debtor_id}
            onChange={(e) => setForm({ ...form, debtor_id: e.target.value })}
            options={debtors.map((d) => ({
              value: d.id,
              label: `${d.full_name} (${d.debtor_number})`,
            }))}
          />
          <Input
            label="Obligation Reference #"
            required
            tabular
            value={form.reference_number}
            onChange={(e) => setForm({ ...form, reference_number: e.target.value })}
          />
          <Select
            label="Debt Category"
            value={form.debt_category}
            onChange={(e) => setForm({ ...form, debt_category: e.target.value })}
            options={[
              { value: 'commercial_b2b', label: 'Commercial / B2B' },
              { value: 'consumer', label: 'Consumer Retail' },
              { value: 'telecom', label: 'Telecommunications' },
              { value: 'tuition', label: 'Education / Tuition' },
              { value: 'lease_property', label: 'Property / Lease' },
              { value: 'utility', label: 'Utilities' },
            ]}
          />
          <Select
            label="Currency"
            value={form.currency_code}
            onChange={(e) => setForm({ ...form, currency_code: e.target.value })}
            options={[
              { value: 'USD', label: 'USD ($)' },
              { value: 'DOP', label: 'DOP (RD$)' },
              { value: 'EUR', label: 'EUR (€)' },
              { value: 'MXN', label: 'MXN ($)' },
            ]}
          />
          <DateInput
            label="Issue Date"
            required
            value={form.issue_date}
            onChange={(e) => setForm({ ...form, issue_date: e.target.value })}
          />
          <DateInput
            label="Due Date"
            required
            value={form.due_date}
            onChange={(e) => setForm({ ...form, due_date: e.target.value })}
          />
          <Input
            label="Principal Amount"
            type="number"
            step="0.01"
            tabular
            required
            value={form.principal_amount}
            onChange={(e) => setForm({ ...form, principal_amount: e.target.value })}
          />
          <Input
            label="Accrued Interest"
            type="number"
            step="0.01"
            tabular
            value={form.interest_accrued}
            onChange={(e) => setForm({ ...form, interest_accrued: e.target.value })}
          />
          <Input
            label="Accrued Penalties"
            type="number"
            step="0.01"
            tabular
            value={form.penalties_accrued}
            onChange={(e) => setForm({ ...form, penalties_accrued: e.target.value })}
          />
          <Input
            label="Authorized Collection Fees"
            type="number"
            step="0.01"
            tabular
            value={form.fees_authorized}
            onChange={(e) => setForm({ ...form, fees_authorized: e.target.value })}
          />
          <div className="sm:col-span-2 pt-unit-2">
            <ToggleSwitch
              checked={form.auto_open_case}
              onChange={(v) => setForm({ ...form, auto_open_case: v })}
              label="Automatically create a Collection Case if past due"
            />
          </div>
        </div>
      </Modal>

      {/* CSV Bulk Import Modal */}
      <Modal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title="CSV / Spreadsheet Receivables Bulk Import"
        description="Upload a CSV file or review/paste rows below. Debtors are matched by National ID or Email automatically."
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setImportOpen(false)}>
              Close
            </Button>
            <Button variant="primary" loading={saving} onClick={() => handleRunCsvImport()}>
              Import CSV Payload
            </Button>
          </>
        }
      >
        <div className="space-y-unit-4">
          <FileDropzone
            label="Drop receivables .csv file to import immediately"
            acceptHint="CSV UTF-8 (max 10MB)"
            onFileSelect={(file) => handleRunCsvImport(file)}
          />

          <div className="flex flex-col gap-unit-1">
            <span className="font-label text-label text-heading">
              Or Paste / Edit CSV Rows Directly
            </span>
            <textarea
              rows={5}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              className="w-full p-unit-3 rounded border border-border font-caption text-caption text-heading tabular-nums focus:border-primary-blue focus:outline-none"
            />
          </div>

          <ToggleSwitch
            checked={csvAutoCase}
            onChange={setCsvAutoCase}
            label="Automatically open Collection Cases for overdue imported rows"
          />

          {importSummary && (
            <AlertBanner
              tone={importSummary.errors?.length ? 'warning' : 'success'}
              title={`Imported ${importSummary.imported_count} of ${importSummary.total_rows} row(s) (${importSummary.skipped_count} skipped)`}
            >
              {importSummary.errors?.length > 0 && (
                <ul className="mt-1 space-y-0.5">
                  {importSummary.errors.map((e: string, i: number) => (
                    <li key={i}>• {e}</li>
                  ))}
                </ul>
              )}
            </AlertBanner>
          )}
        </div>
      </Modal>

      {/* Balance Adjustment & Write-Off Modal */}
      <Modal
        open={Boolean(adjustDebt)}
        onClose={() => setAdjustDebt(null)}
        title={`Adjust Balance: ${adjustDebt?.reference_number ?? ''}`}
        description="Every financial adjustment or write-off records an immutable audit trail."
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAdjustDebt(null)}>
              Cancel
            </Button>
            <Button variant="primary" loading={saving} onClick={handleApplyAdjustment}>
              Apply Adjustment
            </Button>
          </>
        }
      >
        <div className="space-y-unit-3">
          <div className="grid grid-cols-2 gap-unit-3">
            <Select
              label="Adjustment Type"
              value={adjForm.adjustment_type}
              onChange={(e) => {
                const t = e.target.value;
                setAdjForm({
                  ...adjForm,
                  adjustment_type: t,
                  direction: ['credit_note', 'discount', 'write_off'].includes(t)
                    ? 'decrease'
                    : 'increase',
                });
              }}
              options={[
                { value: 'credit_note', label: 'Credit Note (Decrease)' },
                { value: 'discount', label: 'Authorized Discount (Decrease)' },
                { value: 'interest_accrual', label: 'Interest Accrual (Increase)' },
                { value: 'penalty_charge', label: 'Late Penalty Charge (Increase)' },
                { value: 'authorized_fee', label: 'Authorized Fee (Increase)' },
                { value: 'write_off', label: 'Approve Write-Off' },
              ]}
            />
            <Select
              label="Target Bucket"
              value={adjForm.target_bucket}
              onChange={(e) => setAdjForm({ ...adjForm, target_bucket: e.target.value })}
              options={[
                { value: 'principal', label: 'Principal' },
                { value: 'interest', label: 'Interest' },
                { value: 'penalties', label: 'Penalties' },
                { value: 'fees', label: 'Authorized Fees' },
              ]}
            />
          </div>
          <Input
            label={`Amount (${adjustDebt?.currency_code ?? 'USD'})`}
            type="number"
            step="0.01"
            tabular
            required
            value={adjForm.amount}
            onChange={(e) => setAdjForm({ ...adjForm, amount: e.target.value })}
          />
          <Input
            label="Reason / Authorization Note"
            required
            value={adjForm.reason}
            onChange={(e) => setAdjForm({ ...adjForm, reason: e.target.value })}
            placeholder="Approved commercial credit memo #CM-402"
          />
          <Input
            label="Supporting Evidence Reference (Optional)"
            value={adjForm.evidence_reference}
            onChange={(e) => setAdjForm({ ...adjForm, evidence_reference: e.target.value })}
          />
        </div>
      </Modal>
    </div>
  );
};

/* ============================================================================
   DEBT PORTFOLIO & AGING EXPLORER (/admin/aging) — COL-05
============================================================================ */
export const AdminPortfolioAgingPage: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient
      .get<ApiEnvelope<any>>('/admin/overview')
      .then((res) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  const ccy = data?.base_currency_code || 'USD';
  const buckets: any[] = data?.aging_buckets ?? [];
  const categories = Object.entries(data?.by_category ?? {});

  return (
    <div className="space-y-grid-gap">
      <div>
        <h1 className="font-h1 text-h1 text-heading">Debt Portfolio &amp; Aging Segmentation</h1>
        <p className="font-small text-small text-body">
          Inspect receivables across all 6 aging buckets and drill directly into each overdue cohort.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-grid-gap">
        {buckets.map((b) => (
          <Card key={b.key} className="flex flex-col justify-between gap-unit-3">
            <div className="flex items-center justify-between">
              <span className="font-label text-label text-heading">{b.label}</span>
              <StatusBadge tone={b.tone}>{b.count} obligations</StatusBadge>
            </div>
            <div>
              <p className="font-h2 text-h2 text-heading tabular-nums">
                {formatMoney(b.amount, ccy)}
              </p>
              <p className="font-caption text-caption text-body tabular-nums mt-0.5">
                {b.percentage}% of active portfolio
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate(`/admin/receivables?bucket=${b.key}`)}
            >
              Inspect Cohort →
            </Button>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-grid-gap">
        <Card className="lg:col-span-7 space-y-unit-3">
          <h3 className="font-h3 text-h3 text-heading">Portfolio Aging Curve</h3>
          {!loading && (
            <HorizontalAgingBars
              buckets={buckets.map((b) => ({
                label: b.label,
                amountFormatted: formatMoney(b.amount, ccy),
                percentage: b.percentage,
                tone: b.tone,
              }))}
            />
          )}
        </Card>

        <Card className="lg:col-span-5 space-y-unit-3">
          <h3 className="font-h3 text-h3 text-heading">Exposure by Debt Category</h3>
          <div className="divide-y divide-border font-small text-small tabular-nums">
            {categories.length === 0 ? (
              <p className="text-body py-unit-3">No active category exposure.</p>
            ) : (
              categories.map(([cat, amt]) => (
                <div key={cat} className="py-unit-2 flex items-center justify-between">
                  <span className="text-heading font-medium">{cat}</span>
                  <span className="font-semibold text-heading">
                    {formatMoney(amt as number, ccy)}
                  </span>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};
