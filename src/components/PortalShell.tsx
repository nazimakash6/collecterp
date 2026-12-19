import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import {
  ChevronLeft,
  ChevronRight,
  Command,
  Globe,
  LogOut,
  Menu,
  ShieldCheck,
  UserCircle,
  X,
} from 'lucide-react';
import { CollectaLogo } from './CollectaLogo';
import { type CommandAction, CommandPalette, DropdownMenu, Tooltip } from './Overlays';
import { StatusBadge } from './Surfaces';

export interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  end?: boolean;
  badge?: string;
}

export interface PortalShellProps {
  portalTitle: string;
  portalBadge: string;
  navItems: NavItem[];
  userName: string;
  userEmail: string;
  tenantName?: string;
  locale: 'en' | 'es';
  onLocaleChange: (locale: 'en' | 'es') => void;
  onLogout: () => void;
  children: React.ReactNode;
}

export const PortalShell: React.FC<PortalShellProps> = ({
  portalTitle,
  portalBadge,
  navItems,
  userName,
  userEmail,
  tenantName,
  locale,
  onLocaleChange,
  onLogout,
  children,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleShortcut = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  const isActive = (item: NavItem) => {
    if (item.end) {
      return location.pathname === item.to || location.pathname === `${item.to}/`;
    }
    return location.pathname === item.to || location.pathname.startsWith(`${item.to}/`);
  };

  const activeItem = navItems.find(isActive);

  const commandActions: CommandAction[] = navItems.map((item) => ({
    id: item.to,
    label: item.label,
    section: portalTitle,
    hint: item.to,
    onSelect: () => navigate(item.to),
  }));

  const renderSidebarContent = (isMobileDrawer = false) => {
    const isRailCollapsed = !isMobileDrawer && collapsed;
    return (
      <div className="h-full bg-primary-navy text-on-primary flex flex-col justify-between">
        <div>
          <div
            className={clsx(
              'h-topbar-height border-b border-on-primary/10 flex items-center',
              isRailCollapsed ? 'justify-center px-unit-2' : 'justify-between px-unit-4'
            )}
          >
            <Link to="/" className="focus:outline-none">
              <CollectaLogo
                variant="inverse"
                size={32}
                iconOnly={isRailCollapsed}
                subtitle={isRailCollapsed ? undefined : portalTitle}
              />
            </Link>
            {isMobileDrawer && (
              <button
                type="button"
                aria-label="Close navigation drawer"
                onClick={() => setMobileOpen(false)}
                className="w-9 h-9 rounded inline-flex items-center justify-center text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" strokeWidth={1.75} />
              </button>
            )}
          </div>

          {!isRailCollapsed && tenantName && (
            <div className="mx-unit-4 mt-unit-4 p-unit-3 rounded bg-white/5 border border-white/10">
              <p className="font-caption text-caption text-white/75 uppercase tracking-wider">
                Workspace
              </p>
              <p className="font-label text-label text-white truncate mt-0.5">{tenantName}</p>
            </div>
          )}

          <nav aria-label={`${portalTitle} Navigation`} className="p-unit-3 space-y-1 mt-unit-2">
            {navItems.map((item) => {
              const active = isActive(item);
              const linkNode = (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={clsx(
                    'h-input-height rounded flex items-center transition-colors duration-state-change text-white',
                    isRailCollapsed ? 'justify-center px-0' : 'justify-between px-unit-3',
                    active
                      ? 'bg-primary-blue text-white font-semibold'
                      : 'text-white hover:bg-white/10 hover:text-white'
                  )}
                >
                  <span className={clsx('inline-flex items-center text-white', !isRailCollapsed && 'gap-unit-3')}>
                    <span className="shrink-0 text-white">{item.icon}</span>
                    {!isRailCollapsed && (
                      <span className="font-body text-[14px] leading-[21px] text-white truncate">
                        {item.label}
                      </span>
                    )}
                  </span>
                  {!isRailCollapsed && item.badge && (
                    <span className="px-unit-2 py-0.5 rounded-full bg-white/15 text-white font-caption text-caption tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );

              return isRailCollapsed ? (
                <div key={item.to} className="flex justify-center">
                  <Tooltip content={item.label}>{linkNode}</Tooltip>
                </div>
              ) : (
                linkNode
              );
            })}
          </nav>
        </div>

        <div className="p-unit-3 border-t border-on-primary/10 space-y-unit-2">
          {!isRailCollapsed && (
            <div className="px-unit-2 py-unit-1 flex items-center gap-unit-2 text-white/85 font-caption text-caption">
              <ShieldCheck className="w-4 h-4 text-[#64BAB0] shrink-0" strokeWidth={1.75} />
              <span className="truncate text-white">Non-Custodial • RBAC Isolated</span>
            </div>
          )}

          {!isMobileDrawer && (
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label={isRailCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="w-full h-10 rounded flex items-center justify-center gap-unit-2 text-white hover:bg-white/10 transition-colors duration-state-change font-small text-small"
            >
              {isRailCollapsed ? (
                <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
              ) : (
                <>
                  <ChevronLeft className="w-4 h-4" strokeWidth={1.75} />
                  <span>Collapse Rail</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-main-background flex">
      {/* Desktop Fixed Rail */}
      <aside
        className={clsx(
          'hidden lg:block shrink-0 sticky top-0 h-screen transition-[width] duration-surface-enter ease-surface-enter z-30',
          collapsed ? 'w-sidebar-collapsed' : 'w-sidebar-width'
        )}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-[#10243A]/45 flex"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setMobileOpen(false);
          }}
        >
          <div className="w-sidebar-width h-full shadow-modal">{renderSidebarContent(true)}</div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 h-topbar-height bg-card-background border-b border-border px-unit-4 lg:px-content-pad flex items-center justify-between gap-unit-3">
          <div className="flex items-center gap-unit-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden w-input-height h-input-height rounded border border-border inline-flex items-center justify-center text-heading"
            >
              <Menu className="w-5 h-5" strokeWidth={1.75} />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-unit-2 min-w-0">
              <StatusBadge tone="primary">{portalBadge}</StatusBadge>
              <span className="text-muted hidden sm:inline">/</span>
              <span className="font-label text-label text-heading truncate hidden sm:inline">
                {activeItem?.label ?? portalTitle}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-unit-2 sm:gap-unit-3">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="h-9 px-unit-3 rounded border border-border bg-main-background hover:bg-secondary-background text-body font-small text-small inline-flex items-center gap-unit-2 transition-colors duration-state-change"
            >
              <Command className="w-3.5 h-3.5 text-heading" strokeWidth={1.75} />
              <span className="hidden md:inline">Quick Jump</span>
              <kbd className="px-1.5 py-0.5 rounded-sm bg-card-background border border-border font-caption text-caption text-heading tabular-nums">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => onLocaleChange(locale === 'en' ? 'es' : 'en')}
              aria-label="Switch interface language"
              className="h-9 px-unit-3 rounded border border-border bg-card-background hover:bg-secondary-background text-heading font-caption text-caption font-semibold inline-flex items-center gap-1.5 uppercase"
            >
              <Globe className="w-3.5 h-3.5 text-primary-blue" strokeWidth={1.75} />
              {locale}
            </button>

            <DropdownMenu
              trigger={
                <button
                  type="button"
                  className="h-input-height px-unit-3 rounded hover:bg-secondary-background inline-flex items-center gap-unit-2 text-left"
                >
                  <span className="w-8 h-8 rounded-full bg-primary-tint text-primary-text font-label text-label inline-flex items-center justify-center uppercase">
                    {userName.slice(0, 2)}
                  </span>
                  <span className="hidden md:block max-w-[150px]">
                    <span className="font-label text-label text-heading block truncate">{userName}</span>
                    <span className="font-caption text-caption text-body block truncate">{userEmail}</span>
                  </span>
                </button>
              }
              items={[
                {
                  id: 'public-home',
                  label: 'Public Website (/)',
                  icon: <UserCircle className="w-4 h-4 text-body" strokeWidth={1.75} />,
                  onSelect: () => navigate('/'),
                },
                {
                  id: 'logout',
                  label: locale === 'es' ? 'Cerrar Sesión' : 'Sign Out',
                  icon: <LogOut className="w-4 h-4" strokeWidth={1.75} />,
                  danger: true,
                  dividerBefore: true,
                  onSelect: onLogout,
                },
              ]}
            />
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1440px] mx-auto p-unit-4 lg:p-content-pad space-y-grid-gap">
          {children}
        </main>
      </div>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        actions={commandActions}
      />
    </div>
  );
};
