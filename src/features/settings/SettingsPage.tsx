import { Link } from 'react-router';
import { signOut } from '@/features/auth/authActions';
import { useUser } from '@/features/auth/authContext';
import { isSupabaseConfigured } from '@/shared/db/client';
import { Button } from '@/shared/ui/Button';
import { buttonStyles } from '@/shared/ui/buttonStyles';
import { ChoiceGroup } from '@/shared/ui/ChoiceGroup';
import { Page } from '@/shared/ui/Page';
import { setWeightUnit, useWeightUnit } from './weightUnit';

const UNITS = [
  { value: 'kg', label: 'Kilograms' },
  { value: 'lb', label: 'Pounds' },
] as const;

export function SettingsPage() {
  const user = useUser();
  const unit = useWeightUnit();
  return (
    <Page title="Settings">
      <div className="grid max-w-xl gap-8">
        <section>
          <h2 className="mb-2 text-2xl">Weights</h2>
          <ChoiceGroup legend="Weight unit" options={UNITS} value={unit} onChange={setWeightUnit} />
          <p className="mt-2 text-sm text-ink-soft">
            Past workouts are converted. A workout in progress keeps the unit it started with.
          </p>
        </section>
        <section>
          <h2 className="mb-2 text-2xl">{isSupabaseConfigured ? 'Account' : 'Storage'}</h2>
          {isSupabaseConfigured ? (
            <>
              <p className="mb-3 break-words">Signed in as {user.email}</p>
              <div className="flex flex-wrap gap-2">
                <Link to="/new-password" className={buttonStyles('secondary')}>
                  Change password
                </Link>
                <Button onClick={() => void signOut()}>Sign out</Button>
              </div>
            </>
          ) : (
            <p>
              Workouts are saved in this browser only. Connect a Supabase project to sign in and see
              them on every device. The README explains how.
            </p>
          )}
        </section>
      </div>
    </Page>
  );
}
