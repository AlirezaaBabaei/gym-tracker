import Box from '@mui/material/Box';
import ListItemButton from '@mui/material/ListItemButton';
import { Link, useNavigate } from 'react-router';
import { Page } from '@/shared/ui/Page';
import { ExerciseBrowser } from './components/ExerciseBrowser';
import { exerciseRowStyles } from './components/exerciseRowStyles';

export function ExercisesPage() {
  const navigate = useNavigate();
  return (
    <Page title="Exercises">
      <Box sx={{ maxWidth: 960 }}>
        <ExerciseBrowser
          renderRow={(exercise, content) => (
            <ListItemButton
              component={Link}
              to={`/exercises/${exercise.id}`}
              sx={exerciseRowStyles}
            >
              {content}
            </ListItemButton>
          )}
          onCreated={(exercise) => void navigate(`/exercises/${exercise.id}`)}
        />
      </Box>
    </Page>
  );
}
