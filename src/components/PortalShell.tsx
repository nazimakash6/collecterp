import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import {
  ChevronLeft,
  ChevronRight,
  Globe,
  LogOut,
  Menu,
  Search,
  UserCircle,
  X,
} from 'lucide-react';
import { CollectaLogo } from './CollectaLogo';
import { type CommandAction, CommandPalette, DropdownMenu, Tooltip } from './Overlays';

export interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  end?: boolean;
  badge?: string;
  group?: string;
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
  const [headerScrolled, setHeaderScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setHeaderScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
    section: item.group || portalTitle,
    hint: item.to,
    onSelect: () => navigate(item.to),
  }));

  const orgTitle = tenantName || 'Organization Workspace';
  const orgMonogram = orgTitle
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  const renderSidebarContent = (isMobileDrawer = false) => {
    const isRailCollapsed = !isMobileDrawer && collapsed;
    let lastGroup: string | undefined;

    return (
      <div className="h-full bg-primary-navy text-white flex flex-col justify-between select-none border-r border-white/10">
        <div className="flex-1 min-h-0 flex flex-col">
          {/* Brand Lockup */}
          <div
            className={clsx(
              'h-topbar-height border-b border-white/10 flex items-center shrink-0',
              isRailCollapsed ? 'justify-center px-2' : 'justify-between px-4'
            )}
          >
            <Link to="/" className="focus:outline-none">
              <CollectaLogo variant="inverse" size={32} iconOnly={isRailCollapsed} />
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

          {/* Organization Context Pill */}
          {!isRailCollapsed && (
            <div className="px-3 pt-3 pb-1 shrink-0">
              <div className="px-3 py-2.5 rounded-md bg-white/[0.055] border border-white/10 flex items-center gap-2.5">
                <span className="w-7 h-7 rounded bg-primary-blue/90 text-white text-[11px] font-bold inline-flex items-center justify-center shrink-0">
                  {orgMonogram || 'CE'}
                </span>
                <div className="min-w-0">
                  <p className="text-[12.5px] leading-[16px] font-semibold text-white truncate">
                    {orgTitle}
                  </p>
                  <p className="text-[11px] leading-[14px] text-white/60 truncate mt-0.5">
                    {portalTitle}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Items (Strictly #FFFFFF White Items per User Rule) */}
          <nav
            aria-label={`${portalTitle} Navigation`}
            className="flex-1 overflow-y-auto px-3 py-2.5 space-y-0.5"
          >
            {navItems.map((item) => {
              const active = isActive(item);
              const showGroupHeader =
                !isRailCollapsed && item.group && item.group !== lastGroup;
              if (item.group) {
                lastGroup = item.group;
              }

              const linkNode = (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={clsx(
                    'h-9 rounded flex items-center transition-all duration-state-change text-white',
                    isRailCollapsed ? 'justify-center px-0 w-10 mx-auto' : 'justify-between px-3',
                    active
                      ? 'bg-primary-blue text-white font-semibold shadow-[0_1px_2px_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.2)]'
                      : 'text-white hover:bg-white/[0.09] hover:text-white hover:translate-x-0.5 font-normal'
                  )}
                >
                  <span
                    className={clsx(
                      'inline-flex items-center text-white min-w-0',
                      !isRailCollapsed && 'gap-2.5'
                    )}
                  >
                    <span className="shrink-0 text-white [&>svg]:w-[17px] [&>svg]:h-[17px]">
                      {item.icon}
                    </span>
                    {!isRailCollapsed && (
                      <span className="text-[13px] leading-[18px] text-white truncate">
                        {item.label}
                      </span>
                    )}
                  </span>
                  {!isRailCollapsed && item.badge && (
                    <span className="px-2 py-0.5 rounded-full bg-white/15 text-white text-[11px] leading-[14px] tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );

              return (
                <React.Fragment key={item.to}>
                  {showGroupHeader && (
                    <p className="px-3 pt-3.5 pb-1 first:pt-1 text-[10px] leading-[14px] font-semibold uppercase tracking-[0.09em] text-white/50">
                      {item.group}
                    </p>
                  )}
                  {isRailCollapsed ? (
                    <div className="flex justify-center py-0.5">
                      <Tooltip content={item.label}>{linkNode}</Tooltip>
                    </div>
                  ) : (
                    linkNode
                  )}
                </React.Fragment>
              );
            })}
          </nav>
        </div>

        {/* Bottom Collapse Toggle */}
        {!isMobileDrawer && (
          <div className="p-2.5 border-t border-white/10 shrink-0">
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label={isRailCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="w-full h-9 rounded flex items-center justify-center gap-2 text-white hover:bg-white/10 transition-colors duration-state-change text-[12.5px]"
            >
              {isRailCollapsed ? (
                <ChevronRight className="w-4 h-4 text-white" strokeWidth={1.75} />
              ) : (
                <>
                  <ChevronLeft className="w-4 h-4 text-white" strokeWidth={1.75} />
                  <span className="text-white">Collapse sidebar</span>
                </>
              )}
            </button>
          </div>
        )}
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

      {/* Main Workspace Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header
          className={clsx(
            'sticky top-0 z-20 h-topbar-height bg-card-background/92 backdrop-blur-xl px-unit-4 lg:px-content-pad flex items-center justify-between gap-3 transition-all duration-200',
            headerScrolled
              ? 'border-b border-[#CBD5E1] shadow-[0_8px_24px_-10px_rgba(16,36,58,0.1)]'
              : 'border-b border-border'
          )}
        >
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden w-10 h-10 rounded border border-border inline-flex items-center justify-center text-heading"
            >
              <Menu className="w-5 h-5" strokeWidth={1.75} />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[13.5px] min-w-0">
              <span className="text-body font-medium truncate hidden sm:inline max-w-[220px]">
                {tenantName || portalTitle}
              </span>
              <span className="text-muted hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-heading truncate">
                {activeItem?.label ?? portalTitle}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            {/* Live Non-Custodial Ledger Health Pill */}
            <span className="hidden xl:inline-flex items-center gap-1.5 h-8 px-2.5 rounded-full bg-teal-tint border border-teal/20 text-[11.5px] font-semibold text-teal-text">
              <span className="w-1.5 h-1.5 rounded-full bg-teal" aria-hidden="true" />
              Direct Settlement Active
            </span>

            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="group h-9 px-3 rounded border border-border bg-main-background hover:bg-card-background hover:border-primary-blue/45 hover:shadow-sm text-body text-[13px] inline-flex items-center gap-2.5 transition-all duration-150"
            >
              <Search className="w-3.5 h-3.5 text-body group-hover:text-primary-blue transition-colors" strokeWidth={1.75} />
              <span className="hidden md:inline text-body group-hover:text-heading transition-colors">
                Quick search...
              </span>
              <kbd className="px-1.5 py-0.5 rounded-sm bg-card-background border border-border text-[11px] font-semibold text-heading tabular-nums">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => onLocaleChange(locale === 'en' ? 'es' : 'en')}
              aria-label="Switch interface language"
              className="h-9 px-2.5 rounded border border-border bg-card-background hover:bg-secondary-background text-heading text-[12px] font-semibold inline-flex items-center gap-1.5 uppercase"
            >
              <Globe className="w-3.5 h-3.5 text-primary-blue" strokeWidth={1.75} />
              <span>{locale}</span>
            </button>

            <DropdownMenu
              trigger={
                <button
                  type="button"
                  className="h-10 pl-2 pr-2.5 rounded hover:bg-secondary-background inline-flex items-center gap-2.5 text-left transition-colors"
                >
                  <span className="w-7 h-7 rounded-full bg-primary-navy text-white text-[11.5px] font-semibold inline-flex items-center justify-center uppercase">
                    {userName.slice(0, 2)}
                  </span>
                  <span className="hidden md:block max-w-[148px]">
                    <span className="text-[13px] leading-[17px] font-semibold text-heading block truncate">
                      {userName}
                    </span>
                    <span className="text-[11.5px] leading-[15px] text-body block truncate">
                      {userEmail}
                    </span>
                  </span>
                </button>
              }
              items={[
                {
                  id: 'public-home',
                  label: 'Public Website',
                  icon: <UserCircle className="w-4 h-4 text-body" strokeWidth={1.75} />,
                  onSelect: () => navigate('/'),
                },
                {
                  id: 'logout',
                  label: locale === 'es' ? 'Cerrar Sesión' : 'Sign out',
                  icon: <LogOut className="w-4 h-4" strokeWidth={1.75} />,
                  danger: true,
                  dividerBefore: true,
                  onSelect: onLogout,
                },
              ]}
            />
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1440px] mx-auto p-unit-4 lg:p-content-pad space-y-6">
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
