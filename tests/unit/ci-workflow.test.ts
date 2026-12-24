import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const repoPath = (relativePath: string): string =>
  fileURLToPath(new URL(`../../${relativePath}`, import.meta.url));

const ciWorkflowPath = repoPath('.github/workflows/ci.yml');
const packageJsonPath = repoPath('package.json');

const PINNED_ACTION_PATTERN = /^[a-zA-Z0-9._-]+\/[a-zA-Z0-9._/-]+@[0-9a-f]{40}$/;
const SECRET_EXPRESSION_PATTERN = /\$\{\{\s*secrets\./i;

const REQUIRED_CI_COMMANDS: readonly string[] = [
  'npm ci',
  'npm run check',
  'npm run lint',
  'npm test',
  'npm run build',
  'npm audit --omit=dev --audit-level=high',
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readCiWorkflow(): string {
  expect(existsSync(ciWorkflowPath), '.github/workflows/ci.yml must exist').toBe(true);
  return readFileSync(ciWorkflowPath, 'utf8');
}

function normaliseYamlScalar(rawValue: string): string {
  const withoutComment = rawValue.replace(/\s+#.*$/, '').trim();
  if (
    (withoutComment.startsWith('"') && withoutComment.endsWith('"')) ||
    (withoutComment.startsWith("'") && withoutComment.endsWith("'"))
  ) {
    return withoutComment.slice(1, -1).trim();
  }
  return withoutComment;
}

function extractUsesReferences(yamlText: string): string[] {
  const references: string[] = [];
  for (const line of yamlText.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const match = trimmed.match(/^(?:-\s+)?uses:\s*(.+)$/);
    if (match?.[1]) {
      references.push(normaliseYamlScalar(match[1]));
    }
  }
  return references;
}

function extractTopLevelPermissionsBlock(yamlText: string): string | null {
  const lines = yamlText.split(/\r?\n/);
  const blockLines: string[] = [];
  let inPermissions = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!inPermissions) {
      if (/^permissions:\s*(?:#.*)?$/.test(line)) {
        inPermissions = true;
        continue;
      }
      const inlineMatch = line.match(/^permissions:\s*(.+)$/);
      if (inlineMatch?.[1] && !inlineMatch[1].trim().startsWith('#')) {
        return inlineMatch[1].trim();
      }
      continue;
    }

    if (!trimmed || trimmed.startsWith('#')) continue;
    if (!line.startsWith(' ') && !line.startsWith('\t')) break;
    blockLines.push(trimmed);
  }

  return inPermissions ? blockLines.join('\n') : null;
}

function extractRunCommands(yamlText: string): string[] {
  const lines = yamlText.split(/\r?\n/);
  const commands: string[] = [];

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index] ?? '';
    const match = line.match(/^(\s*)(?:-\s+)?run:\s*(.*)$/);
    if (!match) continue;

    const baseIndent = match[1]?.length ?? 0;
    const inlineValue = (match[2] ?? '').trim();

    if (/^[|>][+-]?$/.test(inlineValue)) {
      const blockLines: string[] = [];
      let blockIndent: number | null = null;

      for (let next = index + 1; next < lines.length; next += 1) {
        const nextLine = lines[next] ?? '';
        const nextTrimmed = nextLine.trim();
        if (!nextTrimmed) {
          blockLines.push('');
          continue;
        }
        const indent = nextLine.length - nextLine.trimStart().length;
        if (indent <= baseIndent) break;
        if (blockIndent === null) blockIndent = indent;
        blockLines.push(nextLine.slice(Math.min(blockIndent, indent)));
        index = next;
      }
      commands.push(blockLines.join('\n'));
    } else if (inlineValue) {
      commands.push(inlineValue);
    }
  }

  return commands;
}

describe('PF-06 CI workflow, lint script, and workflow checklist', () => {
  it('provides .github/workflows/ci.yml', () => {
    expect(existsSync(ciWorkflowPath)).toBe(true);
  });

  it('defines a non-empty "lint" script in package.json', () => {
    const parsed: unknown = JSON.parse(readFileSync(packageJsonPath, 'utf8'));
    expect(isRecord(parsed)).toBe(true);
    const scripts = isRecord(parsed) && isRecord(parsed.scripts) ? parsed.scripts : undefined;
    const lintScript = scripts?.lint;
    expect(typeof lintScript).toBe('string');
    expect(typeof lintScript === 'string' ? lintScript.trim().length : 0).toBeGreaterThan(0);
  });

  it('pins every uses: reference in ci.yml to a 40-character lowercase hex commit SHA', () => {
    const workflow = readCiWorkflow();
    const usesRefs = extractUsesReferences(workflow);
    expect(usesRefs.length).toBeGreaterThan(0);

    for (const ref of usesRefs) {
      expect(ref, `Action "${ref}" must be pinned to a 40-char lowercase hex SHA`).toMatch(
        PINNED_ACTION_PATTERN,
      );
    }
  });

  it('declares top-level permissions with contents: read and omits pull_request_target', () => {
    const workflow = readCiWorkflow();
    expect(workflow).not.toMatch(/pull_request_target/);

    const permissionsBlock = extractTopLevelPermissionsBlock(workflow);
    expect(permissionsBlock, 'Top-level permissions: block must be present').not.toBeNull();
    expect(permissionsBlock ?? '').toMatch(/\bcontents:\s*read\b/);
  });

  it('never references secrets inside run: steps and includes all required CI commands', () => {
    const workflow = readCiWorkflow();
    const runCommands = extractRunCommands(workflow);
    expect(runCommands.length).toBeGreaterThan(0);

    for (const commandBlock of runCommands) {
      expect(commandBlock).not.toMatch(SECRET_EXPRESSION_PATTERN);
    }

    const activeCommandText = runCommands
      .flatMap((block) => block.split(/\r?\n/))
      .filter((line) => {
        const trimmed = line.trim();
        return trimmed.length > 0 && !trimmed.startsWith('#');
      })
      .join('\n');

    for (const requiredCommand of REQUIRED_CI_COMMANDS) {
      expect(
        activeCommandText,
        `CI run steps must include "${requiredCommand}"`,
      ).toContain(requiredCommand);
    }
    expect(
      activeCommandText,
      'CI run steps must include Playwright or npm run e2e',
    ).toMatch(/\bplaywright\b|npm run e2e\b/);
  });
});
