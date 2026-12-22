import Typography from '@mui/material/Typography';
import { useState, type KeyboardEvent, type PointerEvent } from 'react';
import { formatDay } from '@/shared/lib/dates';
import { linearScale, niceTicks } from '../chartScale';
import { useElementWidth } from './useElementWidth';

export type ChartPoint = { date: string; value: number };

type ProgressChartProps = {
  /** Oldest first, at least two. */
  points: ChartPoint[];
  label: string;
  formatValue: (value: number) => string;
};

const HEIGHT = 240;
const PADDING = { top: 16, right: 14, bottom: 28, left: 52 };
const LABEL_SIZE = 13;

const ink = {
  line: 'var(--mui-palette-primary-main)',
  record: 'var(--mui-palette-secondary-main)',
  label: 'var(--mui-palette-text-secondary)',
  grid: 'var(--mui-palette-divider)',
  surface: 'var(--mui-palette-background-default)',
};

export function ProgressChart({ points, label, formatValue }: ProgressChartProps) {
  const [ref, width] = useElementWidth<HTMLDivElement>(600);
  const [selected, setSelected] = useState<number | null>(null);
  const activeIndex = Math.min(selected ?? points.length - 1, points.length - 1);

  const values = points.map((point) => point.value);
  const times = points.map((point) => Date.parse(point.date));
  const ticks = niceTicks(Math.min(...values), Math.max(...values));
  const best = values.indexOf(Math.max(...values));
  const x = linearScale(
    [Math.min(...times), Math.max(...times)],
    [PADDING.left, width - PADDING.right],
  );
  const y = linearScale([ticks[0] ?? 0, ticks.at(-1) ?? 1], [HEIGHT - PADDING.bottom, PADDING.top]);
  const marks = points.map((point) => ({
    ...point,
    x: x(Date.parse(point.date)),
    y: y(point.value),
  }));
  const active = marks[activeIndex];
  const first = marks[0];
  const last = marks.at(-1);
  if (!active || !first || !last) return null;

  const selectNearest = (event: PointerEvent<SVGSVGElement>) => {
    const pointerX = event.clientX - event.currentTarget.getBoundingClientRect().left;
    const distances = marks.map((mark) => Math.abs(mark.x - pointerX));
    setSelected(distances.indexOf(Math.min(...distances)));
  };

  const selectWithKeys = (event: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    setSelected(Math.max(0, Math.min(points.length - 1, activeIndex + step)));
  };

  return (
    <div ref={ref}>
      <Typography aria-live="polite" color="textSecondary">
        <Typography variant="h4" component="span" color="textPrimary">
          {formatValue(active.value)}
        </Typography>{' '}
        {formatDay(active.date)}
      </Typography>
      <svg
        role="img"
        aria-label={`${label}, ${points.length} workouts, from ${formatValue(first.value)} to ${formatValue(last.value)}. Use the arrow keys to step through them.`}
        tabIndex={0}
        width={width}
        height={HEIGHT}
        style={{ display: 'block', touchAction: 'pan-y' }}
        onPointerMove={selectNearest}
        onPointerDown={selectNearest}
        onPointerLeave={() => setSelected(null)}
        onKeyDown={selectWithKeys}
      >
        {ticks.map((tick) => (
          <g key={tick}>
            <line
              x1={PADDING.left}
              x2={width - PADDING.right}
              y1={y(tick)}
              y2={y(tick)}
              stroke={ink.grid}
            />
            <text
              x={PADDING.left - 8}
              y={y(tick)}
              textAnchor="end"
              dominantBaseline="middle"
              fill={ink.label}
              fontSize={LABEL_SIZE}
            >
              {tick.toLocaleString('en')}
            </text>
          </g>
        ))}
        <text x={PADDING.left} y={HEIGHT - 6} fill={ink.label} fontSize={LABEL_SIZE}>
          {formatDay(first.date)}
        </text>
        <text
          x={width - PADDING.right}
          y={HEIGHT - 6}
          textAnchor="end"
          fill={ink.label}
          fontSize={LABEL_SIZE}
        >
          {formatDay(last.date)}
        </text>
        <line
          x1={active.x}
          x2={active.x}
          y1={PADDING.top}
          y2={HEIGHT - PADDING.bottom}
          stroke={ink.label}
        />
        <polyline
          points={marks.map((mark) => `${mark.x},${mark.y}`).join(' ')}
          fill="none"
          stroke={ink.line}
          strokeWidth={2.5}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {marks[best] && (
          <circle
            cx={marks[best].x}
            cy={marks[best].y}
            r={7}
            fill={ink.record}
            stroke={ink.surface}
            strokeWidth={2}
          />
        )}
        {activeIndex !== best && (
          <circle
            cx={active.x}
            cy={active.y}
            r={6}
            fill={ink.line}
            stroke={ink.surface}
            strokeWidth={2}
          />
        )}
      </svg>
    </div>
  );
}
