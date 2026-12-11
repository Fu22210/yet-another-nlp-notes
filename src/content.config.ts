import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const notes = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/notes/nlp' }),
  schema: z.object({
    title: z.string(),
    part: z.enum(['foundations', 'transformers', 'llm']),
    order: z.number(),
    status: z.enum(['clean', 'wip', 'draft']).default('wip'),
    updated: z.coerce.date().optional(),
    summary: z.string(),
    tags: z.array(z.string()).default([]),
  }),
});

export const collections = { notes };
