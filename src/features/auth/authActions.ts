import { supabase } from '@/shared/db/client';

function connection() {
  if (!supabase) throw new Error('Supabase is not configured');
  return supabase;
}

export type Credentials = { email: string; password: string };

export async function signIn(credentials: Credentials): Promise<void> {
  const { error } = await connection().auth.signInWithPassword(credentials);
  if (error) throw error;
}

/** Resolves to whether the person still has to confirm their email. */
export async function signUp(credentials: Credentials): Promise<{ needsConfirmation: boolean }> {
  const { data, error } = await connection().auth.signUp({
    ...credentials,
    options: { emailRedirectTo: window.location.origin },
  });
  if (error) throw error;
  return { needsConfirmation: data.session === null };
}

export async function sendPasswordReset(email: string): Promise<void> {
  const { error } = await connection().auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/new-password`,
  });
  if (error) throw error;
}

export async function changePassword(password: string): Promise<void> {
  const { error } = await connection().auth.updateUser({ password });
  if (error) throw error;
}

/** Signs out this device only. Works offline too. */
export async function signOut(): Promise<void> {
  await connection().auth.signOut({ scope: 'local' });
}
