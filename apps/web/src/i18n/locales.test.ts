import { describe, expect, it } from 'vitest';

import { activeLocaleCodes, getLocaleRecord, localeCodes } from './locales';

describe('UrjaSutra locale registry', () => {
  it('defines English plus all 22 supported Indian locales', () => {
    expect(localeCodes).toHaveLength(23);
    expect(getLocaleRecord('ur').dir).toBe('rtl');
    expect(getLocaleRecord('ks').dir).toBe('rtl');
    expect(getLocaleRecord('mr').script).toBe('Devanagari');
  });

  it('supports Marathi (default), Hindi, and English as active locales', () => {
    expect(activeLocaleCodes).toEqual(['mr', 'hi', 'en']);
  });
});
