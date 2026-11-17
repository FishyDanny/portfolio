import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { contrast } from '../../src/styles/contrast';
import { palette, type PaletteKey } from '../../src/styles/palette';

const tokensCss = readFileSync(fileURLToPath(new URL('../../src/styles/tokens.css', import.meta.url)), 'utf8');

function token(name: string): string {
  const match = tokensCss.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})\\s*;`));
  if (!match?.[1]) throw new Error(`token --${name} is missing from tokens.css`);
  return match[1].toLowerCase();
}

describe('contrast helper', () => {
  it('gives 21:1 for black on white and 1:1 for identical colours', () => {
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 1);
    expect(contrast('#5b2ee6', '#5b2ee6')).toBeCloseTo(1, 5);
  });
});

describe('design tokens', () => {
  it('keep text on the white ground at 4.5:1 or better', () => {
    for (const name of ['ink', 'ink-soft', 'ember-text', 'violet']) {
      expect(contrast(token(name), token('paper')), name).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('keep text on the violet tank at 4.5:1 or better', () => {
    for (const name of ['tank-ink', 'tank-soft', 'ember-on-tank']) {
      expect(contrast(token(name), token('tank')), name).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('keep the focus ring at 3:1 on both grounds', () => {
    expect(contrast(token('focus'), token('paper'))).toBeGreaterThanOrEqual(3);
    expect(contrast(token('focus-on-tank'), token('tank'))).toBeGreaterThanOrEqual(3);
  });

  it('keep the primary action label readable on the signal orange', () => {
    expect(contrast(token('ink'), token('ember'))).toBeGreaterThanOrEqual(4.5);
  });

  it('match the scene palette exactly', () => {
    const keys = Object.keys(palette) as PaletteKey[];
    expect(keys.length).toBeGreaterThan(0);
    for (const key of keys) {
      expect(palette[key], key).toBe(token(key));
    }
  });
});
