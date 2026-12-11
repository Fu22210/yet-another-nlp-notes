import type { Lang } from '../utils/notes';

export interface PartDefinition {
  key: string;
  title: Record<Lang, string>;
}

/**
 * Ordered course parts. Add, rename, or reorder entries here anytime.
 * Any custom `part:` value used in a note's frontmatter also works automatically.
 */
export const PARTS: PartDefinition[] = [
  {
    key: 'classical',
    title: { en: 'Classical NLP', ru: 'Классический NLP' },
  },
  {
    key: 'neural',
    title: { en: 'Neural NLP & Transformers', ru: 'Нейросетевой NLP и трансформеры' },
  },
  {
    key: 'llm',
    title: { en: 'Large Language Models', ru: 'Большие языковые модели (LLM)' },
  },
  {
    key: 'efficiency',
    title: { en: 'Efficient Training & Inference', ru: 'Эффективное обучение и инференс' },
  },
  {
    key: 'special',
    title: { en: 'Selected Topics & Papers', ru: 'Избранные темы и статьи' },
  },
];

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

export function toRoman(n: number): string {
  return ROMAN[n - 1] ?? String(n);
}

export function resolvePartMeta(rawPart: string | undefined, lang: Lang) {
  const cleaned = rawPart?.trim();
  if (!cleaned) return null;

  const lower = cleaned.toLowerCase();
  const idx = PARTS.findIndex(
    (p) =>
      p.key === lower ||
      p.title.en.toLowerCase() === lower ||
      p.title.ru.toLowerCase() === lower
  );

  if (idx !== -1) {
    return {
      key: PARTS[idx].key,
      title: PARTS[idx].title[lang],
      sortIndex: idx,
    };
  }

  const slug = lower.replace(/[^a-z0-9а-яё]+/gi, '-').replace(/^-+|-+$/g, '') || 'custom';
  return {
    key: slug,
    title: cleaned,
    sortIndex: PARTS.length + 100,
  };
}
