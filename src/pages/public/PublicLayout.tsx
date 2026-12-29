import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Building2,
  ChevronDown,
  FileCheck2,
  Gavel,
  Globe,
  Menu,
  Scale,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { Button, CollectaLogo } from '../../components';
import { useLocaleStore } from '../../i18n/useLocaleStore';
import { useAuthStore } from '../../stores/authStore';

export const PublicLayout: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<'solutions' | 'marketplace' | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const navRef = useRef<HTMLDivElement>(null);
  const hoverCloseTimer = useRef<number | null>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { locale, setLocale, t } = useLocaleStore();
  const { user } = useAuthStore();

  // Reset menus & scroll to top on route navigation
  useEffect(() => {
    setOpenMenu(null);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname]);

  // 60fps Scroll Progress & Header Morphing Listener
  useEffect(() => {
    let ticking = false;

    const updateOnScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 18);
      setShowScrollTop(y > 440);

      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      if (docHeight > 0) {
        setScrollProgress(Math.min(100, Math.max(0, (y / docHeight) * 100)));
      } else {
        setScrollProgress(0);
      }
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateOnScroll);
        ticking = true;
      }
    };

    updateOnScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [location.pathname]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const handleMenuEnter = (menu: 'solutions' | 'marketplace') => {
    if (hoverCloseTimer.current) {
      window.clearTimeout(hoverCloseTimer.current);
      hoverCloseTimer.current = null;
    }
    setOpenMenu(menu);
  };

  const handleMenuLeave = () => {
    hoverCloseTimer.current = window.setTimeout(() => {
      setOpenMenu(null);
    }, 140);
  };

  const solutionItems = [
    {
      to: '/for-creditors',
      icon: <Building2 className="w-4 h-4" strokeWidth={1.75} />,
      title: t('Corporate & Institutional Creditors', 'Acreedores Corporativos'),
      desc: t(
        'AR aging, automated dunning, internal desks & double-entry GL.',
        'Antigüedad de saldos, cobranza automatizada y partida doble.'
      ),
    },
    {
      to: '/for-agencies',
      icon: <Users className="w-4 h-4" strokeWidth={1.75} />,
      title: t('Collection Agencies & Specialists', 'Agencias de Cobranza'),
      desc: t(
        'Anonymized RFP mandates, collector queues & commission splits.',
        'Carteras anonimizadas, colas de gestión y comisiones.'
      ),
    },
    {
      to: '/for-legal',
      icon: <Gavel className="w-4 h-4" strokeWidth={1.75} />,
      title: t('Commercial Counsel & Mediators', 'Abogados y Mediadores'),
      desc: t(
        'Evidentiary dossiers, stage fee quotes & privileged vaults.',
        'Expedientes probatorios, cotizaciones y bóveda legal.'
      ),
    },
    {
      to: '/for-debtors',
      icon: <FileCheck2 className="w-4 h-4" strokeWidth={1.75} />,
      title: t('Debtor Self-Service (100% Free)', 'Portal del Deudor (Gratis)'),
      desc: t(
        'Itemized statements, direct payoff, installment plans & disputes.',
        'Estados detallados, pago directo, acuerdos y disputas.'
      ),
    },
  ];

  const marketplaceItems = [
    {
      to: '/marketplace/collections',
      icon: <ShieldCheck className="w-4 h-4" strokeWidth={1.75} />,
      badge: 'Bonded & Licensed',
      title: t('Collections Agency Network', 'Red de Agencias Verificadas'),
      desc: t(
        'Compare bonded recovery partners by jurisdiction, industry & contingency SLA.',
        'Compare agencias verificadas por jurisdicción, industria y SLA.'
      ),
    },
    {
      to: '/marketplace/legal',
      icon: <Scale className="w-4 h-4" strokeWidth={1.75} />,
      badge: 'Bar Verified',
      title: t('Legal & Mediation Directory', 'Directorio Legal y Mediación'),
      desc: t(
        'Engage commercial attorneys for human-reviewed mediation & recovery claims.',
        'Contrate abogados colegiados para mediación y cobro comercial.'
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-main-background flex flex-col">
      {/* Top Executive Announcement Ribbon (#10243A Navy) */}
      <div className="bg-primary-navy text-white border-b border-white/10">
        <div className="max-w-[1360px] mx-auto px-unit-4 lg:px-content-pad h-9 flex items-center justify-between text-[12px] leading-[16px]">
          <div className="flex items-center gap-2.5 truncate">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-white/10 text-[#64BAB0] font-semibold text-[11px]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#64BAB0] animate-pulse" />
              Release 3.0
            </span>
            <span className="text-white/85 truncate">
              {t(
                'Non-custodial commercial receivables ERP, 4-bucket GL waterfall & license-verified recovery network.',
                'ERP de cuentas por cobrar sin custodia, cascada contable y red verificada de recuperación.'
              )}
            </span>
          </div>
          <Link
            to="/login"
            className="group hidden md:inline-flex items-center gap-1 font-semibold text-white hover:text-[#64BAB0] shrink-0 transition-colors"
          >
            <span>{t('Access live role portals', 'Acceder a portales demo')}</span>
            <ArrowRight
              className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
              strokeWidth={1.75}
            />
          </Link>
        </div>
      </div>

      {/* Scroll-Morphing Frosted Glass Header with Center Capsule Nav Dock */}
      <header
        className={clsx(
          'sticky top-0 z-40 transition-all duration-200',
          scrolled
            ? 'h-[60px] bg-card-background/92 backdrop-blur-xl border-b border-[#CBD5E1] shadow-[0_10px_28px_-10px_rgba(16,36,58,0.12)]'
            : 'h-[72px] bg-card-background/85 backdrop-blur-md border-b border-border/80'
        )}
      >
        <div
          ref={navRef}
          className="max-w-[1360px] mx-auto h-full px-unit-4 lg:px-content-pad flex items-center justify-between gap-4"
        >
          <Link
            to="/"
            className="focus:outline-none shrink-0 transition-transform duration-150 hover:opacity-95"
          >
            <CollectaLogo variant="light" size={32} />
          </Link>

          <nav
            aria-label="Primary"
            className={clsx(
              'hidden lg:flex items-center gap-0.5 rounded-full px-1.5 py-1 transition-all duration-200',
              scrolled
                ? 'bg-transparent border border-transparent'
                : 'bg-main-background/90 border border-border/90 shadow-[inset_0_1px_1px_rgba(16,36,58,0.03)]'
            )}
          >
              <NavLink
                to="/features"
                className={({ isActive }) =>
                  clsx(
                    'px-3.5 py-1.5 rounded-full text-[13.5px] leading-[20px] font-medium transition-all duration-150',
                    isActive
                      ? 'text-primary-blue font-semibold bg-card-background shadow-sm'
                      : 'text-heading/85 hover:text-heading hover:bg-card-background/80'
                  )
                }
              >
                {t('Platform', 'Plataforma')}
              </NavLink>

              {/* Solutions Hover + Click 2-Column Mega Popover */}
              <div
                className="relative"
                onMouseEnter={() => handleMenuEnter('solutions')}
                onMouseLeave={handleMenuLeave}
              >
                <button
                  type="button"
                  aria-expanded={openMenu === 'solutions'}
                  onClick={() => setOpenMenu((m) => (m === 'solutions' ? null : 'solutions'))}
                  className={clsx(
                    'px-3.5 py-1.5 rounded-full text-[13.5px] leading-[20px] font-medium inline-flex items-center gap-1.5 transition-all duration-150',
                    openMenu === 'solutions' || location.pathname.startsWith('/for-')
                      ? 'text-primary-blue font-semibold bg-card-background shadow-sm'
                      : 'text-heading/85 hover:text-heading hover:bg-card-background/80'
                  )}
                >
                  <span>{t('Solutions', 'Soluciones')}</span>
                  <ChevronDown
                    className={clsx(
                      'w-3.5 h-3.5 transition-transform duration-200',
                      openMenu === 'solutions' && 'rotate-180 text-primary-blue'
                    )}
                    strokeWidth={1.75}
                  />
                </button>

                {openMenu === 'solutions' && (
                  <div className="animate-popover absolute left-0 top-full pt-2.5 w-[600px] z-50">
                    <div className="relative rounded-card bg-card-background border border-border shadow-modal overflow-hidden grid grid-cols-12">
                      <span
                        aria-hidden="true"
                        className="absolute -top-1.5 left-8 w-3 h-3 rotate-45 bg-card-background border-t border-l border-border"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute top-0 inset-x-0 h-[2px] bg-primary-blue"
                      />
                      {/* Left 7 Cols: Interactive Role Cards */}
                      <div className="col-span-7 p-2.5 space-y-0.5">
                        <p className="px-3 pt-1.5 pb-1 text-[10.5px] font-bold uppercase tracking-[0.1em] text-muted">
                          Role-Isolated Workspaces
                        </p>
                        {solutionItems.map((item) => (
                          <Link
                            key={item.to}
                            to={item.to}
                            className="group flex items-start justify-between gap-3 p-2.5 rounded-md hover:bg-main-background transition-all duration-150"
                          >
                            <div className="flex items-start gap-3">
                              <span className="mt-0.5 w-8 h-8 rounded-md bg-secondary-background border border-border text-heading group-hover:bg-primary-blue group-hover:border-primary-blue group-hover:text-white inline-flex items-center justify-center shrink-0 transition-colors duration-150">
                                {item.icon}
                              </span>
                              <div>
                                <p className="text-[13px] leading-[18px] font-semibold text-heading group-hover:text-primary-blue transition-colors">
                                  {item.title}
                                </p>
                                <p className="text-[11.5px] leading-[16px] text-body mt-0.5">
                                  {item.desc}
                                </p>
                              </div>
                            </div>
                            <ArrowRight
                              className="w-3.5 h-3.5 text-primary-blue opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150 shrink-0 mt-1"
                              strokeWidth={1.75}
                            />
                          </Link>
                        ))}
                      </div>

                      {/* Right 5 Cols: Dark Navy Sandbox Spotlight */}
                      <div className="col-span-5 bg-navy-grid text-white p-5 flex flex-col justify-between border-l border-border">
                        <div className="space-y-2.5 relative z-10">
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-white/10 text-[#64BAB0] text-[10.5px] font-semibold">
                            <Sparkles className="w-3 h-3" strokeWidth={1.75} />
                            Interactive Demo
                          </span>
                          <p className="font-h4 font-bold text-[15px] leading-[21px] text-white">
                            Explore all 7 live portals in seconds.
                          </p>
                          <p className="text-[12px] leading-[18px] text-white/75">
                            Test multi-currency USD &amp; DOP portfolios, dunning rules, and double-entry GL postings with seeded accounts.
                          </p>
                        </div>

                        <div className="space-y-2 pt-4 border-t border-white/10 relative z-10">
                          <Link
                            to="/login"
                            className="w-full h-9 px-3 rounded bg-primary-blue hover:bg-blue-hover text-white text-[12.5px] font-semibold inline-flex items-center justify-between transition-colors"
                          >
                            <span>Launch Demo Sandbox</span>
                            <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                          </Link>
                          <Link
                            to="/solutions"
                            className="block text-center text-[11.5px] font-semibold text-white/75 hover:text-white py-1 transition-colors"
                          >
                            Compare all role boundaries →
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Marketplace Hover + Click Popover */}
              <div
                className="relative"
                onMouseEnter={() => handleMenuEnter('marketplace')}
                onMouseLeave={handleMenuLeave}
              >
                <button
                  type="button"
                  aria-expanded={openMenu === 'marketplace'}
                  onClick={() => setOpenMenu((m) => (m === 'marketplace' ? null : 'marketplace'))}
                  className={clsx(
                    'px-3.5 py-1.5 rounded-full text-[13.5px] leading-[20px] font-medium inline-flex items-center gap-1.5 transition-all duration-150',
                    openMenu === 'marketplace' || location.pathname.startsWith('/marketplace')
                      ? 'text-primary-blue font-semibold bg-card-background shadow-sm'
                      : 'text-heading/85 hover:text-heading hover:bg-card-background/80'
                  )}
                >
                  <span>{t('Marketplace', 'Mercado')}</span>
                  <ChevronDown
                    className={clsx(
                      'w-3.5 h-3.5 transition-transform duration-200',
                      openMenu === 'marketplace' && 'rotate-180 text-primary-blue'
                    )}
                    strokeWidth={1.75}
                  />
                </button>

                {openMenu === 'marketplace' && (
                  <div className="animate-popover absolute left-0 top-full pt-2.5 w-[420px] z-50">
                    <div className="relative rounded-card bg-card-background border border-border shadow-modal overflow-hidden">
                      <span
                        aria-hidden="true"
                        className="absolute -top-1.5 left-9 w-3 h-3 rotate-45 bg-card-background border-t border-l border-border"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute top-0 inset-x-0 h-[2px] bg-teal"
                      />
                      <div className="p-2.5 space-y-1">
                        {marketplaceItems.map((item) => (
                          <Link
                            key={item.to}
                            to={item.to}
                            className="group flex items-start justify-between gap-3 p-3 rounded-md hover:bg-main-background transition-all duration-150"
                          >
                            <div className="flex items-start gap-3">
                              <span className="mt-0.5 w-9 h-9 rounded-md bg-secondary-background border border-border text-heading group-hover:bg-teal group-hover:border-teal group-hover:text-white inline-flex items-center justify-center shrink-0 transition-colors duration-150">
                                {item.icon}
                              </span>
                              <div>
                                <div className="flex items-center gap-2">
                                  <p className="text-[13.5px] leading-[18px] font-semibold text-heading group-hover:text-teal transition-colors">
                                    {item.title}
                                  </p>
                                  <span className="px-1.5 py-0.5 rounded bg-teal-tint text-teal-text text-[10px] font-semibold">
                                    {item.badge}
                                  </span>
                                </div>
                                <p className="text-[12px] leading-[17px] text-body mt-0.5">
                                  {item.desc}
                                </p>
                              </div>
                            </div>
                            <ArrowRight
                              className="w-3.5 h-3.5 text-teal opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150 shrink-0 mt-1"
                              strokeWidth={1.75}
                            />
                          </Link>
                        ))}
                      </div>
                      <div className="px-4 py-2.5 bg-[#F8FAFC] border-t border-border flex items-center justify-between text-[11.5px]">
                        <span className="text-body">Zero PII exposed during RFP bidding</span>
                        <Link
                          to="/free-trial?type=agency"
                          className="font-semibold text-primary-blue hover:text-blue-hover"
                        >
                          Apply as Partner →
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <NavLink
                to="/pricing"
                className={({ isActive }) =>
                  clsx(
                    'px-3.5 py-1.5 rounded-full text-[13.5px] leading-[20px] font-medium transition-all duration-150',
                    isActive
                      ? 'text-primary-blue font-semibold bg-card-background shadow-sm'
                      : 'text-heading/85 hover:text-heading hover:bg-card-background/80'
                  )
                }
              >
                {t('Pricing', 'Precios')}
              </NavLink>

              <NavLink
                to="/resources"
                className={({ isActive }) =>
                  clsx(
                    'px-3.5 py-1.5 rounded-full text-[13.5px] leading-[20px] font-medium transition-all duration-150',
                    isActive
                      ? 'text-primary-blue font-semibold bg-card-background shadow-sm'
                      : 'text-heading/85 hover:text-heading hover:bg-card-background/80'
                  )
                }
              >
                {t('API & Docs', 'API y Docs')}
              </NavLink>

              <NavLink
                to="/about"
                className={({ isActive }) =>
                  clsx(
                    'px-3.5 py-1.5 rounded-full text-[13.5px] leading-[20px] font-medium transition-all duration-150',
                    isActive
                      ? 'text-primary-blue font-semibold bg-card-background shadow-sm'
                      : 'text-heading/85 hover:text-heading hover:bg-card-background/80'
                  )
                }
              >
                {t('Company', 'Empresa')}
              </NavLink>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setLocale(locale === 'en' ? 'es' : 'en')}
              aria-label="Switch language"
              className="h-9 px-3 rounded-full border border-border bg-card-background hover:border-primary-blue/45 hover:bg-main-background hover:-translate-y-[1px] text-heading text-[12px] font-semibold inline-flex items-center gap-1.5 uppercase transition-all duration-150"
            >
              <Globe className="w-3.5 h-3.5 text-primary-blue" strokeWidth={1.75} />
              <span>{locale}</span>
            </button>

            <span className="hidden sm:block h-5 w-px bg-border mx-0.5" aria-hidden="true" />

            {user ? (
              <button
                type="button"
                onClick={() => navigate(`/${user.portal_prefix}`)}
                className="h-9 px-4 rounded-full bg-primary-navy hover:bg-primary-blue text-white text-[13px] font-semibold inline-flex items-center gap-1.5 transition-all duration-150 shadow-sm"
              >
                <span>{t('Open Workspace', 'Abrir Panel')}</span>
                <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={2} />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="hidden sm:inline-flex h-9 px-3.5 rounded-full text-[13.5px] font-semibold text-heading hover:text-primary-blue hover:bg-main-background items-center transition-colors duration-150"
                >
                  {t('Sign in', 'Iniciar sesión')}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/free-trial')}
                  className="group h-9 pl-4 pr-1.5 rounded-full bg-primary-navy hover:bg-primary-blue text-white text-[13px] font-semibold inline-flex items-center gap-2 transition-all duration-200 shadow-sm hover:-translate-y-[1px]"
                >
                  <span>{t('Start free trial', 'Prueba gratis')}</span>
                  <span className="w-6 h-6 rounded-full bg-primary-blue group-hover:bg-white group-hover:text-primary-blue text-white inline-flex items-center justify-center transition-colors duration-150">
                    <ArrowRight
                      className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                      strokeWidth={2.2}
                    />
                  </span>
                </button>
              </>
            )}

            <button
              type="button"
              aria-label="Toggle navigation menu"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden w-10 h-10 rounded border border-border inline-flex items-center justify-center text-heading hover:bg-secondary-background"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" strokeWidth={1.75} />
              ) : (
                <Menu className="w-5 h-5" strokeWidth={1.75} />
              )}
            </button>
          </div>
        </div>

        {/* Live Scroll Reading Progress Indicator along Header Bottom Edge */}
        <div
          className="absolute bottom-0 left-0 right-0 h-[2px] bg-transparent pointer-events-none overflow-hidden"
          aria-hidden="true"
        >
          <div
            className="h-full bg-primary-blue transition-[width] duration-75 ease-out"
            style={{
              width: `${scrollProgress}%`,
              opacity: scrolled ? 1 : 0,
            }}
          />
        </div>

        {/* Mobile Slide-Down Navigation */}
        {mobileMenuOpen && (
          <div className="animate-popover lg:hidden bg-card-background border-b border-border px-unit-4 py-4 space-y-3 shadow-modal">
            <div className="grid grid-cols-1 gap-1">
              {[
                { to: '/features', label: t('Platform Architecture', 'Plataforma') },
                { to: '/for-creditors', label: t('For Creditors & Finance', 'Para Acreedores') },
                { to: '/for-agencies', label: t('For Collection Agencies', 'Para Agencias') },
                { to: '/for-legal', label: t('For Legal Counsel', 'Para Abogados') },
                { to: '/for-debtors', label: t('Debtor Self-Service (Free)', 'Portal del Deudor') },
                { to: '/marketplace/collections', label: t('Agency Marketplace', 'Mercado de Agencias') },
                { to: '/marketplace/legal', label: t('Legal Directory', 'Directorio Legal') },
                { to: '/pricing', label: t('Plans & Pricing', 'Precios') },
                { to: '/resources', label: t('API & Compliance Docs', 'Documentación') },
                { to: '/contact', label: t('Contact Enterprise Sales', 'Contacto') },
              ].map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  className="block px-3 py-2 rounded text-[14px] font-medium text-heading hover:bg-secondary-background"
                >
                  {l.label}
                </NavLink>
              ))}
            </div>

            {!user && (
              <div className="pt-3 border-t border-border grid grid-cols-2 gap-2">
                <Button variant="secondary" onClick={() => navigate('/login')}>
                  {t('Sign in', 'Acceder')}
                </Button>
                <Button variant="primary" onClick={() => navigate('/free-trial')}>
                  {t('Start trial', 'Prueba gratis')}
                </Button>
              </div>
            )}
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      {/* Smooth Floating Back-to-Top Control */}
      <button
        type="button"
        aria-label="Scroll back to top"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className={clsx(
          'fixed bottom-6 right-6 z-30 w-10 h-10 rounded-full bg-primary-navy text-white border border-white/15 shadow-modal inline-flex items-center justify-center hover:bg-primary-blue hover:-translate-y-0.5 transition-all duration-200',
          showScrollTop
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-4 pointer-events-none'
        )}
      >
        <ArrowUp className="w-4 h-4" strokeWidth={2} />
      </button>

      {/* Architectural Enterprise Footer */}
      <footer className="bg-primary-navy text-white border-t border-white/10 relative overflow-hidden">
        <div className="max-w-[1360px] mx-auto px-unit-4 lg:px-content-pad py-14 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
            <div className="lg:col-span-4 space-y-4">
              <CollectaLogo variant="inverse" size={32} />
              <p className="text-[13.5px] leading-[21px] text-white/75 max-w-sm">
                {t(
                  'Enterprise commercial receivables ERP and license-verified debt recovery marketplace. Built for finance leaders who demand direct fund settlement and audit-grade GL accuracy.',
                  'ERP empresarial de cuentas por cobrar y mercado verificado de recuperación sin custodia de fondos.'
                )}
              </p>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded bg-white/[0.06] border border-white/10 text-[12px] text-white/85">
                <ShieldCheck className="w-4 h-4 text-[#64BAB0] shrink-0" strokeWidth={1.75} />
                <span>SOC 2 Type II • ISO 27001 • Non-Custodial Ledger</span>
              </div>
            </div>

            <div className="lg:col-span-2 space-y-3">
              <p className="text-[11.5px] leading-[16px] font-semibold uppercase tracking-[0.08em] text-white/50">
                {t('Role Portals', 'Portales')}
              </p>
              <ul className="space-y-2 text-[13.5px] leading-[20px] text-white/80">
                {[
                  { to: '/for-creditors', label: t('Creditors & AR Finance', 'Acreedores y Finanzas') },
                  { to: '/for-agencies', label: t('Collection Agencies', 'Agencias de Cobranza') },
                  { to: '/for-legal', label: t('Legal & Mediators', 'Abogados y Mediadores') },
                  { to: '/for-debtors', label: t('Debtor Self-Service', 'Portal del Deudor') },
                ].map((f) => (
                  <li key={f.to}>
                    <Link
                      to={f.to}
                      className="hover:text-white hover:translate-x-0.5 inline-block transition-all duration-150"
                    >
                      {f.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-3 space-y-3">
              <p className="text-[11.5px] leading-[16px] font-semibold uppercase tracking-[0.08em] text-white/50">
                {t('Platform & Network', 'Plataforma')}
              </p>
              <ul className="space-y-2 text-[13.5px] leading-[20px] text-white/80">
                {[
                  { to: '/features', label: t('Dunning & 4-Bucket Ledger', 'Automatización y Partida Doble') },
                  { to: '/marketplace/collections', label: t('Collections Agency Directory', 'Directorio de Agencias') },
                  { to: '/marketplace/legal', label: t('Legal Recovery Network', 'Red de Recuperación Legal') },
                  { to: '/pricing', label: t('SaaS & Contingency Pricing', 'Planes y Tarifas') },
                ].map((f) => (
                  <li key={f.to}>
                    <Link
                      to={f.to}
                      className="hover:text-white hover:translate-x-0.5 inline-block transition-all duration-150"
                    >
                      {f.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-3 space-y-3">
              <p className="text-[11.5px] leading-[16px] font-semibold uppercase tracking-[0.08em] text-white/50">
                {t('Governance', 'Gobernanza')}
              </p>
              <ul className="space-y-2 text-[13.5px] leading-[20px] text-white/80">
                {[
                  { to: '/resources', label: t('REST API (/api/v1) & Webhooks', 'API REST y Webhooks') },
                  { to: '/about', label: t('Operating Principles', 'Principios Operativos') },
                  { to: '/contact', label: t('Enterprise Onboarding', 'Contacto Empresarial') },
                  { to: '/login', label: t('Workspace Sign In', 'Iniciar Sesión') },
                ].map((f) => (
                  <li key={f.to}>
                    <Link
                      to={f.to}
                      className="hover:text-white hover:translate-x-0.5 inline-block transition-all duration-150"
                    >
                      {f.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[12px] leading-[18px] text-white/55">
            <span>© {new Date().getFullYear()} Collecta ERP Inc. Recover More. Resolve Debt. Simplify Collections.</span>
            <span className="max-w-xl sm:text-right">
              Non-custodial platform: debtor payments clear directly to the creditor. Optional external financing referrals operate strictly via FiBUIN Finance Connect upon explicit consent.
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};
