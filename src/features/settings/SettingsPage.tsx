import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { Link } from 'react-router';
import { signOut } from '@/features/auth/authActions';
import { useUser } from '@/features/auth/authContext';
import { isSupabaseConfigured } from '@/shared/db/client';
import type { WeightUnit } from '@/shared/lib/units';
import { Page } from '@/shared/ui/Page';
import { setWeightUnit, useWeightUnit } from './weightUnit';

export function SettingsPage() {
  const user = useUser();
  const unit = useWeightUnit();
  return (
    <Page title="Settings">
      <Box sx={{ display: 'grid', gap: 5, maxWidth: 560 }}>
        <section>
          <Typography variant="h2" sx={{ mb: 1.5 }}>
            Weights
          </Typography>
          <ToggleButtonGroup
            exclusive
            color="primary"
            aria-label="Weight unit"
            value={unit}
            onChange={(_, next: WeightUnit | null) => {
              if (next) setWeightUnit(next);
            }}
          >
            <ToggleButton value="kg">Kilograms</ToggleButton>
            <ToggleButton value="lb">Pounds</ToggleButton>
          </ToggleButtonGroup>
          <Typography color="textSecondary" sx={{ mt: 1.5 }}>
            Past workouts are converted. A workout in progress keeps the unit it started with.
          </Typography>
        </section>
        <section>
          <Typography variant="h2" sx={{ mb: 1.5 }}>
            {isSupabaseConfigured ? 'Account' : 'Storage'}
          </Typography>
          {isSupabaseConfigured ? (
            <>
              <Typography sx={{ mb: 2, overflowWrap: 'anywhere' }}>
                Signed in as {user.email}
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                <Button component={Link} to="/new-password" variant="outlined">
                  Change password
                </Button>
                <Button onClick={() => void signOut()}>Sign out</Button>
              </Box>
            </>
          ) : (
            <Typography>
              Workouts are saved in this browser only. Connect a Supabase project to sign in and see
              them on every device. The README explains how.
            </Typography>
          )}
        </section>
      </Box>
    </Page>
  );
}
