#!/usr/bin/env node
import { execSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const NOTES_DIR = path.join(ROOT, 'notes');
const LIVE_URL = 'https://fu22210.github.io/yet-another-nlp-notes/';

const CYR_MAP = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z',
  и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r',
  с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch',
  ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
};

function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[а-яё]/g, (ch) => CYR_MAP[ch] ?? ch)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function getNotes(lang) {
  const dir = path.join(NOTES_DIR, lang);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .sort();
}

function nextOrderNumber(langs) {
  let max = 0;
  for (const lang of langs) {
    for (const f of getNotes(lang)) {
      const m = f.match(/^(\d+)-/);
      if (m) max = Math.max(max, Number.parseInt(m[1], 10));
    }
  }
  return max + 1;
}

function parseFrontmatterTitle(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const m = raw.match(/^---\s*\n([\s\S]*?)\n---/);
  if (!m) return path.basename(filePath, '.md');
  const titleLine = m[1].match(/^title:\s*(.+)$/m);
  return titleLine ? titleLine[1].trim().replace(/^["']|["']$/g, '') : path.basename(filePath, '.md');
}

function createChapterFile(lang, filename, title) {
  const dir = path.join(NOTES_DIR, lang);
  fs.mkdirSync(dir, { recursive: true });
  const filePath = path.join(dir, filename);
  if (fs.existsSync(filePath)) {
    console.error(`File already exists: notes/${lang}/${filename}`);
    process.exit(1);
  }
  const heading = lang === 'ru' ? '## Обзор' : '## Overview';
  const content = [
    '---',
    `title: ${title}`,
    `date: ${todayISO()}`,
    'summary: ""',
    '---',
    '',
    heading,
    '',
    '',
  ].join('\n');
  fs.writeFileSync(filePath, content, 'utf8');
  return filePath;
}

function cmdNew(args) {
  let lang = 'en';
  let both = false;
  let openEditor = false;
  const titleParts = [];

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--lang' || args[i] === '-l') {
      const val = (args[++i] || '').toLowerCase();
      if (val !== 'en' && val !== 'ru') {
        console.error('Language must be "en" or "ru".');
        process.exit(1);
      }
      lang = val;
    } else if (args[i] === '--both' || args[i] === '-b') {
      both = true;
    } else if (args[i] === '--open' || args[i] === '-o') {
      openEditor = true;
    } else {
      titleParts.push(args[i]);
    }
  }

  const title = titleParts.join(' ').trim();
  if (!title) {
    console.error('Usage: ./note new "Chapter Title" [--lang en|ru | --both] [--open]');
    process.exit(1);
  }

  const targetLangs = both ? ['en', 'ru'] : [lang];
  const num = String(nextOrderNumber(both ? ['en', 'ru'] : [lang])).padStart(2, '0');
  const slug = slugify(title) || 'chapter';
  const filename = `${num}-${slug}.md`;

  const created = [];
  for (const l of targetLangs) {
    const filePath = createChapterFile(l, filename, title);
    created.push(filePath);
    const urlPath = l === 'ru' ? 'ru/notes/' : 'notes/';
    console.log(`Created notes/${l}/${filename}`);
    console.log(`Anchor: http://localhost:4321/yet-another-nlp-notes/${urlPath}#${num}-${slug}`);
  }

  if (openEditor && created.length > 0) {
    const editor = process.env.EDITOR || 'open';
    spawnSync(editor, created, { stdio: 'inherit' });
  }
}

function cmdList() {
  for (const lang of ['en', 'ru']) {
    const files = getNotes(lang);
    console.log(`${lang.toUpperCase()} (${files.length}):`);
    if (files.length === 0) {
      console.log('  (empty)');
      continue;
    }
    for (const f of files) {
      const title = parseFrontmatterTitle(path.join(NOTES_DIR, lang, f));
      console.log(`  notes/${lang}/${f.padEnd(28)} ${title}`);
    }
  }
}

function cmdDev() {
  spawnSync('npm', ['run', 'dev'], { cwd: ROOT, stdio: 'inherit' });
}

function buildAutoMessage(statusLines) {
  const noteChanges = statusLines
    .map((line) => ({ code: line.slice(0, 2).trim(), file: line.slice(3).trim() }))
    .filter((entry) => entry.file.startsWith('notes/') && entry.file.endsWith('.md'));

  if (noteChanges.length === 1) {
    const { code, file } = noteChanges[0];
    const rel = file.replace(/^notes\//, '').replace(/\.md$/, '');
    const verb = code === '??' || code.includes('A') ? 'add' : 'update';
    return `notes: ${verb} ${rel}`;
  }
  if (noteChanges.length > 1) {
    const rels = noteChanges.map((n) => n.file.replace(/^notes\//, '').replace(/\.md$/, '')).slice(0, 3);
    const suffix = noteChanges.length > 3 ? ` (+${noteChanges.length - 3} more)` : '';
    return `notes: update ${rels.join(', ')}${suffix}`;
  }
  return 'chore: update site';
}

function cmdPush(args) {
  const dryRun = args.includes('--dry-run');
  const message = args.filter((a) => a !== '--dry-run').join(' ').trim();

  const statusRaw = execSync('git status --porcelain -uall', { cwd: ROOT, encoding: 'utf8' }).trim();
  if (!statusRaw) {
    console.log('Nothing to commit. Working tree is clean.');
    return;
  }

  const statusLines = statusRaw.split('\n');
  console.log('Checking build before committing...');
  const build = spawnSync('npm', ['run', 'build'], { cwd: ROOT, stdio: 'inherit' });
  if (build.status !== 0) {
    console.error('Build failed. Fix the error above before pushing.');
    process.exit(build.status ?? 1);
  }

  const commitMsg = message || buildAutoMessage(statusLines);
  console.log(`\nChanges:\n${statusRaw}\n`);
  console.log(`Commit message: ${commitMsg}`);

  if (dryRun) {
    console.log('(dry-run: skipped commit and push)');
    return;
  }

  execSync('git add -A', { cwd: ROOT, stdio: 'inherit' });
  const commit = spawnSync('git', ['commit', '-m', commitMsg], { cwd: ROOT, stdio: 'inherit' });
  if (commit.status !== 0) process.exit(commit.status ?? 1);

  const push = spawnSync('git', ['push', 'origin', 'main'], { cwd: ROOT, stdio: 'inherit' });
  if (push.status !== 0) process.exit(push.status ?? 1);

  console.log(`\nPushed. Site will update in ~25s at ${LIVE_URL}`);
}

function showHelp() {
  console.log(`Usage: ./note <command> [args]

Commands:
  new "Title" [--lang en|ru | --both] [--open]  Create next numbered chapter
  dev                                           Start live preview (http://localhost:4321/yet-another-nlp-notes/)
  list                                          List EN and RU chapters
  push ["commit message"] [--dry-run]           Verify build, commit all changes, and push
`);
}

const [cmd, ...rest] = process.argv.slice(2);
switch (cmd) {
  case 'new':
    cmdNew(rest);
    break;
  case 'list':
  case 'ls':
    cmdList();
    break;
  case 'dev':
    cmdDev();
    break;
  case 'push':
  case 'publish':
    cmdPush(rest);
    break;
  default:
    showHelp();
    if (cmd && cmd !== '-h' && cmd !== '--help') process.exit(1);
}
