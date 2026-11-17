import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import { Vector3 } from 'three';
import { clusters } from '../data/skills';
import { sceneClock } from './clock';
import { clusterLabels, graphNodes } from './graph';
import { registerDebug } from './debug';
import { placeLabels, type Candidate, type Rect } from './labelPlacement';
import { player } from './play';
import { getSceneState } from './store';

/** How far above its node a label sits, in world units. */
const LABEL_OFFSET = 0.85;
/** In phone play mode, only labels this close to the fish are shown, in world units. */
const NEAR_FISH = 3.2;
const NARROW_PX = 768;
const EDGE = 8;

interface LabelItem {
  element: HTMLDivElement;
  id: string;
  kind: 'node' | 'cluster';
  align: 'left' | 'centre' | 'right';
  x: number;
  y: number;
  z: number;
  inHero: boolean;
  /** Measured once the label is first on screen; 0 until then. */
  width: number;
  height: number;
}

/** How visible a label should be right now, from 0 to 1, before collisions are resolved. */
function labelOpacity(item: LabelItem, narrow: boolean): number {
  const state = getSceneState();
  const reveal = sceneClock.reveal;
  if (item.kind === 'cluster') return state.mode === 'play' ? 1 : reveal;
  if (state.mode === 'play') {
    if (!narrow) return 1;
    const near = Math.hypot(item.x - player.x, item.y - LABEL_OFFSET - player.y) < NEAR_FISH;
    return near || item.id === state.playSkillId ? 1 : 0;
  }
  if (state.stage === 'hero') {
    // On a phone the pipeline sits behind the words, so its labels would only clash with them.
    if (narrow) return 0;
    return item.inHero ? 1 : 0;
  }
  // On a phone the story's captions sit over the map, so only cluster names are shown there.
  if (narrow) return 0;
  return item.inHero ? 1 : reveal;
}

function priorityOf(item: LabelItem): number {
  const state = getSceneState();
  if (item.id === state.playSkillId || item.id === state.focusedSkillId) return 0;
  if (item.kind === 'cluster') return 1;
  if (item.inHero) return 2;
  return 3;
}

function grow(rect: DOMRect, by: number): Rect {
  return { left: rect.left - by, top: rect.top - by, width: rect.width + by * 2, height: rect.height + by * 2 };
}

/**
 * Node and cluster labels as plain DOM text over the canvas, in the page's own
 * font. Each frame they are projected to the screen, then placed so they never
 * cover each other, a caption, the pause control or the visitor's fish.
 */
export default function Labels() {
  const { camera, size, gl } = useThree();
  const projected = useMemo(() => new Vector3(), []);
  const { layer, items } = useMemo(() => {
    const container = document.createElement('div');
    container.className = 'scene-labels';
    const list: LabelItem[] = graphNodes.map((node) => {
      const element = document.createElement('div');
      element.className = 'node-label';
      element.dataset.node = node.id;
      element.textContent = node.label;
      container.appendChild(element);
      return { element, id: node.id, kind: 'node', align: 'centre', x: node.position.x, y: node.position.y + LABEL_OFFSET, z: node.position.z, inHero: node.inHero, width: 0, height: 0 };
    });
    for (const placement of clusterLabels) {
      const element = document.createElement('div');
      element.className = 'cluster-label';
      element.textContent = clusters.find((c) => c.id === placement.id)!.label;
      container.appendChild(element);
      list.push({ element, id: `cluster:${placement.id}`, kind: 'cluster', align: placement.align, x: placement.x, y: placement.y, z: 0, inHero: false, width: 0, height: 0 });
    }
    return { layer: container, items: list };
  }, []);

  useEffect(() => {
    const host = gl.domElement.parentElement;
    host?.appendChild(layer);
    return () => layer.remove();
  }, [gl, layer]);

  useEffect(() => {
    const probe = new Vector3();
    registerDebug({
      screenOf: (id: string) => {
        const node = graphNodes.find((n) => n.id === id);
        if (!node) return null;
        probe.set(node.position.x, node.position.y, node.position.z).project(camera);
        return { x: ((probe.x + 1) / 2) * size.width, y: ((1 - probe.y) / 2) * size.height };
      },
    });
  }, [camera, size]);

  useFrame(() => {
    const host = layer.parentElement?.closest<HTMLElement>('#scene-canvas');
    const ground = sceneClock.ground > 0.5 ? 'tank' : 'paper';
    if (host && host.dataset.ground !== ground) host.dataset.ground = ground;
    const narrow = size.width < NARROW_PX;
    const state = getSceneState();

    const obstacles: Rect[] = [];
    const pause = document.querySelector('.motion-toggle');
    if (pause) obstacles.push(grow(pause.getBoundingClientRect(), 8));
    if (state.mode === 'story' && state.stage !== 'hero') {
      for (const caption of document.querySelectorAll('#story .caption')) {
        const r = caption.getBoundingClientRect();
        if (r.bottom > 0 && r.top < size.height) obstacles.push(grow(r, 14));
      }
    }
    if (state.mode === 'play') {
      projected.set(player.x, player.y, 0.8).project(camera);
      const fx = ((projected.x + 1) / 2) * size.width;
      const fy = ((1 - projected.y) / 2) * size.height;
      obstacles.push({ left: fx - 34, top: fy - 24, width: 68, height: 48 });
      for (const ui of document.querySelectorAll('.play-bar, .proof-card:not(:empty)')) obstacles.push(grow(ui.getBoundingClientRect(), 8));
    }

    const visible: { item: LabelItem; opacity: number; left: number; top: number }[] = [];
    for (const item of items) {
      const opacity = labelOpacity(item, narrow);
      projected.set(item.x, item.y, item.z).project(camera);
      if (projected.z > 1 || opacity < 0.01) {
        item.element.style.opacity = '0';
        continue;
      }
      if (item.width === 0) {
        item.width = item.element.offsetWidth;
        item.height = item.element.offsetHeight;
      }
      const ax = ((projected.x + 1) / 2) * size.width;
      const ay = ((1 - projected.y) / 2) * size.height;
      let left = item.align === 'left' ? ax : item.align === 'right' ? ax - item.width : ax - item.width / 2;
      left = Math.min(Math.max(left, EDGE), size.width - EDGE - item.width);
      const top = Math.min(Math.max(ay - item.height / 2, EDGE), size.height - EDGE - item.height);
      visible.push({ item, opacity, left, top });
    }

    const candidates: Candidate[] = visible.map((v) => ({
      id: v.item.id,
      priority: priorityOf(v.item),
      rect: { left: v.left, top: v.top, width: v.item.width, height: v.item.height },
    }));
    const placements = placeLabels(candidates, obstacles);
    placements.forEach((placement, i) => {
      const v = visible[i]!;
      v.item.element.style.transform = `translate3d(${v.left.toFixed(1)}px, ${(v.top + placement.dy).toFixed(1)}px, 0)`;
      v.item.element.style.opacity = placement.shown ? String(v.opacity) : '0';
    });
  });

  return null;
}
