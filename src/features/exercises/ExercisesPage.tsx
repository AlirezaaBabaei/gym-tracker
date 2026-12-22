import { Link, useNavigate } from 'react-router';
import { Page } from '@/shared/ui/Page';
import { ExerciseBrowser } from './components/ExerciseBrowser';
import { exerciseRowStyles } from './components/exerciseRowStyles';

export function ExercisesPage() {
  const navigate = useNavigate();
  return (
    <Page title="Exercises">
      <div className="max-w-3xl">
        <ExerciseBrowser
          renderRow={(exercise, content) => (
            <Link to={`/exercises/${exercise.id}`} className={exerciseRowStyles}>
              {content}
            </Link>
          )}
          onCreated={(exercise) => void navigate(`/exercises/${exercise.id}`)}
        />
      </div>
    </Page>
  );
}
