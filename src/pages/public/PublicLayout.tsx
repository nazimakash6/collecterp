import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import { ArrowRight, Globe, Menu, ShieldCheck, X } from 'lucide-react';
import { Button, CollectaLogo } from '../../design-system';
import { useLocaleStore } from '../../i18n/useLocaleStore';
import { useAuthStore } from '../../stores/authStore';

export const PublicLayout: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { locale, setLocale, t } = useLocaleStore();
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const navLinks = [
    { to: '/features', label: t('Features', 'Funciones') },
    { to: '/solutions', label: t('Solutions', 'Soluciones') },
    { to: '/marketplace/collections', label: t('Collections Marketplace', 'Mercado de Cobranza') },
    { to: '/marketplace/legal', label: t('Legal Marketplace', 'Mercado Legal') },
    { to: '/pricing', label: t('Pricing', 'Precios') },
    { to: '/about', label: t('About', 'Nosotros') },
    { to: '/contact', label: t('Contact', 'Contacto') },
  ];

  return (
    <div className="min-h-screen bg-main-background flex flex-col">
      <header className="sticky top-0 z-30 h-topbar-height bg-card-background border-b border-border">
        <div className="max-w-[1440px] mx-auto h-full px-unit-4 lg:px-content-pad flex items-center justify-between gap-unit-4">
          <Link to="/" className="focus:outline-none shrink-0">
            <CollectaLogo variant="light" size={32} />
          </Link>

          <nav aria-label="Public Navigation" className="hidden xl:flex items-center gap-unit-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  clsx(
                    'px-unit-3 py-2 rounded font-small text-small font-medium transition-colors duration-state-change whitespace-nowrap',
                    isActive
                      ? 'bg-primary-tint text-primary-text font-semibold'
                      : 'text-heading hover:bg-secondary-background'
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-unit-2">
            <button
              type="button"
              onClick={() => setLocale(locale === 'en' ? 'es' : 'en')}
              className="h-9 px-unit-3 rounded border border-border bg-card-background hover:bg-secondary-background text-heading font-caption text-caption font-semibold inline-flex items-center gap-1.5 uppercase"
            >
              <Globe className="w-3.5 h-3.5 text-primary-blue" strokeWidth={1.75} />
              {locale}
            </button>

            {user ? (
              <Button
                variant="primary"
                size="sm"
                rightIcon={<ArrowRight className="w-4 h-4" strokeWidth={1.75} />}
                onClick={() => navigate(`/${user.portal_prefix}`)}
              >
                {t('Open Portal', 'Abrir Portal')}
              </Button>
            ) : (
              <>
                <Button
                  variant="secondary"
                  size="sm"
                  className="hidden sm:inline-flex"
                  onClick={() => navigate('/login')}
                >
                  {t('Sign In', 'Iniciar Sesión')}
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => navigate('/free-trial')}
                >
                  {t('Start Free Trial', 'Prueba Gratis')}
                </Button>
              </>
            )}

            <button
              type="button"
              aria-label="Toggle mobile menu"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="xl:hidden w-input-height h-input-height rounded border border-border inline-flex items-center justify-center text-heading"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" strokeWidth={1.75} />
              ) : (
                <Menu className="w-5 h-5" strokeWidth={1.75} />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="xl:hidden bg-card-background border-b border-border px-unit-4 py-unit-3 space-y-1 shadow-overlay">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  clsx(
                    'block px-unit-3 py-2.5 rounded font-body text-body',
                    isActive
                      ? 'bg-primary-tint text-primary-text font-semibold'
                      : 'text-heading hover:bg-secondary-background'
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
            {!user && (
              <div className="pt-unit-2 border-t border-border flex gap-unit-2">
                <Button variant="secondary" className="flex-1" onClick={() => { setMobileMenuOpen(false); navigate('/login'); }}>
                  {t('Sign In', 'Iniciar Sesión')}
                </Button>
                <Button variant="primary" className="flex-1" onClick={() => { setMobileMenuOpen(false); navigate('/free-trial'); }}>
                  {t('Start Free Trial', 'Prueba Gratis')}
                </Button>
              </div>
            )}
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-primary-navy text-on-primary border-t border-primary-navy mt-section-gap">
        <div className="max-w-[1440px] mx-auto px-unit-4 lg:px-content-pad py-12 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-grid-gap">
            <div className="lg:col-span-2 space-y-unit-3">
              <CollectaLogo
                variant="inverse"
                size={32}
                subtitle="Collections Management & Debt Recovery Marketplace"
              />
              <p className="font-small text-small text-on-primary/75 max-w-md">
                {t(
                  'Global multi-tenant collections SaaS with automated workflows, double-entry reconciliation, and a verified marketplace of recovery agencies and legal mediators.',
                  'SaaS global multi-inquilino de gestión de cobranzas, conciliación contable y mercado verificado de agencias y mediadores legales.'
                )}
              </p>
              <div className="inline-flex items-center gap-unit-2 px-unit-3 py-1.5 rounded bg-on-primary/10 text-on-primary/90 font-caption text-caption">
                <ShieldCheck className="w-4 h-4 text-[#64BAB0]" strokeWidth={1.75} />
                <span>
                  {t(
                    'Non-custodial platform • Collecta ERP does not lend or hold third-party funds.',
                    'Plataforma sin custodia • Collecta ERP no presta ni retiene fondos de terceros.'
                  )}
                </span>
              </div>
            </div>

            <div>
              <h4 className="font-label text-label text-on-primary uppercase tracking-wider mb-unit-3">
                {t('Role Solutions', 'Soluciones por Rol')}
              </h4>
              <ul className="space-y-2 font-small text-small text-on-primary/75">
                <li><Link to="/for-creditors" className="hover:text-on-primary">For Creditors</Link></li>
                <li><Link to="/for-debtors" className="hover:text-on-primary">For Debtors (Free)</Link></li>
                <li><Link to="/for-agencies" className="hover:text-on-primary">For Collection Agencies</Link></li>
                <li><Link to="/for-legal" className="hover:text-on-primary">For Legal Professionals</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-label text-label text-on-primary uppercase tracking-wider mb-unit-3">
                {t('Platform', 'Plataforma')}
              </h4>
              <ul className="space-y-2 font-small text-small text-on-primary/75">
                <li><Link to="/features" className="hover:text-on-primary">18 Core Modules</Link></li>
                <li><Link to="/marketplace/collections" className="hover:text-on-primary">Collections Marketplace</Link></li>
                <li><Link to="/marketplace/legal" className="hover:text-on-primary">Legal Marketplace</Link></li>
                <li><Link to="/pricing" className="hover:text-on-primary">SaaS & Agency Pricing</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-label text-label text-on-primary uppercase tracking-wider mb-unit-3">
                {t('Governance', 'Gobernanza')}
              </h4>
              <ul className="space-y-2 font-small text-small text-on-primary/75">
                <li><Link to="/resources" className="hover:text-on-primary">API & Compliance Docs</Link></li>
                <li><Link to="/about" className="hover:text-on-primary">About Collecta ERP</Link></li>
                <li><Link to="/contact" className="hover:text-on-primary">Enterprise Contact</Link></li>
                <li><Link to="/login" className="hover:text-on-primary">Portal Sign In</Link></li>
              </ul>
            </div>
          </div>

          <div className="pt-unit-4 border-t border-on-primary/15 flex flex-wrap items-center justify-between gap-unit-3 font-caption text-caption text-on-primary/65">
            <span>© {new Date().getFullYear()} Collecta ERP v3.0. All rights reserved.</span>
            <span>
              FiBUIN Finance Connect exclusively handles external financing relationships upon explicit user consent.
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};
