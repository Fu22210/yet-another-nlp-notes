import { visit } from 'unist-util-visit';

export default function rehypeBaseLinks({ base = '' } = {}) {
  const cleanBase = base.replace(/\/$/, '');
  return (tree) => {
    if (!cleanBase) return;
    visit(tree, 'element', (node) => {
      if (node.tagName === 'a' && typeof node.properties?.href === 'string') {
        const href = node.properties.href;
        if (href.startsWith('/') && !href.startsWith('//') && !href.startsWith(`${cleanBase}/`)) {
          node.properties.href = `${cleanBase}${href}`;
        }
      }
      if (node.tagName === 'img' && typeof node.properties?.src === 'string') {
        const src = node.properties.src;
        if (src.startsWith('/') && !src.startsWith('//') && !src.startsWith(`${cleanBase}/`)) {
          node.properties.src = `${cleanBase}${src}`;
        }
      }
    });
  };
}
