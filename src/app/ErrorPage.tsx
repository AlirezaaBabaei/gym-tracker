import { Page } from '@/shared/ui/Page';
import { buttonStyles } from '@/shared/ui/buttonStyles';

/** The last resort when a page crashes. A full reload clears whatever went wrong. */
export function ErrorPage() {
  return (
    <Page title="Something broke">
      <p className="mb-4">Your saved workouts are safe, and so is a workout in progress.</p>
      <a href="/" className={buttonStyles('primary')}>
        Reload the app
      </a>
    </Page>
  );
}
