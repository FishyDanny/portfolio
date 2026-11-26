/**
 * The events the site counts, and the one check every incoming event passes. Shared by the
 * browser (src/scripts/track.ts) and the Pages Function (functions/api/event.ts), so the two can't
 * disagree about what is allowed.
 */

export const DEMO_IDS = ['seeker', 'minishift', 'campsite', 'super-compare'] as const;
export type DemoId = (typeof DEMO_IDS)[number];

/** Projects with a written case study, each served at /<id>. */
export const CASE_STUDY_IDS = ['seeker', 'minishift', 'super-compare'] as const;
export type CaseStudyId = (typeof CASE_STUDY_IDS)[number];

/** Where a CV download started. */
export const CV_PLACES = ['hero', 'footer'] as const;
export type CvPlace = (typeof CV_PLACES)[number];

/** How far into a demo the visitor got, in quarters. */
export const PROGRESS = [25, 50, 75, 100] as const;
export type Progress = (typeof PROGRESS)[number];

export type SiteEvent =
  | { name: 'cv_download'; target: CvPlace }
  | { name: 'demo_play'; target: DemoId }
  | { name: 'demo_progress'; target: DemoId; progress: Progress }
  | { name: 'case_study_view'; target: CaseStudyId }
  | { name: 'project_open'; target: string };

/** Project ids whose modal can be opened; Duopolis has a modal but no demo. */
export const PROJECT_IDS = [...DEMO_IDS, 'duopolis'] as const;

/** The largest body the endpoint reads. */
export const MAX_BODY_BYTES = 256;

const oneOf = <T extends string | number>(list: readonly T[], value: unknown): value is T => list.includes(value as T);

/**
 * The stored form of a valid event, or null. Anything with an unknown name, an unknown target,
 * a missing field or an extra field is refused.
 */
export function parseEvent(input: unknown): { name: SiteEvent['name']; target: string } | null {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) return null;
  const record = input as Record<string, unknown>;
  const keys = Object.keys(record).sort().join(',');
  const { name, target, progress } = record;
  switch (name) {
    case 'cv_download':
      return keys === 'name,target' && oneOf(CV_PLACES, target) ? { name, target } : null;
    case 'demo_play':
      return keys === 'name,target' && oneOf(DEMO_IDS, target) ? { name, target } : null;
    case 'demo_progress':
      return keys === 'name,progress,target' && oneOf(DEMO_IDS, target) && oneOf(PROGRESS, progress)
        ? { name, target: `${target}:${progress}` }
        : null;
    case 'case_study_view':
      return keys === 'name,target' && oneOf(CASE_STUDY_IDS, target) ? { name, target } : null;
    case 'project_open':
      return keys === 'name,target' && oneOf(PROJECT_IDS, target) ? { name, target } : null;
    default:
      return null;
  }
}
