/**
 * Colours the 3D scene reads. They mirror tokens.css one for one, and a unit
 * test keeps the two in step, so the scene never hard-codes a hex value.
 */
export const palette = {
  paper: '#ffffff',
  ink: '#1b1035',
  violet: '#5b2ee6',
  'violet-deep': '#3a1fb0',
  lilac: '#ece6ff',
  line: '#d9cff9',
  tank: '#170b40',
  'tank-line': '#3b2a86',
  'tank-ink': '#f4f0ff',
  ember: '#ff7a1a',
  'ember-on-tank': '#ff9447',
  code: '#e7e0ff',
  'code-on-tank': '#2c1c6b',
  'violet-on-tank': '#8f7be0',
  'fish-on-tank': '#6d58d6',
  'fish-deep-on-tank': '#4c38b8',
  'ember-deep': '#e0600a',
} as const;

export type PaletteKey = keyof typeof palette;
