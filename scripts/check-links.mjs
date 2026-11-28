import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join, normalize, resolve } from 'node:path';

const skipDirs = new Set(['.git', 'node_modules']);

function listFiles(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (skipDirs.has(entry.name)) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listFiles(full));
    else if (/\.(html|md|ya?ml|webmanifest)$/.test(entry.name)) out.push(full);
  }
  return out;
}

const files = listFiles('.');
let broken = 0;

for (const file of files) {
  const text = readFileSync(file, 'utf8');
  const pattern = /(?:href|src)="([^"]+)"/g;
  let match;
  while ((match = pattern.exec(text)) !== null) {
    const raw = match[1].replace(/&amp;/g, '&');
    if (/^(https?:|mailto:|tel:|data:|javascript:|#)/.test(raw)) continue;
    const path = raw.split(/[?#]/)[0];
    if (!path) continue;
    const target = resolve(dirname(file), normalize(path));
    if (!existsSync(target)) {
      broken += 1;
      console.error(`FAIL ${file}: ${raw} -> ${target}`);
    }
  }
}

if (broken) {
  console.error(`${broken} broken local link(s).`);
  process.exit(1);
}
console.log(`Checked ${files.length} files: all local links resolve.`);
