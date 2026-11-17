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

/** Writes the colour between the paper and tank versions of a role into `out`. */
export function groundColour(out: Color, onPaper: PaletteKey, onTank: PaletteKey, ground: number): Color {
  return out.copy(paletteColour(onPaper)).lerp(paletteColour(onTank), ground);
}
