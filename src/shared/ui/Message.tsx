import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';
import type { ReactNode } from 'react';

/** Something went wrong, and what to do about it. */
export function ErrorMessage({ children }: { children: ReactNode }) {
  return (
    <Alert severity="error" sx={{ maxWidth: 640 }}>
      {children}
    </Alert>
  );
}

export function Loading({ label = 'Loading' }: { label?: string }) {
  return (
    <Typography role="status" color="textSecondary" sx={{ py: 3 }}>
      {label}…
    </Typography>
  );
}
