// Performance budget: fails the build if the learner site's assets grow past these limits.
// Sizes are gzipped, as sent to browsers. Raise a limit deliberately, not by accident.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const BUDGET_KB = {
  js: 120, // all JavaScript a learner downloads (React, router, app, course content)
  css: 10,
};

const dir = 'dist/assets';
const totals = { js: 0, css: 0 };
const rows = [];

for (const file of readdirSync(dir)) {
  const kind = file.endsWith('.js') ? 'js' : file.endsWith('.css') ? 'css' : null;
  if (!kind) continue;
  const kb = gzipSync(readFileSync(join(dir, file))).length / 1024;
  totals[kind] += kb;
  rows.push(`  ${file.padEnd(40)} ${kb.toFixed(1).padStart(7)} KB`);
}

console.log('Gzipped asset sizes:\n' + rows.join('\n'));
let failed = false;
for (const [kind, limit] of Object.entries(BUDGET_KB)) {
  const ok = totals[kind] <= limit;
  failed ||= !ok;
  console.log(
    `${ok ? 'OK  ' : 'OVER'} ${kind}: ${totals[kind].toFixed(1)} KB of ${limit} KB budget`,
  );
}
if (failed) {
  console.error('Performance budget exceeded (scripts/check-bundle-size.mjs).');
  process.exit(1);
}
