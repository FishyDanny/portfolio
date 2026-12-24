import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { heroNodes } from '../../src/data/hero';
import { featuredProjects, type Project } from '../../src/data/projects';
import { clusters, skills, sources } from '../../src/data/skills';

const repoPath = (relativePath: string): string =>
  fileURLToPath(new URL(`../../${relativePath}`, import.meta.url));

const readRepoFile = (relativePath: string): string => readFileSync(repoPath(relativePath), 'utf8');

function listFilesRecursive(relativeDir: string): string[] {
  const root = repoPath(relativeDir);
  if (!existsSync(root)) return [];
  const results: string[] = [];
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    const rel = `${relativeDir}/${entry.name}`;
    if (entry.isDirectory()) results.push(...listFilesRecursive(rel));
    else results.push(rel);
  }
  return results;
}

function stripAstroNonTemplate(source: string): string {
  return source
    .replace(/^---\r?\n[\s\S]*?\r?\n---/, '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');
}

function extractAstroFrontmatterStrings(source: string): string[] {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match?.[1]) return [];
  const body = match[1].replace(/\/\/.*$/gm, '');
  return [...body.matchAll(/(['"])((?:\\.|(?!\1).)+)\1/g)].map((m) => m[2] ?? '');
}

function collectProjectStrings(project: Project): string[] {
  return [
    project.name,
    project.line,
    project.label ?? '',
    ...(project.points ?? []),
    project.stack ?? '',
    project.detail.purpose,
    ...project.detail.tools,
    ...project.detail.talk,
    project.detail.noVideo ?? '',
    project.video?.note ?? '',
    project.alt,
  ];
}

// Avoid matching JS inequality operators (!=, !==), unary negation ({!cond}), or TypeScript non-null assertions (!., !;).
const EXCLAMATION_IN_COPY = /(?<![{(!&|=])!(?![=.;])/;
const POSITIVE_COUNT_CLAIM =
  /\b(?!0+\b)\d[\d,.]*[kKmM]?\+?\s+(?:\w+\s+){0,2}(?:users?|customers?|clients?|sales|subscribers?|sign-?ups?)\b|\b(?:hundreds|thousands|millions|dozens)\s+of\s+(?:users?|customers?|clients?|sales|subscribers?)\b|\$\s*(?!0+(?:\.0+)?\b)\d[\d,.]*[kKmM]?\+?\s*(?:in\s+)?(?:sales|revenue|MRR|ARR)\b/i;
const TESTIMONIAL_WORDING = /\btestimonials?\b/i;
const AI_PORTRAIT_FILENAME = /(?:ai-portrait|midjourney|dall-?e|stable-diffusion|\bflux\b)/i;

describe('PF-02 truth audit', () => {
  it('maps every skill to a defined source with a non-empty proof line', () => {
    for (const skill of skills) {
      expect(Object.hasOwn(sources, skill.source), skill.id).toBe(true);
      expect(skill.proof.trim().length, skill.id).toBeGreaterThan(0);
    }
  });

  it('keeps Super Compare marked as a personal project and not financial advice', () => {
    const superCompare = featuredProjects.find((p) => p.id === 'super-compare');
    expect(superCompare).toBeDefined();
    const cardText = [
      superCompare!.name,
      superCompare!.label ?? '',
      superCompare!.line,
      ...(superCompare!.points ?? []),
    ].join(' ');
    expect(cardText).toMatch(/not financial advice/i);
    expect(cardText).toMatch(/personal project/i);
  });

  it('notes in Minishift case study that the capstone was a team of five', () => {
    const minishiftPage = readRepoFile('src/pages/minishift.astro');
    expect(minishiftPage).toContain('team of five');
  });

  it('keeps exclamation marks, positive user/sales claims, testimonials, and AI portraits out of public copy and assets', () => {
    const astroFiles = [
      ...listFilesRecursive('src/components'),
      ...listFilesRecursive('src/layouts'),
      ...listFilesRecursive('src/pages'),
    ].filter((path) => path.endsWith('.astro'));

    const copyEntries: Array<{ origin: string; text: string }> = [
      ...featuredProjects.flatMap((project) =>
        collectProjectStrings(project)
          .filter((text) => text.length > 0)
          .map((text) => ({ origin: `projects:${project.id}`, text })),
      ),
      ...clusters.flatMap((cluster) => [
        { origin: `cluster:${cluster.id}:label`, text: cluster.label },
        { origin: `cluster:${cluster.id}:blurb`, text: cluster.blurb },
      ]),
      ...skills.flatMap((skill) => [
        { origin: `skill:${skill.id}:label`, text: skill.label },
        { origin: `skill:${skill.id}:proof`, text: skill.proof },
      ]),
      ...heroNodes.map((node) => ({ origin: `hero:${node.id}`, text: node.label })),
      ...astroFiles.flatMap((filePath) => {
        const raw = readRepoFile(filePath);
        return [
          { origin: `${filePath}:template`, text: stripAstroNonTemplate(raw) },
          ...extractAstroFrontmatterStrings(raw).map((text, idx) => ({
            origin: `${filePath}:frontmatter:${idx}`,
            text,
          })),
        ];
      }),
    ];

    for (const entry of copyEntries) {
      expect(EXCLAMATION_IN_COPY.test(entry.text), `${entry.origin}: exclamation mark`).toBe(false);
      expect(POSITIVE_COUNT_CLAIM.test(entry.text), `${entry.origin}: positive count claim`).toBe(false);
      expect(TESTIMONIAL_WORDING.test(entry.text), `${entry.origin}: testimonial wording`).toBe(false);
      expect(AI_PORTRAIT_FILENAME.test(entry.text), `${entry.origin}: AI portrait reference`).toBe(false);
    }

    const assetFiles = [...listFilesRecursive('src/assets'), ...listFilesRecursive('public')];
    for (const assetPath of assetFiles) {
      expect(AI_PORTRAIT_FILENAME.test(join(assetPath)), `${assetPath}: AI portrait file`).toBe(false);
    }
  });

  it('removes stale public-repo and casual-photo lines from PRODUCT.md and stray date file from root', () => {
    const productMd = readRepoFile('PRODUCT.md');
    expect(productMd).not.toMatch(/\*\*Public repo:\*\*|the repository is public/i);
    expect(productMd).not.toMatch(/casual photos are still to come/i);
    expect(existsSync(repoPath("date('now'"))).toBe(false);
  });
});
