import { create } from 'zustand';
import { apiClient, type ApiEnvelope } from '../services/apiClient';

export type PortalPrefix =
  | 'super-admin'
  | 'admin'
  | 'collector'
  | 'agency'
  | 'legal'
  | 'debtor'
  | 'auditor';

export interface SessionUser {
  id: number;
  uuid: string;
  name: string;
  email: string;
  phone?: string | null;
  job_title?: string | null;
  portal_prefix: PortalPrefix;
  preferred_language_code: string;
  status: string;
  mfa_enabled: boolean;
  last_login_at?: string | null;
  tenant?: {
    id: number;
    uuid: string;
    name: string;
    slug: string;
    tenant_type: string;
    base_currency_code: string;
    default_language_code: string;
    timezone: string;
    status: string;
    verification_status: string;
    fibuin_referral_enabled: boolean;
    optional_ai_enabled: boolean;
  } | null;
  roles: Array<{
    id: number;
    slug: string;
    name: string;
    portal_prefix: PortalPrefix;
  }>;
  permissions: string[];
}

interface AuthState {
  token: string | null;
  user: SessionUser | null;
  hydrating: boolean;
  lastHydratedAt: number;
  setSession: (token: string, user: SessionUser) => void;
  clearSession: () => void;
  hydrateSession: () => Promise<void>;
  logout: () => Promise<void>;
}

const storedUser = (() => {
  try {
    const raw = localStorage.getItem('collecta_session_user');
    return raw ? (JSON.parse(raw) as SessionUser) : null;
  } catch {
    return null;
  }
})();

export const useAuthStore = create<AuthState>((set, get) => ({
  token: localStorage.getItem('collecta_access_token'),
  user: storedUser,
  hydrating: false,
  lastHydratedAt: 0,

  setSession: (token, user) => {
    localStorage.setItem('collecta_access_token', token);
    localStorage.setItem('collecta_session_user', JSON.stringify(user));
    set({ token, user, lastHydratedAt: Date.now() });
  },

  clearSession: () => {
    localStorage.removeItem('collecta_access_token');
    localStorage.removeItem('collecta_session_user');
    set({ token: null, user: null, lastHydratedAt: 0 });
  },

  hydrateSession: async () => {
    const { token, hydrating, lastHydratedAt } = get();
    if (!token || hydrating || Date.now() - lastHydratedAt < 60000) return;
    set({ hydrating: true });
    try {
      const res = await apiClient.get<ApiEnvelope<SessionUser>>('/auth/me');
      localStorage.setItem('collecta_session_user', JSON.stringify(res.data.data));
      set({ user: res.data.data, hydrating: false, lastHydratedAt: Date.now() });
    } catch {
      get().clearSession();
      set({ hydrating: false });
    }
  },

  logout: async () => {
    try {
      if (get().token) {
        await apiClient.post('/auth/logout');
      }
    } catch {
      // Ignore network errors on token revocation
    } finally {
      get().clearSession();
    }
  },
}));
