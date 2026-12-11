# ml-notes

Личный сайт-конспект по курсам **Матричный анализ**, **NLP** и **Computer Vision** на Astro + KaTeX + GitHub Pages.

**Сайт:** https://fu22210.github.io/ml-notes/

## Как добавить новый конспект

1. Создай `.md` файл в нужной папке:
   - `src/content/notes/matrices/`
   - `src/content/notes/nlp/`
   - `src/content/notes/cv/`
2. Добавь frontmatter в начало файла:

```markdown
---
title: "Название лекции"
course: nlp        # matrices | nlp | cv
order: 3           # порядковый номер в списке курса
status: wip        # draft | wip | clean
updated: 2026-12-11
summary: "Короткое описание в 1–2 предложения."
tags: ["tag1", "tag2"]
---
```

3. Пиши обычный Markdown:
   - Формулы: inline `$A = U\Sigma V^T$` и блочные `$$ ... $$` (рендерятся через KaTeX на этапе сборки, подчёркивания внутри формул не ломаются).
   - Блоки-выноски:
     ```markdown
     > [!intuition] Заголовок
     > Текст интуиции...
     ```
     Поддерживаются типы: `intuition`, `theorem`, `definition`, `proof`, `example`, `warning`, `note`.
   - Перекрёстные ссылки между курсами: `[SVD](/matrices/01-svd-and-low-rank/)` — префикс `/ml-notes` подставляется автоматически.

4. Сделай `git push` в `main` — GitHub Actions автоматически соберёт и обновит сайт на GitHub Pages.

## Локальный запуск

```bash
npm install
npm run dev      # http://localhost:4321/ml-notes/
npm run build    # продакшн-сборка в dist/
```
