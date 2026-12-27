import { describe, expect, it } from 'vitest';
import { formatHealthDimension } from './health-score';

describe('backend structured energy-health score display', () => {
  it('renders the weighted dimensions using score and actual maximum', () => {
    expect(formatHealthDimension({ name: 'Demand Management', score: 18, max: 20 })).toBe('18/20');
    expect(formatHealthDimension({ name: 'Power Factor', score: 4, max: 20 })).toBe('4/20');
    expect(formatHealthDimension({ name: 'Cost Efficiency', score: 7, max: 15 })).toBe('7/15');
  });

  it('does not render missing or malformed data as a numeric score', () => {
    expect(formatHealthDimension(undefined)).toBe('—');
    expect(formatHealthDimension({ score: 7 })).toBe('—');
    expect(formatHealthDimension({ score: Infinity, max: 20 })).toBe('—');
    expect(formatHealthDimension({ score: 0, max: 20 })).toBe('0/20');
  });
});
