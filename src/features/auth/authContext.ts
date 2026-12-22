import { createContext, useContext } from 'react';

export type User = { id: string; email: string | null };

export type AuthState =
  { status: 'loading' } | { status: 'signed-out' } | { status: 'signed-in'; user: User };

/** Used when no Supabase project is configured: one user, stored on this device. */
export const LOCAL_USER: User = { id: 'local', email: null };

export const AuthContext = createContext<AuthState>({ status: 'loading' });

export function useAuth(): AuthState {
  return useContext(AuthContext);
}

/** For pages behind the sign-in wall. */
export function useUser(): User {
  const auth = useAuth();
  if (auth.status !== 'signed-in') throw new Error('useUser needs a signed-in user');
  return auth.user;
}
