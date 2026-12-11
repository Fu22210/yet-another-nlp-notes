import { defineConfig } from 'astro/config';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeBaseLinks from './src/plugins/rehype-base-links.mjs';
import rehypeScopeHeadings from './src/plugins/rehype-scope-headings.mjs';

const BASE = '/yet-another-nlp-notes';

export default defineConfig({
  site: 'https://fu22210.github.io',
  base: BASE,
  trailingSlash: 'always',
  markdown: {
    remarkPlugins: [remarkMath],
    rehypePlugins: [
      [rehypeKatex, { strict: false, trust: true, output: 'html' }],
      [rehypeBaseLinks, { base: BASE }],
      rehypeScopeHeadings,
    ],
    shikiConfig: {
      theme: 'github-light',
      wrap: false,
    },
  },
});
