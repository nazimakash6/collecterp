import React from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  BarChart3,
  Briefcase,
  CalendarClock,
  CreditCard,
  FileSpreadsheet,
  Headphones,
  LayoutDashboard,
  Settings,
  Users,
  Workflow,
} from 'lucide-react';
import { PortalShell } from '../../components';
import { useLocaleStore } from '../../i18n/useLocaleStore';
import { useAuthStore } from '../../stores/authStore';
import { AdminCollectionsOverview } from './AdminCollectionsOverview';
import { AdminDebtorDetail, AdminDebtorsDirectory } from './AdminDebtorsPages';
import { AdminPortfolioAgingPage, AdminReceivablesPage } from './AdminReceivablesPages';
import {
  AdminCaseDetailPage,
  AdminCasesListPage,
  AdminDisputesPage,
} from './AdminCasesPages';
import { AdminWorkflowsAndCommsPage } from './AdminWorkflowsAndCommsPage';
import { AdminCollectorsPage } from './AdminCollectorsPage';
import {
  AdminPaymentsAndAccountingPage,
  AdminPlansAndSettlementsPage,
} from './AdminPlansAndPaymentsPage';
import { AdminSettingsPage } from './AdminSettingsPage';

export const AdminPortal: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { locale, setLocale } = useLocaleStore();

  if (!user) return <Navigate to="/login" replace />;

  const isSuperAdmin = user.roles.some((r) => r.slug === 'platform_super_admin');
  if (!isSuperAdmin && user.portal_prefix !== 'admin') {
    return <Navigate to={`/${user.portal_prefix}`} replace />;
  }

  const navItems = [
    {
      to: '/admin',
      label: 'Overview',
      icon: <LayoutDashboard className="w-5 h-5" strokeWidth={1.75} />,
      end: true,
      group: 'Analytics',
    },
    {
      to: '/admin/aging',
      label: 'Portfolio Aging',
      icon: <BarChart3 className="w-5 h-5" strokeWidth={1.75} />,
      group: 'Analytics',
    },
    {
      to: '/admin/debtors',
      label: 'Debtors',
      icon: <Users className="w-5 h-5" strokeWidth={1.75} />,
      group: 'Portfolio & CRM',
    },
    {
      to: '/admin/receivables',
      label: 'Receivables',
      icon: <FileSpreadsheet className="w-5 h-5" strokeWidth={1.75} />,
      group: 'Portfolio & CRM',
    },
    {
      to: '/admin/cases',
      label: 'Collection Cases',
      icon: <Briefcase className="w-5 h-5" strokeWidth={1.75} />,
      group: 'Recovery Operations',
    },
    {
      to: '/admin/workflows',
      label: 'Dunning Workflows',
      icon: <Workflow className="w-5 h-5" strokeWidth={1.75} />,
      group: 'Recovery Operations',
    },
    {
      to: '/admin/collectors',
      label: 'Internal Collectors',
      icon: <Headphones className="w-5 h-5" strokeWidth={1.75} />,
      group: 'Recovery Operations',
    },
    {
      to: '/admin/payment-plans',
      label: 'Plans & Settlements',
      icon: <CalendarClock className="w-5 h-5" strokeWidth={1.75} />,
      group: 'Treasury & GL',
    },
    {
      to: '/admin/payments',
      label: 'Payments & Ledger',
      icon: <CreditCard className="w-5 h-5" strokeWidth={1.75} />,
      group: 'Treasury & GL',
    },
    {
      to: '/admin/disputes',
      label: 'Disputes & Holds',
      icon: <AlertTriangle className="w-5 h-5" strokeWidth={1.75} />,
      group: 'Governance',
    },
    {
      to: '/admin/settings',
      label: 'Policies & Settings',
      icon: <Settings className="w-5 h-5" strokeWidth={1.75} />,
      group: 'Governance',
    },
  ];

  return (
    <PortalShell
      portalTitle="Creditor Workspace"
      portalBadge="/admin"
      navItems={navItems}
      userName={user.name}
      userEmail={user.email}
      tenantName={user.tenant?.name ?? 'Creditor Organization'}
      locale={locale}
      onLocaleChange={setLocale}
      onLogout={async () => {
        await logout();
        navigate('/login');
      }}
    >
      <Routes>
        <Route index element={<AdminCollectionsOverview />} />
        <Route path="debtors" element={<AdminDebtorsDirectory />} />
        <Route path="debtors/:id" element={<AdminDebtorDetail />} />
        <Route path="receivables" element={<AdminReceivablesPage />} />
        <Route path="aging" element={<AdminPortfolioAgingPage />} />
        <Route path="cases" element={<AdminCasesListPage />} />
        <Route path="cases/:id" element={<AdminCaseDetailPage />} />
        <Route path="workflows" element={<AdminWorkflowsAndCommsPage />} />
        <Route path="collectors" element={<AdminCollectorsPage />} />
        <Route path="payment-plans" element={<AdminPlansAndSettlementsPage />} />
        <Route path="payments" element={<AdminPaymentsAndAccountingPage />} />
        <Route path="reconciliation" element={<AdminPaymentsAndAccountingPage />} />
        <Route path="disputes" element={<AdminDisputesPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </PortalShell>
  );
};

export default AdminPortal;
