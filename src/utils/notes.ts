import type { CollectionEntry } from 'astro:content';

export type Lang = 'en' | 'ru';

export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${base}${cleanPath}`;
}

export function chapterSlug(id: string): string {
  const parts = id.split('/');
  return parts[parts.length - 1];
}

export function noteLang(id: string): Lang {
  return id.startsWith('ru/') ? 'ru' : 'en';
}

export function noteOrder(entry: CollectionEntry<'notes'>): number {
  if (typeof entry.data.order === 'number') return entry.data.order;
  const match = chapterSlug(entry.id).match(/^(\d+)/);
  return match ? Number.parseInt(match[1], 10) : 9999;
}

export function getLangNotes(
  entries: CollectionEntry<'notes'>[],
  lang: Lang
): CollectionEntry<'notes'>[] {
  return entries
    .filter((e) => noteLang(e.id) === lang)
    .sort((a, b) => {
      const diff = noteOrder(a) - noteOrder(b);
      return diff !== 0 ? diff : chapterSlug(a.id).localeCompare(chapterSlug(b.id));
    });
}

export function formatDate(date: Date | undefined, lang: Lang): string | null {
  if (!date) return null;
  return new Intl.DateTimeFormat(lang === 'ru' ? 'ru-RU' : 'en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}
