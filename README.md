# Yet Another NLP Notes

Bilingual (English and Russian) study notes on Natural Language Processing, built as a single continuous reading page per language from standalone Markdown chapters.

- **English:** https://fu22210.github.io/yet-another-nlp-notes/ ([Notes](https://fu22210.github.io/yet-another-nlp-notes/notes/))
- **Russian:** https://fu22210.github.io/yet-another-nlp-notes/ru/ ([Конспект](https://fu22210.github.io/yet-another-nlp-notes/ru/notes/))

## About

These notes are a working companion to three main sources:

- [YSDA NLP Course](https://github.com/yandexdataschool/nlp_course) (Yandex School of Data Analysis)
- [BRAIn Lab: Additional Chapters in NLP](https://github.com/BRAIn-Lab-teaching/ADDITIONAL-CHAPTERS-NLP-COURSE)
- [Lena Voita's NLP Course](https://lena-voita.github.io/nlp_course.html)

I also add notes on papers, architectures, and side topics that I find worth writing down. Because this is a living notebook, typos, rough derivations, and occasional mistakes are possible. Treat formulas critically and open an issue if something looks off.

## Author

Written by [Timofey Karyagin](https://github.com/Fu22210), researcher at [BRAIn Lab](https://github.com/brain-lab-research).

If you have research ideas, feedback, or collaboration proposals, feel free to write to [kariagin.tm@phystech.edu](mailto:kariagin.tm@phystech.edu) or reach out via [GitHub](https://github.com/Fu22210).

## Contributing

Community additions and fixes are very welcome. You can fix a typo, clarify a derivation, translate a chapter between English and Russian, or add a new topic via an [issue](https://github.com/Fu22210/yet-another-nlp-notes/issues) or a [pull request](https://github.com/Fu22210/yet-another-nlp-notes/pulls).

See [CONTRIBUTING.md](./CONTRIBUTING.md) for the full guide on writing chapters, math formatting, images, course parts, and publishing.

## Quick Start

Requires Node.js 20+.

```bash
git clone https://github.com/Fu22210/yet-another-nlp-notes.git
cd yet-another-nlp-notes
npm install

# Create a new chapter in both EN and RU under a course part
./note new "Positional Encodings and RoPE" --part neural --both

# Preview locally with live reload
./note dev

# Check build, commit, and deploy to GitHub Pages
./note push
```

## Repository Structure

```text
yet-another-nlp-notes/
├── notes/
│   ├── en/                 # English chapters (01-..., 02-..., ...)
│   └── ru/                 # Russian chapters (same filenames for EN/RU sync)
├── public/img/             # Figures and diagrams referenced as /img/...
├── scripts/note.mjs        # CLI helper behind ./note
├── src/
│   ├── components/         # HomePage.astro and NotesPage.astro
│   ├── data/
│   │   ├── parts.ts        # Ordered course parts (Classical, Neural, LLM, ...)
│   │   └── i18n.ts         # EN/RU interface copy and links
│   ├── plugins/            # Base-URL and per-chapter heading anchor plugins
│   └── styles/global.css   # Print and web stylesheet
├── CONTRIBUTING.md         # Step-by-step guide for writing and publishing notes
└── DESIGN.md               # Visual design contract
```

Built with [Astro](https://astro.build) and build-time [KaTeX](https://katex.org). Every push to `main` deploys automatically to GitHub Pages via `.github/workflows/deploy.yml`.
