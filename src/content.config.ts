import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { transmissionSchema } from './data/prevodovky-schema';
const blog = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(), seoTitle: z.string(), description: z.string(), date: z.coerce.date(), updated: z.coerce.date().optional(),
    image: z.string(), imageAlt: z.string(), excerpt: z.string(), related: z.array(z.string()).default([]),
  }),
});
// Odborná databáze převodovek – jeden JSON soubor = jedna převodovka (název souboru = URL slug)
const prevodovky = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/prevodovky' }),
  schema: transmissionSchema,
});
export const collections = { blog, prevodovky };
