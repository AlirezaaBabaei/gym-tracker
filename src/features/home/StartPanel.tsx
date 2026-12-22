import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useNavigate } from 'react-router';
import { EQUIPMENT_PICTURES } from '@/features/exercises/components/EquipmentPicture';
import { useDraft } from '@/features/workouts/draftContext';
import { formatTime } from '@/shared/lib/dates';

const longDate = new Intl.DateTimeFormat('en-GB', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

/** Starts a workout, or goes back to the one in progress. */
export function StartPanel() {
  const { draft, start } = useDraft();
  const navigate = useNavigate();

  return (
    <Box
      component="section"
      sx={{
        position: 'relative',
        overflow: 'hidden',
        minHeight: { xs: 236, md: 280 },
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        p: { xs: 2.5, md: 4 },
        borderRadius: { xs: '0 0 28px 28px', md: '28px' },
        bgcolor: 'picture.ground',
        color: 'picture.ink',
      }}
    >
      <Box
        component="img"
        src={EQUIPMENT_PICTURES.dumbbell}
        alt=""
        sx={{
          position: 'absolute',
          right: { xs: -84, md: 24 },
          bottom: { xs: -52, md: -72 },
          width: { xs: 280, md: 420 },
        }}
      />
      <Box sx={{ position: 'relative' }}>
        <Typography variant="h1">{draft ? draft.name : 'Train'}</Typography>
        <Typography sx={{ mt: 0.5, fontWeight: 500 }}>
          {draft ? `Started ${formatTime(draft.startedAt)}` : longDate.format(new Date())}
        </Typography>
      </Box>
      <Button
        variant="contained"
        size="large"
        onClick={() => {
          start();
          void navigate('/workout');
        }}
        sx={{
          position: 'relative',
          minHeight: 56,
          px: 3.5,
          fontSize: '1.125rem',
          // The panel is light in both colour schemes, so its button is dark in both.
          '&, &:hover': { bgcolor: '#12483f', color: '#fff' },
        }}
      >
        {draft ? 'Continue workout' : 'Start workout'}
      </Button>
    </Box>
  );
}
