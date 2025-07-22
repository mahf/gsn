
import { readdirSync, readFileSync, statSync, existsSync, mkdirSync, copyFileSync } from 'fs';
import { join, extname, dirname } from 'path';

const PACKAGES_DIR = join(process.cwd(), 'packages');
const ICONS_DIR = join(process.cwd(), 'icons');
const BUILD_DIR = join(process.cwd(), '.build', 'icons');

function findFiles(dir, ext) {
  let files = [];
  const items = readdirSync(dir);
  for (const item of items) {
    const fullPath = join(dir, item);
    if (statSync(fullPath).isDirectory()) {
      files = files.concat(findFiles(fullPath, ext));
    } else if (extname(fullPath) === ext) {
      files.push(fullPath);
    }
  }
  return files;
}

function getUsedIcons(files) {
  const iconRegex = /<AppSvgIcon\s+name="([^"]+)"/g;
  const usedIcons = new Set();
  for (const file of files) {
    const content = readFileSync(file, 'utf-8');
    let match;
    while ((match = iconRegex.exec(content)) !== null) {
      usedIcons.add(match[1]);
    }
  }
  return usedIcons;
}

function copyIcons(usedIcons) {
  if (!existsSync(BUILD_DIR)) {
    mkdirSync(BUILD_DIR, { recursive: true });
  }
  for (const icon of usedIcons) {
    const [type, name] = icon.split(':');
    const sourcePath = join(ICONS_DIR, type, `${name}.svg`);
    const destPath = join(BUILD_DIR, `${icon.replace(':', '-')}.svg`);
    if (existsSync(sourcePath)) {
      copyFileSync(sourcePath, destPath);
    }
  }
}

const tsxFiles = findFiles(PACKAGES_DIR, '.tsx');
const usedIcons = getUsedIcons(tsxFiles);
copyIcons(usedIcons);

console.log(`Synced ${usedIcons.size} icons.`);
