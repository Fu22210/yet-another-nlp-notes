# Guide: Writing and Publishing Notes

Every chapter lives as a plain Markdown file inside `notes/en/` (English) or `notes/ru/` (Russian). At build time, Astro compiles all chapters for a language into one continuous page (`/notes/` and `/ru/notes/`) and updates the Table of Contents automatically.

## 1. Everyday Workflow (3 Commands)

From the repository root:

```bash
# 1. Create a new chapter
./note new "Positional Encodings and RoPE" --part neural --both

# 2. Preview while you write (auto-reloads on save)
./note dev

# 3. Verify the build, commit, and push to GitHub Pages
./note push
```

What each command does:

- `./note new "Title"` creates the next numbered `.md` file with frontmatter already filled in.
  - `--part <key>` places the chapter into a course part (see section 3 below).
  - `--both` creates matching files in both `notes/en/` and `notes/ru/` with the same slug so the `EN / RU` switcher keeps your place on that chapter.
  - `--lang ru` creates only the Russian file (default is `en`).
  - `--open` opens the new file immediately in `$EDITOR` (or the default macOS editor).
- `./note dev` starts a local server at `http://localhost:4321/yet-another-nlp-notes/`. Changes to `.md` files appear right away in the browser.
- `./note push` runs `npm run build` first (aborting if a formula or frontmatter field is broken), stages your changes, generates a commit message from the changed chapter names, commits, and pushes to `main`. GitHub Actions deploys the updated site in about 25 seconds.
  - Pass a custom commit message if you want: `./note push "add RoPE proof"`.
  - Pass `--dry-run` to test the build and preview the commit without pushing.
- `./note list` lists all existing EN and RU chapters with their parts.
- `./note parts` prints the built-in part keys.

You can also add or edit files directly in the GitHub web interface without touching the terminal. Pushing to `main` triggers the same automatic deploy.

## 2. Chapter File Format

Files are named with a two-digit prefix to keep their default order clear (for example, `04-rope.md`).

```markdown
---
title: Positional Encodings and RoPE
part: neural
date: 2026-12-12
summary: Sinusoidal embeddings, rotary matrices, and relative dot-product invariance.
---

## Why transformers need position

Write normal Markdown here...

## Rotary Position Embedding (RoPE)

...
```

Frontmatter fields:

| Field | Required | Purpose |
|---|---|---|
| `title` | Yes | Chapter title shown in the TOC, left rail, and chapter header |
| `part` | No | Groups chapters into course parts (`classical`, `neural`, `llm`, `efficiency`, `special`, or any custom name) |
| `date` | No | Last updated date (`YYYY-MM-DD`) |
| `summary` | No | Short one-line summary shown directly below the chapter title |
| `order` | No | Overrides the numeric prefix from the filename if you want to reorder chapters without renaming files |

## 3. Grouping Chapters into Parts

Built-in parts are defined in `src/data/parts.ts`:

| Key | English title | Russian title |
|---|---|---|
| `classical` | Classical NLP | Классический NLP |
| `neural` | Neural NLP & Transformers | Нейросетевой NLP и трансформеры |
| `llm` | Large Language Models | Большие языковые модели (LLM) |
| `efficiency` | Efficient Training & Inference | Эффективное обучение и инференс |
| `special` | Selected Topics & Papers | Избранные темы и статьи |

Rules to keep in mind:

- Empty parts are hidden automatically until they contain at least one chapter.
- You can pass any custom string in `part:` (for example, `part: Multimodal Models`) without editing any config file.
- To rename, add, or reorder built-in parts permanently for both languages, edit `src/data/parts.ts`.

## 4. Writing Math, Code, Figures, and Links

### Headings

Start sections inside a chapter at `##` (do not use `#`, because the chapter title is already generated from `title:`).

- `## Section` is numbered automatically (`2.1`, `2.2`, ...) and added to the Contents and left rail.
- `### Subsection` is rendered as a subheading inside the section.
- Avoid `$...$` LaTeX inside `##` headings so TOC links and URL anchors stay readable. Use plain text or simple Unicode symbols like `L2` or `√dₖ` in headings, and put full LaTeX in the body.

### Math (KaTeX)

KaTeX compiles at build time, so underscores inside math (`$w_i^T x_j$`) never break Markdown italics.

- Inline math: `$P(x_t \mid x_{<t})$`
- Display math (leave a blank line above and below):

```markdown
$$
\operatorname{Attention}(Q, K, V) = \operatorname{softmax}\!\left(\frac{Q K^T}{\sqrt{d_k}} + M\right) V
$$
```

### Code Blocks

Use standard fenced code blocks with a language tag (`python`, `bash`, `cpp`, etc.):

````markdown
```python
scores = (q @ k.transpose(-2, -1)) / math.sqrt(d_head)
```
````

### Remarks and Proofs

Use plain Markdown blockquotes with a bold lead-in:

```markdown
> **Remark.** Dividing by $\sqrt{d_k}$ keeps the logit variance equal to 1.
```

### Tables

Standard Markdown tables render with booktabs-style horizontal rules automatically:

```markdown
| Method | Complexity | Notes |
|---|---|---|
| Full Attention | $O(T^2 d)$ | Exact |
```

### Images and Diagrams

1. Drop your image (`.png`, `.svg`, `.jpg`) into `public/img/`.
2. Embed it in Markdown with a `/img/...` path:

```markdown
![Attention dataflow](/img/attention-flow.png)
```

The `/yet-another-nlp-notes` base path is added automatically during the build.

### Cross-Links Between Chapters

Because all chapters live on one page, link to another chapter or part with a simple hash anchor:

- To a chapter: `[Tokenization](#01-tokenization-and-word-vectors)`
- To a part: `[Classical NLP](#part-classical)`
- To a specific section: `[Why divide by √dₖ](#02-attention-and-transformers--why-divide-by-dk)`

### Raw HTML When Needed

Standard HTML works directly inside `.md` files (for example, collapsible proofs with `<details><summary>Proof</summary>...</details>`). Avoid blank lines inside raw HTML blocks so Markdown does not exit the HTML block early.

## 5. Keeping English and Russian Versions in Sync

- English chapters live in `notes/en/`, Russian chapters in `notes/ru/`.
- You do not have to translate every chapter immediately; each language renders whatever files exist in its own folder.
- When both languages have a chapter with the same filename (for example, `02-attention.md`), switching `EN / RU` while reading jumps straight to the matching chapter in the other language.

## 6. Submitting a Pull Request

1. Fork the repository and create a branch.
2. Edit or add files in `notes/en/` or `notes/ru/`.
3. Run `npm run build` locally to confirm KaTeX and Markdown compile with zero errors.
4. Open a pull request describing what was added or fixed.
