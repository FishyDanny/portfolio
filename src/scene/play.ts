import { skills } from '../data/skills';
import { sceneClock } from './clock';
import { nodeById } from './graph';
import { lastFired } from './glow';
import type { FishState } from './steer';
import { setSceneState } from './store';

/** How close the fish must swim to a node to touch it, in world units. */
export const TOUCH_RADIUS = 0.95;
/** How many links between touched skills stay drawn. */
export const MAX_LINKS = 14;

export const player: FishState = { x: 0, y: 0, heading: 0 };

export const playInput = {
  /** Where the pointer or finger is asking the fish to go, or null. */
  pointerTarget: null as { x: number; y: number } | null,
  keys: new Set<string>(),
};

export const playLinks: [string, string][] = [];
/** Bumped whenever playLinks changes, so the scene redraws the links only then. */
export const playLinksVersion = { value: 0 };
let previousTouched: string | null = null;
let lastTouched: string | null = null;
let stepIndex = -1;

export function resetPlay(startX: number, startY: number): void {
  player.x = startX;
  player.y = startY;
  player.heading = 0;
  playInput.pointerTarget = null;
  playInput.keys.clear();
  playLinks.length = 0;
  playLinksVersion.value++;
  previousTouched = null;
  lastTouched = null;
  stepIndex = -1;
  setSceneState({ playSkillId: null });
}

/** Records a touch: the node glows, links to the one before, and its proof is shown. */
export function touch(id: string): void {
  if (previousTouched && previousTouched !== id) {
    playLinks.push([previousTouched, id]);
    if (playLinks.length > MAX_LINKS) playLinks.shift();
    playLinksVersion.value++;
  }
  previousTouched = id;
  lastTouched = id;
  lastFired.set(id, sceneClock.t);
  setSceneState({ playSkillId: id });
}

export function getLastTouched(): string | null {
  return lastTouched;
}

export function clearLastTouched(): void {
  lastTouched = null;
}

/** Reduced-motion play: move the fish straight to the next or previous skill. */
export function stepPlayer(direction: 1 | -1): void {
  stepIndex = (stepIndex + direction + skills.length) % skills.length;
  const skill = skills[stepIndex]!;
  const p = nodeById.get(skill.id)!.position;
  player.x = p.x;
  player.y = p.y;
  touch(skill.id);
}
