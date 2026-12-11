# NLP · Конспект курса

Личный сайт-конспект по курсу **NLP** на Astro + KaTeX + GitHub Pages (вдохновлён лаконичным одноколоночным форматом `ucla-labx/deeplearningbook-notes`).

**Живой сайт:** https://fu22210.github.io/ml-notes/

## Структура конспекта

Главы лежат в `src/content/notes/nlp/` и сгруппированы по трём частям (`src/data/parts.ts`):
- **Часть I (`foundations`):** токенизация, эмбеддинги, языковые модели, Perplexity, RNN / Seq2Seq
- **Часть II (`transformers`):** Scaled Dot-Product / Multi-Head Attention, Pre-LN, RoPE, SwiGLU, KV-кэш
- **Часть III (`llm`):** стратегии декодирования, SFT, LoRA, DPO / RLHF

## Как добавить новую главу

1. Создай `.md` файл в `src/content/notes/nlp/`, например `07-rag-and-retrieval.md`.
2. Добавь frontmatter:

```markdown
---
title: "Название главы"
part: llm          # foundations | transformers | llm
order: 7           # порядковый номер главы
status: wip        # draft | wip | clean
updated: 2026-12-11
summary: "Короткое описание в 1–2 предложения."
tags: ["rag", "retrieval"]
---
```

3. Пиши обычный Markdown:
   - Формулы: inline `$P(x_t \mid x_{<t})$` и блочные `$$ ... $$` (KaTeX на этапе сборки, подчёркивания внутри формул не ломаются).
   - Выноски: `> [!intuition]`, `> [!theorem]`, `> [!definition]`, `> [!proof]`, `> [!example]`, `> [!warning]`, `> [!note]`.
   - Ссылки на другие главы: `[Attention](/03-scaled-dot-product-attention/)` — префикс `/ml-notes` подставляется автоматически.

4. Сделай `git push` в `main` — GitHub Actions автоматически соберёт и обновит сайт на GitHub Pages.

## Локальный запуск

```bash
npm install
npm run dev      # http://localhost:4321/ml-notes/
npm run build    # продакшн-сборка в dist/
```

*(Позже, когда дойдут руки до курсов по Матрицам и CV, по этому же шаблону можно либо поднять отдельные репо, либо вернуть многокурсовую навигацию — она сохранена в первом коммите `8967ca6`.)*
