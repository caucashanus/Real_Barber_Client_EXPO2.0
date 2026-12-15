/* eslint-env node */
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const embeddedRoot = path.join(root, 'embedded', 'real-barber');
const crmPkg = path.join(embeddedRoot, 'crm-client');
const domainPkg = path.join(embeddedRoot, 'domain');

function hasDist(cwd) {
  return fs.existsSync(path.join(cwd, 'dist', 'index.js'));
}

function runBuild(cwd, label) {
  if (!fs.existsSync(path.join(cwd, 'package.json'))) {
    console.warn(`[real-barber-shared] skip ${label}: missing ${cwd}`);
    return;
  }
  if (hasDist(cwd)) {
    console.log(`[real-barber-shared] skip ${label}: dist already present (embedded snapshot)`);
    return;
  }
  console.log(`[real-barber-shared] build ${label}`);
  execSync('npm run build', { cwd, stdio: 'inherit' });
}

if (!fs.existsSync(embeddedRoot)) {
  console.warn(
    '[real-barber-shared] embedded/real-barber missing — sync from vendor/real-barber-shared @ 48e10f1'
  );
  process.exit(1);
}

runBuild(crmPkg, '@real-barber/crm-client');
runBuild(domainPkg, '@real-barber/domain');