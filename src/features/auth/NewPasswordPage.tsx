import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '@/shared/ui/Button';
import { TextField } from '@/shared/ui/Field';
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
      <form
        className="grid gap-4"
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
          minLength={8}
          hint="At least 8 characters."
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        {save.isError && <ErrorMessage>{authErrorMessage(save.error)}</ErrorMessage>}
        <Button type="submit" variant="primary" disabled={save.isPending}>
          Save password
        </Button>
      </form>
    </AuthLayout>
  );
}
