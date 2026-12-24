// Validates GitHub Actions workflow files for pinned SHAs, read-only permissions, and no pull_request_target.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const workflowsDir = fileURLToPath(new URL('../.github/workflows', import.meta.url));
const pinnedAction = /^[a-zA-Z0-9._-]+\/[a-zA-Z0-9._/-]+@[0-9a-f]{40}$/;
const problems = [];

for (const file of readdirSync(workflowsDir)) {
  if (!file.endsWith('.yml') && !file.endsWith('.yaml')) continue;
  const fullPath = join(workflowsDir, file);
  const text = readFileSync(fullPath, 'utf8');

  if (/\bpull_request_target\b/.test(text)) {
    problems.push(`${file}: pull_request_target is forbidden`);
  }
  if (!/^permissions:\s*(?:\r?\n\s+contents:\s*read\b|read-all\b)/m.test(text)) {
    problems.push(`${file}: missing top-level read-only permissions`);
  }
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const match = trimmed.match(/^(?:-\s+)?uses:\s*(.+)$/);
    if (!match?.[1]) continue;
    const ref = match[1].replace(/\s+#.*$/, '').replace(/^['"]|['"]$/g, '').trim();
    if (!pinnedAction.test(ref)) {
      problems.push(`${file}: unpinned action "${ref}" (expected 40-char lowercase hex SHA)`);
    }
  }
}

if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('ok ci workflows verified');
