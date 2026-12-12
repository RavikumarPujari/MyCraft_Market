import { useState } from 'react';

export interface AuthUser {
  id: string;
  phone: string;
  role: 'buyer' | 'artisan' | 'admin';
  name: string;
}

/** Placeholder auth hook; full phone OTP auth connects in Phase 3. */
export function useAuth() {
  const [user] = useState<AuthUser | null>(null);
  return {
    user,
    isAuthenticated: Boolean(user),
  };
}
