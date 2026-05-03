#!/usr/bin/env node
/*
 * Build a release artifact ready to drop into a FiveM server's
 * resources/[juns]/juns-notify/ directory.
 *
 * Outputs:
 *   release/juns-notify/                  — clean folder, no source / build infra
 *   release/juns-notify-v{version}.zip    — same folder, zipped for upload
 *
 * Usage:
 *   pnpm release            # full prod build, stage, zip
 *   pnpm release --no-zip   # skip the zip step
 *   pnpm release --skip-build  # use existing dist/ and web/dist/
 */

const fs = require('node:fs');
const path = require('node:path');
const { execSync } = require('node:child_process');

const ROOT = __dirname;
const RELEASE_DIR = path.join(ROOT, 'release');

// Files & folders to include in the release artifact.
const RELEASE_ITEMS = [
  'fxmanifest.lua',
  'dist',
  'config',
  'locales',
  'web/dist',
  'LICENSE',
  'README.md',
];

function readPkg() {
  return JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
}

function clean() {
  fs.rmSync(RELEASE_DIR, { recursive: true, force: true });
  fs.mkdirSync(RELEASE_DIR, { recursive: true });
}

function build() {
  console.log('> Building (production)...');
  const env = { ...process.env, NODE_ENV: 'production' };
  execSync('pnpm run build:all', {
    cwd: ROOT,
    stdio: 'inherit',
    env,
    shell: true,
  });
}

function stage() {
  const folder = path.join(RELEASE_DIR, 'juns-notify');
  fs.mkdirSync(folder, { recursive: true });

  for (const rel of RELEASE_ITEMS) {
    const src = path.join(ROOT, rel);
    if (!fs.existsSync(src)) {
      console.warn(`  ! skipping missing: ${rel}`);
      continue;
    }
    const dst = path.join(folder, rel);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    if (fs.statSync(src).isDirectory()) {
      fs.cpSync(src, dst, { recursive: true });
    } else {
      fs.copyFileSync(src, dst);
    }
    console.log(`  + ${rel}`);
  }

  return folder;
}

function fwdSlash(p) {
  return p.replace(/\\/g, '/');
}

function zipFolder(folder, zipPath) {
  console.log(`> Zipping -> ${path.relative(ROOT, zipPath).replace(/\\/g, '/')}`);
  fs.rmSync(zipPath, { force: true });

  try {
    if (process.platform === 'win32') {
      // PowerShell Compress-Archive — bundled on Windows 10+
      const src = `${fwdSlash(folder)}/*`;
      const out = fwdSlash(zipPath);
      execSync(
        `powershell -NoProfile -Command "Compress-Archive -Path '${src}' -DestinationPath '${out}' -Force"`,
        { stdio: 'inherit' }
      );
    } else {
      // Unix `zip` command
      execSync(`zip -r "${path.basename(zipPath)}" "${path.basename(folder)}"`, {
        cwd: path.dirname(folder),
        stdio: 'inherit',
      });
    }
    return true;
  } catch (err) {
    console.warn(`  ! zip failed: ${err.message}`);
    console.warn('    Fall back: zip the release/juns-notify/ folder manually.');
    return false;
  }
}

function main() {
  const args = process.argv.slice(2);
  const skipBuild = args.includes('--skip-build');
  const skipZip = args.includes('--no-zip');

  const pkg = readPkg();
  const version = pkg.version;
  console.log(`> Releasing juns-notify v${version}\n`);

  clean();
  if (!skipBuild) build();

  console.log(`\n> Staging...`);
  const folder = stage();

  let zipped = false;
  if (!skipZip) {
    const zipPath = path.join(RELEASE_DIR, `juns-notify-v${version}.zip`);
    zipped = zipFolder(folder, zipPath);
  }

  console.log('\nDone.');
  console.log(`  Folder: release/juns-notify/`);
  if (zipped) {
    console.log(`  Zip:    release/juns-notify-v${version}.zip`);
    console.log('\nUpload the zip to GitHub Releases or your distribution channel.');
  } else if (skipZip) {
    console.log('  (zip skipped — --no-zip)');
  }
}

main();
