import { describe, expect, it } from 'vitest';
import { numberToWordsEs } from '../../src/i18n/numbers-es';

describe('numberToWordsEs', () => {
  it('convierte números clave en español latinoamericano', () => {
    expect(numberToWordsEs(0)).toBe('cero');
    expect(numberToWordsEs(15)).toBe('quince');
    expect(numberToWordsEs(21)).toBe('veintiuno');
    expect(numberToWordsEs(100)).toBe('cien');
    expect(numberToWordsEs(105)).toBe('ciento cinco');
    expect(numberToWordsEs(1000)).toBe('mil');
    expect(numberToWordsEs(21000)).toBe('veintiún mil');
    expect(numberToWordsEs(100000)).toBe('cien mil');
  });
});
