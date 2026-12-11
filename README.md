# Yet Another NLP Notes

Bilingual (EN / RU) personal study notes on Natural Language Processing, compiled into a single continuous page per language from standalone Markdown chapters in [`notes/en/`](./notes/en) and [`notes/ru/`](./notes/ru).

- **English:** https://fu22210.github.io/yet-another-nlp-notes/ (notes at `/notes/`)
- **Русский:** https://fu22210.github.io/yet-another-nlp-notes/ru/ (конспект на `/ru/notes/`)

## Sources & Inspiration

These notes are based on:
- [YSDA NLP Course](https://github.com/yandexdataschool/nlp_course) (Yandex School of Data Analysis)
- [BRAIn Lab — Additional Chapters in NLP](https://github.com/BRAIn-Lab-teaching/ADDITIONAL-CHAPTERS-NLP-COURSE)
- [Lena Voita's NLP Course](https://lena-voita.github.io/nlp_course.html)
- Papers, blog posts, and side topics I find interesting along the way

## Writing & Publishing

Every file in `notes/en/` and `notes/ru/` (`01-...md`, `02-...md`, ...) becomes a numbered chapter on that language's page with its own anchor (`#01-tokenization`). Keeping matching filenames across `en/` and `ru/` lets the `EN / RU` switcher preserve your exact chapter position.

```bash
# 1. Create the next numbered chapter
./note new "Transformers and RoPE"             # creates notes/en/03-transformers-and-rope.md
./note new "Трансформеры и RoPE" --lang ru     # creates notes/ru/03-transformery-i-rope.md
./note new "Transformers and RoPE" --both      # creates matching stubs in notes/en/ and notes/ru/

# 2. Live preview while writing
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
