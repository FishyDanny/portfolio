import { describe, expect, it } from 'vitest';
import { featuredProjects } from '../../src/data/projects';

const all = featuredProjects;
const textOf = (p: (typeof all)[number]): string[] => [p.name, p.line, p.label ?? '', ...(p.points ?? []), p.stack ?? ''];

describe('projects data', () => {
  it('shows Seeker, Minishift, Duopolis, Campsite Studios and RetireMate, in that order, and nothing else', () => {
    expect(featuredProjects.map((p) => p.id)).toEqual(['seeker', 'minishift', 'duopolis', 'campsite', 'retiremate']);
  });

  it('links Minishift to its Campsite Studios address', () => {
    expect(featuredProjects.find((p) => p.id === 'minishift')!.url).toBe('https://minishift.campsitestudios.net');
  });

  it('names RetireMate as a UNSW team project, says which part was his, and carries its disclaimer', () => {
    const retiremate = featuredProjects.find((p) => p.id === 'retiremate')!;
    expect(retiremate.label).toMatch(/UNSW team project/);
    expect(retiremate.label).toMatch(/Super Consumers Australia/);
    expect(retiremate.line).toMatch(/I built the working app/);
    expect(retiremate.line).toMatch(/not financial advice/);
    expect(retiremate.url).toBeUndefined();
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

  it('links Seeker to its public demo, since its own address is a sign-in page', () => {
    const seeker = featuredProjects.find((p) => p.id === 'seeker')!;
    expect(seeker.demo).toBe('https://campsitestudios.net/projects#seeker');
    expect(seeker.url).toBeUndefined();
    for (const p of all) if (p.demo) expect(p.demo, p.id).toMatch(/^https:\/\//);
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
