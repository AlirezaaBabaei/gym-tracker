import Box from '@mui/material/Box';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { fromKg, type WeightUnit } from '@/shared/lib/units';
import { measureSession, type ExerciseSession, type Metric } from '../records';
import { ProgressChart } from './ProgressChart';

const WEIGHT_METRICS = [
  { value: 'one-rep-max', label: 'Est. 1RM' },
  { value: 'heaviest', label: 'Heaviest' },
  { value: 'volume', label: 'Volume' },
] as const satisfies { value: Metric; label: string }[];

type WeightMetric = (typeof WEIGHT_METRICS)[number]['value'];

const EXPLANATIONS: Record<WeightMetric, string> = {
  'one-rep-max': 'The most you could likely lift once, estimated from sets of 12 reps or fewer.',
  heaviest: 'The heaviest set of each workout.',
  volume: 'Weight times reps, added up over the workout.',
};

type ExerciseProgressProps = { sessions: ExerciseSession[]; unit: WeightUnit };

export function ExerciseProgress({ sessions, unit }: ExerciseProgressProps) {
  const [weightMetric, setWeightMetric] = useState<WeightMetric>('one-rep-max');
  const usesWeight = sessions.some((session) => measureSession(session, 'heaviest') !== null);
  const metric = usesWeight ? weightMetric : 'reps';

  const points = sessions.flatMap((session) => {
    const value = measureSession(session, metric);
    if (value === null) return [];
    return { date: session.date, value: metric === 'reps' ? value : fromKg(value, unit) };
  });
  const formatValue = (value: number) =>
    metric === 'reps'
      ? `${value} reps`
      : `${value.toLocaleString('en', { maximumFractionDigits: 1 })} ${unit}`;

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2 }}>
      {usesWeight && (
        <div>
          <ToggleButtonGroup
            exclusive
            color="primary"
            aria-label="What to chart"
            value={weightMetric}
            onChange={(_, next: WeightMetric | null) => {
              if (next) setWeightMetric(next);
            }}
          >
            {WEIGHT_METRICS.map((option) => (
              <ToggleButton key={option.value} value={option.value}>
                {option.label}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
          <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
            {EXPLANATIONS[weightMetric]}
          </Typography>
        </div>
      )}
      {points.length >= 2 ? (
        <ProgressChart
          points={points}
          label={
            WEIGHT_METRICS.find((option) => option.value === metric)?.label ?? 'Most reps in a set'
          }
          formatValue={formatValue}
        />
      ) : (
        <Typography>The chart starts once two workouts have numbers for it.</Typography>
      )}
    </Box>
  );
}
