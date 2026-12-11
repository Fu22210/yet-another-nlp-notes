# NLP Notes

Personal study notes for Natural Language Processing, hosted on GitHub Pages.

**Site:** https://fu22210.github.io/ml-notes/

## Writing & Publishing Workflow

All notes live as plain Markdown files in [`notes/`](./notes).

```bash
# 1. Create a new numbered note (adds frontmatter automatically)
./note new "Tokenization and BPE"

# Optional: group notes under a section heading on the home page
./note new "Tokenization and BPE" --section "Foundations"

# 2. Live preview while writing (http://localhost:4321/ml-notes/)
./note dev

# 3. Verify build, commit, and push to GitHub Pages
./note push
# or with a custom commit message:
./note push "add BPE derivation"
```

You can also use `npm run new -- "Title"`, `npm run dev`, `npm run list`, and `npm run push`.

## Markdown & Math

- Inline math: `$q^T k / \sqrt{d_k}$`
- Display math: `$$ ... $$` (rendered at build time with KaTeX)
- Images: drop files into `public/img/` and link as `![caption](/img/diagram.png)`
- Minimal frontmatter (only `title` is required; `order` is inferred from the filename prefix):

```markdown
---
title: Tokenization and BPE
date: 2026-12-11
summary: Short one-line description for the table of contents.
---
```
