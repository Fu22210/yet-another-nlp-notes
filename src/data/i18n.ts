import type { Lang } from '../utils/notes';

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
    introBeforeFolder: string;
    introFolder: string;
    introAfterFolder: string;
    ysdaLabel: string;
    brainLabLabel: string;
    voitaLabel: string;
    introEnding: string;
    footerTitle: string;
    emptyRail: string;
    emptyBody: string;
  }
> = {
  en: {
    htmlLang: 'en',
    pageTitle: 'Yet Another NLP Notes',
    metaDesc:
      "Yet Another NLP Notes — personal Natural Language Processing study notes based on YSDA NLP, BRAIn Lab Additional Chapters in NLP, Lena Voita's course, and papers.",
    brandTitle: 'Yet Another NLP Notes',
    subtitle: 'Natural Language Processing',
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
    introBeforeFolder: 'Personal study notes compiled into a single page from standalone Markdown chapters in ',
    introFolder: 'notes/en/',
    introAfterFolder: '. Based on the ',
    ysdaLabel: 'YSDA NLP course',
    brainLabLabel: "BRAIn Lab's Additional Chapters in NLP",
    voitaLabel: "Lena Voita's NLP Course",
    introEnding: ', and papers and topics I find interesting along the way.',
    footerTitle: 'Yet Another NLP Notes',
    emptyRail: 'No chapters yet',
    emptyBody: 'No chapters yet. Create the first one in notes/en/ with ./note new "Title".',
  },
  ru: {
    htmlLang: 'ru',
    pageTitle: 'Ещё один конспект по NLP',
    metaDesc:
      'Ещё один конспект по NLP — личный конспект на основе курса ШАД (YSDA), курса BRAIn Lab «Избранные главы NLP», учебника Лены Войты и статей.',
    brandTitle: 'Ещё один конспект по NLP',
    subtitle: 'Обработка естественного языка',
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
    introBeforeFolder: 'Личный конспект, собранный в одну страницу из отдельных Markdown-глав в ',
    introFolder: 'notes/ru/',
    introAfterFolder: '. Основан на ',
    ysdaLabel: 'курсе ШАД (YSDA) по NLP',
    brainLabLabel: 'курсе BRAIn Lab «Избранные главы NLP»',
    voitaLabel: 'учебнике Лены Войты по NLP',
    introEnding: ', а также на статьях и темах, которые показались мне интересными.',
    footerTitle: 'Ещё один конспект по NLP',
    emptyRail: 'Глав пока нет',
    emptyBody: 'Глав пока нет. Создайте первую в notes/ru/ командой ./note new "Название" --lang ru.',
  },
};
