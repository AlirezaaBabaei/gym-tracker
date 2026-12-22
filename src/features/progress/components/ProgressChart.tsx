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

/** One paper square. Every value on the axis is two squares apart. */
const SQUARE = 26;
const PADDING = { top: SQUARE, right: SQUARE / 2, bottom: SQUARE, left: SQUARE * 2 };

export function ProgressChart({ points, label, formatValue }: ProgressChartProps) {
  const [ref, width] = useElementWidth<HTMLDivElement>(600);
  const [selected, setSelected] = useState<number | null>(null);
  const activeIndex = Math.min(selected ?? points.length - 1, points.length - 1);

  const values = points.map((point) => point.value);
  const times = points.map((point) => Date.parse(point.date));
  const ticks = niceTicks(Math.min(...values), Math.max(...values));
  const height = PADDING.top + (ticks.length - 1) * SQUARE * 2 + PADDING.bottom;
  const best = values.indexOf(Math.max(...values));
  const x = linearScale(
    [Math.min(...times), Math.max(...times)],
    [PADDING.left, width - PADDING.right],
  );
  const y = linearScale([ticks[0] ?? 0, ticks.at(-1) ?? 1], [height - PADDING.bottom, PADDING.top]);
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
      <p aria-live="polite">
        <span className="font-pen text-number text-pen">{formatValue(active.value)}</span>{' '}
        <span className="text-sm">{formatDay(active.date)}</span>
      </p>
      <svg
        role="img"
        aria-label={`${label}, ${points.length} workouts, from ${formatValue(first.value)} to ${formatValue(last.value)}. Use the arrow keys to step through them.`}
        tabIndex={0}
        width={width}
        height={height}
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
              className="stroke-pencil/30"
            />
            <text
              x={PADDING.left - 8}
              y={y(tick)}
              textAnchor="end"
              dominantBaseline="middle"
              className="fill-print text-sm tabular-nums"
            >
              {tick.toLocaleString('en')}
            </text>
          </g>
        ))}
        <text x={PADDING.left} y={height - 6} className="fill-print text-sm">
          {formatDay(first.date)}
        </text>
        <text
          x={width - PADDING.right}
          y={height - 6}
          textAnchor="end"
          className="fill-print text-sm"
        >
          {formatDay(last.date)}
        </text>
        <line
          x1={active.x}
          x2={active.x}
          y1={PADDING.top}
          y2={height - PADDING.bottom}
          className="stroke-pencil"
        />
        <polyline
          points={marks.map((mark) => `${mark.x},${mark.y}`).join(' ')}
          fill="none"
          strokeWidth={2}
          strokeLinejoin="round"
          strokeLinecap="round"
          className="stroke-pen"
        />
        {marks.map((mark, index) => (
          <path
            key={mark.date}
            d={`M${mark.x - 4} ${mark.y - 4}l8 8m0-8l-8 8`}
            strokeWidth={index === activeIndex ? 3.5 : 2}
            strokeLinecap="round"
            className="stroke-pen"
          />
        ))}
        {marks[best] && (
          <ellipse
            cx={marks[best].x}
            cy={marks[best].y}
            rx={12}
            ry={10}
            fill="none"
            strokeWidth={2}
            transform={`rotate(-14 ${marks[best].x} ${marks[best].y})`}
            className="stroke-red-pen"
          />
        )}
      </svg>
    </div>
  );
}
