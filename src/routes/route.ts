import React, { Suspense, lazy } from 'react';
import { Navigate, type RouteObject, useRoutes } from 'react-router-dom';
import { PublicLayout } from '../pages/public/PublicLayout';
import { HomePage } from '../pages/public/HomePage';

// Lazy-loaded Route Bundles for Instant Initial Page Load & Fast Navigation
const LoginPage = lazy(() => import('../pages/auth/LoginPage'));
const SignUpPage = lazy(() => import('../pages/auth/SignUpPage'));
const ForgotPasswordPage = lazy(() => import('../pages/auth/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('../pages/auth/ResetPasswordPage'));

const FeaturesPage = lazy(() =>
  import('../pages/public/MarketingSectionPages').then((m) => ({ default: m.FeaturesPage }))
);
const AudienceSolutionPage = lazy(() =>
  import('../pages/public/MarketingSectionPages').then((m) => ({ default: m.AudienceSolutionPage }))
);
const MarketplacePreviewPage = lazy(() =>
  import('../pages/public/MarketingSectionPages').then((m) => ({
    default: m.MarketplacePreviewPage,
  }))
);
const PricingPage = lazy(() =>
  import('../pages/public/MarketingSectionPages').then((m) => ({ default: m.PricingPage }))
);
const InfoResourcesPage = lazy(() =>
  import('../pages/public/MarketingSectionPages').then((m) => ({ default: m.InfoResourcesPage }))
);

const SuperAdminPortal = lazy(() =>
  import('../pages/super-admin/SuperAdminPortal').then((m) => ({ default: m.SuperAdminPortal }))
);
const AdminPortal = lazy(() => import('../pages/admin/AdminPortal'));
const CollectorPortal = lazy(() => import('../pages/collector/CollectorPortal'));
const DebtorPortal = lazy(() => import('../pages/debtor/DebtorPortal'));
const RolePortalWorkspace = lazy(() =>
  import('../pages/portals/RolePortalWorkspace').then((m) => ({ default: m.RolePortalWorkspace }))
);

function RouteLoadingFallback(): React.ReactElement {
  return React.createElement(
    'div',
    {
      className:
        'min-h-[240px] flex items-center justify-center font-small text-small text-body',
    },
    'Loading workspace...'
  );
}

export const webRouteObjects: RouteObject[] = [
  // Standalone Full-Screen Split Authentication Routes
  {
    path: 'login',
    element: React.createElement(LoginPage),
  },
  {
    path: 'signup',
    element: React.createElement(SignUpPage),
  },
  {
    path: 'register',
    element: React.createElement(SignUpPage),
  },
  {
    path: 'free-trial',
    element: React.createElement(SignUpPage),
  },
  {
    path: 'forgot-password',
    element: React.createElement(ForgotPasswordPage),
  },
  {
    path: 'reset-password',
    element: React.createElement(ResetPasswordPage),
  },
  {
    path: 'reset-password/:token',
    element: React.createElement(ResetPasswordPage),
  },

  // Main Domain Public Website Routes (Section 21)
  {
    element: React.createElement(PublicLayout),
    children: [
      { index: true, element: React.createElement(HomePage) },
      { path: 'features', element: React.createElement(FeaturesPage) },
      {
        path: 'solutions',
        element: React.createElement(AudienceSolutionPage, { audience: 'all' }),
      },
      {
        path: 'for-creditors',
        element: React.createElement(AudienceSolutionPage, { audience: 'creditors' }),
      },
      {
        path: 'for-debtors',
        element: React.createElement(AudienceSolutionPage, { audience: 'debtors' }),
      },
      {
        path: 'for-agencies',
        element: React.createElement(AudienceSolutionPage, { audience: 'agencies' }),
      },
      {
        path: 'for-legal',
        element: React.createElement(AudienceSolutionPage, { audience: 'legal' }),
      },
      {
        path: 'marketplace/collections',
        element: React.createElement(MarketplacePreviewPage, { kind: 'collections' }),
      },
      {
        path: 'marketplace/legal',
        element: React.createElement(MarketplacePreviewPage, { kind: 'legal' }),
      },
      { path: 'pricing', element: React.createElement(PricingPage) },
      {
        path: 'resources',
        element: React.createElement(InfoResourcesPage, { page: 'resources' }),
      },
      { path: 'about', element: React.createElement(InfoResourcesPage, { page: 'about' }) },
      { path: 'contact', element: React.createElement(InfoResourcesPage, { page: 'contact' }) },
    ],
  },

  // 7 Role-Prefixed Portal Routes on Main Domain
  {
    path: 'super-admin/*',
    element: React.createElement(SuperAdminPortal),
  },
  {
    path: 'admin/*',
    element: React.createElement(AdminPortal),
  },
  {
    path: 'collector/*',
    element: React.createElement(CollectorPortal),
  },
  {
    path: 'agency/*',
    element: React.createElement(RolePortalWorkspace, { portalPrefix: 'agency' }),
  },
  {
    path: 'legal/*',
    element: React.createElement(RolePortalWorkspace, { portalPrefix: 'legal' }),
  },
  {
    path: 'debtor/*',
    element: React.createElement(DebtorPortal),
  },
  {
    path: 'auditor/*',
    element: React.createElement(RolePortalWorkspace, { portalPrefix: 'auditor' }),
  },

  // Fallback Redirect
  {
    path: '*',
    element: React.createElement(Navigate, { to: '/', replace: true }),
  },
];

export function WebRoutes(): React.ReactElement | null {
  const element = useRoutes(webRouteObjects);
  return React.createElement(
    Suspense,
    { fallback: React.createElement(RouteLoadingFallback) },
    element
  );
}

export default WebRoutes;
