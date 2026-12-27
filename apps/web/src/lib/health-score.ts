/** Render the backend's weighted health dimension as its actual score/max. */
export function formatHealthDimension(dimension: unknown): string {
  if (typeof dimension !== 'object' || dimension === null) return '—';
  const { score, max } = dimension as { score?: unknown; max?: unknown };
  if (typeof score !== 'number' || !Number.isFinite(score)) return '—';
  if (typeof max !== 'number' || !Number.isFinite(max) || max <= 0) return '—';
  return `${score}/${max}`;
}
