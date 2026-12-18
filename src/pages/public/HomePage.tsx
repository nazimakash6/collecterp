import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Calculator,
  CheckCircle2,
  FileCheck2,
  Gavel,
  Layers,
  Scale,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  Button,
  Card,
  HorizontalAgingBars,
  Input,
  KpiCard,
  StatusBadge,
} from '../../design-system';
import { useLocaleStore } from '../../i18n/useLocaleStore';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useLocaleStore();

  // Interactive Section 13 & Appendix A.5 Recovery Commission Calculator
  const [portfolioUsd, setPortfolioUsd] = useState(100000);
  const [recoveryRatePct, setRecoveryRatePct] = useState(70);
  const [agencyFeePct, setAgencyFeePct] = useState(15);
  const platformSharePct = 20;

  const recoveredUsd = (portfolioUsd * recoveryRatePct) / 100;
  const agencyFeeUsd = (recoveredUsd * agencyFeePct) / 100;
  const platformShareUsd = (agencyFeeUsd * platformSharePct) / 100;
  const agencyNetUsd = agencyFeeUsd - platformShareUsd;
  const creditorNetUsd = recoveredUsd - agencyFeeUsd;

  const fmt = (n: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);

  return (
    <div className="max-w-[1440px] mx-auto px-unit-4 lg:px-content-pad pt-8 lg:pt-12 space-y-section-gap">
      {/* Hero Section (Section 21) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-grid-gap items-center">
        <div className="lg:col-span-7 space-y-unit-4">
          <div className="flex flex-wrap items-center gap-unit-2">
            <StatusBadge tone="primary" dot>
              Collecta ERP v3.0 • Global Collections SaaS
            </StatusBadge>
            <StatusBadge tone="teal">Non-Custodial Financial Architecture</StatusBadge>
          </div>

          <h1 className="font-display text-display-mobile lg:text-display text-heading">
            {t(
              'Recover More. Resolve Debt. Simplify Collections.',
              'Recupere Más. Resuelva Deudas. Simplifique la Cobranza.'
            )}
          </h1>

          <p className="font-body-large text-body-large text-body max-w-2xl">
            {t(
              'Unify accounts receivable aging, configurable multi-channel collection workflows, voluntary payment plans, double-entry reconciliation, and a verified marketplace of collection agencies and legal mediators.',
              'Unifique cuentas por cobrar, flujos automatizados multicanal, planes de pago voluntarios, conciliación contable y un mercado verificado de agencias y profesionales legales.'
            )}
          </p>

          <div className="flex flex-wrap items-center gap-unit-3 pt-unit-2">
            <Button
              variant="primary"
              size="lg"
              rightIcon={<ArrowRight className="w-4 h-4" strokeWidth={1.75} />}
              onClick={() => navigate('/free-trial')}
            >
              {t('Start Free Trial', 'Iniciar Prueba Gratis')}
            </Button>
            <Button
              variant="secondary"
              size="lg"
              onClick={() => navigate('/marketplace/collections')}
            >
              {t('Explore Marketplace', 'Explorar Mercado')}
            </Button>
            <Button variant="ghost" size="lg" onClick={() => navigate('/login')}>
              {t('Portal Sign In', 'Acceso a Portales')}
            </Button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-unit-3 pt-unit-3 border-t border-border font-caption text-caption text-body">
            <div className="flex items-center gap-unit-2">
              <CheckCircle2 className="w-4 h-4 text-teal shrink-0" strokeWidth={1.75} />
              <span>Direct-to-Creditor Payments</span>
            </div>
            <div className="flex items-center gap-unit-2">
              <CheckCircle2 className="w-4 h-4 text-teal shrink-0" strokeWidth={1.75} />
              <span>Jurisdiction Quiet-Hour Controls</span>
            </div>
            <div className="flex items-center gap-unit-2">
              <CheckCircle2 className="w-4 h-4 text-teal shrink-0" strokeWidth={1.75} />
              <span>Zero Paid-AI Lock-In</span>
            </div>
          </div>
        </div>

        {/* Live Spec Preview Card (Section 4 & 14 illustrative baseline) */}
        <div className="lg:col-span-5">
          <Card className="space-y-unit-4">
            <div className="flex items-center justify-between border-b border-border pb-unit-3">
              <div>
                <p className="font-label text-label text-heading">Portfolio Aging Baseline</p>
                <p className="font-caption text-caption text-body">
                  Principal, interest, penalties & authorized fees tracked separately
                </p>
              </div>
              <StatusBadge tone="teal" dot>
                68% Recovery Rate
              </StatusBadge>
            </div>

            <div className="grid grid-cols-2 gap-unit-3">
              <div className="p-unit-3 rounded bg-main-background border border-border">
                <p className="font-caption text-caption text-body">Total Receivables</p>
                <p className="font-h2 text-h2 text-heading tabular-nums mt-0.5">$850,000.00</p>
              </div>
              <div className="p-unit-3 rounded bg-teal-tint border border-teal/20">
                <p className="font-caption text-caption text-teal-text font-semibold">
                  Recovered (MTD)
                </p>
                <p className="font-h2 text-h2 text-teal-text tabular-nums mt-0.5">$125,000.00</p>
              </div>
            </div>

            <HorizontalAgingBars
              buckets={[
                { label: 'Current', amountFormatted: '$250,000', percentage: 29, tone: 'teal' },
                { label: '1–30 Days', amountFormatted: '$200,000', percentage: 24, tone: 'primary' },
                { label: '31–60 Days', amountFormatted: '$150,000', percentage: 18, tone: 'primary' },
                { label: '61–90 Days', amountFormatted: '$100,000', percentage: 12, tone: 'warning' },
                { label: '91–180 Days', amountFormatted: '$90,000', percentage: 10, tone: 'warning' },
                { label: 'Over 180 Days', amountFormatted: '$60,000', percentage: 7, tone: 'danger' },
              ]}
            />
          </Card>
        </div>
      </section>

      {/* Four Dedicated Ecosystem Portals */}
      <section className="space-y-unit-4">
        <div className="flex flex-wrap items-end justify-between gap-unit-3">
          <div>
            <p className="font-label text-label text-primary-blue uppercase tracking-wider mb-1">
              Multi-Tenant Portal Ecosystem
            </p>
            <h2 className="font-h1 text-h1 text-heading">
              Purpose-Built Workspaces With Strict Tenant & Case Isolation
            </h2>
          </div>
          <Button variant="outline" size="sm" onClick={() => navigate('/features')}>
            Explore All 18 Modules
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-grid-gap">
          {[
            {
              icon: <Building2 className="w-5 h-5" strokeWidth={1.75} />,
              badge: '/admin & /collector',
              title: 'For Creditors & Teams',
              desc: 'Import receivables, configure aging workflows, manage internal collector queues, and reconcile GL balances.',
              to: '/for-creditors',
            },
            {
              icon: <Users className="w-5 h-5" strokeWidth={1.75} />,
              badge: '/agency',
              title: 'For Collection Agencies',
              desc: 'Receive anonymized referrals, sign direct-hire or RFP contracts, assign staff collectors, and automate commission statements.',
              to: '/for-agencies',
            },
            {
              icon: <Gavel className="w-5 h-5" strokeWidth={1.75} />,
              badge: '/legal',
              title: 'For Legal Professionals',
              desc: 'Manage commercial recovery referrals, fee quotations, court dates, mediated settlements, and privileged document vaults.',
              to: '/for-legal',
            },
            {
              icon: <FileCheck2 className="w-5 h-5" strokeWidth={1.75} />,
              badge: '/debtor (Free)',
              title: 'For Debtors',
              desc: 'Review verified balances, download statements, request installment plans, upload payment proofs, or raise formal disputes.',
              to: '/for-debtors',
            },
          ].map((card) => (
            <Card key={card.title} className="flex flex-col justify-between gap-unit-4">
              <div className="space-y-unit-3">
                <div className="flex items-center justify-between">
                  <span className="w-10 h-10 rounded bg-primary-tint text-primary-blue inline-flex items-center justify-center">
                    {card.icon}
                  </span>
                  <StatusBadge tone="neutral">{card.badge}</StatusBadge>
                </div>
                <h3 className="font-h3 text-h3 text-heading">{card.title}</h3>
                <p className="font-small text-small text-body">{card.desc}</p>
              </div>
              <Button variant="ghost" size="sm" className="self-start" onClick={() => navigate(card.to)}>
                View Capabilities →
              </Button>
            </Card>
          ))}
        </div>
      </section>

      {/* Interactive Recovery & Commission Transparency Calculator (Section 13) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-grid-gap">
        <Card className="lg:col-span-6 space-y-unit-4">
          <div className="flex items-center gap-unit-2">
            <Calculator className="w-5 h-5 text-primary-blue" strokeWidth={1.75} />
            <h2 className="font-h2 text-h2 text-heading">
              Recovery & Commission Calculator
            </h2>
          </div>
          <p className="font-small text-small text-body">
            Transparent marketplace economics. Payments settle directly to the creditor’s authorized account; permitted recovery commissions are calculated only on verified recovered amounts in legally validated jurisdictions.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-unit-3">
            <Input
              label="Portfolio (USD)"
              type="number"
              min={1000}
              step={5000}
              tabular
              value={portfolioUsd}
              onChange={(e) => setPortfolioUsd(Math.max(0, Number(e.target.value)))}
            />
            <Input
              label="Recovery Rate (%)"
              type="number"
              min={1}
              max={100}
              tabular
              value={recoveryRatePct}
              onChange={(e) => setRecoveryRatePct(Math.min(100, Math.max(0, Number(e.target.value))))}
            />
            <Input
              label="Agency Fee (%)"
              type="number"
              min={1}
              max={50}
              tabular
              value={agencyFeePct}
              onChange={(e) => setAgencyFeePct(Math.min(50, Math.max(0, Number(e.target.value))))}
            />
          </div>

          <div className="bg-secondary-background rounded p-unit-4 space-y-unit-2 tabular-nums font-small text-small">
            <div className="flex justify-between">
              <span>Verified Recovered Amount</span>
              <span className="font-semibold text-heading">{fmt(recoveredUsd)}</span>
            </div>
            <div className="flex justify-between">
              <span>Total Agency Success Fee ({agencyFeePct}%)</span>
              <span className="font-semibold text-heading">{fmt(agencyFeeUsd)}</span>
            </div>
            <div className="flex justify-between">
              <span>Collecta ERP Share ({platformSharePct}% of Agency Fee)</span>
              <span className="font-semibold text-primary-text">{fmt(platformShareUsd)}</span>
            </div>
            <div className="border-t border-border pt-unit-2 flex justify-between font-body text-body">
              <span className="font-semibold text-heading">Creditor Net Recovery</span>
              <span className="font-bold text-success-text">{fmt(creditorNetUsd)}</span>
            </div>
            <div className="flex justify-between font-body text-body">
              <span className="font-semibold text-heading">Agency Net Payout</span>
              <span className="font-bold text-teal-text">{fmt(agencyNetUsd)}</span>
            </div>
          </div>
        </Card>

        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-grid-gap">
          <KpiCard
            label="Functional Scope"
            value="18 Modules"
            delta="COL-01 to COL-18"
            deltaTone="primary"
            subtitle="End-to-end collections & marketplace"
            icon={<Layers className="w-5 h-5" strokeWidth={1.75} />}
          />
          <KpiCard
            label="Role Governance"
            value="12+ Roles"
            delta="RBAC + Case ACL"
            deltaTone="teal"
            subtitle="7 isolated route-prefixed portals"
            icon={<ShieldCheck className="w-5 h-5" strokeWidth={1.75} />}
          />
          <Card className="sm:col-span-2 flex flex-col justify-between gap-unit-3">
            <div className="flex items-center gap-unit-2">
              <Scale className="w-5 h-5 text-teal" strokeWidth={1.75} />
              <h3 className="font-h3 text-h3 text-heading">
                Strict Regulatory & FiBUIN Referral Boundary
              </h3>
            </div>
            <p className="font-small text-small text-body">
              Collecta ERP never acts as a lender, credit underwriter, or third-party fund custodian, and never makes automated legal enforceability determinations. Where enabled, voluntary external financing referrals route strictly to FiBUIN Finance Connect with explicit user consent and minimal payoff reference data only.
            </p>
            <div className="flex flex-wrap gap-unit-2">
              <Button variant="primary" size="sm" onClick={() => navigate('/pricing')}>
                View Transparent Pricing
              </Button>
              <Button variant="secondary" size="sm" onClick={() => navigate('/free-trial')}>
                Provision Tenant Workspace
              </Button>
            </div>
          </Card>
        </div>
      </section>
    </div>
  );
};
