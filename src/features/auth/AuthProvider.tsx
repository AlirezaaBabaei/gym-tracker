import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState, type ReactNode } from 'react';
import { supabase } from '@/shared/db/client';
import { AuthContext, LOCAL_USER, type AuthState } from './authContext';

const initialState: AuthState = supabase
  ? { status: 'loading' }
  : { status: 'signed-in', user: LOCAL_USER };

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [state, setState] = useState(initialState);

  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') queryClient.clear();
      if (!session) {
        setState({ status: 'signed-out' });
        return;
      }
      const user = { id: session.user.id, email: session.user.email ?? null };
      // Token refreshes arrive here too; keep the same object so nothing re-renders.
      setState((current) =>
        current.status === 'signed-in' &&
        current.user.id === user.id &&
        current.user.email === user.email
          ? current
          : { status: 'signed-in', user },
      );
    });
    return () => data.subscription.unsubscribe();
  }, [queryClient]);

  return <AuthContext value={state}>{children}</AuthContext>;
}
