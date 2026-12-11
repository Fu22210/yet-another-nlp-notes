import path from 'node:path';
import { visit } from 'unist-util-visit';

function getText(node) {
  if (!node) return '';
  if (node.type === 'text') return node.value || '';
  if (Array.isArray(node.children)) return node.children.map(getText).join('');
  return '';
}

function slugify(text) {
  return text
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'section';
}

export default function rehypeScopeHeadings() {
  return (tree, file) => {
    const filePath = file?.path || file?.history?.[0];
    const fmTitle = file?.data?.astro?.frontmatter?.title;
    const chapterSlug = filePath
      ? path.basename(filePath, path.extname(filePath))
      : fmTitle
        ? slugify(String(fmTitle)).split('-').slice(0, 3).join('-')
        : '';
    const seen = new Map();

    visit(tree, 'element', (node) => {
      if (node.tagName !== 'h2' && node.tagName !== 'h3' && node.tagName !== 'h4') return;
      const baseSlug = slugify(getText(node));
      const fullBase = chapterSlug ? `${chapterSlug}--${baseSlug}` : baseSlug;
      const count = seen.get(fullBase) || 0;
      seen.set(fullBase, count + 1);
      const id = count === 0 ? fullBase : `${fullBase}-${count + 1}`;
      node.properties = node.properties || {};
      node.properties.id = id;
    });
  };
}
