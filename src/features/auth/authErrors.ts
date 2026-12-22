import { isAuthError } from '@supabase/supabase-js';

const MESSAGES: Record<string, string> = {
  invalid_credentials: 'That email and password don’t match an account.',
  email_not_confirmed: 'Confirm your email first. The link is in your inbox.',
  user_already_exists: 'There’s already an account with that email. Sign in instead.',
  weak_password: 'Choose a longer password, with at least 8 characters.',
  same_password: 'That’s already your password. Choose a different one.',
  over_email_send_rate_limit: 'Too many emails were sent. Wait a few minutes and try again.',
  over_request_rate_limit: 'Too many tries. Wait a few minutes and try again.',
};

/** Turns an auth failure into something the person can act on. */
export function authErrorMessage(error: unknown): string {
  if (isAuthError(error)) {
    const known = error.code ? MESSAGES[error.code] : undefined;
    if (known) return known;
    if (error.status && error.status >= 400 && error.status < 500) return error.message;
  }
  return 'Couldn’t reach the server. Check your connection and try again.';
}
