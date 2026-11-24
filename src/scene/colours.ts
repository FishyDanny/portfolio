import { Color } from 'three';
import { palette, type PaletteKey } from '../styles/palette';

const cache = new Map<PaletteKey, Color>();

export function paletteColour(key: PaletteKey): Color {
  let colour = cache.get(key);
  if (!colour) {
    colour = new Color(palette[key]);
    cache.set(key, colour);
  }
  return colour;
}
