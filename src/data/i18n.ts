import type { Lang } from '../utils/notes';

export const AUTHOR_GITHUB_URL = 'https://github.com/Fu22210';
export const AUTHOR_EMAIL = 'kariagin.tm@phystech.edu';
export const BRAINLAB_RESEARCH_URL = 'https://github.com/brain-lab-research';
export const REPO_URL = 'https://github.com/Fu22210/yet-another-nlp-notes';
export const ISSUES_URL = `${REPO_URL}/issues`;
export const PULLS_URL = `${REPO_URL}/pulls`;
export const YSDA_URL = 'https://github.com/yandexdataschool/nlp_course';
export const BRAINLAB_COURSE_URL = 'https://github.com/BRAIn-Lab-teaching/ADDITIONAL-CHAPTERS-NLP-COURSE';
export const VOITA_URL = 'https://lena-voita.github.io/nlp_course.html';

export const UI: Record<
  Lang,
  {
    htmlLang: string;
    homeTitle: string;
    notesTitle: string;
    metaDesc: string;
    brandTitle: string;
    subtitle: string;
    navHome: string;
    navNotes: string;
    readNotesCta: string;
    repoLinkLabel: string;
    aboutHeading: string;
    aboutStart: string;
    ysdaLabel: string;
    brainLabCourseLabel: string;
    aboutAnd: string;
    voitaLabel: string;
    aboutEnd: string;
    errorsNote: string;
    authorHeading: string;
    authorBioStart: string;
    authorName: string;
    authorBioMid: string;
    brainLabName: string;
    authorBioEnd: string;
    emailLabel: string;
    contributingHeading: string;
    contributingStart: string;
    issuesLabel: string;
    contributingOr: string;
    pullsLabel: string;
    contributingEnd: string;
    contentsHeading: string;
    chaptersWord: (n: number) => string;
    chaptersDrawer: (n: number) => string;
    chapterLabel: (n: number) => string;
    partLabel: (roman: string) => string;
    updated: (d: string) => string;
    top: string;
    printPdf: string;
    copy: string;
    copied: string;
    copyError: string;
    emptyRail: string;
    emptyHome: string;
    emptyNotes: string;
    notesLead: string;
  }
> = {
  en: {
    htmlLang: 'en',
    homeTitle: 'Yet Another NLP Notes',
    notesTitle: 'Notes | Yet Another NLP Notes',
    metaDesc:
      "Yet Another NLP Notes by Timofey Karyagin, researcher at BRAIn Lab. Study notes based on YSDA NLP, BRAIn Lab's Additional Chapters in NLP, Lena Voita's course, and papers.",
    brandTitle: 'Yet Another NLP Notes',
    subtitle: 'Natural Language Processing',
    navHome: 'Overview',
    navNotes: 'Notes',
    readNotesCta: 'Read the notes',
    repoLinkLabel: 'View repository',
    aboutHeading: 'About',
    aboutStart: 'Study notes on Natural Language Processing, written as a companion to the ',
    ysdaLabel: 'YSDA NLP course',
    brainLabCourseLabel: "BRAIn Lab's Additional Chapters in NLP",
    aboutAnd: ', and ',
    voitaLabel: "Lena Voita's NLP Course",
    aboutEnd: ', alongside papers and side topics worth writing down.',
    errorsNote:
      'These are living study notes, so typos, rough derivations, and mistakes are possible. Please treat proofs and formulas critically.',
    authorHeading: 'Author',
    authorBioStart: 'Written by ',
    authorName: 'Timofey Karyagin',
    authorBioMid: ', researcher at ',
    brainLabName: 'BRAIn Lab',
    authorBioEnd:
      '. Feel free to reach out with any proposals, research ideas, or questions.',
    emailLabel: 'Email',
    contributingHeading: 'Contributing',
    contributingStart:
      'This course is open to community additions and improvements, and contributions are very welcome. If you notice an error or want to expand a topic, open an ',
    issuesLabel: 'issue',
    contributingOr: ' or submit a ',
    pullsLabel: 'pull request',
    contributingEnd: '.',
    contentsHeading: 'Contents',
    chaptersWord: (n) => (n === 1 ? '1 chapter' : `${n} chapters`),
    chaptersDrawer: (n) => `Chapters (${n})`,
    chapterLabel: (n) => `Chapter ${n}`,
    partLabel: (roman) => `Part ${roman}`,
    updated: (d) => `Updated ${d}`,
    top: 'Top',
    printPdf: 'Print / PDF',
    copy: 'Copy',
    copied: 'Copied',
    copyError: 'Error',
    emptyRail: 'No chapters yet',
    emptyHome: 'Chapters are in progress and will appear here as they are written.',
    emptyNotes: 'No chapters published yet. They will appear on this page once added.',
    notesLead: 'All chapters compiled into one continuous reading page.',
  },
  ru: {
    htmlLang: 'ru',
    homeTitle: 'Ещё один конспект по NLP',
    notesTitle: 'Конспект | Ещё один конспект по NLP',
    metaDesc:
      'Ещё один конспект по NLP (Тимофей Карягин, исследователь в BRAIn Lab) на основе курса ШАД (YSDA), курса BRAIn Lab «Избранные главы NLP», учебника Лены Войты и статей.',
    brandTitle: 'Ещё один конспект по NLP',
    subtitle: 'Обработка естественного языка',
    navHome: 'О курсе',
    navNotes: 'Конспект',
    readNotesCta: 'Открыть конспект',
    repoLinkLabel: 'Репозиторий на GitHub',
    aboutHeading: 'О конспекте',
    aboutStart: 'Рабочий конспект по обработке естественного языка на основе ',
    ysdaLabel: 'курса ШАД (YSDA) по NLP',
    brainLabCourseLabel: 'курса BRAIn Lab «Избранные главы NLP»',
    aboutAnd: ' и ',
    voitaLabel: 'учебника Лены Войты',
    aboutEnd: ', дополненный разборами статей и тем, которые захотелось записать для себя.',
    errorsNote:
      'Это живой учебный конспект, поэтому в тексте, выводах и формулах возможны опечатки и неточности.',
    authorHeading: 'Об авторе',
    authorBioStart: 'Автор конспекта — ',
    authorName: 'Тимофей Карягин',
    authorBioMid: ', исследователь в ',
    brainLabName: 'BRAIn Lab',
    authorBioEnd:
      '. Мне можно писать по любым предложениям, вопросам и идеям сотрудничества.',
    emailLabel: 'Почта',
    contributingHeading: 'Дополнения',
    contributingStart:
      'Курс открыт для дополнений и исправлений от комьюнити, и я буду только рад любым правкам. Если вы нашли ошибку или хотите дополнить главу, откройте ',
    issuesLabel: 'issue',
    contributingOr: ' или пришлите ',
    pullsLabel: 'pull request',
    contributingEnd: '.',
    contentsHeading: 'Содержание',
    chaptersWord: (n) => {
      const m10 = n % 10;
      const m100 = n % 100;
      if (m10 === 1 && m100 !== 11) return `${n} глава`;
      if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return `${n} главы`;
      return `${n} глав`;
    },
    chaptersDrawer: (n) => `Главы (${n})`,
    chapterLabel: (n) => `Глава ${n}`,
    partLabel: (roman) => `Часть ${roman}`,
    updated: (d) => `Обновлено ${d}`,
    top: 'Наверх',
    printPdf: 'Печать / PDF',
    copy: 'Копировать',
    copied: 'Скопировано',
    copyError: 'Ошибка',
    emptyRail: 'Глав пока нет',
    emptyHome: 'Главы в процессе написания и скоро появятся в оглавлении.',
    emptyNotes: 'Главы пока не опубликованы. Они появятся здесь по мере добавления.',
    notesLead: 'Все главы собраны в одну непрерывную страницу для чтения.',
  },
};
