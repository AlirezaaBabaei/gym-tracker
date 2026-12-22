import { useNavigate } from 'react-router';
import { WorkoutList } from '@/features/history/WorkoutList';
import { useDraft } from '@/features/workouts/draftContext';
import { useWorkouts } from '@/features/workouts/useWorkouts';
import { isSupabaseConfigured } from '@/shared/db/client';
import { Button } from '@/shared/ui/Button';
import { ErrorMessage, Loading } from '@/shared/ui/Message';
import { Page } from '@/shared/ui/Page';
import { WeekStrip } from './WeekStrip';

const RECENT_COUNT = 5;

export function HomePage() {
  const { data: workouts, isPending, isError } = useWorkouts();
  const { draft, start } = useDraft();
  const navigate = useNavigate();

  return (
    <Page title="Train">
      <div className="grid max-w-3xl gap-8">
        <section aria-label="This week">
          <WeekStrip workouts={workouts ?? []} />
        </section>

        <Button
          variant="primary"
          className="min-h-14 text-lg"
          onClick={() => {
            start();
            void navigate('/workout');
          }}
        >
          {draft ? 'Continue workout' : 'Start workout'}
        </Button>

        <section>
          <h2 className="mb-2 text-2xl">Last workouts</h2>
          {isPending && <Loading label="Loading your workouts" />}
          {isError && (
            <ErrorMessage>Your workouts couldn’t be loaded. Check your connection.</ErrorMessage>
          )}
          {workouts?.length === 0 && <p>Nothing logged yet. Your first workout will show here.</p>}
          {workouts && workouts.length > 0 && (
            <WorkoutList workouts={workouts.slice(0, RECENT_COUNT)} />
          )}
        </section>

        {!isSupabaseConfigured && (
          <p className="text-sm text-ink-soft">
            Workouts are saved in this browser only. Clearing its data deletes them.
          </p>
        )}
      </div>
    </Page>
  );
}
