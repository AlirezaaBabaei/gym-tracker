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

const HEIGHT = 220;
const PADDING = { top: 14, right: 12, bottom: 28, left: 48 };

export function ProgressChart({ points, label, formatValue }: ProgressChartProps) {
  const [ref, width] = useElementWidth<HTMLDivElement>(600);
  const [selected, setSelected] = useState<number | null>(null);
  const activeIndex = Math.min(selected ?? points.length - 1, points.length - 1);

  const values = points.map((point) => point.value);
  const times = points.map((point) => Date.parse(point.date));
  const ticks = niceTicks(Math.min(...values), Math.max(...values));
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
      <p className="mb-2" aria-live="polite">
        <span className="text-3xl font-bold condensed">{formatValue(active.value)}</span>{' '}
        <span className="text-ink-soft">{formatDay(active.date)}</span>
      </p>
      <svg
        role="img"
        aria-label={`${label}, ${points.length} workouts, from ${formatValue(first.value)} to ${formatValue(last.value)}. Use the arrow keys to step through them.`}
        tabIndex={0}
        width={width}
        height={HEIGHT}
        className="block touch-pan-y"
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
              className="stroke-rule"
            />
            <text
              x={PADDING.left - 8}
              y={y(tick)}
              textAnchor="end"
              dominantBaseline="middle"
              className="fill-ink-soft text-xs tabular-nums"
            >
              {tick.toLocaleString('en')}
            </text>
          </g>
        ))}
        <text x={PADDING.left} y={HEIGHT - 6} className="fill-ink-soft text-xs">
          {formatDay(first.date)}
        </text>
        <text
          x={width - PADDING.right}
          y={HEIGHT - 6}
          textAnchor="end"
          className="fill-ink-soft text-xs"
        >
          {formatDay(last.date)}
        </text>
        <line
          x1={active.x}
          x2={active.x}
          y1={PADDING.top}
          y2={HEIGHT - PADDING.bottom}
          className="stroke-field"
        />
        <polyline
          points={marks.map((mark) => `${mark.x},${mark.y}`).join(' ')}
          fill="none"
          strokeWidth={2}
          strokeLinejoin="round"
          strokeLinecap="round"
          className="stroke-chart-line"
        />
        <circle
          cx={active.x}
          cy={active.y}
          r={5}
          strokeWidth={2}
          className="fill-chart-line stroke-floor"
        />
      </svg>
    </div>
  );
}
