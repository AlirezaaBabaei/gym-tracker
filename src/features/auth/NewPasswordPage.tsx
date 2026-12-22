import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ErrorMessage } from '@/shared/ui/Message';
import { changePassword } from './authActions';
import { authErrorMessage } from './authErrors';
import { AuthLayout } from './AuthLayout';

/** Where the link in a password reset email lands. The link itself signs the person in. */
export function NewPasswordPage() {
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const save = useMutation({
    mutationFn: changePassword,
    onSuccess: () => void navigate('/', { replace: true }),
  });

  return (
    <AuthLayout title="Choose a new password">
      <Box
        component="form"
        sx={{ display: 'grid', gap: 2 }}
        onSubmit={(event) => {
          event.preventDefault();
          save.mutate(password);
        }}
      >
        <TextField
          label="New password"
          type="password"
          autoComplete="new-password"
          required
          slotProps={{ htmlInput: { minLength: 8 } }}
          helperText="At least 8 characters."
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        {save.isError && <ErrorMessage>{authErrorMessage(save.error)}</ErrorMessage>}
        <Button type="submit" variant="contained" size="large" disabled={save.isPending}>
          Save password
        </Button>
      </Box>
    </AuthLayout>
  );
}
