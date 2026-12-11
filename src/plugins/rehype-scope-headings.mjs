import path from 'node:path';
import { visit } from 'unist-util-visit';

const CYR_MAP = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z',
  и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r',
  с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch',
  ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
};

function getText(node) {
  if (!node) return '';
  if (node.type === 'text') return node.value || '';
  if (Array.isArray(node.children)) return node.children.map(getText).join('');
  return '';
}

function translit(str) {
  return str
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[а-яё]/g, (ch) => CYR_MAP[ch] ?? ch);
}

function slugify(text) {
  return translit(text)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'section';
}

export default function rehypeScopeHeadings() {
  return (tree, file) => {
    const filePath = file?.path || file?.history?.[0];
    const chapterSlug = filePath ? path.basename(filePath, path.extname(filePath)) : '';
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
