import { describe, expect, it } from 'vitest';
import { featuredProjects, moreProjects } from '../../src/data/projects';

const all = [...featuredProjects, ...moreProjects];
const textOf = (p: (typeof all)[number]): string[] => [p.name, p.line, p.label ?? '', ...(p.points ?? []), p.stack ?? ''];

describe('projects data', () => {
  it('features Seeker, Minishift, Duopolis and Campsite Studios, in that order', () => {
    expect(featuredProjects.map((p) => p.id)).toEqual(['seeker', 'minishift', 'duopolis', 'campsite']);
  });

  it('lists the eight other live products', () => {
    expect(moreProjects.map((p) => p.id).sort()).toEqual(
      ['docketeer', 'looplens', 'noticekit', 'rdlog', 'subbiecheck', 'tagregister', 'tallyproof', 'vestline'].sort(),
    );
  });

  it('gives every project an https link or says why it has none', () => {
    for (const p of all) {
      if (p.url) expect(p.url, p.id).toMatch(/^https:\/\//);
      else expect(p.label, p.id).toBeTruthy();
    }
  });

  it('marks Duopolis as built at Duo Tax and keeps numbers out of it', () => {
    const duopolis = featuredProjects.find((p) => p.id === 'duopolis')!;
    expect(duopolis.label).toBe('Built at Duo Tax');
    for (const text of textOf(duopolis)) expect(/\d/.test(text), text).toBe(false);
  });

  it('labels the Seeker screenshot as demo data', () => {
    expect(featuredProjects.find((p) => p.id === 'seeker')!.label).toMatch(/demo data/i);
  });

  it('never claims a founder title or a current role', () => {
    for (const p of all) {
      for (const text of textOf(p)) {
        expect(text, text).not.toMatch(/\b(founder|co-founder|CEO|currently|current role)\b/i);
      }
    }
  });

  it('gives every image alt text', () => {
    for (const p of all) expect(p.alt.length, p.id).toBeGreaterThan(10);
  });
});
