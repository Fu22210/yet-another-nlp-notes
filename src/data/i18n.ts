import type { Lang } from '../utils/notes';

export const AUTHOR_GITHUB_URL = 'https://github.com/Fu22210';
export const AUTHOR_EMAIL = 'kariagin.tm@phystech.edu';
export const REPO_URL = 'https://github.com/Fu22210/yet-another-nlp-notes';
export const YSDA_URL = 'https://github.com/yandexdataschool/nlp_course';
export const BRAINLAB_URL = 'https://github.com/BRAIn-Lab-teaching/ADDITIONAL-CHAPTERS-NLP-COURSE';
export const VOITA_URL = 'https://lena-voita.github.io/nlp_course.html';

export const UI: Record<
  Lang,
  {
    htmlLang: string;
    pageTitle: string;
    metaDesc: string;
    brandTitle: string;
    subtitle: string;
    authorLabel: string;
    authorName: string;
    emailLabel: string;
    sourceLabel: string;
    contents: string;
    chaptersWord: (n: number) => string;
    chaptersDrawer: (n: number) => string;
    chapterLabel: (n: number) => string;
    updated: (d: string) => string;
    top: string;
    printPdf: string;
    copy: string;
    copied: string;
    copyError: string;
    introStart: string;
    ysdaLabel: string;
    brainLabLabel: string;
    introAnd: string;
    voitaLabel: string;
    introEnd: string;
    emptyRail: string;
    emptyBody: string;
  }
> = {
  en: {
    htmlLang: 'en',
    pageTitle: 'Yet Another NLP Notes',
    metaDesc:
      "Yet Another NLP Notes by Timofey Karyagin — Natural Language Processing study notes based on YSDA NLP, BRAIn Lab Additional Chapters in NLP, Lena Voita's course, and papers.",
    brandTitle: 'Yet Another NLP Notes',
    subtitle: 'Natural Language Processing',
    authorLabel: 'Author',
    authorName: 'Timofey Karyagin',
    emailLabel: 'Email',
    sourceLabel: 'Repository',
    contents: 'Contents',
    chaptersWord: (n) => (n === 1 ? '1 chapter' : `${n} chapters`),
    chaptersDrawer: (n) => `Chapters (${n})`,
    chapterLabel: (n) => `Chapter ${n}`,
    updated: (d) => `Updated ${d}`,
    top: 'Top',
    printPdf: 'Print / PDF',
    copy: 'Copy',
    copied: 'Copied',
    copyError: 'Error',
    introStart: 'Study notes on Natural Language Processing, written as a companion to the ',
    ysdaLabel: 'YSDA NLP course',
    brainLabLabel: "BRAIn Lab's Additional Chapters in NLP",
    introAnd: ', and ',
    voitaLabel: "Lena Voita's NLP Course",
    introEnd: ', alongside papers and side topics worth writing down.',
    emptyRail: 'No chapters yet',
    emptyBody: 'Chapters are in progress and will appear here soon.',
  },
  ru: {
    htmlLang: 'ru',
    pageTitle: 'Ещё один конспект по NLP',
    metaDesc:
      'Ещё один конспект по NLP (Тимофей Карягин) — конспект на основе курса ШАД (YSDA), курса BRAIn Lab «Избранные главы NLP», учебника Лены Войты и статей.',
    brandTitle: 'Ещё один конспект по NLP',
    subtitle: 'Обработка естественного языка',
    authorLabel: 'Автор',
    authorName: 'Тимофей Карягин',
    emailLabel: 'Почта',
    sourceLabel: 'Репозиторий',
    contents: 'Содержание',
    chaptersWord: (n) => {
      const m10 = n % 10;
      const m100 = n % 100;
      if (m10 === 1 && m100 !== 11) return `${n} глава`;
      if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return `${n} главы`;
      return `${n} глав`;
    },
    chaptersDrawer: (n) => `Главы (${n})`,
    chapterLabel: (n) => `Глава ${n}`,
    updated: (d) => `Обновлено ${d}`,
    top: 'Наверх',
    printPdf: 'Печать / PDF',
    copy: 'Копировать',
    copied: 'Скопировано',
    copyError: 'Ошибка',
    introStart: 'Рабочий конспект по обработке естественного языка на основе ',
    ysdaLabel: 'курса ШАД (YSDA) по NLP',
    brainLabLabel: 'курса BRAIn Lab «Избранные главы NLP»',
    introAnd: ' и ',
    voitaLabel: 'учебника Лены Войты',
    introEnd: ', дополненный разборами статей и тем, которые захотелось записать для себя.',
    emptyRail: 'Глав пока нет',
    emptyBody: 'Главы в процессе написания и скоро появятся здесь.',
  },
};
