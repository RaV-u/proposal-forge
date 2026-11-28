import { readFileSync } from 'node:fs';

const files = ['index.html', 'app/index.html'];
const standalone = ['sw.js'];
let failed = false;

for (const file of standalone) {
  try {
    new Function(readFileSync(file, 'utf8'));
    console.log(`ok   ${file}`);
  } catch (error) {
    failed = true;
    console.error(`FAIL ${file}: ${error.message}`);
  }
}

for (const file of files) {
  const html = readFileSync(file, 'utf8');
  const pattern = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g;
  let match;
  let index = 0;
  while ((match = pattern.exec(html)) !== null) {
    index += 1;
    const code = match[1];
    if (!code.trim()) continue;
    try {
      new Function(code);
      console.log(`ok   ${file} inline script ${index}`);
    } catch (error) {
      failed = true;
      console.error(`FAIL ${file} inline script ${index}: ${error.message}`);
    }
  }
}

if (failed) process.exit(1);
console.log('Inline scripts parse cleanly.');
