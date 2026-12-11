#!/usr/bin/env node
import { execSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const NOTES_DIR = path.join(ROOT, 'notes');

function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function getNotes() {
  if (!fs.existsSync(NOTES_DIR)) return [];
  return fs
    .readdirSync(NOTES_DIR)
    .filter((f) => f.endsWith('.md'))
    .sort();
}

function nextOrderNumber(files) {
  let max = 0;
  for (const f of files) {
    const m = f.match(/^(\d+)-/);
    if (m) max = Math.max(max, Number.parseInt(m[1], 10));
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

function cmdNew(args) {
  let section = '';
  let openEditor = false;
  const titleParts = [];

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--section' || args[i] === '-s') {
      section = args[++i] || '';
    } else if (args[i] === '--open' || args[i] === '-o') {
      openEditor = true;
    } else {
      titleParts.push(args[i]);
    }
  }

  const title = titleParts.join(' ').trim();
  if (!title) {
    console.error('Usage: ./note new "Lecture Title" [--section "Transformers"] [--open]');
    process.exit(1);
  }

  fs.mkdirSync(NOTES_DIR, { recursive: true });
  const files = getNotes();
  const num = String(nextOrderNumber(files)).padStart(2, '0');
  const slug = slugify(title) || 'note';
  const filename = `${num}-${slug}.md`;
  const filePath = path.join(NOTES_DIR, filename);

  if (fs.existsSync(filePath)) {
    console.error(`File already exists: notes/${filename}`);
    process.exit(1);
  }

  const fmLines = ['---', `title: ${title}`, `date: ${todayISO()}`];
  if (section) fmLines.push(`section: ${section}`);
  fmLines.push('summary: ""', '---', '', '## Overview', '', '', '');

  fs.writeFileSync(filePath, fmLines.join('\n'), 'utf8');
  console.log(`Created notes/${filename}`);
  console.log(`Preview: http://localhost:4321/ml-notes/${num}-${slug}/`);

  if (openEditor) {
    const editor = process.env.EDITOR || 'open';
    spawnSync(editor, [filePath], { stdio: 'inherit' });
  }
}

function cmdList() {
  const files = getNotes();
  if (files.length === 0) {
    console.log('No notes yet. Create one with: ./note new "Title"');
    return;
  }
  for (const f of files) {
    const title = parseFrontmatterTitle(path.join(NOTES_DIR, f));
    console.log(`  notes/${f.padEnd(34)} ${title}`);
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
    const slug = path.basename(file, '.md');
    const verb = code === '??' || code.includes('A') ? 'add' : 'update';
    return `notes: ${verb} ${slug}`;
  }
  if (noteChanges.length > 1) {
    const slugs = noteChanges.map((n) => path.basename(n.file, '.md')).slice(0, 3);
    const suffix = noteChanges.length > 3 ? ` (+${noteChanges.length - 3} more)` : '';
    return `notes: update ${slugs.join(', ')}${suffix}`;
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

  console.log('\nPushed. Site will update in ~25s at https://fu22210.github.io/ml-notes/');
}

function showHelp() {
  console.log(`Usage: ./note <command> [args]

Commands:
  new "Title" [--section "Name"] [--open]   Create next numbered note in notes/
  dev                                       Start local preview with live reload
  list                                      List all notes
  push ["commit message"] [--dry-run]       Verify build, commit all changes, and push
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
