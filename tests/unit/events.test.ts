import { describe, expect, it } from 'vitest';
import { parseEvent } from '../../src/lib/events';
import { featuredProjects } from '../../src/data/projects';
import { CASE_STUDY_IDS, DEMO_IDS } from '../../src/lib/events';

describe('counted events', () => {
  it('accepts each kind of event the site sends, in its stored form', () => {
    expect(parseEvent({ name: 'cv_download', target: 'hero' })).toEqual({ name: 'cv_download', target: 'hero' });
    expect(parseEvent({ name: 'demo_play', target: 'seeker' })).toEqual({ name: 'demo_play', target: 'seeker' });
    expect(parseEvent({ name: 'demo_progress', target: 'minishift', progress: 50 })).toEqual({ name: 'demo_progress', target: 'minishift:50' });
    expect(parseEvent({ name: 'case_study_view', target: 'seeker' })).toEqual({ name: 'case_study_view', target: 'seeker' });
    expect(parseEvent({ name: 'case_study_view', target: 'minishift' })).toEqual({ name: 'case_study_view', target: 'minishift' });
    expect(parseEvent({ name: 'case_study_view', target: 'super-compare' })).toEqual({ name: 'case_study_view', target: 'super-compare' });
    expect(parseEvent({ name: 'project_open', target: 'duopolis' })).toEqual({ name: 'project_open', target: 'duopolis' });
  });

  it('refuses unknown names, unknown targets, odd progress and extra or missing fields', () => {
    for (const bad of [
      null,
      'cv_download',
      [],
      { name: 'page_view', target: 'hero' },
      { name: 'cv_download', target: 'sidebar' },
      { name: 'cv_download' },
      { name: 'cv_download', target: 'hero', email: 'someone@example.com' },
      { name: 'demo_play', target: '<script>' },
      { name: 'demo_progress', target: 'seeker', progress: 60 },
      { name: 'demo_progress', target: 'seeker', progress: '50' },
      { name: 'demo_progress', target: 'seeker' },
      { name: 'case_study_view', target: 'duopolis' },
      { name: 'project_open', target: 'nothing' },
    ]) {
      expect(parseEvent(bad), JSON.stringify(bad)).toBeNull();
    }
  });

  it('knows a case study for every project that links one, at the address it links', () => {
    const withCase = featuredProjects.filter((p) => p.caseStudy);
    expect(withCase.map((p) => p.caseStudy)).toEqual(withCase.map((p) => `/${p.id}`));
    expect([...CASE_STUDY_IDS].sort()).toEqual(withCase.map((p) => p.id).sort());
  });

  it('knows a demo for every project that has one', () => {
    const withVideo = featuredProjects.filter((p) => p.video).map((p) => p.id);
    expect([...DEMO_IDS].sort()).toEqual(withVideo.sort());
  });
});
