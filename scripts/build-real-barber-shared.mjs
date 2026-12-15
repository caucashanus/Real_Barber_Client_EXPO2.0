/* eslint-env node */
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const vendorRoot = path.join(root, 'vendor', 'real-barber-shared');
const crmPkg = path.join(vendorRoot, 'packages', 'crm-client');
const domainPkg = path.join(vendorRoot, 'packages', 'domain');

function runBuild(cwd, label) {
  if (!fs.existsSync(path.join(cwd, 'package.json'))) {
    console.warn(`[real-barber-shared] skip ${label}: missing ${cwd}`);
    return;
  }
  console.log(`[real-barber-shared] build ${label}`);
  execSync('npm run build', { cwd, stdio: 'inherit' });
}

if (!fs.existsSync(vendorRoot)) {
  console.warn(
    '[real-barber-shared] vendor/real-barber-shared missing — clone caucashanus/real-barber-shared @ 48e10f1'
  );
  process.exit(0);
}

runBuild(crmPkg, '@real-barber/crm-client');
runBuild(domainPkg, '@real-barber/domain');