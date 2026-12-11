export type PartKey = 'foundations' | 'transformers' | 'llm';

export interface PartInfo {
  key: PartKey;
  roman: string;
  code: string;
  title: string;
  shortTitle: string;
  description: string;
  accent: string;
  accentSoft: string;
  dotColor: string;
}

export const PARTS: Record<PartKey, PartInfo> = {
  foundations: {
    key: 'foundations',
    roman: 'Часть I',
    code: 'I',
    title: 'Базовые представления и языковые модели',
    shortTitle: 'I · Основы',
    description:
      'Разбиение текста на подслова (BPE), векторные представления, авторегрессионные языковые модели, perplexity и рекуррентные seq2seq-сети.',
    accent: 'var(--accent-matrices)',
    accentSoft: 'var(--accent-matrices-soft)',
    dotColor: '#5eead4',
  },
  transformers: {
    key: 'transformers',
    roman: 'Часть II',
    code: 'II',
    title: 'Механизм внимания и трансформеры',
    shortTitle: 'II · Трансформеры',
    description:
      'Scaled Dot-Product и Multi-Head Attention, современный decoder-only блок (Pre-LN, RMSNorm, SwiGLU), позиционные кодировки RoPE и KV-кэш.',
    accent: 'var(--accent-nlp)',
    accentSoft: 'var(--accent-nlp-soft)',
    dotColor: '#f4a27e',
  },
  llm: {
    key: 'llm',
    roman: 'Часть III',
    code: 'III',
    title: 'Генерация, адаптация и alignment LLM',
    shortTitle: 'III · LLM',
    description:
      'Стратегии декодирования (Beam Search, Top-k, Top-p), эффективная донастройка через LoRA, SFT и согласование моделей (DPO / RLHF).',
    accent: 'var(--accent-cv)',
    accentSoft: 'var(--accent-cv-soft)',
    dotColor: '#93c5fd',
  },
};

export const PART_ORDER: PartKey[] = ['foundations', 'transformers', 'llm'];

export const STATUS_META = {
  clean: { label: 'готов', className: 'status-clean' },
  wip: { label: 'в работе', className: 'status-wip' },
  draft: { label: 'черновик', className: 'status-draft' },
} as const;
