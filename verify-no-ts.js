import fs from 'node:fs';
import path from 'node:path';

const ignored = new Set(['.git', 'node_modules', 'dist', 'target', '.gradle']);
const forbidden = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ignored.has(entry.name)) continue;
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(file);
    else if (/\.tsx?$/.test(entry.name) || entry.name === 'tsconfig.json') forbidden.push(file);
  }
}
walk('.');
if (forbidden.length) {
  console.error('[ZERO-TS AUDIT FAILED]', forbidden.join('\n'));
  process.exit(1);
}
console.log('[TS AUDIT PASSED] 0.0% TypeScript verified.');