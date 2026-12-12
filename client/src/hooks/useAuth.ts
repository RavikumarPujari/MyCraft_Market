import { useCallback } from 'react';
import { authApi } from '@/api/auth';
import { useAuthStore } from '@/store/auth';

export function useAuth() {
  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);
  const refreshToken = useAuthStore((state) => state.refreshToken);
  const setSession = useAuthStore((state) => state.setSession);
  const updateSession = useAuthStore((state) => state.updateSession);
  const clearSession = useAuthStore((state) => state.clearSession);

  const logout = useCallback(async () => {
    try {
      await authApi.logout(refreshToken);
    } finally {
      clearSession();
    }
  }, [refreshToken, clearSession]);

  return {
    user,
    accessToken,
    isAuthenticated: Boolean(accessToken && user),
    role: user?.role ?? null,
    isArtisan: user?.role === 'artisan' || user?.role === 'admin',
    isAdmin: user?.role === 'admin',
    setSession,
    updateSession,
    clearSession,
    logout,
  };
}
