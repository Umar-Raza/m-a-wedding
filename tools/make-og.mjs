// WhatsApp link preview ki tasveerein (public/og/*.jpg, 1200x630) banata hai: both, mazhar, azhar.
// tools/og.html ko Chrome mein khol kar tasveer leta hai. Chalane ke liye (project folder se): node tools/make-og.mjs
// Naam ya tareekh badlein to tools/og.html mein badal kar dobara chalayein, phir commit.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp'; // Next.js ke saath aata hai

const chrome = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const tmp = mkdtempSync(join(tmpdir(), 'og-'));

for (const g of ['both', 'mazhar', 'azhar']) {
  const shot = join(tmp, `${g}.png`);
  const url = new URL(pathToFileURL(resolve('tools/og.html')).href);
  url.searchParams.set('g', g);
  execFileSync(chrome, [
    '--headless=new',
    '--allow-file-access-from-files',
    `--user-data-dir=${join(tmp, 'profile')}`,
    '--hide-scrollbars',
    '--window-size=1200,900',
    '--virtual-time-budget=4000',
    `--screenshot=${shot}`,
    url.href,
  ]);
  const out = `public/og/${g}.jpg`;
  await sharp(shot).extract({ left: 0, top: 0, width: 1200, height: 630 }).jpeg({ quality: 86, mozjpeg: true }).toFile(out);
  console.log(`${out}  ${Math.round(statSync(out).size / 1024)} KB`);
}
rmSync(tmp, { recursive: true, force: true, maxRetries: 5 });
