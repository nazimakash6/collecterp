import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import { ArrowRight, Check, Search } from 'lucide-react';
import {
  Accordion,
  AlertBanner,
  Button,
  Input,
  ScrollReveal,
  Select,
  StatusBadge,
} from '../../components';
import { apiClient, type ApiEnvelope } from '../../services/apiClient';

const CAPABILITY_DOMAINS = [
  {
    eyebrow: '01 / Ledger & Portfolio Control',
    title: 'Receivables, Debtor CRM & Multi-Bucket Aging',
    description:
      'Maintain a single source of truth for commercial and consumer obligations across currencies, branches, and aging cohorts.',
    items: [
      {
        name: '360° Debtor Dossiers & Duplicate Merge',
        detail:
          'Track corporate tax IDs (EIN, RNC, NIF), authorized AP contacts, guarantors, supporting contracts, and safely merge duplicate debtor records without losing history.',
      },
      {
        name: 'Four-Bucket Receivable Accounting',
        detail:
          'Separate Principal, Accrued Late Interest, Contractual Penalties, and Authorized Collection Fees on every invoice — with bulk CSV import and audited balance adjustments.',
      },
      {
        name: 'Six-Cohort Aging & Risk Segmentation',
        detail:
          'Monitor real-time exposure across Current, 1–30, 31–60, 61–90, 91–180, and 180+ DPD buckets segmented by territory, currency, and risk tier.',
      },
      {
        name: 'Independent Case & Dispute Lifecycle',
        detail:
          'Separate financial collection status from formal dispute holds so verified disputes pause dunning immediately without distorting financial aging.',
      },
    ],
  },
  {
    eyebrow: '02 / Execution & Compliance',
    title: 'Automated Dunning & Internal Collector Desks',
    description:
      'Coordinate rule-based omnichannel reminders alongside human collectors working within strict negotiation guardrails.',
    items: [
      {
        name: 'Day-Offset Cadences (-5d to +90d)',
        detail:
          'Trigger pre-maturity notices, past-due reminders, internal queue routing, and external placement flags automatically relative to each invoice due date.',
      },
      {
        name: 'Jurisdiction Quiet Hours & Contact Caps',
        detail:
          'Enforce country-level quiet windows, daily/weekly contact limits, weekend/holiday blocks, and channel opt-outs across US (Reg F), EU (GDPR), DR, and LATAM.',
      },
      {
        name: 'Prioritized Collector Worklists & Authority Limits',
        detail:
          'Give internal collectors a focused daily call queue, promise-to-pay tracking, commission visibility, and hard discount caps that escalate larger remissions to supervisors.',
      },
      {
        name: 'Multilingual Omnichannel Templates',
        detail:
          'Dispatch approved Email, SMS, WhatsApp, and secure portal notices in English or Spanish with embedded direct-to-creditor payment links.',
      },
    ],
  },
  {
    eyebrow: '03 / Non-Custodial Treasury',
    title: 'Installment Plans, Direct Payments & Double-Entry GL',
    description:
      'Convert negotiations into structured schedules and reconcile every verified receipt down to the penny.',
    items: [
      {
        name: 'Penny-Exact Installment Schedules & Settlements',
        detail:
          'Generate weekly, biweekly, or monthly schedules with down payments, grace periods, digital debtor acceptance, and time-bounded lump-sum settlement offers.',
      },
      {
        name: 'Direct-to-Creditor Online & Offline Payments',
        detail:
          'Settle online payments directly to the creditor’s gateway or verify uploaded bank wire slips through a two-step treasury approval queue.',
      },
      {
        name: 'Deterministic Waterfall & Official Receipts',
        detail:
          'Clear Fees → Penalties → Interest → Principal deterministically on every verified payment and issue an immutable itemized receipt.',
      },
      {
        name: 'Balanced General Ledger & Bank Reconciliation',
        detail:
          'Post balanced double-entry journal lines across Bank (1010), AR Control (1200), Recovery Income (4110–4130), and Settlement Remissions (5210).',
      },
    ],
  },
  {
    eyebrow: '04 / External Ecosystem',
    title: 'Vetted Recovery Agencies, Legal Network & REST API',
    description:
      'Extend internal capacity with licensed external partners and connect directly to your existing ERP stack.',
    items: [
      {
        name: 'Privacy-Gated Collections Agency Marketplace',
        detail:
          'Compare licensed agencies by territory and contingency SLA. Debtor PII remains masked until contractual placement and lawful basis are confirmed.',
      },
      {
        name: 'Human-Governed Legal & Mediation Network',
        detail:
          'Route complex commercial claims to licensed attorneys or mediators after human review, complete with stage fee quotes, hearing logs, and privileged vaults.',
      },
      {
        name: 'Free Debtor Self-Service Back-Office',
        detail:
          'Provide debtors a clear, non-coercive workspace to review multi-creditor statements, pay directly, request plans, or optionally initiate an explicit-consent FiBUIN payoff referral.',
      },
      {
        name: 'Idempotent REST API (/api/v1) & Audit Trail',
        detail:
          'Integrate NetSuite, QuickBooks, Xero, or custom billing systems over versioned REST endpoints protected by idempotency keys and immutable audit logs.',
      },
    ],
  },
];

const FALLBACK_PLANS = [
  {
    code: 'creditor-starter',
    name: 'Starter',
    target_audience: 'creditor',
    monthly_price_usd: 29,
    annual_price_usd: 290,
    is_custom_pricing: false,
    features: [
      'Up to 3 team seats & 250 active cases',
      'Four-bucket receivable aging & CSV import',
      'Automated email reminder schedules',
      'Direct agency marketplace hiring',
    ],
  },
  {
    code: 'creditor-professional',
    name: 'Professional',
    target_audience: 'creditor',
    monthly_price_usd: 79,
    annual_price_usd: 790,
    is_custom_pricing: false,
    features: [
      'Up to 10 team seats & 2,000 active cases',
      'Multi-currency ledgers & FX tracking',
      'Email, SMS & WhatsApp dunning rules',
      'Double-entry GL journal & bank reconciliation',
    ],
  },
  {
    code: 'creditor-business',
    name: 'Business',
    target_audience: 'creditor',
    monthly_price_usd: 149,
    annual_price_usd: 1490,
    is_custom_pricing: false,
    features: [
      'Up to 30 team seats & 10,000 active cases',
      'Multi-branch hierarchy & territory queues',
      'Collector discount caps & supervisor approvals',
      'Cohort recovery analytics & exports',
    ],
  },
  {
    code: 'creditor-enterprise',
    name: 'Enterprise',
    target_audience: 'creditor',
    monthly_price_usd: null,
    annual_price_usd: null,
    is_custom_pricing: true,
    features: [
      'Unlimited seats, branches & portfolio volume',
      'Dedicated ERP sync & idempotent REST API',
      'Custom jurisdiction compliance governance',
      'Dedicated implementation & SLA support',
    ],
  },
  {
    code: 'collector-independent',
    name: 'Independent Specialist',
    target_audience: 'independent_collector',
    monthly_price_usd: 19,
    annual_price_usd: 190,
    is_custom_pricing: false,
    features: [
      'Verified recovery specialist listing',
      'Anonymized mandate previews',
      'Call queue & promise-to-pay tracker',
      'Automated commission statements',
    ],
  },
  {
    code: 'marketplace-agency',
    name: 'Collection Agency',
    target_audience: 'agency',
    monthly_price_usd: 99,
    annual_price_usd: 990,
    is_custom_pricing: false,
    features: [
      'Up to 25 external collector seats',
      'Direct mandates & RFP portfolio bidding',
      'Contract SLA & territory management',
      'Verified contingency fee statements',
    ],
  },
  {
    code: 'marketplace-legal',
    name: 'Legal Practice',
    target_audience: 'legal_professional',
    monthly_price_usd: 29,
    annual_price_usd: 290,
    is_custom_pricing: false,
    features: [
      'Bar-verified attorney & mediator listing',
      'Stage fee quotations & court calendar',
      'Privileged legal document vault',
      'Mediated settlement & judgment reporting',
    ],
  },
  {
    code: 'debtor-basic',
    name: 'Debtor Self-Service',
    target_audience: 'debtor',
    monthly_price_usd: 0,
    annual_price_usd: 0,
    is_custom_pricing: false,
    features: [
      '100% free obligation & statement access',
      'Voluntary installment plan requests',
      'Direct online payment or wire slip upload',
      'Formal dispute filing & optional FiBUIN link',
    ],
  },
];

/* ============================================================================
   1. PLATFORM OVERVIEW (/features)
============================================================================ */
export const FeaturesPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="bg-main-background">
      <section className="bg-ledger-grid border-b border-border py-14 lg:py-18">
        <div className="max-w-[1360px] mx-auto px-unit-4 lg:px-content-pad flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-3xl space-y-3">
            <p className="font-caption text-[12px] font-bold uppercase tracking-[0.12em] text-primary-blue">
              Platform Architecture
            </p>
            <h1 className="font-display font-extrabold text-[34px] lg:text-[44px] leading-[1.12] tracking-[-0.03em] text-heading">
              Every operational layer from invoice maturity to general-ledger closure.
            </h1>
            <p className="font-body-large text-body-large text-body">
              Designed as one cohesive financial system — eliminating spreadsheet handoffs between AR clerks, internal collectors, external agencies, and treasury accountants.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Button variant="secondary" onClick={() => navigate('/login')}>
              Open live demo
            </Button>
            <Button
              variant="primary"
              rightIcon={<ArrowRight className="w-4 h-4" strokeWidth={1.75} />}
              onClick={() => navigate('/free-trial')}
            >
              Start 14-day trial
            </Button>
          </div>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-unit-4 lg:px-content-pad py-14 space-y-14">
        {CAPABILITY_DOMAINS.map((domain, idx) => (
          <ScrollReveal key={domain.eyebrow} delayMs={idx * 60}>
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-14 border-b border-border last:border-b-0 last:pb-0">
            <div className="lg:col-span-4 space-y-2.5">
              <p className="font-caption text-[12px] font-semibold uppercase tracking-wider text-primary-blue tabular-nums">
                {domain.eyebrow}
              </p>
              <h2 className="font-h2 text-[22px] leading-[30px] text-heading">{domain.title}</h2>
              <p className="font-small text-[14px] leading-[21px] text-body">
                {domain.description}
              </p>
            </div>

            <div className="lg:col-span-8 bezel-frame">
              <div className="bg-card-background border border-border rounded-card divide-y divide-border overflow-hidden">
                {domain.items.map((item) => (
                  <div key={item.name} className="p-6 space-y-1.5 hover:bg-main-background/40 transition-colors">
                    <h3 className="font-h4 font-bold text-[16px] leading-[22px] text-heading">
                      {item.name}
                    </h3>
                    <p className="font-small text-[13.5px] leading-[21px] text-body">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
            </section>
          </ScrollReveal>
        ))}
      </div>
    </div>
  );
};

/* ============================================================================
   2. ROLE SOLUTIONS (/solutions, /for-creditors, /for-agencies, /for-legal, /for-debtors)
============================================================================ */
export const AudienceSolutionPage: React.FC<{
  audience: 'all' | 'creditors' | 'debtors' | 'agencies' | 'legal';
}> = ({ audience }) => {
  const navigate = useNavigate();

  const configs = {
    all: {
      eyebrow: 'Role-Specific Workspaces',
      title: 'One shared recovery ledger, strictly partitioned for every stakeholder.',
      subtitle:
        'Commercial creditors, internal collectors, licensed agencies, legal counsel, compliance auditors, and debtors collaborate without ever crossing tenant or case permission boundaries.',
      ctaLabel: 'Provision organization workspace',
      portal: '/free-trial',
      highlights: [
        {
          title: 'Creditors & Treasury Teams',
          desc: 'Control aging cohorts, automate dunning, approve settlement thresholds, and reconcile bank receipts against double-entry GL accounts.',
          to: '/for-creditors',
        },
        {
          title: 'Licensed Collection Agencies',
          desc: 'Evaluate anonymized portfolio placements, execute contingency contracts, manage collector desks, and track verified commission splits.',
          to: '/for-agencies',
        },
        {
          title: 'Commercial Attorneys & Mediators',
          desc: 'Accept human-reviewed legal referrals with complete evidentiary audit trails, submit stage fee quotes, and manage privileged vaults.',
          to: '/for-legal',
        },
        {
          title: 'Individual & Corporate Debtors',
          desc: 'Access itemized multi-creditor statements for free, pay creditors directly, upload wire receipts, request plans, or log formal disputes.',
          to: '/for-debtors',
        },
      ],
    },
    creditors: {
      eyebrow: 'For Corporate & Institutional Creditors',
      title: 'Reduce DSO and write-offs while keeping 100% custody of incoming funds.',
      subtitle:
        'Replace fragmented aging spreadsheets and opaque agency handoffs with deterministic dunning, internal collector authority controls, and automatic general-ledger postings.',
      ctaLabel: 'Start creditor trial',
      portal: '/free-trial?type=creditor',
      highlights: [
        {
          title: 'Multi-Branch & Multi-Currency AR',
          desc: 'Operate regional branches in USD, DOP, EUR, MXN, or COP while rolling consolidated exposure up to headquarters.',
        },
        {
          title: 'Enforced Negotiation Guardrails',
          desc: 'Set collector discount ceilings (e.g. 10%) and maximum installment tenors; larger remissions automatically route to finance supervisors.',
        },
        {
          title: 'Two-Step Offline Slip Verification',
          desc: 'When debtors or collectors upload wire confirmations, accounting verifies the deposit before waterfall allocation and GL posting occur.',
        },
        {
          title: 'Audited Agency Outsourcing',
          desc: 'Place 60+ or 90+ DPD cohorts with vetted marketplace firms under transparent contingency terms without surrendering fund custody.',
        },
      ],
    },
    debtors: {
      eyebrow: 'For Individual & Corporate Account Holders • Always Free',
      title: 'A transparent, respectful self-service portal to resolve obligations.',
      subtitle:
        'Inspect exact principal, interest, and fee breakdowns across creditors, download official receipts, propose realistic installment schedules, or pause collection reminders during a legitimate dispute.',
      ctaLabel: 'Sign in to debtor portal',
      portal: '/login',
      highlights: [
        {
          title: 'Clear Itemized Statements',
          desc: 'View obligations grouped by creditor and currency with complete visibility into every historical payment and waterfall allocation.',
        },
        {
          title: 'Voluntary Plans & Early-Payoff Offers',
          desc: 'Accept pre-authorized lump-sum settlement discounts digitally or propose a weekly, biweekly, or monthly schedule that fits cash flow.',
        },
        {
          title: 'Instant Dispute Protection',
          desc: 'Filing a documented billing or delivery dispute immediately pauses automated collection notices while the creditor reviews your evidence.',
        },
        {
          title: 'Optional FiBUIN Payoff Referral',
          desc: 'Where enabled, voluntarily request a signed payoff referral to external platform FiBUIN Finance Connect — strictly with explicit consent.',
        },
      ],
    },
    agencies: {
      eyebrow: 'For Collection Agencies & Recovery Specialists',
      title: 'Win qualified commercial mandates with transparent commission accounting.',
      subtitle:
        'Review anonymized aging and industry metrics before committing capacity, assign cases across your licensed collector staff, and eliminate month-end fee reconciliation disputes.',
      ctaLabel: 'Register recovery agency',
      portal: '/free-trial?type=agency',
      highlights: [
        {
          title: 'Verified Directory Presence',
          desc: 'Showcase active jurisdiction licenses, supported languages, industry specialties, and historical recovery performance to corporate creditors.',
        },
        {
          title: 'Anonymized Pre-Contract Evaluation',
          desc: 'Assess cohort size, aging distribution, and debt category safely; debtor PII unlocks strictly upon signed engagement and lawful basis.',
        },
        {
          title: 'Dedicated Agency Staff Queues',
          desc: 'Distribute assigned mandates across internal external collectors with built-in quiet-hour and dispute-hold compliance.',
        },
        {
          title: 'Verified Contingency Statements',
          desc: 'Commissions calculate deterministically against verified creditor receipts in legally validated jurisdictions.',
        },
      ],
    },
    legal: {
      eyebrow: 'For Commercial Attorneys, Mediators & Counsel',
      title: 'Structured legal referrals backed by complete evidentiary timelines.',
      subtitle:
        'Receive clean, chronological dossiers containing contracts, invoices, communication logs, and payment histories — with privileged document controls and stage-based fee quoting.',
      ctaLabel: 'Apply as legal practice',
      portal: '/free-trial?type=legal_practice',
      highlights: [
        {
          title: 'Human-Authorized Escalation Only',
          desc: 'Collecta ERP never triggers litigation autonomously; every legal referral is explicitly reviewed and authorized by the creditor.',
        },
        {
          title: 'Complete Evidentiary Dossier',
          desc: 'Eliminate weeks of document gathering with timestamped invoices, notices, promises-to-pay, and prior settlement correspondence.',
        },
        {
          title: 'Stage Quotations & Court Milestones',
          desc: 'Submit retainer, flat-stage, or permitted contingency quotes and log demand letters, mediation sessions, filings, and judgments.',
        },
        {
          title: 'Privileged Vault Isolation',
          desc: 'Keep attorney-client work product segregated with role-restricted access controls and immutable audit trails.',
        },
      ],
    },
  }[audience];

  return (
    <div className="bg-main-background">
      <section className="bg-ledger-grid border-b border-border py-14 lg:py-18">
        <div className="max-w-[1360px] mx-auto px-unit-4 lg:px-content-pad space-y-6">
          <p className="font-caption text-[12px] font-bold uppercase tracking-[0.12em] text-primary-blue">
            {configs.eyebrow}
          </p>
          <h1 className="font-display font-extrabold text-[34px] lg:text-[44px] leading-[1.12] tracking-[-0.03em] text-heading max-w-3xl">
            {configs.title}
          </h1>
          <p className="font-body-large text-body-large text-body max-w-2xl">{configs.subtitle}</p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Button
              variant="primary"
              size="lg"
              rightIcon={<ArrowRight className="w-4 h-4" strokeWidth={1.75} />}
              onClick={() => navigate(configs.portal)}
            >
              {configs.ctaLabel}
            </Button>
            <Button variant="secondary" size="lg" onClick={() => navigate('/login')}>
              Explore live demo portals
            </Button>
          </div>
        </div>
      </section>

      <section className="max-w-[1360px] mx-auto px-unit-4 lg:px-content-pad py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {configs.highlights.map((h: any, idx: number) => (
            <ScrollReveal key={h.title} delayMs={idx * 80}>
              <div className="hover-card h-full bg-card-background border border-border rounded-card surface-hairline p-7 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <span className="font-caption text-[12px] font-semibold text-muted tabular-nums">
                    0{idx + 1}
                  </span>
                  <h2 className="font-h3 font-bold text-[19px] leading-[26px] text-heading">
                    {h.title}
                  </h2>
                  <p className="font-small text-[14px] leading-[22px] text-body">{h.desc}</p>
                </div>
                {h.to && (
                  <Link
                    to={h.to}
                    className="group font-label text-label text-primary-blue hover:text-blue-hover inline-flex items-center gap-1.5"
                  >
                    <span>Explore workflow</span>
                    <ArrowRight
                      className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-1"
                      strokeWidth={1.75}
                    />
                  </Link>
                )}
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>
    </div>
  );
};

/* ============================================================================
   3. MARKETPLACE DIRECTORIES (/marketplace/collections & /marketplace/legal)
============================================================================ */
export const MarketplacePreviewPage: React.FC<{ kind: 'collections' | 'legal' }> = ({ kind }) => {
  const navigate = useNavigate();
  const [regionFilter, setRegionFilter] = useState('all');
  const [query, setQuery] = useState('');

  const providers =
    kind === 'collections'
      ? [
          {
            name: 'Meridian Recovery Partners Inc.',
            license: 'NY DCA #2094812 • Multi-State Bonded',
            region: 'US',
            territory: 'United States • Commercial B2B & Freight',
            minMandate: '$15,000+',
            fee: '12% – 18% contingency',
            metric: '71% cohort recovery',
            languages: 'EN, ES',
          },
          {
            name: 'Caribe Cobranzas Integrales SRL',
            license: 'RNC 1-31-44920-8 • Regulated Commercial Desk',
            region: 'LATAM',
            territory: 'Dominican Republic • Telecom, Utilities & SME',
            minMandate: 'RD$ 250,000+',
            fee: '15% contingency',
            metric: '68% cohort recovery',
            languages: 'ES, EN',
          },
          {
            name: 'EuroCredit Commercial Mediation SL',
            license: 'NIF B-88412093 • EU GDPR Audited',
            region: 'EU',
            territory: 'Spain & European Union • Cross-Border Trade AR',
            minMandate: '€10,000+',
            fee: '10% – 14% contingency',
            metric: '74% cohort recovery',
            languages: 'ES, EN, FR',
          },
          {
            name: 'Andean Receivables Group SAS',
            license: 'NIT 901.442.819-3 • ISO 27001 Certified',
            region: 'LATAM',
            territory: 'Colombia & Mexico • Enterprise Distribution',
            minMandate: '$10,000+',
            fee: '14% – 17% contingency',
            metric: '66% cohort recovery',
            languages: 'ES, EN',
          },
        ]
      : [
          {
            name: 'Castillo & Associates Commercial Law',
            license: 'Colegio de Abogados RD #44821',
            region: 'LATAM',
            territory: 'Dominican Republic • Commercial Mediation & Enforcement',
            minMandate: 'RD$ 500,000+',
            fee: 'Stage quote + permitted %',
            metric: 'Pre-litigation & Commercial',
            languages: 'ES, EN',
          },
          {
            name: 'Vanguard Restructuring & Creditors LLP',
            license: 'NY / DE / TX Bar Admitted',
            region: 'US',
            territory: 'United States • Commercial Arbitration & Workouts',
            minMandate: '$50,000+',
            fee: 'Fixed stage schedule / Retainer',
            metric: 'UCC & Commercial Claims',
            languages: 'EN',
          },
          {
            name: 'Iberia Mercantil & Mediación SLP',
            license: 'ICAM Madrid Registered Practice',
            region: 'EU',
            territory: 'Spain & EU • Cross-Border Insolvency & Settlement',
            minMandate: '€25,000+',
            fee: 'Transparent stage quotation',
            metric: '82% mediated resolution',
            languages: 'ES, EN, PT',
          },
        ];

  const filtered = providers.filter((p) => {
    const matchesRegion = regionFilter === 'all' || p.region === regionFilter;
    const matchesQuery =
      !query ||
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.territory.toLowerCase().includes(query.toLowerCase());
    return matchesRegion && matchesQuery;
  });

  return (
    <div className="bg-main-background">
      <section className="bg-ledger-grid border-b border-border py-14">
        <div className="max-w-[1360px] mx-auto px-unit-4 lg:px-content-pad flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <p className="font-caption text-[12px] font-bold uppercase tracking-[0.12em] text-primary-blue">
              {kind === 'collections' ? 'Verified Recovery Network' : 'Licensed Legal & Mediation Network'}
            </p>
            <h1 className="font-display font-extrabold text-[34px] lg:text-[42px] leading-[1.12] text-heading">
              {kind === 'collections'
                ? 'Vetted Collection Agencies & Specialists'
                : 'Commercial Recovery Counsel & Mediators'}
            </h1>
            <p className="font-body text-body text-body">
              Every listed firm passes business identity and jurisdiction license review. Debtor PII stays masked during RFP evaluation and unlocks strictly after contract execution.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Button
              variant="secondary"
              onClick={() =>
                navigate(
                  kind === 'collections' ? '/free-trial?type=agency' : '/free-trial?type=legal_practice'
                )
              }
            >
              Apply as {kind === 'collections' ? 'Agency' : 'Legal Practice'}
            </Button>
            <Button variant="primary" onClick={() => navigate('/login')}>
              Sign in to place accounts
            </Button>
          </div>
        </div>
      </section>

      <section className="max-w-[1360px] mx-auto px-unit-4 lg:px-content-pad py-10 space-y-6">
        {/* Filter Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="inline-flex rounded border border-border bg-card-background p-1 gap-1 self-start">
            {[
              { id: 'all', label: 'All Jurisdictions' },
              { id: 'US', label: 'United States' },
              { id: 'LATAM', label: 'Dominican Republic & LATAM' },
              { id: 'EU', label: 'European Union' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRegionFilter(tab.id)}
                className={clsx(
                  'px-3 py-1.5 rounded-sm font-caption text-[12px] font-semibold transition-colors',
                  regionFilter === tab.id
                    ? 'bg-primary-navy text-white'
                    : 'text-body hover:text-heading'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="w-full sm:w-72">
            <Input
              placeholder="Filter by firm or territory..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              leftIcon={<Search className="w-4 h-4" strokeWidth={1.75} />}
            />
          </div>
        </div>

        {/* Double-Bezel Directory Table Surface */}
        <div className="bezel-frame">
          <div className="bg-card-background border border-border rounded-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="bg-secondary-background border-b border-border text-[11px] font-semibold uppercase tracking-wider text-body">
                  <th className="px-6 py-3.5">Verified Practice &amp; Credentials</th>
                  <th className="px-4 py-3.5">Jurisdiction &amp; Focus</th>
                  <th className="px-4 py-3.5">Languages</th>
                  <th className="px-4 py-3.5 text-right">Min. Placement</th>
                  <th className="px-4 py-3.5 text-right">Fee Structure</th>
                  <th className="px-6 py-3.5 text-right">Track Record</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-[13.5px] tabular-nums">
                {filtered.map((p) => (
                  <tr key={p.name} className="hover:bg-main-background/60 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-heading">{p.name}</p>
                      <p className="text-[12px] text-body mt-0.5">{p.license}</p>
                    </td>
                    <td className="px-4 py-4 text-body">{p.territory}</td>
                    <td className="px-4 py-4">
                      <StatusBadge tone="neutral">{p.languages}</StatusBadge>
                    </td>
                    <td className="px-4 py-4 text-right font-medium text-heading">{p.minMandate}</td>
                    <td className="px-4 py-4 text-right font-medium text-primary-blue">{p.fee}</td>
                    <td className="px-6 py-4 text-right">
                      <StatusBadge tone="teal" dot>
                        {p.metric}
                      </StatusBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        </div>
      </section>
    </div>
  );
};

/* ============================================================================
   4. PRICING PAGE (/pricing) — Interactive Monthly / Annual Toggle
============================================================================ */
export const PricingPage: React.FC = () => {
  const navigate = useNavigate();
  const [plans, setPlans] = useState(FALLBACK_PLANS);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');

  useEffect(() => {
    apiClient
      .get<ApiEnvelope<{ plans: typeof FALLBACK_PLANS }>>('/public/bootstrap')
      .then((res) => {
        if (res.data.data.plans?.length) {
          setPlans(res.data.data.plans);
        }
      })
      .catch(() => {});
  }, []);

  const creditorPlans = plans.filter((p) => p.target_audience === 'creditor');
  const ecosystemPlans = plans.filter((p) => p.target_audience !== 'creditor');

  const formatPlanPrice = (plan: (typeof FALLBACK_PLANS)[number]) => {
    if (plan.is_custom_pricing) return { main: 'Custom', suffix: 'annual contract' };
    const monthly = Number(plan.monthly_price_usd ?? 0);
    if (monthly === 0) return { main: '$0', suffix: 'always free' };
    if (billingCycle === 'annual') {
      const annualTotal = Number(plan.annual_price_usd ?? monthly * 10);
      const effectiveMonthly = Math.round(annualTotal / 12);
      return { main: `$${effectiveMonthly}`, suffix: `/ mo • billed $${annualTotal}/yr` };
    }
    return { main: `$${monthly}`, suffix: '/ month' };
  };

  return (
    <div className="bg-main-background">
      <section className="bg-ledger-grid border-b border-border py-14">
        <div className="max-w-[1360px] mx-auto px-unit-4 lg:px-content-pad flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <p className="font-caption text-[12px] font-bold uppercase tracking-[0.12em] text-primary-blue">
              Plans &amp; Marketplace Economics
            </p>
            <h1 className="font-display font-extrabold text-[34px] lg:text-[42px] leading-[1.12] text-heading">
              Predictable software pricing. Zero hidden custody or AI surcharges.
            </h1>
            <p className="font-body text-body text-body">
              Every core collection workflow runs deterministically without paid AI lock-in. Debtors always access their resolution workspace free of charge.
            </p>
          </div>

          <div className="inline-flex items-center rounded border border-border bg-main-background p-1 self-start">
            <button
              type="button"
              onClick={() => setBillingCycle('monthly')}
              className={clsx(
                'px-3.5 py-2 rounded-sm text-[13px] font-semibold transition-colors',
                billingCycle === 'monthly'
                  ? 'bg-card-background text-heading shadow-sm'
                  : 'text-body hover:text-heading'
              )}
            >
              Monthly billing
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle('annual')}
              className={clsx(
                'px-3.5 py-2 rounded-sm text-[13px] font-semibold transition-colors inline-flex items-center gap-1.5',
                billingCycle === 'annual'
                  ? 'bg-card-background text-heading shadow-sm'
                  : 'text-body hover:text-heading'
              )}
            >
              <span>Annual</span>
              <span className="text-[11px] font-semibold text-teal">2 months free</span>
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-unit-4 lg:px-content-pad py-14 space-y-14">
        <section className="space-y-5">
          <div className="flex items-baseline justify-between">
            <h2 className="font-h2 text-[22px] leading-[30px] text-heading">
              Creditor AR &amp; Collections Workspaces
            </h2>
            <span className="font-caption text-caption text-body">14-day free trial on all standard tiers</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {creditorPlans.map((plan, idx) => {
              const price = formatPlanPrice(plan);
              const featured = plan.code === 'creditor-business';
              return (
                <ScrollReveal key={plan.code} delayMs={idx * 70}>
                  <div
                    className={clsx(
                      'hover-card h-full rounded-card bg-card-background surface-hairline p-6 flex flex-col justify-between gap-6',
                      featured
                        ? 'border-2 border-primary-blue ring-4 ring-primary-tint/60'
                        : 'border border-border'
                    )}
                  >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-h3 text-[19px] text-heading">{plan.name}</h3>
                      {featured && <StatusBadge tone="primary">Most Popular</StatusBadge>}
                    </div>

                    <div className="pb-4 border-b border-border tabular-nums">
                      <span className="font-display text-[34px] leading-[40px] text-heading">
                        {price.main}
                      </span>
                      <span className="font-caption text-caption text-body ml-1.5">
                        {price.suffix}
                      </span>
                    </div>

                    <ul className="space-y-2.5 text-[13px] leading-[19px] text-body">
                      {(plan.features || []).map((f) => (
                        <li key={f} className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-teal shrink-0 mt-0.5" strokeWidth={2} />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Button
                    variant={featured ? 'primary' : 'secondary'}
                    onClick={() =>
                      navigate(
                        plan.is_custom_pricing ? '/contact' : `/free-trial?plan=${plan.code}`
                      )
                    }
                  >
                    {plan.is_custom_pricing ? 'Talk to Enterprise Sales' : 'Start 14-day trial'}
                  </Button>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </section>

        <section className="space-y-5">
          <h2 className="font-h2 text-[22px] leading-[30px] text-heading">
            Marketplace Providers &amp; Debtor Access
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {ecosystemPlans.map((plan, idx) => {
              const price = formatPlanPrice(plan);
              return (
                <ScrollReveal key={plan.code} delayMs={idx * 70}>
                  <div className="hover-card hover-card-teal h-full rounded-card bg-card-background border border-border surface-hairline p-6 flex flex-col justify-between gap-6">
                  <div className="space-y-4">
                    <h3 className="font-h3 text-[19px] text-heading">{plan.name}</h3>
                    <div className="pb-4 border-b border-border tabular-nums">
                      <span className="font-display text-[32px] leading-[38px] text-heading">
                        {price.main}
                      </span>
                      <span className="font-caption text-caption text-body ml-1.5">
                        {price.suffix}
                      </span>
                    </div>
                    <ul className="space-y-2.5 text-[13px] leading-[19px] text-body">
                      {(plan.features || []).map((f) => (
                        <li key={f} className="flex items-start gap-2">
                          <Check
                            className="w-4 h-4 text-primary-blue shrink-0 mt-0.5"
                            strokeWidth={2}
                          />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Button
                    variant="secondary"
                    onClick={() =>
                      navigate(
                        Number(plan.monthly_price_usd) === 0
                          ? '/login'
                          : `/free-trial?plan=${plan.code}`
                      )
                    }
                  >
                    {Number(plan.monthly_price_usd) === 0
                      ? 'Open Debtor Portal'
                      : 'Register Practice'}
                  </Button>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};

/* ============================================================================
   5. DOCS, COMPANY & CONTACT (/resources, /about, /contact)
============================================================================ */
export const InfoResourcesPage: React.FC<{ page: 'resources' | 'about' | 'contact' }> = ({
  page,
}) => {
  const [submitted, setSubmitted] = useState(false);

  if (page === 'contact') {
    return (
      <div className="bg-main-background py-14">
        <div className="max-w-[1140px] mx-auto px-unit-4 lg:px-content-pad grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-5">
            <p className="font-caption text-[12px] font-semibold uppercase tracking-[0.12em] text-primary-blue">
              Enterprise &amp; Network Onboarding
            </p>
            <h1 className="font-display text-[32px] leading-[40px] text-heading">
              Speak with our financial operations team.
            </h1>
            <p className="font-body text-body text-body">
              Whether you are migrating an in-house AR desk, connecting NetSuite or SAP ledgers, or verifying agency credentials for marketplace placement, our team responds within one business day.
            </p>

            <div className="pt-4 border-t border-border space-y-3 text-[13px] text-body">
              <div>
                <p className="font-semibold text-heading">Enterprise Creditor Architecture</p>
                <p>enterprise@collectaerp.com</p>
              </div>
              <div>
                <p className="font-semibold text-heading">Agency &amp; Bar License Verification</p>
                <p>compliance@collectaerp.com</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-card-background border border-border rounded-card p-7">
            {submitted ? (
              <AlertBanner tone="success" title="Inquiry routed to onboarding desk">
                Thank you. An enterprise specialist will follow up within one business day.
              </AlertBanner>
            ) : (
              <form
                className="space-y-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  setSubmitted(true);
                }}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input label="Full name" required placeholder="Elena Vance" />
                  <Input label="Work email" type="email" required placeholder="elena@company.com" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input label="Company or practice" required placeholder="Apex Logistics LLC" />
                  <Select
                    label="Topic"
                    options={[
                      { value: 'enterprise', label: 'Enterprise Creditor Deployment' },
                      { value: 'agency', label: 'Collection Agency Onboarding' },
                      { value: 'legal', label: 'Legal Practice Verification' },
                      { value: 'api', label: 'ERP & REST API Integration' },
                    ]}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-label text-label text-heading">
                    Portfolio context or integration requirements
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Share approximate monthly invoice volume, jurisdictions, or ERP stack..."
                    className="w-full p-3 rounded border border-border bg-card-background font-body text-body text-heading focus:outline-none focus:border-primary-blue"
                  />
                </div>
                <Button type="submit" variant="primary">
                  Send message
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-main-background">
      <section className="bg-card-background border-b border-border py-14">
        <div className="max-w-[1360px] mx-auto px-unit-4 lg:px-content-pad max-w-3xl mx-0 space-y-3">
          <p className="font-caption text-[12px] font-semibold uppercase tracking-[0.12em] text-primary-blue">
            {page === 'about' ? 'Operating Principles' : 'Developer & Governance Reference'}
          </p>
          <h1 className="font-display text-[32px] lg:text-[40px] leading-[42px] lg:leading-[48px] text-heading max-w-3xl">
            {page === 'about'
              ? 'Software infrastructure for accountable, non-custodial debt recovery.'
              : 'Idempotent REST APIs, double-entry waterfalls, and compliance boundaries.'}
          </h1>
          <p className="font-body-large text-body-large text-body max-w-2xl">
            {page === 'about'
              ? 'Collecta ERP unifies corporate receivables management with a license-verified recovery marketplace while enforcing strict regulatory, privacy, and fund-custody boundaries.'
              : 'Connect external billing and ERP systems over /api/v1 on our dedicated API subdomain with Sanctum bearer tokens, idempotency keys, and tenant-scoped isolation.'}
          </p>
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-unit-4 lg:px-content-pad py-14 space-y-10">
        {page === 'resources' && (
          <div className="bg-primary-navy text-white rounded-card p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-2.5">
              <p className="text-[12px] font-semibold uppercase tracking-wider text-[#64BAB0]">
                API Subdomain • /api/v1
              </p>
              <h2 className="font-h2 text-[22px] leading-[30px] text-white">
                Idempotent financial writes out of the box.
              </h2>
              <p className="text-[13.5px] leading-[21px] text-white/75">
                Every receivable import, payment posting, plan creation, and settlement transition supports `Idempotency-Key` headers to guarantee exactly-once ledger execution.
              </p>
            </div>
            <div className="lg:col-span-7 bg-[#0B1929] border border-white/10 rounded p-4 overflow-x-auto font-mono text-[12.5px] leading-[20px] text-white/90 tabular-nums">
              <pre>{`POST https://api.collectaerp.com/api/v1/payments
Authorization: Bearer <scoped_tenant_token>
Idempotency-Key: pay_2026_inv9003_tranche02
Content-Type: application/json

{
  "debt_id": 3,
  "payment_mode": "online",
  "payment_method": "bank_transfer",
  "amount": 25000.00,
  "gateway_reference": "ACH-JPM-884120"
}`}</pre>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <ScrollReveal delayMs={0}>
            <div className="hover-card hover-card-teal h-full bg-card-background border border-border rounded-card surface-hairline p-6 space-y-2">
              <p className="font-caption text-[12px] font-semibold uppercase tracking-wider text-teal-text">
                Fund Custody Boundary
              </p>
              <h3 className="font-h4 font-bold text-h4 text-heading">Strictly Non-Custodial</h3>
              <p className="font-small text-small text-body">
                Debtor payments settle directly to the creditor’s bank or merchant gateway. Collecta ERP records, allocates, and reconciles verified transactions without holding client funds.
              </p>
            </div>
          </ScrollReveal>
          <ScrollReveal delayMs={90}>
            <div className="hover-card h-full bg-card-background border border-border rounded-card surface-hairline p-6 space-y-2">
              <p className="font-caption text-[12px] font-semibold uppercase tracking-wider text-primary-blue">
                Jurisdiction Governance
              </p>
              <h3 className="font-h4 font-bold text-h4 text-heading">Local Quiet Hours &amp; Holds</h3>
              <p className="font-small text-small text-body">
                Configure country-specific calling windows, daily contact limits, national ID formats, and mandatory pause-on-dispute protections per jurisdiction.
              </p>
            </div>
          </ScrollReveal>
          <ScrollReveal delayMs={180}>
            <div className="hover-card h-full bg-card-background border border-border rounded-card surface-hairline p-6 space-y-2">
              <p className="font-caption text-[12px] font-semibold uppercase tracking-wider text-heading">
                Human Legal Control
              </p>
              <h3 className="font-h4 font-bold text-h4 text-heading">Zero Autonomous Litigation</h3>
              <p className="font-small text-small text-body">
                Software flags accounts that cross aging thresholds, while human managers and licensed legal professionals make all enforceability and filing decisions.
              </p>
            </div>
          </ScrollReveal>
        </div>

        <Accordion
          items={[
            {
              id: 'fibuin',
              title: 'How does the optional FiBUIN Finance Connect referral boundary work?',
              content:
                'Collecta ERP never lends money or performs credit underwriting. Where enabled by a creditor and explicitly consented to by a debtor, Collecta ERP generates an HMAC-signed referral URL transmitting only the case reference, currency, and authorized payoff amount to FiBUIN Finance Connect. Initiating a referral never suspends or modifies the original obligation.',
            },
            {
              id: 'ai',
              title: 'Are core workflows dependent on paid third-party AI APIs?',
              content:
                'No. Aging calculations, dunning rules, payment waterfalls, duplicate detection, and marketplace filters run 100% deterministically. Any future AI-assisted drafting remains strictly opt-in.',
            },
            {
              id: 'privacy',
              title: 'When do external collection agencies see debtor contact information?',
              content:
                'Never in public directory or RFP listings. Agencies evaluate anonymized debt cohorts first; personally identifiable debtor data unlocks only on specifically assigned cases after signed contract execution.',
            },
          ]}
        />
      </div>
    </div>
  );
};
