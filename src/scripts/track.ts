/**
 * Anonymous counts of what visitors do: CV downloads, demos played and how far, projects opened,
 * the case study read. No cookies and nothing about the visitor; a visitor who asks not to be
 * tracked (Do Not Track or Global Privacy Control) sends nothing at all, and nor does an automated browser.
 */
import { CV_PLACES, DEMO_IDS, PROGRESS, type CvPlace, type DemoId, type SiteEvent } from '../lib/events';

interface PrivacyNavigator extends Navigator {
  globalPrivacyControl?: boolean;
}

/**
 * True when the visitor asked not to be tracked, or when the browser is driven by automation
 * (navigator.webdriver), so test runs against the live site never land in the counts.
 */
const optedOut = (): boolean => {
  const nav = navigator as PrivacyNavigator;
  return nav.webdriver === true || nav.doNotTrack === '1' || nav.globalPrivacyControl === true;
};

export function send(event: SiteEvent): void {
  if (optedOut()) return;
  const body = JSON.stringify(event);
  try {
    if (navigator.sendBeacon?.('/api/event', new Blob([body], { type: 'application/json' }))) return;
    void fetch('/api/event', { method: 'POST', body, headers: { 'Content-Type': 'application/json' }, keepalive: true }).catch(() => undefined);
  } catch {
    // Counting is never worth an error in the visitor's console.
  }
}

const isDemo = (value: string | undefined): value is DemoId => DEMO_IDS.includes(value as DemoId);
const isPlace = (value: string | undefined): value is CvPlace => CV_PLACES.includes(value as CvPlace);

/** Counts each CV download link marked with data-cv="<place>". */
export function trackDownloads(): void {
  for (const link of document.querySelectorAll<HTMLAnchorElement>('a[data-cv]')) {
    const place = link.dataset.cv;
    if (isPlace(place)) link.addEventListener('click', () => send({ name: 'cv_download', target: place }));
  }
}

/** Counts each demo's first play, and each quarter watched, once per page view. */
export function trackDemos(): void {
  for (const video of document.querySelectorAll<HTMLVideoElement>('video[data-demo]')) {
    const id = video.dataset.demo;
    if (!isDemo(id)) continue;
    let played = false;
    const reached = new Set<number>();
    video.addEventListener('play', () => {
      if (played) return;
      played = true;
      send({ name: 'demo_play', target: id });
    });
    video.addEventListener('timeupdate', () => {
      if (!video.duration) return;
      const share = (video.currentTime / video.duration) * 100;
      for (const mark of PROGRESS) {
        // The last quarter counts from 97%, since playback can stop a frame short of the end.
        if (!reached.has(mark) && share >= (mark === 100 ? 97 : mark)) {
          reached.add(mark);
          send({ name: 'demo_progress', target: id, progress: mark });
        }
      }
    });
  }
}
