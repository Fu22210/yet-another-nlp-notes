import type { CollectionEntry } from 'astro:content';

export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${base}${cleanPath}`;
}

export function noteOrder(entry: CollectionEntry<'notes'>): number {
  if (typeof entry.data.order === 'number') return entry.data.order;
  const match = entry.id.match(/^(\d+)/);
  return match ? Number.parseInt(match[1], 10) : 9999;
}

export function sortNotes(entries: CollectionEntry<'notes'>[]): CollectionEntry<'notes'>[] {
  return [...entries].sort((a, b) => {
    const diff = noteOrder(a) - noteOrder(b);
    return diff !== 0 ? diff : a.id.localeCompare(b.id);
  });
}

export function formatDate(date?: Date): string | null {
  if (!date) return null;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}
