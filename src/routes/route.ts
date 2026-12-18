import React from 'react';
import { Navigate, type RouteObject, useRoutes } from 'react-router-dom';
import { PublicLayout } from '../pages/public/PublicLayout';
import { HomePage } from '../pages/public/HomePage';
import {
  AudienceSolutionPage,
  FeaturesPage,
  InfoResourcesPage,
  MarketplacePreviewPage,
  PricingPage,
} from '../pages/public/MarketingSectionPages';
import { LoginPage } from '../pages/auth/LoginPage';
import { SignUpPage } from '../pages/auth/SignUpPage';
import { ForgotPasswordPage } from '../pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from '../pages/auth/ResetPasswordPage';
import { VerifyEmailPage } from '../pages/auth/VerifyEmailPage';
import { TwoFactorAuthPage } from '../pages/auth/TwoFactorAuthPage';
import { SuperAdminPortal } from '../pages/super-admin/SuperAdminPortal';
import { AdminPortal } from '../pages/admin/AdminPortal';
import { RolePortalWorkspace } from '../pages/portals/RolePortalWorkspace';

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
  {
    path: 'verify-email',
    element: React.createElement(VerifyEmailPage),
  },
  {
    path: 'email-verification',
    element: React.createElement(VerifyEmailPage),
  },
  {
    path: 'two-factor',
    element: React.createElement(TwoFactorAuthPage),
  },
  {
    path: 'two-factor-auth',
    element: React.createElement(TwoFactorAuthPage),
  },
  {
    path: '2fa',
    element: React.createElement(TwoFactorAuthPage),
  },

  // Main Domain Public Website Routes (Section 21)
  {
    element: React.createElement(PublicLayout),
    children: [
      { index: true, element: React.createElement(HomePage) },
      { path: 'features', element: React.createElement(FeaturesPage) },
      { path: 'solutions', element: React.createElement(AudienceSolutionPage, { audience: 'all' }) },
      { path: 'for-creditors', element: React.createElement(AudienceSolutionPage, { audience: 'creditors' }) },
      { path: 'for-debtors', element: React.createElement(AudienceSolutionPage, { audience: 'debtors' }) },
      { path: 'for-agencies', element: React.createElement(AudienceSolutionPage, { audience: 'agencies' }) },
      { path: 'for-legal', element: React.createElement(AudienceSolutionPage, { audience: 'legal' }) },
      {
        path: 'marketplace/collections',
        element: React.createElement(MarketplacePreviewPage, { kind: 'collections' }),
      },
      {
        path: 'marketplace/legal',
        element: React.createElement(MarketplacePreviewPage, { kind: 'legal' }),
      },
      { path: 'pricing', element: React.createElement(PricingPage) },
      { path: 'resources', element: React.createElement(InfoResourcesPage, { page: 'resources' }) },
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
    element: React.createElement(RolePortalWorkspace, { portalPrefix: 'collector' }),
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
    element: React.createElement(RolePortalWorkspace, { portalPrefix: 'debtor' }),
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
  return useRoutes(webRouteObjects);
}

export default WebRoutes;
