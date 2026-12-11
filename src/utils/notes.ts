import type { CollectionEntry } from 'astro:content';
import { resolvePartMeta, toRoman } from '../data/parts';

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

export interface ChapterGroup<T> {
  key: string;
  roman: string | null;
  title: string | null;
  items: T[];
}

export function groupChaptersByPart<T extends { entry: CollectionEntry<'notes'> }>(
  chapters: T[],
  lang: Lang
): { hasParts: boolean; groups: ChapterGroup<T>[] } {
  const hasAnyPart = chapters.some((c) => Boolean(c.entry.data.part || c.entry.data.section));

  if (!hasAnyPart) {
    return {
      hasParts: false,
      groups: chapters.length > 0 ? [{ key: 'all', roman: null, title: null, items: chapters }] : [],
    };
  }

  const map = new Map<
    string,
    { key: string; title: string; sortIndex: number; firstSeen: number; items: T[] }
  >();

  chapters.forEach((ch, idx) => {
    const raw = ch.entry.data.part || ch.entry.data.section;
    const meta = resolvePartMeta(raw, lang) ?? {
      key: 'other',
      title: lang === 'ru' ? 'Прочее' : 'Other',
      sortIndex: 9999,
    };

    const existing = map.get(meta.key);
    if (existing) {
      existing.items.push(ch);
    } else {
      map.set(meta.key, {
        key: meta.key,
        title: meta.title,
        sortIndex: meta.sortIndex,
        firstSeen: idx,
        items: [ch],
      });
    }
  });

  const ordered = [...map.values()].sort((a, b) =>
    a.sortIndex !== b.sortIndex ? a.sortIndex - b.sortIndex : a.firstSeen - b.firstSeen
  );

  return {
    hasParts: true,
    groups: ordered.map((g, i) => ({
      key: g.key,
      roman: toRoman(i + 1),
      title: g.title,
      items: g.items,
    })),
  };
}

export function formatDate(date: Date | undefined, lang: Lang): string | null {
  if (!date) return null;
  return new Intl.DateTimeFormat(lang === 'ru' ? 'ru-RU' : 'en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}
