/** Pick a column count so every row is as full as possible for n items (rows always fill the width). */
export function fitCols(n: number, opts: number[]): number {
  const max = Math.max(...opts);
  if (n <= max) return Math.max(1, n);
  const exact = [...opts].sort((a, b) => b - a).find((c) => n % c === 0 && c >= 4) ?? [...opts].sort((a, b) => b - a).find((c) => n % c === 0);
  if (exact) return exact;
  return [...opts].sort((a, b) => (n % b) - (n % a) || b - a)[0];
}

/** CSS vars consumed by the `.fit-row` / `.fit-item` classes. */
export function fitVars(n: number): React.CSSProperties {
  return { "--fit-sm": fitCols(n, [2]), "--fit-lg": fitCols(n, [3, 4, 5, 6]), "--fit-xl": fitCols(n, [4, 5, 6]) } as React.CSSProperties;
}
