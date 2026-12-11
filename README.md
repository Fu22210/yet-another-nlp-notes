# NLP Notes

Single-page Natural Language Processing lecture notes compiled from modular Markdown chapters in [`notes/`](./notes).

**Site:** https://fu22210.github.io/nlp-notes/

## Writing & Publishing

Every file in `notes/` (`01-...md`, `02-...md`, ...) automatically becomes a numbered chapter on the full page, with its own anchor (`#01-tokenization`) and table-of-contents entries.

```bash
# 1. Create the next numbered chapter in notes/
./note new "Transformers and RoPE"

# 2. Live preview while writing (http://localhost:4321/nlp-notes/)
./note dev

# 3. Verify build, commit, and push to GitHub Pages
./note push
# or with a custom commit message:
./note push "add RoPE derivation"
```

## Formatting

- Inline math: `$q^T k / \sqrt{d_k}$`
- Display math: `$$ ... $$` (build-time KaTeX)
- Cross-chapter links: `[Tokenization](#01-tokenization)`
- Images: place files in `public/img/` and embed with `![caption](/img/fig.png)`
- Minimal frontmatter (`title` is the only required field):

```markdown
---
title: Transformers and RoPE
date: 2026-12-11
summary: Short one-line description.
---
```
