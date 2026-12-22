import { Outlet } from 'react-router';
import { useAuth } from '@/features/auth/authContext';
import { SignInPage } from '@/features/auth/SignInPage';
import { DraftProvider } from '@/features/workouts/DraftProvider';

/** Signed-out visitors see the sign-in page at whatever address they opened. */
export function AuthGate() {
  const auth = useAuth();
  if (auth.status === 'loading') return null;
  if (auth.status === 'signed-out') return <SignInPage />;
  return (
    <DraftProvider key={auth.user.id} userId={auth.user.id}>
      <Outlet />
    </DraftProvider>
  );
}
