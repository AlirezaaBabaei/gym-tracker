/** Round tick values that cover the data, about four of them. */
export function niceTicks(min: number, max: number): number[] {
  const range = max - min || Math.abs(max) * 0.1 || 1;
  const roughStep = range / 3;
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const step = [1, 2, 2.5, 5, 10].map((n) => n * magnitude).find((n) => n >= roughStep) ?? range;

  const first = Math.max(0, Math.floor(min / step));
  const last = Math.max(first + 1, Math.ceil(max / step));
  return Array.from({ length: last - first + 1 }, (_, index) =>
    Number(((first + index) * step).toPrecision(12)),
  );
}

export function linearScale(domain: [number, number], range: [number, number]) {
  const span = domain[1] - domain[0];
  return (value: number) =>
    span === 0
      ? (range[0] + range[1]) / 2
      : range[0] + ((value - domain[0]) / span) * (range[1] - range[0]);
}
