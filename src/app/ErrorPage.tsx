import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { Page } from '@/shared/ui/Page';

/** The last resort when a page crashes. A full reload clears whatever went wrong. */
export function ErrorPage() {
  return (
    <Page title="Something broke">
      <Typography sx={{ mb: 2 }}>
        Your saved workouts are safe, and so is a workout in progress.
      </Typography>
      <Button href="/" variant="contained">
        Reload the app
      </Button>
    </Page>
  );
}
