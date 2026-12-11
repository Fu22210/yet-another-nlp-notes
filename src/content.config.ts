import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const notes = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './notes' }),
  schema: z.object({
    title: z.string(),
    part: z.string().optional(),
    section: z.string().optional(),
    order: z.number().optional(),
    date: z.coerce.date().optional(),
    summary: z.string().optional(),
  }),
});

export const collections = { notes };
