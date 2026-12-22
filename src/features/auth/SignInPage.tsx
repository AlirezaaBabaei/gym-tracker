import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { ErrorMessage } from '@/shared/ui/Message';
import { sendPasswordReset, signIn, signUp } from './authActions';
import { authErrorMessage } from './authErrors';
import { AuthLayout } from './AuthLayout';

type Mode = 'sign-in' | 'sign-up' | 'reset';

const TITLES: Record<Mode, string> = {
  'sign-in': 'Sign in',
  'sign-up': 'Create account',
  reset: 'Reset password',
};

const SUBMIT_LABELS: Record<Mode, string> = {
  'sign-in': 'Sign in',
  'sign-up': 'Create account',
  reset: 'Email me a reset link',
};

/** Shown in place of any page while signed out. */
export function SignInPage() {
  const [mode, setMode] = useState<Mode>('sign-in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const submit = useMutation({
    /** Resolves to a message when there is something left to do by email. */
    mutationFn: async (): Promise<string | null> => {
      switch (mode) {
        case 'sign-in':
          await signIn({ email, password });
          return null;
        case 'sign-up': {
          const { needsConfirmation } = await signUp({ email, password });
          return needsConfirmation
            ? `Check ${email} for a link to confirm your account, then sign in.`
            : null;
        }
        case 'reset':
          await sendPasswordReset(email);
          return `If ${email} has an account, a reset link is on its way.`;
      }
    },
  });

  const switchTo = (next: Mode) => {
    submit.reset();
    setPassword('');
    setMode(next);
  };

  return (
    <AuthLayout title={TITLES[mode]}>
      {submit.data ? (
        <Alert severity="success" role="status">
          {submit.data}
        </Alert>
      ) : (
        <Box
          component="form"
          sx={{ display: 'grid', gap: 2 }}
          onSubmit={(event) => {
            event.preventDefault();
            submit.mutate();
          }}
        >
          <TextField
            label="Email"
            type="email"
            name="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          {mode !== 'reset' && (
            <TextField
              label="Password"
              type="password"
              name="password"
              required
              autoComplete={mode === 'sign-up' ? 'new-password' : 'current-password'}
              slotProps={{ htmlInput: { minLength: mode === 'sign-up' ? 8 : undefined } }}
              helperText={mode === 'sign-up' ? 'At least 8 characters.' : undefined}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          )}
          {submit.isError && <ErrorMessage>{authErrorMessage(submit.error)}</ErrorMessage>}
          <Button type="submit" variant="contained" size="large" disabled={submit.isPending}>
            {SUBMIT_LABELS[mode]}
          </Button>
        </Box>
      )}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', mx: -2 }}>
        {mode === 'sign-in' ? (
          <>
            <Button onClick={() => switchTo('sign-up')}>Create account</Button>
            <Button onClick={() => switchTo('reset')}>Forgot password?</Button>
          </>
        ) : (
          <Button onClick={() => switchTo('sign-in')}>Back to sign in</Button>
        )}
      </Box>
    </AuthLayout>
  );
}
