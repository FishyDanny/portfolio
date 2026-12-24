import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { featuredProjects } from '../../src/data/projects';
import { clusters, skills, sources } from '../../src/data/skills';

const aboutPath = fileURLToPath(new URL('../../src/components/About.astro', import.meta.url));
const PRACTICE_NAME_PATTERN = /duo|duopolis/i;

describe('PF-03 anonymised tax practice', () => {
  it('keeps the five featured project ids in the expected order', () => {
    expect(featuredProjects.map((p) => p.id)).toEqual([
      'seeker',
      'minishift',
      'duopolis',
      'campsite',
      'super-compare',
    ]);
  });

  it('anonymises the duopolis project card without removing it', () => {
    const practiceProject = featuredProjects.find((p) => p.id === 'duopolis');
    expect(practiceProject).toBeDefined();
    expect(practiceProject!.name).toBe('Client platform at a tax practice');
    expect(practiceProject!.label).toBe('Built at a tax practice');
    expect(practiceProject!.url).toBeUndefined();

    const textFields: string[] = [
      practiceProject!.name,
      practiceProject!.label ?? '',
      practiceProject!.line,
      ...(practiceProject!.points ?? []),
      practiceProject!.stack ?? '',
      practiceProject!.detail.purpose,
      ...practiceProject!.detail.tools,
      ...practiceProject!.detail.talk,
      practiceProject!.detail.noVideo ?? '',
      practiceProject!.alt,
    ];

    for (const field of textFields) {
      expect(field, field).not.toMatch(PRACTICE_NAME_PATTERN);
    }
  });

  it('anonymises the switchboard source label, skill proof lines, and clusters', () => {
    expect(sources['Duo Tax, 2026'].label).not.toMatch(/duo/i);

    const practiceSkills = skills.filter((s) => s.source === 'Duo Tax, 2026');
    expect(practiceSkills.length).toBeGreaterThan(0);

    for (const skill of practiceSkills) {
      expect(skill.proof.trim().length, skill.id).toBeGreaterThan(0);
      expect(skill.proof, skill.id).not.toMatch(PRACTICE_NAME_PATTERN);
    }

    for (const cluster of clusters) {
      expect(cluster.label, cluster.id).not.toMatch(PRACTICE_NAME_PATTERN);
      expect(cluster.blurb, cluster.id).not.toMatch(PRACTICE_NAME_PATTERN);
    }
  });

  it('keeps the employment line in About.astro and removes duopolis', () => {
    const aboutSource = readFileSync(aboutPath, 'utf8');
    expect(aboutSource).toMatch(/software engineer at Duo Tax, from June to August 2026/);
    expect(aboutSource).not.toMatch(/duopolis/i);
  });
});
