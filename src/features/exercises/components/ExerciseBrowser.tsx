import Add from '@mui/icons-material/Add';
import Search from '@mui/icons-material/Search';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import InputAdornment from '@mui/material/InputAdornment';
import List from '@mui/material/List';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState, type ReactNode } from 'react';
import { ErrorMessage, Loading } from '@/shared/ui/Message';
import { SelectField } from '@/shared/ui/SelectField';
import { equipmentLabel, muscleLabel, MUSCLES, type Exercise } from '../exercise';
import { NO_FILTER, searchExercises } from '../searchExercises';
import { useExercises } from '../useExercises';
import { EquipmentFilter } from './EquipmentFilter';
import { EquipmentPicture } from './EquipmentPicture';
import { NewExerciseForm } from './NewExerciseForm';

const MUSCLE_OPTIONS = [{ value: 'all', label: 'All muscles' }, ...MUSCLES] as const;
const PAGE_SIZE = 60;

type ExerciseBrowserProps = {
  /** Wraps each row in whatever makes it tappable: a link or a button. */
  renderRow: (exercise: Exercise, content: ReactNode) => ReactNode;
  onCreated: (exercise: Exercise) => void;
  /** Exercises to offer first, before anything is typed. */
  recentIds?: string[];
};

export function ExerciseBrowser({ renderRow, onCreated, recentIds = [] }: ExerciseBrowserProps) {
  const { exercises, isPending, isError } = useExercises();
  const [filter, setFilter] = useState(NO_FILTER);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [creating, setCreating] = useState(false);

  const changeFilter = (change: Partial<typeof NO_FILTER>) => {
    setFilter({ ...filter, ...change });
    setLimit(PAGE_SIZE);
  };

  if (creating) {
    return (
      <NewExerciseForm
        initialName={filter.query}
        initialEquipment={filter.equipment === 'all' ? 'barbell' : filter.equipment}
        onCreated={(exercise) => {
          setCreating(false);
          onCreated(exercise);
        }}
        onCancel={() => setCreating(false)}
      />
    );
  }

  const results = searchExercises(exercises, filter);
  const isFiltered = filter.query !== '' || filter.muscle !== 'all' || filter.equipment !== 'all';
  const recent = isFiltered
    ? []
    : recentIds.flatMap((id) => exercises.find((exercise) => exercise.id === id) ?? []);

  return (
    <Box>
      <Button
        variant="outlined"
        startIcon={<Add />}
        onClick={() => setCreating(true)}
        sx={{ width: { xs: '100%', sm: 'auto' }, mb: 2 }}
      >
        Add your own exercise
      </Button>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '2fr 1fr' }, gap: 1.5 }}>
        <Box
          component="form"
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            // Results show while typing, so the keyboard's search key only has to
            // close the keyboard.
            if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
          }}
        >
          <TextField
            fullWidth
            type="search"
            placeholder="Search exercises"
            autoComplete="off"
            value={filter.query}
            onChange={(event) => changeFilter({ query: event.target.value })}
            slotProps={{
              htmlInput: { 'aria-label': 'Search exercises', enterKeyHint: 'search' },
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              },
            }}
          />
        </Box>
        <SelectField
          label="Muscle"
          options={MUSCLE_OPTIONS}
          value={filter.muscle}
          onChange={(muscle) => changeFilter({ muscle })}
        />
      </Box>
      <Box sx={{ mt: 1, mb: 2 }}>
        <EquipmentFilter
          value={filter.equipment}
          onChange={(equipment) => changeFilter({ equipment })}
        />
      </Box>

      {isPending && <Loading label="Loading exercises" />}
      {isError && (
        <ErrorMessage>Some exercises couldn’t be loaded. Check your connection.</ErrorMessage>
      )}

      {recent.length > 0 && (
        <Box component="section" sx={{ mb: 3 }}>
          <Typography variant="h3" component="h2">
            Recent
          </Typography>
          <ExerciseList exercises={recent} renderRow={renderRow} />
        </Box>
      )}

      {!isPending && (
        <section>
          {recent.length > 0 && (
            <Typography variant="h3" component="h2">
              All exercises
            </Typography>
          )}
          <ExerciseList exercises={results.slice(0, limit)} renderRow={renderRow} />
          {results.length > limit && (
            <Button variant="outlined" fullWidth onClick={() => setLimit(limit + PAGE_SIZE)}>
              Show more ({results.length - limit} left)
            </Button>
          )}
          {results.length === 0 && <Typography>No exercise matches that search.</Typography>}
        </section>
      )}
    </Box>
  );
}

type ExerciseListProps = Pick<ExerciseBrowserProps, 'renderRow'> & { exercises: Exercise[] };

function ExerciseList({ exercises, renderRow }: ExerciseListProps) {
  return (
    <List>
      {exercises.map((exercise) => (
        <li key={exercise.id}>
          {renderRow(
            exercise,
            <>
              <EquipmentPicture equipment={exercise.equipment} size={52} />
              <Box sx={{ minWidth: 0 }}>
                <Typography sx={{ fontWeight: 600, lineHeight: 1.3 }}>{exercise.name}</Typography>
                <Typography variant="body2" color="textSecondary">
                  {muscleLabel(exercise.muscle)}, {equipmentLabel(exercise.equipment).toLowerCase()}
                </Typography>
              </Box>
            </>,
          )}
        </li>
      ))}
    </List>
  );
}
