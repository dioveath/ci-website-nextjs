import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const url = new URL(process.argv[2] ?? 'http://localhost:3000/');
const directory = mkdtempSync(join(tmpdir(), 'charicha-lighthouse-'));
console.log(`Auditing ${url.href} with mobile Lighthouse. Reports are in ${directory}`);

for (let run = 1; run <= 3; run++) {
  const prefix = join(directory, `run-${run}`);
  execFileSync('npm', [
    'exec', '--yes', '--package=lighthouse@13.7.0', '--', 'lighthouse', url.href,
    '--chrome-flags=--headless=new', '--quiet', '--output=json', '--output=html',
    `--output-path=${prefix}`
  ], { stdio: 'inherit' });

  const report = JSON.parse(readFileSync(`${prefix}.report.json`, 'utf8'));
  if (report.runtimeError) throw new Error(report.runtimeError.message);
  const { performance, 'best-practices': practices } = report.categories;
  console.log(`Run ${run}: Performance ${performance.score * 100}, Best Practices ${practices.score * 100}`);
  if (performance.score !== 1 || practices.score !== 1) process.exitCode = 1;
}
