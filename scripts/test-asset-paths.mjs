#!/usr/bin/env node
/**
 * Phase 5 — Asset-path correctness check.
 *
 * Proves: after `BASE_PATH='' pnpm build`, the static output:
 *   1. Uses apex-relative app asset hrefs in build/index.html
 *      (href="./_app/..." — correct when BASE_PATH is empty).
 *   2. Contains NO file referencing the subpath "michelle_ngo_seven"
 *      in any build/*.html file (subpath-leak guard).
 *
 * Why this matters:
 *   - svelte.config.js uses `paths.base = process.env.BASE_PATH ?? ''`.
 *   - At apex root (BASE_PATH=''), asset hrefs must be relative: ./_app/...
 *   - If BASE_PATH was accidentally set during CI, assets resolve to
 *     /michelle_ngo_seven/_app/... — this script catches that before deploy.
 *
 * Usage:
 *   BASE_PATH='' pnpm build && node scripts/test-asset-paths.mjs
 * OR:
 *   pnpm test:asset-paths (after running `BASE_PATH='' pnpm build` separately)
 *
 * Exit codes:
 *   0 — all checks pass (no subpath leak, apex-relative assets).
 *   1 — at least one check failed.
 *   2 — `build/` directory doesn't exist (run `BASE_PATH='' pnpm build` first).
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, '..');
const BUILD = resolve(REPO_ROOT, 'build');

if (!existsSync(BUILD)) {
  console.error(
    `[test-asset-paths] FATAL: ${BUILD} does not exist. Run 'BASE_PATH=\\'\\' pnpm build' first.`,
  );
  process.exit(2);
}

const failures = [];

// --- Check 1: build/index.html uses apex-relative app asset hrefs ---
const indexHtml = join(BUILD, 'index.html');
if (!existsSync(indexHtml)) {
  failures.push('Missing build/index.html — build may not have completed correctly.');
} else {
  const content = readFileSync(indexHtml, 'utf8');
  if (!content.includes('href="./_app/')) {
    failures.push(
      'build/index.html does not contain href="./_app/" — apex-relative app asset href missing. ' +
        'Check that BASE_PATH was empty during build.',
    );
  }
}

// --- Check 2: No *.html file in build/ contains "michelle_ngo_seven" (subpath leak) ---
/**
 * Recursively collect all *.html files under a directory.
 */
function collectHtmlFiles(dir) {
  const results = [];
  if (!existsSync(dir)) return results;
  const entries = readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectHtmlFiles(fullPath));
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      results.push(fullPath);
    }
  }
  return results;
}

const htmlFiles = collectHtmlFiles(BUILD);
const leakingFiles = htmlFiles.filter((filePath) => {
  try {
    const content = readFileSync(filePath, 'utf8');
    return content.includes('michelle_ngo_seven');
  } catch {
    return false;
  }
});

if (leakingFiles.length > 0) {
  const relativeLeakers = leakingFiles.map((f) => f.replace(REPO_ROOT + '/', '').replace(REPO_ROOT + '\\', ''));
  failures.push(
    `Subpath leak detected — ${leakingFiles.length} HTML file(s) contain "michelle_ngo_seven":\n` +
      relativeLeakers.map((f) => `    ${f}`).join('\n'),
  );
}

// --- Report ---
if (failures.length > 0) {
  console.error('[test-asset-paths] FAIL:');
  for (const f of failures) console.error('  - ' + f);
  process.exit(1);
}

console.log('[test-asset-paths] PASS:');
console.log(`  - build/index.html: contains apex-relative href="./_app/" marker`);
console.log(`  - ${htmlFiles.length} HTML files scanned: no "michelle_ngo_seven" subpath leak found`);
process.exit(0);
