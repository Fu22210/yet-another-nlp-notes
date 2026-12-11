import { defineConfig } from 'astro/config';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import remarkCallouts from './src/plugins/remark-callouts.mjs';
import rehypeBaseLinks from './src/plugins/rehype-base-links.mjs';

const BASE = '/ml-notes';

export default defineConfig({
  site: 'https://fu22210.github.io',
  base: BASE,
  trailingSlash: 'always',
  markdown: {
    remarkPlugins: [remarkMath, remarkCallouts],
    rehypePlugins: [
      [rehypeKatex, { strict: false, trust: true, output: 'html' }],
      [rehypeBaseLinks, { base: BASE }],
    ],
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark-dimmed',
      },
      wrap: false,
    },
  },
});
