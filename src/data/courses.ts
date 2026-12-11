export type CourseKey = 'matrices' | 'nlp' | 'cv';

export interface CourseInfo {
  key: CourseKey;
  code: string;
  title: string;
  shortTitle: string;
  description: string;
  accent: string;
  accentSoft: string;
}

export const COURSES: Record<CourseKey, CourseInfo> = {
  matrices: {
    key: 'matrices',
    code: 'MAT',
    title: 'Матричный анализ и линейная алгебра',
    shortTitle: 'Матрицы',
    description:
      'Разложения матриц (SVD, спектральное, QR), малоранговые приближения, нормы и матричное дифференцирование для ML.',
    accent: 'var(--accent-matrices)',
    accentSoft: 'var(--accent-matrices-soft)',
  },
  nlp: {
    key: 'nlp',
    code: 'NLP',
    title: 'Обработка естественного языка',
    shortTitle: 'NLP',
    description:
      'Токенизация, дистрибутивная семантика, механизм внимания, трансформеры, языковые модели и их адаптация.',
    accent: 'var(--accent-nlp)',
    accentSoft: 'var(--accent-nlp-soft)',
  },
  cv: {
    key: 'cv',
    code: 'CV',
    title: 'Компьютерное зрение',
    shortTitle: 'CV',
    description:
      'Свёртки и рецептивные поля, нормализация и регуляризация, классические архитектуры, ViT и детекция.',
    accent: 'var(--accent-cv)',
    accentSoft: 'var(--accent-cv-soft)',
  },
};

export const COURSE_ORDER: CourseKey[] = ['matrices', 'nlp', 'cv'];

export const STATUS_META = {
  clean: { label: 'готов', className: 'status-clean' },
  wip: { label: 'в работе', className: 'status-wip' },
  draft: { label: 'черновик', className: 'status-draft' },
} as const;
