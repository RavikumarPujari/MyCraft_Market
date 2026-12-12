import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AuthSessionResponse, AuthUser } from '@/types/domain';

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: AuthUser | null;
  otpVerifiedAt: string | null;
  setSession: (session: AuthSessionResponse) => void;
  updateSession: (patch: { accessToken: string; refreshToken?: string; user?: AuthUser }) => void;
  clearSession: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      otpVerifiedAt: null,
      setSession: (session) =>
        set({
          accessToken: session.accessToken,
          refreshToken: session.refreshToken,
          user: session.user,
          otpVerifiedAt: new Date().toISOString(),
        }),
      updateSession: (patch) =>
        set((state) => ({
          accessToken: patch.accessToken,
          refreshToken: patch.refreshToken ?? state.refreshToken,
          user: patch.user ?? state.user,
        })),
      clearSession: () =>
        set({
          accessToken: null,
          refreshToken: null,
          user: null,
          otpVerifiedAt: null,
        }),
    }),
    {
      name: 'craft-market-auth',
    }
  )
);
