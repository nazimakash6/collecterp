import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Building2,
  Check,
  Database,
  Eye,
  EyeOff,
  FileCheck2,
  Gavel,
  Headphones,
  Landmark,
  Lock,
  PauseCircle,
  ShieldCheck,
  Users,
  Workflow,
} from 'lucide-react';
import {
  AnimatedCounter,
  Button,
  HeroVectorCanvas,
  ScrollReveal,
  StatusBadge,
} from '../../components';
import { useLocaleStore } from '../../i18n/useLocaleStore';

type HeroScenarioId = 'dunning' | 'collector' | 'rfp' | 'treasury';
type RoleKey = 'creditor' | 'collector' | 'agency' | 'legal' | 'debtor' | 'auditor';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useLocaleStore();

  // 1. Kinetic Hero Interactive State (Cursor Field + 3D Multi-Plane Tilt + Live Scenarios)
  const heroSectionRef = useRef<HTMLElement>(null);
  const [heroPointer, setHeroPointer] = useState<{ x: number | null; y: number | null }>({
    x: null,
    y: null,
  });
  const [stageTilt, setStageTilt] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [activeScenario, setActiveScenario] = useState<HeroScenarioId>('dunning');
  const [autoPlayPaused, setAutoPlayPaused] = useState(false);
  const [heroDisputeHold, setHeroDisputeHold] = useState(false);

  // 2. Interactive Bento States
  const [samplePayment, setSamplePayment] = useState<10000 | 25000 | 45000>(25000);
  const [selectedJurisdiction, setSelectedJurisdiction] = useState<'US' | 'DO' | 'EU'>('US');
  const [disputeSimulated, setDisputeSimulated] = useState(false);
  const [approvalDecision, setApprovalDecision] = useState<'pending' | 'approved' | 'declined'>(
    'pending'
  );
  const [contractSigned, setContractSigned] = useState(false);

  // 3. Interactive Navy Role Showcase State
  const [activeRole, setActiveRole] = useState<RoleKey>('creditor');

  // 4. Custom Segmented Economics Simulator State
  const [placedVolume, setPlacedVolume] = useState(500000);
  const [recoveryRate, setRecoveryRate] = useState(68);
  const [contingencyFee, setContingencyFee] = useState(15);

  // Gentle auto-progression through the 4 hero scenarios until the user interacts
  useEffect(() => {
    if (autoPlayPaused) return;
    const order: HeroScenarioId[] = ['dunning', 'collector', 'rfp', 'treasury'];
    const timer = window.setInterval(() => {
      setActiveScenario((prev) => {
        const idx = order.indexOf(prev);
        return order[(idx + 1) % order.length];
      });
    }, 4600);
    return () => window.clearInterval(timer);
  }, [autoPlayPaused]);

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = heroSectionRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const localX = e.clientX - rect.left;
    const localY = e.clientY - rect.top;
    setHeroPointer({ x: localX, y: localY });

    // Normalized -1..1 coordinates for multi-plane spatial depth
    const normX = (localX / Math.max(1, rect.width) - 0.5) * 2;
    const normY = (localY / Math.max(1, rect.height) - 0.5) * 2;
    setStageTilt({ x: normX, y: normY });
  };

  const handleHeroMouseLeave = () => {
    setHeroPointer({ x: null, y: null });
    setStageTilt({ x: 0, y: 0 });
  };

  const heroScenarios: Record<
    HeroScenarioId,
    {
      code: string;
      shortLabel: string;
      tag: string;
      headline: string;
      kpiValue: string;
      kpiTone: 'primary' | 'teal' | 'success' | 'info';
      complianceNote: string;
      pipeline: Array<{ step: string; title: string; meta: string; status: string }>;
      glSummary: string;
    }
  > = {
    dunning: {
      code: '01',
      shortLabel: t('Smart Dunning', 'Cobranza Automática'),
      tag: '-5d → +90d Cadence',
      headline: 'Jurisdiction-aware reminders with one-click debtor checkout',
      kpiValue: '-15.6d DSO',
      kpiTone: 'primary',
      complianceNote: 'CFPB Reg F • Ley 172-13 • GDPR Quiet Hours',
      pipeline: [
        {
          step: '-5d',
          title: 'Pre-Maturity Courtesy Notice',
          meta: 'Bilingual EN/ES statement + instant payment link',
          status: 'Dispatched',
        },
        {
          step: '+15d',
          title: 'Quiet-Hour & Frequency Check',
          meta: '08:00–21:00 local window verified before send',
          status: 'Verified',
        },
        {
          step: '+45d',
          title: 'Voluntary Installment Offer',
          meta: 'Self-service schedule without agent friction',
          status: 'Active',
        },
      ],
      glSummary: 'Auto-reconciled Invoice #INV-2026-904 • $18,400.00 USD',
    },
    collector: {
      code: '02',
      shortLabel: t('Collector Desk', 'Mesa de Cobro'),
      tag: '10% Authority Guardrail',
      headline: 'High-velocity recovery queues with hard discount caps',
      kpiValue: '3.2× Velocity',
      kpiTone: 'teal',
      complianceNote: 'Pre-Authorized ≤10% • >10% VP Finance Gate',
      pipeline: [
        {
          step: 'Q-01',
          title: 'Prioritized Commercial Call Queue',
          meta: 'Sorted by past-due exposure & broken PTP alerts',
          status: 'In Queue',
        },
        {
          step: '≤10%',
          title: 'Instant Collector Settlement',
          meta: 'Sofia Morales issues 8% early-payoff schedule',
          status: 'Auto-Issued',
        },
        {
          step: '>10%',
          title: 'Supervisor Margin Lock',
          meta: '15% remission routed to VP Finance approval',
          status: 'Protected',
        },
      ],
      glSummary: 'Plan #PLN-2026-014 • 4× $6,250.00 USD Scheduled',
    },
    rfp: {
      code: '03',
      shortLabel: t('Agency RFP Shield', 'Subasta Anonimizada'),
      tag: 'Zero PII Pre-Contract',
      headline: 'Anonymized portfolio bidding across bonded agencies',
      kpiValue: '0% PII Leak',
      kpiTone: 'info',
      complianceNote: 'License & Surety Bond Verified Before Bidding',
      pipeline: [
        {
          step: 'MASK',
          title: 'Cohort Anonymization Vault',
          meta: 'Debtor names & EINs redacted during RFP evaluation',
          status: 'Encrypted',
        },
        {
          step: 'BIDS',
          title: 'Competitive Contingency Quotes',
          meta: '3 licensed agencies bid 12%–15% contingency SLAs',
          status: '3 Bids Live',
        },
        {
          step: 'SIGN',
          title: 'Post-Contract Dossier Unlock',
          meta: 'PII & invoices release strictly upon mandate execution',
          status: 'Controlled',
        },
      ],
      glSummary: 'Mandate #MND-882 • Meridian Recovery (14% SLA)',
    },
    treasury: {
      code: '04',
      shortLabel: t('Direct GL Cash', 'Liquidación Directa'),
      tag: 'Dr = Cr Treasury',
      headline: '100% direct-to-creditor bank clearing & 4-bucket GL split',
      kpiValue: '$0 Custody',
      kpiTone: 'success',
      complianceNote: 'Non-Custodial • Balanced Double-Entry Ledger',
      pipeline: [
        {
          step: 'WIRE',
          title: 'Direct Creditor Bank Settlement',
          meta: 'Card, ACH & wire clear straight to JPMorgan ****8841',
          status: 'Cleared',
        },
        {
          step: 'SPLIT',
          title: '4-Bucket Priority Waterfall',
          meta: '1. Fees → 2. Penalties → 3. Interest → 4. Principal',
          status: 'Allocated',
        },
        {
          step: 'POST',
          title: 'Balanced Journal Entry',
          meta: 'Dr 1010 Bank $25,000 = Cr 4130/4120/4110/1200',
          status: 'Dr = Cr',
        },
      ],
      glSummary: 'Journal #JE-2026-00001 • Trial Balance Verified',
    },
  };

  const currentHero = heroScenarios[activeScenario];

  // Deterministic Waterfall Math for Bento 1
  const feeBucket = 1000;
  const penaltyBucket = 2500;
  const interestBucket = 4500;
  const principalBucket = 37000;

  let rem = samplePayment;
  const allocFee = Math.min(rem, feeBucket);
  rem -= allocFee;
  const allocPen = Math.min(rem, penaltyBucket);
  rem -= allocPen;
  const allocInt = Math.min(rem, interestBucket);
  rem -= allocInt;
  const allocPrin = Math.min(rem, principalBucket);

  // Economics Math
  const grossRecovered = Math.round((placedVolume * recoveryRate) / 100);
  const totalFee = Math.round((grossRecovered * contingencyFee) / 100);
  const platformShare = Math.round(totalFee * 0.2);
  const agencyNet = totalFee - platformShare;
  const creditorNet = grossRecovered - totalFee;
  const creditorPct = grossRecovered > 0 ? Math.round((creditorNet / grossRecovered) * 100) : 85;
  const agencyPct = grossRecovered > 0 ? Math.round((agencyNet / grossRecovered) * 100) : 12;
  const platformPct = Math.max(0, 100 - creditorPct - agencyPct);

  const fmt0 = (n: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(n);

  const fmt2 = (n: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(n);

  const jurisdictionRules = {
    US: {
      framework: 'CFPB Regulation F (FDCPA)',
      window: '08:00 – 21:00 Local Time',
      cap: '7 call attempts / 7 days',
    },
    DO: {
      framework: 'Ley 172-13 & ProConsumidor',
      window: '08:00 – 19:00 AST (No Sunday)',
      cap: 'Max 2 notices/day • 5/week',
    },
    EU: {
      framework: 'EU GDPR & LOPDGDD',
      window: '09:00 – 20:00 CET',
      cap: 'Max 2 notices/day • 4/week',
    },
  }[selectedJurisdiction];

  const roleDetails: Record<
    RoleKey,
    {
      label: string;
      title: string;
      summary: string;
      demoEmail: string;
      highlights: string[];
      solutionUrl: string;
    }
  > = {
    creditor: {
      label: 'Creditor & Finance',
      title: 'AR Command, Policy Thresholds & Treasury Reconciliation',
      summary:
        'Import commercial invoices, govern automated dunning cadences, approve above-threshold settlement remissions, outsource aged cohorts, and reconcile bank statements to your general ledger.',
      demoEmail: 'admin@apexcreditor.com',
      highlights: [
        '6-cohort aging & 4-bucket receivable ledger (Principal, Interest, Penalties, Fees)',
        'Two-step verification queue for uploaded wire & bank deposit slips',
        'Balanced double-entry postings across GL 1010, 1200, 4110–4130, and 5210',
      ],
      solutionUrl: '/for-creditors',
    },
    collector: {
      label: 'Internal Collector',
      title: 'High-Velocity Recovery Workbench with Hard Discount Guardrails',
      summary:
        'Work prioritized daily call queues, log contact outcomes, track promises-to-pay, and structure immediate installment schedules within pre-authorized negotiation limits.',
      demoEmail: 'collector@apexcreditor.com',
      highlights: [
        'Instant plan & settlement issuance up to configured collector discount cap (10%)',
        'Automatic escalation to VP Finance when proposed remission exceeds authority',
        'Live MTD recovery attainment & accrued internal commission tracking',
      ],
      solutionUrl: '/for-creditors',
    },
    agency: {
      label: 'Collection Agency',
      title: 'License-Verified Mandate Bidding & External Staff Queues',
      summary:
        'Evaluate anonymized portfolio placements before contracting, distribute assigned cases across licensed staff collectors, and eliminate month-end contingency fee disputes.',
      demoEmail: 'agency@meridianrecovery.com',
      highlights: [
        'Zero PII exposure during RFP review; debtor details unlock strictly post-contract',
        'Direct-to-creditor fund settlement preserves clean regulatory separation',
        'Deterministic contingency fee statements calculated on verified recoveries',
      ],
      solutionUrl: '/for-agencies',
    },
    legal: {
      label: 'Legal & Mediation',
      title: 'Human-Authorized Commercial Referrals & Privileged Vaults',
      summary:
        'Receive complete chronological dossiers with contracts, invoices, and notice histories after human review — quote stage fees, log court dates, and protect attorney work product.',
      demoEmail: 'legal@castillolaw.com',
      highlights: [
        'Software never triggers litigation autonomously; human authorization is mandatory',
        'Structured stage fee quotations, mediation milestones, and hearing calendars',
        'Segregated privileged document vault with immutable access logs',
      ],
      solutionUrl: '/for-legal',
    },
    debtor: {
      label: 'Debtor Portal (Free)',
      title: 'Respectful Multi-Creditor Statement & Resolution Workspace',
      summary:
        'Inspect transparent itemized balances across multiple creditors and currencies, pay directly online, upload wire proofs, accept early-payoff discounts, or file a formal dispute.',
      demoEmail: 'debtor@clientdemo.com',
      highlights: [
        '100% free access for corporate AP teams and individual account holders',
        'Filing a documented dispute pauses automated outreach immediately during review',
        'Optional explicit-consent payoff referral to independent FiBUIN Finance Connect',
      ],
      solutionUrl: '/for-debtors',
    },
    auditor: {
      label: 'Compliance Auditor',
      title: 'Read-Only Immutable Audit Trail & Regulatory Examination Desk',
      summary:
        'Verify every balance adjustment, permission change, consent grant, dispute hold, and quiet-hour rule execution across an append-only cryptographic audit ledger.',
      demoEmail: 'auditor@apexcreditor.com',
      highlights: [
        'Tamper-evident event trail capturing actor, IP, before/after state, and timestamp',
        'Lawful-basis & communication channel consent registry per debtor',
        'Jurisdiction quiet-hour and frequency-cap compliance verification',
      ],
      solutionUrl: '/resources',
    },
  };

  return (
    <div className="bg-main-background">
      {/* =====================================================================
          SECTION 1: KINETIC VECTOR FIELD & MULTI-PLANE SPATIAL TREASURY HERO
      ====================================================================== */}
      <section
        ref={heroSectionRef}
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={handleHeroMouseLeave}
        className="relative bg-card-background border-b border-border overflow-hidden"
      >
        {/* Interactive 60fps Mouse-Reactive Micro-Vector Field Canvas */}
        <HeroVectorCanvas
          pointerX={heroPointer.x}
          pointerY={heroPointer.y}
          className="absolute inset-0 w-full h-full hero-canvas-mask"
        />

        {/* Precision Architectural Registration Crosshairs (Top & Bottom Guides) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 max-w-[1360px] mx-auto h-full border-x border-dashed border-border/55 hidden xl:block"
        />

        <div className="max-w-[1360px] mx-auto px-unit-4 lg:px-content-pad pt-8 pb-12 lg:pt-12 lg:pb-14 relative z-10">
          {/* 12-Column Panoramic Asymmetric Stage */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center min-h-[600px]">
            {/* LEFT 6 COLUMNS: Monumental Editorial Typography & Interactive Scenario Switcher */}
            <div className="lg:col-span-6 space-y-6">
              {/* Two-Tone Live Telemetry Pill */}
              <button
                type="button"
                onClick={() => navigate('/features')}
                className="group inline-flex items-center gap-2.5 p-1 pr-3.5 rounded-full bg-main-background/95 border border-border hover:border-primary-blue/45 shadow-sm transition-all duration-200"
              >
                <span className="px-2.5 py-0.5 rounded-full bg-primary-navy text-white text-[11px] font-bold tracking-wide inline-flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#64BAB0] animate-pulse" />
                  COLLECTA 3.0
                </span>
                <span className="text-[12px] font-semibold text-heading">
                  {t(
                    'Non-Custodial Receivables & Recovery OS',
                    'Sistema Operativo de Cobranza Sin Custodia'
                  )}
                </span>
                <ArrowRight
                  className="w-3.5 h-3.5 text-primary-blue transition-transform duration-150 group-hover:translate-x-0.5"
                  strokeWidth={2}
                />
              </button>

              {/* Sculptural Display Headline */}
              <div className="space-y-4">
                <h1 className="font-display font-extrabold text-[40px] sm:text-[52px] xl:text-[60px] leading-[1.04] tracking-[-0.04em] text-heading">
                  {t('Where overdue', 'Donde facturas')}
                  <br />
                  {t('invoices become ', 'vencidas se vuelven ')}
                  <span className="relative inline-block text-primary-blue">
                    {t('treasury cash.', 'liquidez real.')}
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 280 12"
                      fill="none"
                      className="w-full h-2.5 -mt-1 text-teal"
                    >
                      <path
                        d="M3 8.5C72 3.2 186 2.8 277 7.2"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </h1>

                <p className="text-[16px] sm:text-[17.5px] leading-[27px] text-body max-w-xl">
                  {t(
                    'Orchestrate jurisdiction-safe dunning, equip internal collector desks, and place aged portfolios with bonded agencies — while 100% of funds clear straight into your bank.',
                    'Coordine recordatorios normativos, mesas internas de cobro y agencias verificadas en un solo plano financiero — con liquidación 100% directa a su banco.'
                  )}
                </p>
              </div>

              {/* Interactive 4-Mode Scenario Control Bar (Synchronized with 3D Stage) */}
              <div
                className="space-y-2"
                onMouseEnter={() => setAutoPlayPaused(true)}
                onMouseLeave={() => setAutoPlayPaused(false)}
              >
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
                  {t('Interactive Control Plane — Select Module', 'Plano Interactivo — Seleccione Módulo')}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(['dunning', 'collector', 'rfp', 'treasury'] as HeroScenarioId[]).map((id) => {
                    const item = heroScenarios[id];
                    const active = activeScenario === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          setActiveScenario(id);
                          setAutoPlayPaused(true);
                        }}
                        className={clsx(
                          'relative overflow-hidden text-left px-3 py-2.5 rounded-lg border transition-all duration-200',
                          active
                            ? 'bg-primary-navy text-white border-primary-navy shadow-[0_8px_20px_-6px_rgba(16,36,58,0.28)] -translate-y-0.5'
                            : 'bg-card-background/90 hover:bg-card-background text-heading border-border hover:border-primary-blue/40 hover:-translate-y-0.5'
                        )}
                      >
                        <div className="flex items-center justify-between text-[10.5px] font-bold tabular-nums">
                          <span className={active ? 'text-[#64BAB0]' : 'text-primary-blue'}>
                            {item.code}
                          </span>
                          {active && (
                            <span className="w-1.5 h-1.5 rounded-full bg-[#64BAB0]" />
                          )}
                        </div>
                        <p
                          className={clsx(
                            'text-[12.5px] font-semibold mt-0.5 truncate',
                            active ? 'text-white' : 'text-heading'
                          )}
                        >
                          {item.shortLabel}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Tactile High-Craft CTA Dock */}
              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <button
                  type="button"
                  onClick={() => navigate('/free-trial')}
                  className="group h-12 pl-6 pr-2 rounded-full bg-primary-navy hover:bg-primary-blue text-white text-[14px] font-semibold inline-flex items-center gap-3.5 shadow-[0_12px_28px_-8px_rgba(16,36,58,0.34)] transition-all duration-200 hover:-translate-y-0.5"
                >
                  <span>{t('Start 14-day free trial', 'Iniciar prueba de 14 días')}</span>
                  <span className="w-8 h-8 rounded-full bg-primary-blue group-hover:bg-white group-hover:text-primary-blue text-white inline-flex items-center justify-center transition-colors duration-150">
                    <ArrowRight
                      className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                      strokeWidth={2.2}
                    />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="group h-12 px-5 rounded-full bg-card-background/95 hover:bg-main-background border border-border hover:border-primary-blue/45 text-heading text-[14px] font-semibold inline-flex items-center gap-2.5 shadow-sm transition-all duration-200 hover:-translate-y-0.5"
                >
                  <span className="w-2 h-2 rounded-full bg-teal" />
                  <span>{t('Explore 7 live portals', 'Explorar 7 portales demo')}</span>
                  <ArrowUpRight
                    className="w-4 h-4 text-muted group-hover:text-primary-blue transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    strokeWidth={1.85}
                  />
                </button>
              </div>

              {/* Architectural Proof Telemetry Strip */}
              <div className="pt-3 grid grid-cols-3 gap-4 max-w-lg border-t border-border/80 tabular-nums">
                <div>
                  <p className="font-display font-extrabold text-[20px] leading-[26px] text-heading">
                    $0.00
                  </p>
                  <p className="text-[11.5px] text-body">Platform fund custody</p>
                </div>
                <div className="border-l border-border pl-4">
                  <p className="font-display font-extrabold text-[20px] leading-[26px] text-primary-blue">
                    4-Bucket
                  </p>
                  <p className="text-[11.5px] text-body">Double-entry waterfall</p>
                </div>
                <div className="border-l border-border pl-4">
                  <p className="font-display font-extrabold text-[20px] leading-[26px] text-teal">
                    8 Regions
                  </p>
                  <p className="text-[11.5px] text-body">Built-in quiet hours</p>
                </div>
              </div>
            </div>

            {/* RIGHT 6 COLUMNS: 3D Multi-Plane Spatial Treasury & Recovery Architecture */}
            <div className="lg:col-span-6 relative py-4 lg:py-6">
              {/* Layer 0: Subtle Inverse-Parallax Technical Compass Halo */}
              <svg
                aria-hidden="true"
                viewBox="0 0 540 540"
                fill="none"
                style={{
                  transform: `translate3d(${stageTilt.x * -8}px, ${stageTilt.y * -8}px, 0)`,
                }}
                className="pointer-events-none absolute -inset-6 w-[calc(100%+48px)] h-[calc(100%+48px)] opacity-75 transition-transform duration-300 ease-out"
              >
                <circle
                  cx="270"
                  cy="270"
                  r="235"
                  stroke="#DCE5F0"
                  strokeWidth="1"
                  strokeDasharray="4 6"
                />
                <circle cx="270" cy="270" r="175" stroke="#E2E8F0" strokeWidth="1" />
                <line x1="270" y1="14" x2="270" y2="526" stroke="#E2E8F0" strokeOpacity="0.6" />
                <line x1="14" y1="270" x2="526" y2="270" stroke="#E2E8F0" strokeOpacity="0.6" />
              </svg>

              {/* Layer 2 (Top-Right Satellite): Interactive Regulatory & Dispute Hold Shield */}
              <div
                style={{
                  transform: `translate3d(${stageTilt.x * -13}px, ${stageTilt.y * -10}px, 0)`,
                }}
                className="hidden sm:block absolute -top-3 right-2 z-20 transition-transform duration-200 ease-out"
              >
                <button
                  type="button"
                  onClick={() => setHeroDisputeHold((v) => !v)}
                  title="Click to test instant dispute outreach pause"
                  className="hero-float-slow text-left rounded-card bg-primary-navy text-white px-3.5 py-2.5 border border-white/15 shadow-modal hover:border-[#64BAB0]/60 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    {heroDisputeHold ? (
                      <PauseCircle className="w-4 h-4 text-warning shrink-0" strokeWidth={2} />
                    ) : (
                      <span className="w-2 h-2 rounded-full bg-[#64BAB0] animate-pulse shrink-0" />
                    )}
                    <span className="text-[11.5px] font-bold tracking-wide">
                      {heroDisputeHold
                        ? 'DISPUTE HOLD: OUTREACH PAUSED'
                        : 'COMPLIANCE SHIELD ACTIVE'}
                    </span>
                  </div>
                  <p className="text-[10.5px] text-white/70 mt-0.5 tabular-nums">
                    {heroDisputeHold
                      ? 'Auto-locked in <40ms • Click to resume'
                      : 'US • DO • EU Quiet Hours • Click to test hold'}
                  </p>
                </button>
              </div>

              {/* Layer 1 (Center Primary Floating Instrument Deck) */}
              <div
                style={{
                  transform: `translate3d(${stageTilt.x * 9}px, ${stageTilt.y * 7}px, 0)`,
                }}
                className="relative z-10 p-1.5 rounded-[20px] bg-[#E8EFF7]/90 border border-[#CFD9E6] shadow-[0_28px_64px_-16px_rgba(16,36,58,0.18)] backdrop-blur-md transition-transform duration-200 ease-out"
              >
                <div className="rounded-[15px] bg-card-background border border-border overflow-hidden">
                  {/* Dark Navy Telemetry Topbar */}
                  <div className="bg-primary-navy text-white px-4 py-3 flex items-center justify-between gap-3 border-b border-white/10">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <svg
                        width="22"
                        height="22"
                        viewBox="0 0 32 32"
                        fill="none"
                        aria-hidden="true"
                        className="shrink-0"
                      >
                        <rect width="32" height="32" rx="8" fill="#1E3148" />
                        <rect x="7" y="9" width="10" height="3.5" rx="1.75" fill="#FFFFFF" />
                        <rect x="7" y="14.5" width="7" height="3.5" rx="1.75" fill="#94A3B8" />
                        <path
                          d="M12.5 22.5H19.5C22.2614 22.5 24.5 20.2614 24.5 17.5V11.5"
                          stroke="#618BFF"
                          strokeWidth="2.75"
                          strokeLinecap="round"
                        />
                        <path
                          d="M21.5 13.5L24.5 10.5L27.5 13.5"
                          stroke="#64BAB0"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <circle cx="9.5" cy="22.5" r="2.25" fill="#64BAB0" />
                      </svg>
                      <span className="text-[12px] font-bold tracking-wide truncate">
                        Apex Logistics Treasury
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-[#64BAB0] text-[11px] font-semibold tabular-nums shrink-0">
                      <Landmark className="w-3 h-3" strokeWidth={1.85} />
                      JPMorgan ****8841
                    </span>
                  </div>

                  {/* Animated SVG Cash-Flow & Signal Conduit Schematic */}
                  <div className="bg-[#F8FAFC] border-b border-border px-4 py-4">
                    <div className="grid grid-cols-11 items-center gap-1.5 tabular-nums">
                      {/* Left Node: Receivable Intake */}
                      <div className="col-span-4 rounded-lg bg-card-background border border-border p-2.5 shadow-sm">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-muted">
                          Aged Portfolio
                        </p>
                        <p className="font-display font-extrabold text-[16px] text-heading mt-0.5">
                          <AnimatedCounter value={844100} prefix="$" decimals={0} />
                        </p>
                        <p className="text-[10.5px] font-semibold text-primary-blue">
                          USD &amp; DOP Ledgers
                        </p>
                      </div>

                      {/* Animated Signal Conduit 1 */}
                      <div className="col-span-1 flex items-center justify-center">
                        <svg viewBox="0 0 44 20" className="w-full h-5" fill="none" aria-hidden="true">
                          <line x1="0" y1="10" x2="44" y2="10" stroke="#CBD5E1" strokeWidth="1.75" />
                          <line
                            x1="0"
                            y1="10"
                            x2="44"
                            y2="10"
                            stroke="#2563EB"
                            strokeWidth="2.25"
                            className="hero-signal-line"
                          />
                        </svg>
                      </div>

                      {/* Center Hub: Collecta Non-Custodial Engine */}
                      <div className="col-span-2 rounded-lg bg-primary-navy text-white py-2.5 px-1.5 text-center border border-primary-navy shadow-sm">
                        <p className="text-[9.5px] font-bold uppercase tracking-wider text-[#64BAB0]">
                          Engine
                        </p>
                        <p className="text-[12px] font-extrabold mt-0.5">{currentHero.code}</p>
                        <p className="text-[9.5px] text-white/70 truncate">$0 Custody</p>
                      </div>

                      {/* Animated Signal Conduit 2 */}
                      <div className="col-span-1 flex items-center justify-center">
                        <svg viewBox="0 0 44 20" className="w-full h-5" fill="none" aria-hidden="true">
                          <line x1="0" y1="10" x2="44" y2="10" stroke="#CBD5E1" strokeWidth="1.75" />
                          <line
                            x1="0"
                            y1="10"
                            x2="44"
                            y2="10"
                            stroke="#0F766E"
                            strokeWidth="2.25"
                            className="hero-signal-line"
                          />
                        </svg>
                      </div>

                      {/* Right Node: Direct Bank Vault */}
                      <div className="col-span-3 rounded-lg bg-teal-tint/60 border border-teal/35 p-2.5 shadow-sm">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-teal-text">
                          Direct MTD
                        </p>
                        <p className="font-display font-extrabold text-[16px] text-teal mt-0.5">
                          <AnimatedCounter value={142.5} prefix="+$" suffix="k" decimals={1} />
                        </p>
                        <p className="text-[10.5px] font-semibold text-teal-text">100% Bank</p>
                      </div>
                    </div>
                  </div>

                  {/* Active Scenario Live Execution Body */}
                  <div className="p-4 sm:p-5 space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-primary-blue">
                          {currentHero.code} • {currentHero.tag}
                        </span>
                        <h2 className="font-h4 font-bold text-[15.5px] leading-[21px] text-heading mt-0.5">
                          {currentHero.headline}
                        </h2>
                      </div>
                      <StatusBadge tone={currentHero.kpiTone} dot>
                        {currentHero.kpiValue}
                      </StatusBadge>
                    </div>

                    {/* 3-Step Execution Pipeline */}
                    <div className="space-y-2 tabular-nums">
                      {currentHero.pipeline.map((p) => (
                        <div
                          key={p.step}
                          className="px-3 py-2.5 rounded-lg bg-main-background hover:bg-primary-tint/25 border border-border/80 hover:border-primary-blue/35 flex items-center justify-between gap-3 transition-colors duration-150"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="w-11 h-6 rounded bg-card-background border border-border text-[10.5px] font-extrabold text-primary-navy inline-flex items-center justify-center shrink-0">
                              {p.step}
                            </span>
                            <div className="min-w-0">
                              <p className="text-[12.5px] font-bold text-heading truncate">
                                {p.title}
                              </p>
                              <p className="text-[11px] text-body truncate">{p.meta}</p>
                            </div>
                          </div>
                          <span className="px-2 py-0.5 rounded-full bg-card-background border border-border text-[10.5px] font-semibold text-heading shrink-0">
                            {p.status}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Live 4-Bucket Deterministic Waterfall Bar */}
                    <div className="pt-3 border-t border-border space-y-2 tabular-nums">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-heading">{currentHero.glSummary}</span>
                        <span className="font-bold text-teal">{currentHero.complianceNote}</span>
                      </div>
                      <div className="h-2 rounded-full bg-secondary-background overflow-hidden flex gap-0.5 p-0.5">
                        <div className="h-full w-[8%] rounded-l-full bg-primary-navy" />
                        <div className="h-full w-[12%] bg-warning" />
                        <div className="h-full w-[18%] bg-primary-blue" />
                        <div className="h-full w-[62%] rounded-r-full bg-teal" />
                      </div>
                      <div className="grid grid-cols-4 gap-1 text-[10.5px] text-body">
                        <span>1. Fees $1.0k</span>
                        <span>2. Pen. $2.5k</span>
                        <span>3. Int. $4.5k</span>
                        <span className="text-right font-semibold text-heading">
                          4. Prin. $17.0k
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Layer 3 (Bottom-Left Satellite): Verified Direct Wire Toast */}
              <div
                style={{
                  transform: `translate3d(${stageTilt.x * 14}px, ${stageTilt.y * 10}px, 0)`,
                }}
                className="hidden sm:block absolute -bottom-3 -left-4 z-20 transition-transform duration-200 ease-out"
              >
                <div className="hero-float-delayed flex items-center gap-3 rounded-card bg-card-background border border-teal/40 px-3.5 py-2.5 shadow-modal tabular-nums">
                  <span className="w-8 h-8 rounded-full bg-teal-tint border border-teal/25 text-teal inline-flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4" strokeWidth={2} />
                  </span>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[12px] font-extrabold text-heading">
                        +$25,000.00 Wire Cleared
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-success-tint text-success-text text-[10px] font-bold">
                        Dr = Cr
                      </span>
                    </div>
                    <p className="text-[10.5px] text-body">
                      GL 1010 → 1200 • 100% Creditor Retained
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom ERP & Treasury Connectivity Dock + Smooth Scroll Cue */}
          <div className="mt-10 pt-6 border-t border-border/85 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted mr-2">
                Native Ledger Sync
              </span>
              {[
                { name: 'NetSuite', code: 'NS' },
                { name: 'SAP S/4HANA', code: 'S4' },
                { name: 'QuickBooks', code: 'QB' },
                { name: 'Xero', code: 'XR' },
                { name: 'Dynamics 365', code: 'D3' },
                { name: 'Direct ACH / Wire', code: 'GL' },
              ].map((erp) => (
                <div
                  key={erp.name}
                  className="group h-8 px-2.5 rounded-full border border-border bg-main-background/85 hover:bg-card-background hover:border-primary-blue/45 hover:-translate-y-0.5 flex items-center gap-1.5 text-heading transition-all duration-150 cursor-default"
                >
                  <span className="w-4 h-4 rounded-full bg-card-background border border-border group-hover:bg-primary-blue group-hover:border-primary-blue group-hover:text-white text-[9px] font-extrabold text-primary-navy inline-flex items-center justify-center tabular-nums transition-colors">
                    {erp.code}
                  </span>
                  <span className="text-[12px] font-semibold">{erp.name}</span>
                </div>
              ))}
            </div>

            <a
              href="#architecture-blueprint"
              className="group inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-body hover:text-primary-blue transition-colors shrink-0"
            >
              <span>Inspect non-custodial architecture</span>
              <ArrowDown
                className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-y-0.5"
                strokeWidth={2}
              />
            </a>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2: NON-CUSTODIAL CASH & DATA ARCHITECTURE SCHEMATIC
      ====================================================================== */}
      <section
        id="architecture-blueprint"
        className="bg-card-background border-b border-border py-16 lg:py-20"
      >
        <div className="max-w-[1360px] mx-auto px-unit-4 lg:px-content-pad space-y-10">
          <ScrollReveal direction="up" className="max-w-2xl space-y-2">
            <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-teal">
              Non-Custodial Money Movement
            </p>
            <h2 className="font-h1 font-extrabold text-[28px] lg:text-[34px] leading-[1.16] text-heading">
              Collecta orchestrates recovery — your bank keeps 100% of the cash.
            </h2>
          </ScrollReveal>

          {/* 3-Stage Architectural Blueprint Diagram */}
          <ScrollReveal direction="up" delayMs={80} className="instrument-well p-6 lg:p-8">
            <div className="grid grid-cols-1 lg:grid-cols-11 gap-4 items-stretch">
              {/* Stage 1: Intake */}
              <div className="hover-card lg:col-span-3 bg-card-background border border-border rounded-card surface-hairline p-5 flex flex-col justify-between gap-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-primary-blue">
                    01 • Ledger Intake
                  </span>
                  <Database className="w-4 h-4 text-primary-blue" strokeWidth={1.75} />
                </div>
                <div>
                  <h3 className="font-h4 font-bold text-[16px] text-heading">
                    ERP Sync &amp; CSV Portfolios
                  </h3>
                  <p className="text-[12.5px] leading-[19px] text-body mt-1">
                    Ingest invoices with distinct Principal, Interest, Penalty, and Authorized Fee sub-balances across USD, DOP, EUR &amp; LATAM currencies.
                  </p>
                </div>
                <div className="pt-2 border-t border-border flex flex-wrap gap-1.5 text-[11px] font-semibold text-heading">
                  <span className="px-2 py-0.5 rounded bg-secondary-background">Idempotent API</span>
                  <span className="px-2 py-0.5 rounded bg-secondary-background">Bulk CSV</span>
                </div>
              </div>

              {/* Vector Connector 1 */}
              <div className="hidden lg:flex lg:col-span-1 items-center justify-center">
                <div className="w-full flex items-center">
                  <div className="h-[2px] flex-1 bg-primary-blue/40" />
                  <ArrowRight className="w-4 h-4 text-primary-blue shrink-0 -ml-1" strokeWidth={2} />
                </div>
              </div>

              {/* Stage 2: Collecta Control Plane (#10243A Core) */}
              <div className="lg:col-span-3 bg-primary-navy text-white rounded-card p-5 flex flex-col justify-between gap-4 border border-primary-navy shadow-overlay transition-all duration-200 hover:-translate-y-1 hover:border-[#64BAB0]/50">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#64BAB0]">
                    02 • Collecta Control Plane
                  </span>
                  <Workflow className="w-4 h-4 text-[#64BAB0]" strokeWidth={1.75} />
                </div>
                <div>
                  <h3 className="font-h4 font-bold text-[16px] text-white">
                    Compliant Execution Engine
                  </h3>
                  <p className="text-[12.5px] leading-[19px] text-white/75 mt-1">
                    Runs -5d→+90d dunning, enforces quiet hours &amp; dispute holds, governs collector discount limits, and manages anonymized agency RFPs.
                  </p>
                </div>
                <div className="pt-2 border-t border-white/15 flex items-center justify-between text-[11px]">
                  <span className="text-white/70">Platform Fund Custody</span>
                  <span className="font-bold text-[#64BAB0] tabular-nums">$0.00 (0%)</span>
                </div>
              </div>

              {/* Vector Connector 2 */}
              <div className="hidden lg:flex lg:col-span-1 items-center justify-center">
                <div className="w-full flex items-center">
                  <div className="h-[2px] flex-1 bg-teal/50" />
                  <ArrowRight className="w-4 h-4 text-teal shrink-0 -ml-1" strokeWidth={2} />
                </div>
              </div>

              {/* Stage 3: Dual Direct Output */}
              <div className="lg:col-span-3 flex flex-col justify-between gap-3">
                <div className="hover-card hover-card-teal bg-card-background border border-teal/35 rounded-card surface-hairline p-4 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-teal">
                      03A • Direct Fund Flow
                    </span>
                    <Landmark className="w-4 h-4 text-teal" strokeWidth={1.75} />
                  </div>
                  <p className="font-h4 font-bold text-[14.5px] text-heading">
                    Creditor Treasury Bank Account
                  </p>
                  <p className="text-[12px] text-body">
                    Online cards, ACH, and verified wire slips clear directly into your merchant or treasury account.
                  </p>
                </div>

                <div className="hover-card bg-card-background border border-border rounded-card surface-hairline p-4 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-primary-blue">
                      03B • Accounting Output
                    </span>
                    <FileCheck2 className="w-4 h-4 text-primary-blue" strokeWidth={1.75} />
                  </div>
                  <p className="font-h4 font-bold text-[14.5px] text-heading">
                    Balanced Double-Entry GL (Dr = Cr)
                  </p>
                  <p className="text-[12px] text-body">
                    Immutable receipts, 4-bucket waterfall allocations, and audited agency commission statements.
                  </p>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* =====================================================================
          SECTION 3: ASYMMETRIC INTERACTIVE BENTO ARCHITECTURE (RECESSED WELLS)
      ====================================================================== */}
      <section className="py-18 lg:py-24 border-b border-border">
        <div className="max-w-[1360px] mx-auto px-unit-4 lg:px-content-pad space-y-12">
          <ScrollReveal
            direction="up"
            className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
          >
            <div className="max-w-2xl space-y-2">
              <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-primary-blue">
                Interactive Control Modules
              </p>
              <h2 className="font-h1 font-extrabold text-[30px] lg:text-[38px] leading-[1.14] text-heading">
                Every guardrail your CFO, General Counsel, and AR Desk expect.
              </h2>
            </div>
            <Button
              variant="secondary"
              className="group"
              rightIcon={
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1"
                  strokeWidth={1.75}
                />
              }
              onClick={() => navigate('/features')}
            >
              Inspect all 18 capabilities
            </Button>
          </ScrollReveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* BENTO 1 (7 Cols): Interactive 4-Bucket Waterfall Simulator */}
            <ScrollReveal direction="up" delayMs={0} className="lg:col-span-7 flex">
              <div className="hover-card w-full bg-card-background border border-border rounded-card surface-hairline p-6 lg:p-7 flex flex-col justify-between gap-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5 max-w-md">
                    <StatusBadge tone="primary">4-Bucket Deterministic Waterfall</StatusBadge>
                    <h3 className="font-h3 font-bold text-[20px] leading-[27px] text-heading pt-1">
                      Principal, interest, penalties &amp; fees never blur together.
                    </h3>
                    <p className="text-[13.5px] leading-[21px] text-body">
                      Click a receipt size below to inspect how incoming payments clear authorized sub-balances in strict priority order.
                    </p>
                  </div>

                  <div className="inline-flex rounded border border-border bg-main-background p-1 tabular-nums text-[12px]">
                    {([10000, 25000, 45000] as const).map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setSamplePayment(amt)}
                        className={clsx(
                          'px-2.5 py-1.5 rounded-sm font-semibold transition-all duration-150',
                          samplePayment === amt
                            ? 'bg-primary-navy text-white shadow-sm'
                            : 'text-body hover:text-heading hover:bg-card-background/70'
                        )}
                      >
                        {fmt0(amt)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="instrument-well p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 tabular-nums">
                  {[
                    { step: '01', name: 'Auth. Fees', due: feeBucket, paid: allocFee, code: 'GL 4130' },
                    { step: '02', name: 'Penalties', due: penaltyBucket, paid: allocPen, code: 'GL 4120' },
                    { step: '03', name: 'Interest', due: interestBucket, paid: allocInt, code: 'GL 4110' },
                    { step: '04', name: 'Principal', due: principalBucket, paid: allocPrin, code: 'GL 1200' },
                  ].map((b) => {
                    const pct = Math.min(100, Math.round((b.paid / b.due) * 100));
                    const cleared = pct >= 100;
                    return (
                      <div
                        key={b.step}
                        className={clsx(
                          'rounded-md border p-3.5 space-y-2 transition-all duration-200 bg-card-background hover:-translate-y-0.5 hover:shadow-sm',
                          cleared
                            ? 'border-teal/40'
                            : b.paid > 0
                            ? 'border-primary-blue/40'
                            : 'border-border'
                        )}
                      >
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-bold text-muted">{b.step}</span>
                          <span className="font-semibold text-body">{b.code}</span>
                        </div>
                        <div>
                          <p className="text-[12.5px] font-semibold text-heading">{b.name}</p>
                          <p className="text-[15.5px] font-extrabold text-heading mt-0.5">
                            {fmt0(b.paid)}
                          </p>
                          <p className="text-[11px] text-body">of {fmt0(b.due)} bucket</p>
                        </div>
                        <div className="h-1.5 rounded-full bg-secondary-background overflow-hidden">
                          <div
                            className={clsx(
                              'h-full rounded-full transition-all duration-300',
                              cleared ? 'bg-teal' : 'bg-primary-blue'
                            )}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </ScrollReveal>

            {/* BENTO 2 (5 Cols): Interactive Jurisdiction & Dispute Shield */}
            <ScrollReveal direction="up" delayMs={100} className="lg:col-span-5 flex">
              <div className="hover-card hover-card-teal w-full bg-card-background border border-border rounded-card surface-hairline p-6 lg:p-7 flex flex-col justify-between gap-5">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <StatusBadge tone="teal">Regulatory Guardrails</StatusBadge>
                    <div className="inline-flex rounded border border-border bg-main-background p-0.5 text-[11.5px]">
                      {(['US', 'DO', 'EU'] as const).map((iso) => (
                        <button
                          key={iso}
                          type="button"
                          onClick={() => setSelectedJurisdiction(iso)}
                          className={clsx(
                            'px-2.5 py-0.5 rounded-sm font-semibold transition-all duration-150',
                            selectedJurisdiction === iso
                              ? 'bg-primary-blue text-white shadow-sm'
                              : 'text-body hover:text-heading'
                          )}
                        >
                          {iso}
                        </button>
                      ))}
                    </div>
                  </div>
                  <h3 className="font-h3 font-bold text-[20px] leading-[27px] text-heading pt-1">
                    Quiet hours &amp; instant dispute holds.
                  </h3>
                </div>

                <div className="instrument-well p-4 space-y-2.5 text-[13px] tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-body">Framework</span>
                    <span className="font-semibold text-heading">{jurisdictionRules.framework}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-body">Permitted Window</span>
                    <span className="font-semibold text-heading">{jurisdictionRules.window}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-body">Outreach Cap</span>
                    <span className="font-semibold text-heading">{jurisdictionRules.cap}</span>
                  </div>
                  <div className="pt-2.5 border-t border-border flex items-center justify-between">
                    <span className="font-medium text-heading">Dunning Engine State</span>
                    {disputeSimulated ? (
                      <StatusBadge tone="danger" dot>
                        PAUSED • DISPUTE HOLD
                      </StatusBadge>
                    ) : (
                      <StatusBadge tone="success" dot>
                        ACTIVE • COMPLIANT
                      </StatusBadge>
                    )}
                  </div>
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  className="w-full justify-between group"
                  onClick={() => setDisputeSimulated((v) => !v)}
                >
                  <span>
                    {disputeSimulated
                      ? 'Resolve dispute & resume workflow'
                      : 'Simulate debtor filing a billing dispute'}
                  </span>
                  <span className="text-primary-blue transition-transform duration-150 group-hover:translate-x-0.5">
                    Toggle →
                  </span>
                </Button>
              </div>
            </ScrollReveal>

            {/* BENTO 3 (5 Cols): Collector Authority & VP Escalation Gate */}
            <ScrollReveal direction="up" delayMs={60} className="lg:col-span-5 flex">
              <div className="hover-card w-full bg-card-background border border-border rounded-card surface-hairline p-6 lg:p-7 flex flex-col justify-between gap-5">
                <div className="space-y-1.5">
                  <StatusBadge tone="warning">Delegated Negotiation Limits</StatusBadge>
                  <h3 className="font-h3 font-bold text-[20px] leading-[27px] text-heading pt-1">
                    Collectors move fast; supervisors guard margin.
                  </h3>
                  <p className="text-[13.5px] leading-[21px] text-body">
                    Offers within collector authority issue immediately. Higher remissions lock until a supervisor approves.
                  </p>
                </div>

                <div className="instrument-well p-4 space-y-3 tabular-nums">
                  <div>
                    <p className="text-[13px] font-bold text-heading">
                      STL-2026-00001 • Summit Hospitality
                    </p>
                    <p className="text-[12px] text-body mt-0.5">
                      Sofia Morales (10% limit) proposed <strong>15% Remission ($85,000)</strong>
                    </p>
                  </div>

                  {approvalDecision === 'pending' ? (
                    <div className="flex items-center gap-2 pt-1">
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => setApprovalDecision('approved')}
                      >
                        Approve 15% Offer
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setApprovalDecision('declined')}
                      >
                        Decline
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between pt-1">
                      <StatusBadge
                        tone={approvalDecision === 'approved' ? 'success' : 'danger'}
                        dot
                      >
                        {approvalDecision === 'approved'
                          ? 'Approved • Released to Debtor'
                          : 'Declined • Returned to Desk'}
                      </StatusBadge>
                      <button
                        type="button"
                        onClick={() => setApprovalDecision('pending')}
                        className="text-[12px] font-semibold text-primary-blue hover:underline"
                      >
                        Reset
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </ScrollReveal>

            {/* BENTO 4 (7 Cols): Privacy-Masked Agency & Legal Marketplace */}
            <ScrollReveal direction="up" delayMs={150} className="lg:col-span-7 flex">
              <div className="hover-card hover-card-teal w-full bg-card-background border border-border rounded-card surface-hairline p-6 lg:p-7 flex flex-col justify-between gap-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5 max-w-md">
                    <StatusBadge tone="info">Anonymized Marketplace Placement</StatusBadge>
                    <h3 className="font-h3 font-bold text-[20px] leading-[27px] text-heading pt-1">
                      Zero PII leakage during external agency bidding.
                    </h3>
                    <p className="text-[13.5px] leading-[21px] text-body">
                      Agencies and commercial attorneys evaluate debt cohorts safely while debtor identity unlocks strictly after contract execution.
                    </p>
                  </div>

                  <Button
                    size="sm"
                    variant="secondary"
                    leftIcon={
                      contractSigned ? (
                        <Eye className="w-4 h-4 text-teal" strokeWidth={1.75} />
                      ) : (
                        <EyeOff className="w-4 h-4 text-primary-blue" strokeWidth={1.75} />
                      )
                    }
                    onClick={() => setContractSigned((v) => !v)}
                  >
                    {contractSigned ? 'Contract Signed (PII Unlocked)' : 'RFP Stage (PII Masked)'}
                  </Button>
                </div>

                <div className="instrument-well p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-[13px] tabular-nums">
                  <div className="bg-card-background border border-border hover:border-primary-blue/35 transition-all duration-200 hover:-translate-y-0.5 rounded-md p-3">
                    <p className="text-[10.5px] font-bold uppercase tracking-wider text-muted">
                      Debtor Identity
                    </p>
                    <p className="font-bold text-heading mt-1">
                      {contractSigned ? 'Redwood Construction LLC' : 'Debtor #DBT-••••6'}
                    </p>
                    <p className="text-[11.5px] text-body mt-0.5">
                      {contractSigned ? 'EIN-92-6501832 • Seattle, WA' : 'PII Masked Pre-Contract'}
                    </p>
                  </div>
                  <div className="bg-card-background border border-border hover:border-primary-blue/35 transition-all duration-200 hover:-translate-y-0.5 rounded-md p-3">
                    <p className="text-[10.5px] font-bold uppercase tracking-wider text-muted">
                      Verified Exposure
                    </p>
                    <p className="font-bold text-heading mt-1">$60,000.00 USD</p>
                    <p className="text-[11.5px] text-danger-text font-semibold mt-0.5">
                      205 DPD (180+ Cohort)
                    </p>
                  </div>
                  <div className="bg-card-background border border-border hover:border-teal/40 transition-all duration-200 hover:-translate-y-0.5 rounded-md p-3">
                    <p className="text-[10.5px] font-bold uppercase tracking-wider text-muted">
                      Mandate Status
                    </p>
                    <div className="mt-1">
                      {contractSigned ? (
                        <StatusBadge tone="success" dot>
                          Meridian (14% SLA)
                        </StatusBadge>
                      ) : (
                        <StatusBadge tone="neutral" dot>
                          3 Verified Bids
                        </StatusBadge>
                      )}
                    </div>
                    <p className="text-[11.5px] text-body mt-1">Direct creditor settlement</p>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 4: MEASURABLE CFO & AR OPERATIONS IMPACT BAND
      ====================================================================== */}
      <section className="bg-card-background border-b border-border py-16">
        <div className="max-w-[1360px] mx-auto px-unit-4 lg:px-content-pad grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
            <ScrollReveal direction="up" delayMs={0}>
              <div className="hover-card instrument-well p-5 space-y-1.5 h-full">
                <p className="font-display font-extrabold text-[32px] leading-[38px] text-primary-blue">
                  <AnimatedCounter value={15.6} prefix="-" suffix="d" decimals={1} />
                </p>
                <p className="font-h4 font-bold text-[14.5px] text-heading">Average DSO Reduction</p>
                <p className="text-[12.5px] leading-[18px] text-body">
                  Driven by -5d pre-maturity statements and one-click debtor portal schedules.
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal direction="up" delayMs={85}>
              <div className="hover-card hover-card-teal instrument-well p-5 space-y-1.5 h-full">
                <p className="font-display font-extrabold text-[32px] leading-[38px] text-teal">
                  <AnimatedCounter value={100} suffix="%" decimals={0} />
                </p>
                <p className="font-h4 font-bold text-[14.5px] text-heading">Cash-to-GL Match</p>
                <p className="text-[12.5px] leading-[18px] text-body">
                  Every verified receipt allocates across all 4 sub-balances with Dr = Cr precision.
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal direction="up" delayMs={170}>
              <div className="hover-card instrument-well p-5 space-y-1.5 h-full">
                <p className="font-display font-extrabold text-[32px] leading-[38px] text-heading">
                  <AnimatedCounter value={3.2} suffix="×" decimals={1} />
                </p>
                <p className="font-h4 font-bold text-[14.5px] text-heading">Collector Throughput</p>
                <p className="text-[12.5px] leading-[18px] text-body">
                  Prioritized queues and pre-approved 10% authority eliminate back-office bottlenecks.
                </p>
              </div>
            </ScrollReveal>
          </div>

          <ScrollReveal direction="right" delayMs={120} className="lg:col-span-5">
            <div className="hover-card rounded-card border border-border bg-main-background p-6 space-y-4">
              <p className="text-[14px] leading-[22px] text-heading font-medium">
                “Before Collecta ERP, aged freight invoices sat in spreadsheets and external placements meant losing visibility into sub-balances. Now every payment clears directly to our treasury account and reconciles to our general ledger the same afternoon.”
              </p>
              <div className="flex items-center gap-3 pt-2 border-t border-border">
                <span className="w-9 h-9 rounded-full bg-primary-navy text-white text-[12px] font-bold inline-flex items-center justify-center shrink-0">
                  MS
                </span>
                <div>
                  <p className="text-[13px] font-bold text-heading">Marcus Sterling</p>
                  <p className="text-[12px] text-body">
                    VP of Accounts Receivable • Commercial Freight &amp; Logistics
                  </p>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* =====================================================================
          SECTION 5: DEEP NAVY ARCHITECTURAL ROLE SWITCHER
      ====================================================================== */}
      <section className="bg-navy-grid text-white py-20 lg:py-24 relative overflow-hidden">
        <svg
          className="absolute -bottom-20 -right-16 w-[480px] h-[480px] opacity-20 pointer-events-none"
          viewBox="0 0 400 400"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M40 280C110 280 135 190 205 190C275 190 290 105 365 105"
            stroke="#618BFF"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M40 325C120 325 165 245 235 245C300 245 325 160 380 160"
            stroke="#64BAB0"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle cx="205" cy="190" r="6" fill="#2563EB" />
          <circle cx="365" cy="105" r="6" fill="#64BAB0" />
        </svg>

        <div className="max-w-[1360px] mx-auto px-unit-4 lg:px-content-pad space-y-10 relative z-10">
          <ScrollReveal
            direction="up"
            className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
          >
            <div className="max-w-2xl space-y-2.5">
              <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#64BAB0]">
                Multi-Tenant Role Isolation
              </p>
              <h2 className="font-h1 font-extrabold text-[30px] lg:text-[38px] leading-[1.15] text-white">
                Dedicated workspaces for every participant in the recovery chain.
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'creditor', icon: <Building2 className="w-3.5 h-3.5" strokeWidth={1.75} /> },
                  { id: 'collector', icon: <Headphones className="w-3.5 h-3.5" strokeWidth={1.75} /> },
                  { id: 'agency', icon: <Users className="w-3.5 h-3.5" strokeWidth={1.75} /> },
                  { id: 'legal', icon: <Gavel className="w-3.5 h-3.5" strokeWidth={1.75} /> },
                  { id: 'debtor', icon: <FileCheck2 className="w-3.5 h-3.5" strokeWidth={1.75} /> },
                  { id: 'auditor', icon: <Lock className="w-3.5 h-3.5" strokeWidth={1.75} /> },
                ] as Array<{ id: RoleKey; icon: React.ReactNode }>
              ).map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setActiveRole(r.id)}
                  className={clsx(
                    'h-9 px-3.5 rounded text-[12.5px] font-semibold inline-flex items-center gap-2 transition-all duration-150',
                    activeRole === r.id
                      ? 'bg-primary-blue text-white shadow-sm -translate-y-0.5'
                      : 'bg-white/[0.07] text-white/80 hover:bg-white/15 hover:text-white hover:-translate-y-0.5 border border-white/10'
                  )}
                >
                  {r.icon}
                  <span>{roleDetails[r.id].label}</span>
                </button>
              ))}
            </div>
          </ScrollReveal>

          <ScrollReveal direction="scale" delayMs={90} className="bezel-frame-dark">
            <div className="rounded-card bg-[#152C46] border border-white/15 p-7 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-4">
                <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-white/10 text-[12px] font-semibold text-[#64BAB0]">
                  <Briefcase className="w-3.5 h-3.5" strokeWidth={1.75} />
                  {roleDetails[activeRole].label} Workspace
                </span>
                <h3 className="font-h2 font-bold text-[24px] lg:text-[28px] leading-[34px] text-white">
                  {roleDetails[activeRole].title}
                </h3>
                <p className="text-[14.5px] leading-[23px] text-white/80">
                  {roleDetails[activeRole].summary}
                </p>

                <ul className="space-y-2.5 pt-2">
                  {roleDetails[activeRole].highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-[13.5px] leading-[20px] text-white/90"
                    >
                      <Check className="w-4 h-4 text-[#64BAB0] shrink-0 mt-0.5" strokeWidth={2.2} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-5 rounded-card bg-primary-navy border border-white/15 hover:border-[#64BAB0]/40 transition-colors p-6 space-y-5">
                <div className="space-y-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-white/55">
                    Seeded Live Demo Credentials
                  </p>
                  <p className="font-mono text-[14px] font-semibold text-white">
                    {roleDetails[activeRole].demoEmail}
                  </p>
                  <p className="text-[12px] text-white/65">
                    Password: <code className="text-[#64BAB0]">Collecta@2026</code>
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5 pt-2 border-t border-white/10">
                  <Button
                    variant="primary"
                    className="flex-1 group"
                    rightIcon={
                      <ArrowUpRight
                        className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        strokeWidth={1.75}
                      />
                    }
                    onClick={() => navigate('/login')}
                  >
                    Sign in to Demo
                  </Button>
                  <button
                    type="button"
                    onClick={() => navigate(roleDetails[activeRole].solutionUrl)}
                    className="h-input-height px-4 rounded border border-white/20 hover:bg-white/10 hover:border-white/35 text-[13.5px] font-semibold text-white transition-all duration-150"
                  >
                    Role Guide
                  </button>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* =====================================================================
          SECTION 6: PRECISION PLACEMENT ECONOMICS SIMULATOR
      ====================================================================== */}
      <section className="bg-card-background border-b border-border py-18 lg:py-24 overflow-hidden">
        <div className="max-w-[1360px] mx-auto px-unit-4 lg:px-content-pad">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <ScrollReveal direction="left" className="lg:col-span-6 space-y-6">
              <div className="space-y-2.5">
                <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-primary-blue">
                  Transparent Contingency Economics
                </p>
                <h2 className="font-h1 font-extrabold text-[30px] lg:text-[36px] leading-[1.15] text-heading">
                  Simulate net creditor cash retention before placing aged debt.
                </h2>
                <p className="text-[15px] leading-[24px] text-body">
                  Debtor payments always clear directly into your creditor bank account. Contingency commissions apply strictly to verified recovered funds in legally validated jurisdictions.
                </p>
              </div>

              <div className="instrument-well p-6 space-y-5 tabular-nums">
                <div className="space-y-2">
                  <div className="flex justify-between text-[13px]">
                    <span className="font-semibold text-heading">Aged Portfolio Placed</span>
                    <span className="font-bold text-primary-blue">{fmt0(placedVolume)}</span>
                  </div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {[100000, 250000, 500000, 1000000, 2500000].map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setPlacedVolume(v)}
                        className={clsx(
                          'h-9 rounded text-[12px] font-semibold border transition-all duration-150',
                          placedVolume === v
                            ? 'bg-primary-navy text-white border-primary-navy shadow-sm -translate-y-[1px]'
                            : 'bg-card-background text-heading border-border hover:border-primary-blue/40 hover:bg-secondary-background'
                        )}
                      >
                        {v >= 1000000 ? `$${v / 1000000}M` : `$${v / 1000}k`}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-[13px]">
                    <span className="font-semibold text-heading">Expected Verified Recovery</span>
                    <span className="font-bold text-teal">{recoveryRate}%</span>
                  </div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {[45, 58, 68, 76, 85].map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRecoveryRate(r)}
                        className={clsx(
                          'h-9 rounded text-[12px] font-semibold border transition-all duration-150',
                          recoveryRate === r
                            ? 'bg-teal text-white border-teal shadow-sm -translate-y-[1px]'
                            : 'bg-card-background text-heading border-border hover:border-teal/40 hover:bg-secondary-background'
                        )}
                      >
                        {r}%
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-[13px]">
                    <span className="font-semibold text-heading">Agency Contingency Rate</span>
                    <span className="font-bold text-heading">{contingencyFee}%</span>
                  </div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {[10, 12, 15, 18, 22].map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setContingencyFee(f)}
                        className={clsx(
                          'h-9 rounded text-[12px] font-semibold border transition-all duration-150',
                          contingencyFee === f
                            ? 'bg-primary-blue text-white border-primary-blue shadow-sm -translate-y-[1px]'
                            : 'bg-card-background text-heading border-border hover:border-primary-blue/40 hover:bg-secondary-background'
                        )}
                      >
                        {f}%
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal direction="right" delayMs={100} className="lg:col-span-6">
              <div className="bezel-frame">
                <div className="rounded-card border border-border bg-card-background overflow-hidden tabular-nums">
                  <div className="bg-primary-navy text-white px-6 py-5 flex items-center justify-between">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-white/60">
                        Creditor Net Retained Cash
                      </p>
                      <p className="font-display font-extrabold text-[34px] leading-[42px] text-white mt-0.5">
                        {fmt2(creditorNet)}
                      </p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-white/10 text-[#64BAB0] text-[12px] font-semibold">
                      {creditorPct}% Net Retention
                    </span>
                  </div>

                  <div className="p-6 space-y-5">
                    <div className="space-y-2">
                      <div className="h-3 rounded-full overflow-hidden flex bg-secondary-background p-0.5 gap-0.5">
                        <div
                          className="bg-teal h-full rounded-l-full transition-all duration-300"
                          style={{ width: `${creditorPct}%` }}
                        />
                        <div
                          className="bg-primary-blue h-full transition-all duration-300"
                          style={{ width: `${agencyPct}%` }}
                        />
                        <div
                          className="bg-primary-navy h-full rounded-r-full transition-all duration-300"
                          style={{ width: `${platformPct}%` }}
                        />
                      </div>
                      <div className="flex flex-wrap justify-between gap-2 text-[12px] text-body">
                        <span className="inline-flex items-center gap-1.5 font-medium text-heading">
                          <span className="w-2.5 h-2.5 rounded-sm bg-teal" />
                          Creditor ({creditorPct}%)
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-sm bg-primary-blue" />
                          Agency Net ({agencyPct}%)
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-sm bg-primary-navy" />
                          Platform Share ({platformPct}%)
                        </span>
                      </div>
                    </div>

                    <div className="divide-y divide-border border-t border-border text-[13.5px]">
                      <div className="py-3 px-2 -mx-2 rounded hover:bg-main-background transition-colors flex justify-between">
                        <span className="text-body">Gross Verified Recovery ({recoveryRate}%)</span>
                        <span className="font-bold text-heading">{fmt2(grossRecovered)}</span>
                      </div>
                      <div className="py-3 px-2 -mx-2 rounded hover:bg-main-background transition-colors flex justify-between">
                        <span className="text-body">Total Contingency Fee ({contingencyFee}%)</span>
                        <span className="font-semibold text-heading">{fmt2(totalFee)}</span>
                      </div>
                      <div className="py-3 px-2 -mx-2 rounded hover:bg-main-background transition-colors flex justify-between text-[13px]">
                        <span className="text-body">Licensed Agency Net Payout (80% of fee)</span>
                        <span className="font-semibold text-primary-blue">{fmt2(agencyNet)}</span>
                      </div>
                      <div className="py-3 px-2 -mx-2 rounded hover:bg-main-background transition-colors flex justify-between text-[13px]">
                        <span className="text-body">Collecta Marketplace Fee (20% of fee)</span>
                        <span className="font-semibold text-heading">{fmt2(platformShare)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 7: HIGH-CONTRAST CLOSING CALLOUT
      ====================================================================== */}
      <section className="py-16 lg:py-20 bg-main-background">
        <div className="max-w-[1360px] mx-auto px-unit-4 lg:px-content-pad">
          <ScrollReveal direction="scale" className="bezel-frame">
            <div className="rounded-card bg-navy-grid text-white p-8 lg:p-12 border border-primary-navy flex flex-col lg:flex-row lg:items-center justify-between gap-8 overflow-hidden">
              <div className="space-y-2 max-w-2xl relative z-10">
                <h2 className="font-h1 font-extrabold text-[26px] lg:text-[32px] leading-[1.2] text-white">
                  Deploy your receivables and recovery workspace today.
                </h2>
                <p className="text-[15px] leading-[24px] text-white/75">
                  Start a 14-day enterprise trial with no credit card required, or sign in directly to explore the seeded multi-currency creditor, collector, and debtor portals.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0 relative z-10">
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="h-12 px-6 rounded-full border border-white/25 hover:bg-white/10 hover:border-white/40 hover:-translate-y-0.5 text-[14px] font-semibold text-white transition-all duration-150"
                >
                  Explore Demo Portals
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/free-trial')}
                  className="group h-12 pl-6 pr-2 rounded-full bg-primary-blue hover:bg-blue-hover text-white text-[14px] font-semibold inline-flex items-center gap-3 transition-all duration-200 hover:-translate-y-0.5 shadow-sm"
                >
                  <span>Start 14-Day Free Trial</span>
                  <span className="w-8 h-8 rounded-full bg-white/15 group-hover:bg-white group-hover:text-primary-blue text-white inline-flex items-center justify-center transition-colors">
                    <ArrowRight className="w-4 h-4" strokeWidth={2.2} />
                  </span>
                </button>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
};
