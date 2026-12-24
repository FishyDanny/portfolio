import { existsSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { featuredProjects } from '../../src/data/projects';

const all = featuredProjects;
const textOf = (p: (typeof all)[number]): string[] => [
  p.name,
  p.line,
  p.label ?? '',
  ...(p.points ?? []),
  p.stack ?? '',
  p.detail.purpose,
  ...p.detail.tools,
  ...p.detail.talk,
  p.detail.noVideo ?? '',
  p.video?.note ?? '',
];
const media = (file: string): string => fileURLToPath(new URL(`../../public/media/${file}`, import.meta.url));

describe('projects data', () => {
  it('shows Seeker, Minishift, Duopolis, Campsite Studios and Super Compare, in that order, and nothing else', () => {
    expect(featuredProjects.map((p) => p.id)).toEqual(['seeker', 'minishift', 'duopolis', 'campsite', 'super-compare']);
  });

  it('links Minishift to its Campsite Studios address', () => {
    expect(featuredProjects.find((p) => p.id === 'minishift')!.url).toBe('https://minishift.campsitestudios.net');
  });

  it('names Super Compare as a personal project forked from a UNSW team project, and carries its disclaimer', () => {
    const superCompare = featuredProjects.find((p) => p.id === 'super-compare')!;
    expect(superCompare.label).toBe('Personal project, forked from a UNSW team project');
    expect(superCompare.line).toMatch(/forked it from a UNSW team project/);
    expect(superCompare.line).not.toMatch(/I built the working app/);
    expect(superCompare.detail.purpose).toMatch(/came from the team version/);
    expect(JSON.stringify(superCompare)).not.toMatch(/Super Consumers|Lovable/i);
    expect(superCompare.line).toMatch(/not financial advice/);
    expect(superCompare.url).toBeUndefined();
  });

  it('gives every project an https link or says why it has none', () => {
    for (const p of all) {
      if (p.url) expect(p.url, p.id).toMatch(/^https:\/\//);
      else expect(p.label, p.id).toBeTruthy();
    }
  });

  it('marks the tax practice project as built at a tax practice and keeps numbers out of it', () => {
    const duopolis = featuredProjects.find((p) => p.id === 'duopolis')!;
    expect(duopolis.label).toBe('Built at a tax practice');
    // n8n is a product name, not a figure.
    for (const text of textOf(duopolis)) expect(/\d/.test(text.replace(/\bn8n\b/g, '')), text).toBe(false);
  });

  it('labels the Seeker screenshot as demo data', () => {
    expect(featuredProjects.find((p) => p.id === 'seeker')!.label).toMatch(/demo data/i);
  });

  it('gives every project but Duopolis a demo whose video, captions and poster ship with the site', () => {
    expect(all.filter((p) => !p.video).map((p) => p.id)).toEqual(['duopolis']);
    for (const p of all) {
      if (!p.video) continue;
      for (const suffix of ['.mp4', '.vtt', '-poster.jpg']) expect(existsSync(media(`${p.video.file}${suffix}`)), `${p.id}${suffix}`).toBe(true);
      // Cloudflare Pages refuses files over 25 MiB; the demos are made to stay under 8 MB.
      expect(statSync(media(`${p.video.file}.mp4`)).size, p.id).toBeLessThan(8 * 1024 * 1024);
      expect(readFileSync(media(`${p.video.file}.vtt`), 'utf8').startsWith('WEBVTT'), p.id).toBe(true);
    }
  });

  it('says why Duopolis has no demo, and that the Seeker and Super Compare demos use made-up people', () => {
    expect(featuredProjects.find((p) => p.id === 'duopolis')!.detail.noVideo).toMatch(/client data/);
    expect(featuredProjects.find((p) => p.id === 'seeker')!.video!.note).toMatch(/made-up/);
    expect(featuredProjects.find((p) => p.id === 'super-compare')!.video!.note).toMatch(/made-up/);
  });

  it('gives every project a purpose, its tools and at least three talking points', () => {
    for (const p of all) {
      expect(p.detail.purpose.length, p.id).toBeGreaterThan(40);
      expect(p.detail.tools.length, p.id).toBeGreaterThan(1);
      expect(p.detail.talk.length, p.id).toBeGreaterThanOrEqual(3);
    }
  });

  it('keeps Seeker without an address to visit, since its own is a sign-in page', () => {
    expect(featuredProjects.find((p) => p.id === 'seeker')!.url).toBeUndefined();
  });

  it("does not call the live studio site a Next.js site: the Next.js one was an earlier version", () => {
    const campsite = featuredProjects.find((p) => p.id === 'campsite')!;
    for (const text of textOf(campsite)) {
      if (/Next\.js/.test(text) && text.endsWith('.')) expect(text, text).toMatch(/earlier/);
    }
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
