import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Check,
  FileSpreadsheet,
  Gavel,
  Globe2,
  Lock,
  Mail,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  Accordion,
  AlertBanner,
  Button,
  Card,
  Input,
  Select,
  StatusBadge,
} from '../../design-system';
import { apiClient, type ApiEnvelope } from '../../services/apiClient';

const EIGHTEEN_MODULES = [
  { id: 'COL-01', name: 'Collections Dashboard', summary: 'Portfolio aging, recovery rates, active case cohorts, and collector KPIs.' },
  { id: 'COL-02', name: 'Creditor Management', summary: 'Corporate/individual verification, multi-branch hierarchy, settlement limits, and gateway routing.' },
  { id: 'COL-03', name: 'Debtor Management', summary: 'Cédula/RNC/Tax IDs, guarantors, co-debtors, duplicate merging, and contact preferences.' },
  { id: 'COL-04', name: 'Accounts Receivable', summary: 'CSV/Excel imports, ERP sync, and separate Principal, Interest, Penalty, and Fee buckets.' },
  { id: 'COL-05', name: 'Debt Portfolio Management', summary: '6-bucket aging (Current to 180+ days) and multi-dimensional segmentation.' },
  { id: 'COL-06', name: 'Collection Case Management', summary: 'End-to-end case lifecycle with independent collection status and dispute status.' },
  { id: 'COL-07', name: 'Collection Automation', summary: 'Configurable -5 to +90 day rules, quiet hours, frequency caps, and auto-pause on dispute/payment.' },
  { id: 'COL-08', name: 'Internal Collector Management', summary: 'Daily queues, call notes, supervisor approvals, targets, QA, and internal incentives.' },
  { id: 'COL-09', name: 'Collections Marketplace', summary: 'Verified agencies & specialists, anonymized case summaries, direct hire, and RFP bidding.' },
  { id: 'COL-10', name: 'Legal Services Marketplace', summary: 'Licensed attorneys & mediators, fee quotes, court calendars, and privileged document vaults.' },
  { id: 'COL-11', name: 'Payment Plans & Settlements', summary: 'Weekly/biweekly/monthly installments, settlement discounts, promises-to-pay, and electronic acceptance.' },
  { id: 'COL-12', name: 'Payment Processing', summary: 'Direct-to-creditor online links/cards/webhooks and offline proof uploads with supervisor verification.' },
  { id: 'COL-13', name: 'Accounting & Reconciliation', summary: 'Double-entry journal lines, allocation waterfall, write-offs, FX differences, and GL reconciliation.' },
  { id: 'COL-14', name: 'Commissions & Billing', summary: 'SaaS subscriptions, permitted recovery success-fee splits, and platform invoicing.' },
  { id: 'COL-15', name: 'Communication Center', summary: 'Multilingual Email, SMS, WhatsApp Business, and secure portal messaging logs.' },
  { id: 'COL-16', name: 'Reporting & Analytics', summary: 'Cohort recovery, PTP fulfillment, cost of collection, and PDF/Excel/CSV exports.' },
  { id: 'COL-17', name: 'Compliance & Security', summary: 'Jurisdiction rules (DR, US, EU GDPR, LATAM), MFA, RBAC, consents, and immutable audit trails.' },
  { id: 'COL-18', name: 'Integration & API', summary: 'Versioned /api/v1 REST endpoints, signed webhooks, ERP connectors, and optional FiBUIN link.' },
];

const FALLBACK_PLANS = [
  { code: 'creditor-starter', name: 'Starter', target_audience: 'creditor', monthly_price_usd: 29, is_custom_pricing: false, features: ['Up to 3 users & 250 cases', 'Receivable aging & imports', 'Automated email reminders', 'Marketplace direct hiring'] },
  { code: 'creditor-professional', name: 'Professional', target_audience: 'creditor', monthly_price_usd: 79, is_custom_pricing: false, features: ['Up to 10 users & 2,000 cases', 'Multi-currency & separate balances', 'Email, SMS & WhatsApp workflows', 'Double-entry GL reconciliation'] },
  { code: 'creditor-business', name: 'Business', target_audience: 'creditor', monthly_price_usd: 149, is_custom_pricing: false, features: ['Up to 30 users & 10,000 cases', 'Multi-branch & portfolio rules', 'Supervisor approvals & SLA queues', 'PDF, Excel & CSV analytics'] },
  { code: 'creditor-enterprise', name: 'Enterprise', target_audience: 'creditor', monthly_price_usd: null, is_custom_pricing: true, features: ['Unlimited users & portfolios', 'Custom domain & ERP connectors', 'Scoped REST API & signed webhooks', 'Dedicated compliance governance'] },
  { code: 'collector-independent', name: 'Independent Collector', target_audience: 'independent_collector', monthly_price_usd: 19, is_custom_pricing: false, features: ['Verified specialist profile', 'Anonymized case previews', 'Promise-to-pay workspace', 'Commission statements'] },
  { code: 'marketplace-agency', name: 'Collection Agency', target_audience: 'agency', monthly_price_usd: 99, is_custom_pricing: false, features: ['Up to 25 external collectors', 'Direct hire & RFP proposals', 'Contract & SLA tracking', 'Automated commission splits'] },
  { code: 'marketplace-legal', name: 'Legal Professional', target_audience: 'legal_professional', monthly_price_usd: 29, is_custom_pricing: false, features: ['Attorney & mediator directory', 'Fee quotes & court hearings', 'Privileged legal document vault', 'Settlement & judgment logs'] },
  { code: 'debtor-basic', name: 'Debtor Self-Service', target_audience: 'debtor', monthly_price_usd: 0, is_custom_pricing: false, features: ['Free obligation overview', 'Request voluntary payment plans', 'Pay online or upload proof', 'Optional FiBUIN financing link'] },
];

export const FeaturesPage: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div className="max-w-[1440px] mx-auto px-unit-4 lg:px-content-pad pt-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-unit-4">
        <div>
          <StatusBadge tone="primary">Specification Baseline • 18 Functional Modules</StatusBadge>
          <h1 className="font-display text-display-mobile lg:text-h1 text-heading mt-unit-2">
            Complete Collections & Recovery Platform Architecture
          </h1>
        </div>
        <Button variant="primary" onClick={() => navigate('/free-trial')}>
          Start 14-Day Trial
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-grid-gap">
        {EIGHTEEN_MODULES.map((m) => (
          <Card key={m.id} className="space-y-unit-2">
            <div className="flex items-center justify-between">
              <StatusBadge tone="teal">{m.id}</StatusBadge>
              <span className="font-caption text-caption text-body">v3.0 Core</span>
            </div>
            <h3 className="font-h4 text-h4 text-heading">{m.name}</h3>
            <p className="font-small text-small text-body">{m.summary}</p>
          </Card>
        ))}
      </div>
    </div>
  );
};

export const AudienceSolutionPage: React.FC<{
  audience: 'all' | 'creditors' | 'debtors' | 'agencies' | 'legal';
}> = ({ audience }) => {
  const navigate = useNavigate();

  const configs = {
    all: {
      badge: 'Unified SaaS Ecosystem',
      title: 'Role-Specific Solutions Across the Entire Debt Recovery Lifecycle',
      subtitle: 'Banks, telecoms, schools, property managers, retailers, recovery agencies, attorneys, and debtors collaborate in tenant-isolated workspaces.',
      portal: '/free-trial',
    },
    creditors: {
      badge: 'Portal Prefix: /admin & /collector',
      title: 'For Corporate & Institutional Creditors',
      subtitle: 'Automate pre-due and past-due reminders, empower internal collection teams, outsource aged portfolios to verified agencies, and reconcile every payment to your general ledger.',
      portal: '/free-trial?type=creditor',
    },
    debtors: {
      badge: 'Portal Prefix: /debtor • 100% Free',
      title: 'For Individual & Corporate Debtors',
      subtitle: 'A respectful, non-coercive self-service back-office to verify balances, download statements, request installment plans, upload payment receipts, or submit disputes.',
      portal: '/free-trial?type=debtor_portal',
    },
    agencies: {
      badge: 'Portal Prefix: /agency',
      title: 'For Collection Agencies & Independent Specialists',
      subtitle: 'Win qualified commercial and consumer recovery mandates. Evaluate anonymized case summaries before signing contracts, manage collector staff, and track verified commissions.',
      portal: '/free-trial?type=agency',
    },
    legal: {
      badge: 'Portal Prefix: /legal',
      title: 'For Attorneys, Mediators & Restructuring Specialists',
      subtitle: 'Receive structured legal referrals with full evidentiary history, submit legal fee quotations, track court filings and hearings, and maintain privileged attorney-client confidentiality.',
      portal: '/free-trial?type=legal_practice',
    },
  }[audience];

  return (
    <div className="max-w-[1440px] mx-auto px-unit-4 lg:px-content-pad pt-10 space-y-8">
      <Card className="space-y-unit-4">
        <StatusBadge tone="primary">{configs.badge}</StatusBadge>
        <h1 className="font-display text-display-mobile text-heading">{configs.title}</h1>
        <p className="font-body-large text-body-large text-body max-w-3xl">{configs.subtitle}</p>
        <div className="flex flex-wrap gap-unit-3">
          <Button
            variant="primary"
            rightIcon={<ArrowRight className="w-4 h-4" strokeWidth={1.75} />}
            onClick={() => navigate(configs.portal)}
          >
            Get Started Now
          </Button>
          <Button variant="secondary" onClick={() => navigate('/login')}>
            Sign In to Demo Workspace
          </Button>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-grid-gap">
        <Card className="space-y-unit-2">
          <Building2 className="w-5 h-5 text-primary-blue" strokeWidth={1.75} />
          <h3 className="font-h4 text-h4 text-heading">Multi-Currency & Aging</h3>
          <p className="font-small text-small text-body">
            Separate principal, interest, penalties, and authorized fees across USD, DOP (RD$), EUR, MXN, and more.
          </p>
        </Card>
        <Card className="space-y-unit-2">
          <Users className="w-5 h-5 text-teal" strokeWidth={1.75} />
          <h3 className="font-h4 text-h4 text-heading">Anonymized Referrals</h3>
          <p className="font-small text-small text-body">
            Debtor PII remains masked in marketplace listings until contractual authorization and lawful basis are established.
          </p>
        </Card>
        <Card className="space-y-unit-2">
          <Gavel className="w-5 h-5 text-primary-blue" strokeWidth={1.75} />
          <h3 className="font-h4 text-h4 text-heading">Human Legal Governance</h3>
          <p className="font-small text-small text-body">
            Software never makes automated legal enforceability judgments or initiates litigation autonomously.
          </p>
        </Card>
        <Card className="space-y-unit-2">
          <Lock className="w-5 h-5 text-teal" strokeWidth={1.75} />
          <h3 className="font-h4 text-h4 text-heading">Audit & Idempotency</h3>
          <p className="font-small text-small text-body">
            Every payment, settlement, and permission change writes an immutable audit record with idempotency protection.
          </p>
        </Card>
      </div>
    </div>
  );
};

export const MarketplacePreviewPage: React.FC<{ kind: 'collections' | 'legal' }> = ({ kind }) => {
  const navigate = useNavigate();
  const providers =
    kind === 'collections'
      ? [
          { name: 'Meridian Recovery Partners', category: 'Licensed Collection Agency', territory: 'United States • Commercial & B2B', fee: '12%–18% Success Fee', recoveryRate: '71%', languages: 'EN, ES' },
          { name: 'Caribe Cobranzas Integrales SRL', category: 'Collection Agency', territory: 'Dominican Republic • Telecom & Retail', fee: '15% Success Fee', recoveryRate: '68%', languages: 'ES, EN' },
          { name: 'EuroCredit Mediation Group', category: 'Negotiation Specialist', territory: 'Spain / EU • GDPR Certified', fee: '10%–14% Success Fee', recoveryRate: '74%', languages: 'ES, EN, FR' },
        ]
      : [
          { name: 'Castillo & Associates Law', category: 'Commercial Recovery Attorneys', territory: 'Dominican Republic • Santo Domingo', fee: 'Quoted Fee + Permitted %', recoveryRate: 'Mediation & Commercial', languages: 'ES, EN' },
          { name: 'Vanguard Restructuring LLP', category: 'Insolvency & Mediation Counsel', territory: 'United States • NY / FL / TX', fee: 'Retainer / Flat Schedule', recoveryRate: 'Commercial Arbitration', languages: 'EN' },
          { name: 'Iberia Legal Resolution SLP', category: 'Debt Disputes & Mediation', territory: 'European Union • Madrid', fee: 'Transparent Stage Quoting', recoveryRate: 'Pre-Litigation Settlement', languages: 'ES, EN, PT' },
        ];

  return (
    <div className="max-w-[1440px] mx-auto px-unit-4 lg:px-content-pad pt-10 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-unit-4">
        <div>
          <StatusBadge tone="teal" dot>
            {kind === 'collections' ? 'COL-09 • Verified Recovery Providers' : 'COL-10 • Licensed Legal & Mediation Directory'}
          </StatusBadge>
          <h1 className="font-h1 text-h1 text-heading mt-unit-2">
            {kind === 'collections'
              ? 'Collections Marketplace Directory'
              : 'Legal Services & Mediation Marketplace'}
          </h1>
          <p className="font-body text-body text-body mt-1 max-w-2xl">
            Compare verified credentials, territories, languages, capacity, and fee structures. Debtor PII is never exposed publicly and unlocks only after signed contractual engagement.
          </p>
        </div>
        <div className="flex gap-unit-2">
          <Button variant="secondary" onClick={() => navigate('/free-trial?type=agency')}>
            Register as Provider
          </Button>
          <Button variant="primary" onClick={() => navigate('/login')}>
            Sign In to Hire
          </Button>
        </div>
      </div>

      <AlertBanner tone="info" title="Privacy & Regulatory Verification Gate">
        All marketplace providers undergo business identity and jurisdiction license verification before directory activation.
      </AlertBanner>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-grid-gap">
        {providers.map((p) => (
          <Card key={p.name} className="flex flex-col justify-between gap-unit-4">
            <div className="space-y-unit-2">
              <div className="flex items-center justify-between">
                <StatusBadge tone="success" dot>
                  License Verified
                </StatusBadge>
                <span className="font-caption text-caption text-body tabular-nums">{p.languages}</span>
              </div>
              <h3 className="font-h3 text-h3 text-heading">{p.name}</h3>
              <p className="font-label text-label text-primary-blue">{p.category}</p>
              <p className="font-small text-small text-body">{p.territory}</p>
            </div>
            <div className="pt-unit-3 border-t border-border space-y-unit-2 font-small text-small tabular-nums">
              <div className="flex justify-between">
                <span className="text-body">Pricing Model</span>
                <span className="font-semibold text-heading">{p.fee}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-body">Focus / Track Record</span>
                <span className="font-semibold text-teal-text">{p.recoveryRate}</span>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export const PricingPage: React.FC = () => {
  const navigate = useNavigate();
  const [plans, setPlans] = useState(FALLBACK_PLANS);

  useEffect(() => {
    apiClient
      .get<ApiEnvelope<{ plans: typeof FALLBACK_PLANS }>>('/public/bootstrap')
      .then((res) => {
        if (res.data.data.plans?.length) {
          setPlans(res.data.data.plans);
        }
      })
      .catch(() => {
        // Keep exact v3.0 specification fallback plans if API is unreachable
      });
  }, []);

  const creditorPlans = plans.filter((p) => p.target_audience === 'creditor');
  const ecosystemPlans = plans.filter((p) => p.target_audience !== 'creditor');

  return (
    <div className="max-w-[1440px] mx-auto px-unit-4 lg:px-content-pad pt-10 space-y-10">
      <div className="max-w-2xl space-y-unit-2">
        <StatusBadge tone="primary">Section 13 • Transparent SaaS & Marketplace Pricing</StatusBadge>
        <h1 className="font-display text-display-mobile text-heading">
          Predictable Subscriptions & Permitted Success Fees
        </h1>
        <p className="font-body text-body text-body">
          Core collections operate 100% without paid AI dependencies. Debtors always access their self-service resolution portal for free.
        </p>
      </div>

      <div className="space-y-unit-3">
        <h2 className="font-h2 text-h2 text-heading">Creditor SaaS Plans</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-grid-gap">
          {creditorPlans.map((plan) => (
            <Card
              key={plan.code}
              selected={plan.code === 'creditor-professional'}
              className="flex flex-col justify-between gap-unit-4"
            >
              <div className="space-y-unit-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-h3 text-h3 text-heading">{plan.name}</h3>
                  {plan.code === 'creditor-professional' && (
                    <StatusBadge tone="primary">Recommended</StatusBadge>
                  )}
                </div>
                <div className="tabular-nums">
                  {plan.is_custom_pricing ? (
                    <span className="font-h1 text-h1 text-heading">Custom</span>
                  ) : (
                    <>
                      <span className="font-h1 text-h1 text-heading">${plan.monthly_price_usd}</span>
                      <span className="font-small text-small text-body"> / month</span>
                    </>
                  )}
                </div>
                <ul className="space-y-2 pt-unit-2 border-t border-border font-small text-small text-body">
                  {(plan.features || []).map((f) => (
                    <li key={f} className="flex items-start gap-unit-2">
                      <Check className="w-4 h-4 text-teal shrink-0 mt-0.5" strokeWidth={1.75} />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Button
                variant={plan.code === 'creditor-professional' ? 'primary' : 'secondary'}
                onClick={() => navigate(`/free-trial?plan=${plan.code}`)}
              >
                {plan.is_custom_pricing ? 'Contact Enterprise' : 'Start Free Trial'}
              </Button>
            </Card>
          ))}
        </div>
      </div>

      <div className="space-y-unit-3">
        <h2 className="font-h2 text-h2 text-heading">Marketplace Providers & Debtor Self-Service</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-grid-gap">
          {ecosystemPlans.map((plan) => (
            <Card key={plan.code} className="flex flex-col justify-between gap-unit-4">
              <div className="space-y-unit-3">
                <h3 className="font-h3 text-h3 text-heading">{plan.name}</h3>
                <div className="tabular-nums">
                  {Number(plan.monthly_price_usd) === 0 ? (
                    <span className="font-h1 text-h1 text-teal">Free</span>
                  ) : (
                    <>
                      <span className="font-h1 text-h1 text-heading">${plan.monthly_price_usd}</span>
                      <span className="font-small text-small text-body"> / month</span>
                    </>
                  )}
                </div>
                <ul className="space-y-2 pt-unit-2 border-t border-border font-small text-small text-body">
                  {(plan.features || []).map((f) => (
                    <li key={f} className="flex items-start gap-unit-2">
                      <Check className="w-4 h-4 text-primary-blue shrink-0 mt-0.5" strokeWidth={1.75} />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Button
                variant="outline"
                onClick={() => navigate(`/free-trial?plan=${plan.code}`)}
              >
                Activate Workspace
              </Button>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export const InfoResourcesPage: React.FC<{ page: 'resources' | 'about' | 'contact' }> = ({ page }) => {
  const [submitted, setSubmitted] = useState(false);

  if (page === 'contact') {
    return (
      <div className="max-w-3xl mx-auto px-unit-4 lg:px-content-pad pt-10 space-y-6">
        <StatusBadge tone="primary">Enterprise & Compliance Inquiries</StatusBadge>
        <h1 className="font-h1 text-h1 text-heading">Contact Collecta ERP</h1>
        {submitted ? (
          <AlertBanner tone="success" title="Inquiry Received">
            Thank you. Our enterprise onboarding and compliance team will respond within 1 business day.
          </AlertBanner>
        ) : (
          <Card>
            <form
              className="space-y-unit-4"
              onSubmit={(e) => {
                e.preventDefault();
                setSubmitted(true);
              }}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-unit-3">
                <Input label="Full Name" required placeholder="Elena Vance" />
                <Input label="Work Email" type="email" required placeholder="elena@company.com" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-unit-3">
                <Input label="Organization" required placeholder="Apex Logistics LLC" />
                <Select
                  label="Inquiry Type"
                  options={[
                    { value: 'enterprise', label: 'Enterprise Creditor SaaS' },
                    { value: 'agency', label: 'Collection Agency Verification' },
                    { value: 'legal', label: 'Legal Marketplace Onboarding' },
                    { value: 'compliance', label: 'Jurisdiction & Regulatory Review' },
                  ]}
                />
              </div>
              <Button type="submit" variant="primary" leftIcon={<Mail className="w-4 h-4" strokeWidth={1.75} />}>
                Submit Inquiry
              </Button>
            </form>
          </Card>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-unit-4 lg:px-content-pad pt-10 space-y-8">
      <div className="max-w-3xl space-y-unit-2">
        <StatusBadge tone="teal">
          {page === 'about' ? 'Strategic Positioning • v3.0' : 'Technical & Compliance Documentation'}
        </StatusBadge>
        <h1 className="font-h1 text-h1 text-heading">
          {page === 'about'
            ? 'Built for Ethical, Transparent & Accountable Debt Recovery'
            : 'REST API, Multi-Country Compliance & Accounting Reference'}
        </h1>
        <p className="font-body text-body text-body">
          Collecta ERP operates four complementary business units: Collections Management SaaS, Collections Marketplace, Legal Services Marketplace, and Enterprise Accounting & Payment Connectivity.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-grid-gap">
        <Card className="space-y-unit-2">
          <ShieldCheck className="w-5 h-5 text-teal" strokeWidth={1.75} />
          <h3 className="font-h4 text-h4 text-heading">Non-Custodial Principle</h3>
          <p className="font-small text-small text-body">
            Collecta ERP records verified creditor payments from online gateways and offline proofs without holding third-party funds.
          </p>
        </Card>
        <Card className="space-y-unit-2">
          <Globe2 className="w-5 h-5 text-primary-blue" strokeWidth={1.75} />
          <h3 className="font-h4 text-h4 text-heading">Jurisdiction-Configured Rules</h3>
          <p className="font-small text-small text-body">
            Configurable quiet hours, contact limits, pause-on-dispute rules, and national ID validation for Dominican Republic, US, EU, and LATAM.
          </p>
        </Card>
        <Card className="space-y-unit-2">
          <FileSpreadsheet className="w-5 h-5 text-teal" strokeWidth={1.75} />
          <h3 className="font-h4 text-h4 text-heading">REST API (/api/v1)</h3>
          <p className="font-small text-small text-body">
            Idempotent financial endpoints, HMAC-signed webhooks, and external ERP connectors on a dedicated API subdomain.
          </p>
        </Card>
      </div>

      <Accordion
        items={[
          {
            id: 'fibuin',
            title: 'How does the optional FiBUIN Finance Connect boundary work?',
            content:
              'FiBUIN exclusively handles external financing relationships. When enabled and voluntarily clicked by a user with explicit consent, Collecta ERP passes only a minimal case reference, currency, and authorized payoff amount. Referral never suspends the original debt.',
          },
          {
            id: 'ai',
            title: 'Does Collecta ERP require paid AI services to operate?',
            content:
              'No. All core prioritization, templates, matching filters, and validations run deterministically without paid AI. Optional AI features require explicit customer cost authorization and can never make binding or legal enforceability decisions.',
          },
          {
            id: 'privacy',
            title: 'How is debtor privacy protected in the Collections Marketplace?',
            content:
              'Marketplace agencies initially view anonymized case summaries (balance, aging, territory, debt category). Personally identifiable debtor data unlocks strictly after creditor authorization, signed contract acceptance, and established legal basis.',
          },
        ]}
      />
    </div>
  );
};
