import Button from '@mui/material/Button';
import { Link, type RouteObject } from 'react-router';
import { NewPasswordPage } from '@/features/auth/NewPasswordPage';
import { ExercisesPage } from '@/features/exercises/ExercisesPage';
import { HistoryPage } from '@/features/history/HistoryPage';
import { WorkoutPage } from '@/features/history/WorkoutPage';
import { HomePage } from '@/features/home/HomePage';
import { ExercisePage } from '@/features/progress/ExercisePage';
import { SettingsPage } from '@/features/settings/SettingsPage';
import { ActiveWorkoutPage } from '@/features/workouts/ActiveWorkoutPage';
import { Page } from '@/shared/ui/Page';
import { AppLayout } from './AppLayout';
import { AuthGate } from './AuthGate';
import { ErrorPage } from './ErrorPage';

function NotFoundPage() {
  return (
    <Page title="Page not found">
      <Button component={Link} to="/" variant="contained">
        Go to Train
      </Button>
    </Page>
  );
}

export const routes: RouteObject[] = [
  {
    element: <AuthGate />,
    errorElement: <ErrorPage />,
    children: [
      { path: 'new-password', element: <NewPasswordPage /> },
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <HomePage /> },
          { path: 'workout', element: <ActiveWorkoutPage /> },
          { path: 'history', element: <HistoryPage /> },
          { path: 'history/:workoutId', element: <WorkoutPage /> },
          { path: 'exercises', element: <ExercisesPage /> },
          { path: 'exercises/:exerciseId', element: <ExercisePage /> },
          { path: 'settings', element: <SettingsPage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
];
