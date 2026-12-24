import { describe, expect, it } from 'vitest';
import { heroEdges, heroNodes } from '../../src/data/hero';
import { graphClusters, graphSkillEdges, graphSkills } from '../../src/data/skillGraph';
import { clusters, skillEdges, skills, sources } from '../../src/data/skills';

const EXCLUDED = /(C#|\bMySQL\b|\bOR-Tools\b|\bSHAP\b|computer vision|template matching|\bTFT\b|founder|discord)/i;
const PLATFORM = /\b(YouTube|Meta|TikTok)\b/;
const PLATFORM_API = /\b(YouTube|Meta|TikTok)(\s+\w+)?\s+API\b|\bAPI\b[^.]{0,30}\b(YouTube|Meta|TikTok)\b/;
const DIRECTION = /\b(pulled|pulls|posted to|published to)\b/i;

function allPublicText(): string[] {
  return [
    ...clusters.flatMap((c) => [c.label, c.blurb]),
    ...skills.flatMap((s) => [s.label, s.proof]),
    ...heroNodes.map((n) => n.label),
  ];
}

describe('skills data shape', () => {
  it('puts every skill in a known cluster', () => {
    const ids = new Set(clusters.map((c) => c.id));
    for (const skill of skills) expect(ids.has(skill.cluster), skill.id).toBe(true);
  });

  it('has unique skill ids', () => {
    expect(new Set(skills.map((s) => s.id)).size).toBe(skills.length);
  });

  it('only links skills that exist', () => {
    const ids = new Set(skills.map((s) => s.id));
    for (const edge of skillEdges) {
      expect(ids.has(edge.from), edge.from).toBe(true);
      expect(ids.has(edge.to), edge.to).toBe(true);
    }
  });

  it('links every skill to at least one other', () => {
    const linked = new Set(skillEdges.flatMap((e) => [e.from, e.to]));
    for (const skill of skills) expect(linked.has(skill.id), skill.id).toBe(true);
  });

  it('gives every cluster at least three skills', () => {
    for (const cluster of clusters) {
      expect(skills.filter((s) => s.cluster === cluster.id).length, cluster.id).toBeGreaterThanOrEqual(3);
    }
  });

  it('keeps the 3D scene graph data aligned with the skills data', () => {
    expect(graphClusters).toEqual(clusters.map(({ id, label }) => ({ id, label })));
    expect(graphSkills).toEqual(skills.map(({ id, label, cluster }) => ({ id, label, cluster })));
    expect(graphSkillEdges).toEqual(skillEdges);
  });
});

describe('truth rules', () => {
  it('has an exclusion pattern that really matches', () => {
    expect(EXCLUDED.test('C#')).toBe(true);
    expect(EXCLUDED.test('Founder')).toBe(true);
    expect(PLATFORM_API.test('the YouTube Data API')).toBe(true);
    expect(DIRECTION.test('pulled analytics from Meta')).toBe(true);
  });

  it('never names an excluded skill or title', () => {
    for (const text of allPublicText()) expect(EXCLUDED.test(text), text).toBe(false);
  });

  it('keeps numbers and "current" out of Duo Tax proof lines', () => {
    for (const skill of skills.filter((s) => s.source === 'Duo Tax, 2026')) {
      const withoutProductNames = skill.proof.replace(/\bn8n\b/g, '');
      expect(/\d/.test(withoutProductNames), skill.proof).toBe(false);
      expect(/\b(current|present|currently)\b/i.test(skill.proof), skill.proof).toBe(false);
    }
  });

  it('never states a direction or an API for the social platforms', () => {
    for (const text of allPublicText()) {
      expect(PLATFORM_API.test(text), text).toBe(false);
      if (PLATFORM.test(text)) expect(DIRECTION.test(text), text).toBe(false);
    }
  });
});

describe('hero graph', () => {
  it('ties hero nodes to skills that exist', () => {
    const ids = new Set(skills.map((s) => s.id));
    for (const node of heroNodes) {
      if (node.skillId) expect(ids.has(node.skillId), node.id).toBe(true);
    }
  });

  it('only fires along edges between hero nodes', () => {
    const ids = new Set(heroNodes.map((n) => n.id));
    for (const edge of heroEdges) {
      expect(ids.has(edge.from), edge.from).toBe(true);
      expect(ids.has(edge.to), edge.to).toBe(true);
    }
  });
});

describe('switchboard sources', () => {
  it('names every source a skill cites, and dates only the ones the record dates', () => {
    for (const skill of skills) expect(sources[skill.source]?.label, skill.source).toBeTruthy();
    // RecipeBrowser and Campsite Studios carry no dates in USER.md, so none may be shown.
    expect(sources.RecipeBrowser.when).toBeUndefined();
    expect(sources['Campsite Studios'].when).toBeUndefined();
    expect(sources['Duo Tax, 2026'].when).toBe('June to August 2026, paid role');
  });
});
