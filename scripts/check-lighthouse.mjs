// Runs a Lighthouse mobile audit against the built dist/ preview and enforces PF-07 budgets.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const siteDir = fileURLToPath(new URL('..', import.meta.url));
const port = Number(process.env.LH_PORT ?? '4330');
if (!Number.isInteger(port) || port <= 0) {
  throw new Error(`Invalid LH_PORT: ${process.env.LH_PORT}`);
}
if (!existsSync(join(siteDir, 'dist'))) {
  throw new Error('dist/ not found; run npm run build before check-lighthouse.mjs');
}
const baseUrl = `http://127.0.0.1:${port}/`;

const outArgIndex = process.argv.indexOf('--out');
const explicitOut = outArgIndex >= 0 ? process.argv[outArgIndex + 1] : undefined;
if (outArgIndex >= 0 && (!explicitOut || explicitOut.startsWith('-'))) {
  throw new Error('Missing path after --out');
}
const tempDir = join(tmpdir(), `pf-lh-${process.pid}`);
mkdirSync(tempDir, { recursive: true });
const reportPath = explicitOut ? explicitOut : join(tempDir, 'report.json');
if (explicitOut) mkdirSync(dirname(explicitOut), { recursive: true });

const astroBin = join(siteDir, 'node_modules', 'astro', 'bin', 'astro.mjs');
const lighthouseBin = join(siteDir, 'node_modules', 'lighthouse', 'cli', 'index.js');

const preview = spawn(process.execPath, [astroBin, 'preview', '--port', String(port), '--host', '127.0.0.1'], {
  cwd: siteDir,
  stdio: 'ignore',
});

async function waitForServer(url) {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(1500) });
      if (response.ok) return;
    } catch {
      // Server still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`Preview server did not become ready at ${url}`);
}

function stopServer() {
  if (preview.pid === undefined || preview.killed) return;
  if (process.platform === 'win32') {
    spawnSync('taskkill', ['/PID', String(preview.pid), '/T', '/F'], { stdio: 'ignore' });
  } else {
    preview.kill('SIGTERM');
  }
}

try {
  await waitForServer(baseUrl);
  const lhResult = spawnSync(
    process.execPath,
    [
      lighthouseBin,
      baseUrl,
      '--output=json',
      `--output-path=${reportPath}`,
      '--only-categories=performance,accessibility,best-practices,seo',
      '--chrome-flags=--headless=new --no-sandbox',
      '--quiet',
    ],
    {
      cwd: siteDir,
      encoding: 'utf8',
    },
  );
  if (lhResult.status !== 0) {
    throw new Error(`Lighthouse failed (exit ${lhResult.status}): ${lhResult.stderr || lhResult.stdout}`);
  }
  if (!existsSync(reportPath)) {
    throw new Error(`Lighthouse report missing at ${reportPath}`);
  }

  const report = JSON.parse(readFileSync(reportPath, 'utf8'));
  const perf = report.categories?.performance?.score ?? 0;
  const a11y = report.categories?.accessibility?.score ?? 0;
  const bp = report.categories?.['best-practices']?.score ?? 0;
  const seo = report.categories?.seo?.score ?? 0;
  const lcpMs = report.audits?.['largest-contentful-paint']?.numericValue ?? Infinity;
  const cls = report.audits?.['cumulative-layout-shift']?.numericValue ?? Infinity;

  console.log(
    `lighthouse mobile: perf=${(perf * 100).toFixed(0)} a11y=${(a11y * 100).toFixed(0)} bp=${(bp * 100).toFixed(0)} seo=${(seo * 100).toFixed(0)} LCP=${Math.round(lcpMs)}ms CLS=${cls.toFixed(4)}`,
  );

  const failures = [];
  if (perf < 0.9) failures.push(`performance ${(perf * 100).toFixed(0)} < 90`);
  if (a11y < 0.95) failures.push(`accessibility ${(a11y * 100).toFixed(0)} < 95`);
  if (lcpMs > 2500) failures.push(`LCP ${Math.round(lcpMs)}ms > 2500ms`);
  if (cls > 0.1) failures.push(`CLS ${cls.toFixed(4)} > 0.1`);

  if (failures.length > 0) {
    console.error(`Lighthouse budget failed: ${failures.join('; ')}`);
    process.exitCode = 1;
  }
} finally {
  stopServer();
  rmSync(tempDir, { recursive: true, force: true });
}
