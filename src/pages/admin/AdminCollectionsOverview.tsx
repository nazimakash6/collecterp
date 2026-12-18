import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Briefcase,
  DollarSign,
  Plus,
  RefreshCw,
  TrendingUp,
  Upload,
  Users,
} from 'lucide-react';
import {
  AlertBanner,
  Button,
  Card,
  DataTable,
  HorizontalAgingBars,
  KpiCard,
  PortfolioDonutChart,
  StatusBadge,
} from '../../design-system';
import { apiClient, type ApiEnvelope } from '../../services/apiClient';

export function formatMoney(amount: number | string | null | undefined, currency = 'USD'): string {
  const num = Number(amount ?? 0);
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(num);
  } catch {
    return `${currency} ${num.toFixed(2)}`;
  }
}

export const AdminCollectionsOverview: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get<ApiEnvelope<any>>('/admin/overview');
      setData(res.data.data);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Unable to load collections telemetry.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const ccy = data?.base_currency_code || 'USD';
  const kpis = data?.kpis ?? {
    total_receivables: 0,
    overdue_balance: 0,
    recovered_amount: 0,
    recovery_rate_percent: 0,
    active_cases_count: 0,
    total_debtors_count: 0,
    open_disputes_count: 0,
  };
  const comp = data?.balance_components ?? {
    principal: 0,
    interest: 0,
    penalties: 0,
    authorized_fees: 0,
  };

  const agingBars = (data?.aging_buckets ?? []).map((b: any) => ({
    label: `${b.label} (${b.count})`,
    amountFormatted: formatMoney(b.amount, ccy),
    percentage: Number(b.percentage ?? 0),
    tone: b.tone as 'teal' | 'primary' | 'warning' | 'danger',
  }));

  return (
    <div className="space-y-grid-gap">
      <div className="flex flex-wrap items-center justify-between gap-unit-3">
        <div>
          <h1 className="font-h1 text-h1 text-heading">Collections Overview</h1>
          <p className="font-small text-small text-body">
            Real-time receivables aging, separate principal/interest/penalty/fee balances, and active recovery cases.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-unit-2">
          <Button
            variant="secondary"
            size="sm"
            loading={loading}
            leftIcon={<RefreshCw className="w-4 h-4" strokeWidth={1.75} />}
            onClick={loadOverview}
          >
            Refresh
          </Button>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<Upload className="w-4 h-4" strokeWidth={1.75} />}
            onClick={() => navigate('/admin/receivables?import=1')}
          >
            Import CSV
          </Button>
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Plus className="w-4 h-4" strokeWidth={1.75} />}
            onClick={() => navigate('/admin/receivables?new=1')}
          >
            Register Receivable
          </Button>
        </div>
      </div>

      {error && <AlertBanner tone="danger">{error}</AlertBanner>}

      {/* 4 Core KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-grid-gap">
        <KpiCard
          label={`Total Receivables (${ccy})`}
          value={formatMoney(kpis.total_receivables, ccy)}
          delta={`${kpis.total_debtors_count} active debtors`}
          deltaTone="primary"
          icon={<DollarSign className="w-5 h-5" strokeWidth={1.75} />}
        />
        <KpiCard
          label={`Overdue Balance (${ccy})`}
          value={formatMoney(kpis.overdue_balance, ccy)}
          delta={
            kpis.total_receivables > 0
              ? `${Math.round((kpis.overdue_balance / kpis.total_receivables) * 100)}% of portfolio`
              : '0% overdue'
          }
          deltaTone={kpis.overdue_balance > 0 ? 'warning' : 'success'}
          icon={<TrendingUp className="w-5 h-5" strokeWidth={1.75} />}
        />
        <KpiCard
          label="Active Collection Cases"
          value={kpis.active_cases_count}
          delta={`${kpis.recovery_rate_percent}% cohort recovery`}
          deltaTone="teal"
          icon={<Briefcase className="w-5 h-5" strokeWidth={1.75} />}
        />
        <KpiCard
          label="Open Disputes & Holds"
          value={kpis.open_disputes_count}
          delta={kpis.open_disputes_count > 0 ? 'Auto-paused outreach' : 'No active holds'}
          deltaTone={kpis.open_disputes_count > 0 ? 'danger' : 'success'}
          icon={<AlertTriangle className="w-5 h-5" strokeWidth={1.75} />}
        />
      </div>

      {/* Aging Distribution & Separate Balance Buckets */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-grid-gap">
        <Card className="lg:col-span-7 space-y-unit-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-h3 text-h3 text-heading">
                Receivables Aging Distribution
              </h2>
              <p className="font-caption text-caption text-body">
                Six specification aging cohorts from Current to Over 180 Days past due
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => navigate('/admin/aging')}>
              Aging Explorer →
            </Button>
          </div>

          {agingBars.length > 0 ? (
            <HorizontalAgingBars buckets={agingBars} />
          ) : (
            <p className="font-small text-small text-body py-unit-4">
              No open receivables recorded yet. Register or import invoices to populate aging cohorts.
            </p>
          )}
        </Card>

        <Card className="lg:col-span-5 space-y-unit-4">
          <div>
            <h2 className="font-h3 text-h3 text-heading">
              Balance Component Breakdown
            </h2>
            <p className="font-caption text-caption text-body">
              Principal, interest, penalties &amp; authorized fees tracked independently
            </p>
          </div>

          <PortfolioDonutChart
            centerValue={formatMoney(kpis.total_receivables, ccy)}
            centerLabel="Gross Due"
            slices={[
              { label: 'Principal', value: Math.round(comp.principal), color: '#2563EB' },
              { label: 'Interest', value: Math.round(comp.interest), color: '#0F766E' },
              { label: 'Penalties', value: Math.round(comp.penalties), color: '#10243A' },
              { label: 'Auth. Fees', value: Math.round(comp.authorized_fees), color: '#94A3B8' },
            ]}
          />

          <div className="bg-secondary-background rounded p-unit-3 space-y-1.5 font-small text-small tabular-nums">
            <div className="flex justify-between">
              <span className="text-body">Principal Balance</span>
              <span className="font-semibold text-heading">{formatMoney(comp.principal, ccy)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-body">Accrued Interest</span>
              <span className="font-semibold text-heading">{formatMoney(comp.interest, ccy)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-body">Late Penalties</span>
              <span className="font-semibold text-heading">{formatMoney(comp.penalties, ccy)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-body">Authorized Collection Fees</span>
              <span className="font-semibold text-heading">
                {formatMoney(comp.authorized_fees, ccy)}
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* Recent Collection Cases */}
      <DataTable
        title="Recent Collection Cases"
        subtitle="Independent collection status and dispute status tracking"
        loading={loading}
        rows={data?.recent_cases ?? []}
        rowKey={(r: any) => r.id}
        toolbar={
          <div className="flex gap-unit-2">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Users className="w-4 h-4" strokeWidth={1.75} />}
              onClick={() => navigate('/admin/debtors')}
            >
              Debtors
            </Button>
            <Button
              variant="primary"
              size="sm"
              rightIcon={<ArrowRight className="w-4 h-4" strokeWidth={1.75} />}
              onClick={() => navigate('/admin/cases')}
            >
              All Cases
            </Button>
          </div>
        }
        columns={[
          {
            key: 'case_number',
            header: 'Case ID',
            tabular: true,
            render: (r: any) => (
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
            render: (r: any) => (
              <div>
                <p className="font-medium text-heading">{r.debtor?.full_name}</p>
                <p className="font-caption text-caption text-body tabular-nums">
                  {r.debtor?.debtor_number}
                </p>
              </div>
            ),
          },
          {
            key: 'status',
            header: 'Collection Status',
            render: (r: any) => (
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
            key: 'dispute',
            header: 'Dispute Status',
            render: (r: any) => (
              <StatusBadge tone={r.dispute_status === 'none' ? 'neutral' : 'danger'}>
                {r.dispute_status}
              </StatusBadge>
            ),
          },
          {
            key: 'collector',
            header: 'Assigned Collector',
            render: (r: any) => r.assigned_collector?.name ?? 'Unassigned',
          },
          {
            key: 'balance',
            header: 'Current Balance',
            align: 'right',
            tabular: true,
            render: (r: any) => (
              <span className="font-semibold text-heading">
                {formatMoney(r.current_balance, r.currency_code)}
              </span>
            ),
          },
        ]}
      />
    </div>
  );
};
