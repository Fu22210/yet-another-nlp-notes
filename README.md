# Yet Another NLP Notes

Bilingual (EN / RU) personal study notes on Natural Language Processing, compiled into a single continuous reading page per language from standalone Markdown chapters in [`notes/en/`](./notes/en) and [`notes/ru/`](./notes/ru).

- **English:** https://fu22210.github.io/yet-another-nlp-notes/ (notes at `/notes/`)
- **Русский:** https://fu22210.github.io/yet-another-nlp-notes/ru/ (конспект на `/ru/notes/`)

## Sources & Inspiration

These notes are based on:
- [YSDA NLP Course](https://github.com/yandexdataschool/nlp_course) (Yandex School of Data Analysis)
- [BRAIn Lab — Additional Chapters in NLP](https://github.com/BRAIn-Lab-teaching/ADDITIONAL-CHAPTERS-NLP-COURSE)
- [Lena Voita's NLP Course](https://lena-voita.github.io/nlp_course.html)
- Papers, blog posts, and side topics worth writing down

## Grouping Chapters into Parts

Add `part:` to a chapter's frontmatter (or pass `--part` to `./note new`) to group chapters automatically in the Contents, left navigation rail, and book dividers.

Built-in parts (customizable in [`src/data/parts.ts`](./src/data/parts.ts)):
- `classical` — Classical NLP / Классический NLP
- `neural` — Neural NLP & Transformers / Нейросетевой NLP и трансформеры
- `llm` — Large Language Models / Большие языковые модели (LLM)
- `efficiency` — Efficient Training & Inference / Эффективное обучение и инференс
- `special` — Selected Topics & Papers / Избранные темы и статьи

Any custom string (e.g., `part: Agents & RAG`) also works automatically without editing config. Only parts that contain at least one chapter are shown.

## Writing & Publishing

```bash
# 1. Create the next numbered chapter
./note new "Word Embeddings" --part classical --both
./note new "Attention and RoPE" --part neural --both
./note new "Post-Training and DPO" --part llm

# See predefined part keys
./note parts

# 2. Live preview while writing
./note dev

# 3. Verify build, commit, and push to GitHub Pages
./note push
# or with a custom commit message:
./note push "add word embeddings chapter"
```

## Formatting

- Inline math: `$q^T k / \sqrt{d_k}$`
- Display math: `$$ ... $$` (build-time KaTeX)
- Cross-chapter links: `[Tokenization](#01-tokenization)`
- Images: place files in `public/img/` and embed with `![caption](/img/fig.png)`
- Minimal frontmatter (`title` is the only required field):

```markdown
---
title: Word Embeddings
part: classical
date: 2026-12-12
summary: Short one-line description.
---
```
