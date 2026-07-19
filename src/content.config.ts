import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { CATEGORIAS } from './lib/categorias';

const products = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/products' }),
  schema: ({ image }) =>
    z.object({
      title: z.string().min(3),
      category: z.enum(CATEGORIAS.map((c) => c.slug) as [string, ...string[]]),
      description: z.string().min(40),
      featured: z.boolean().default(false),
      sortOrder: z.number().int().default(999),
      images: z.array(z.object({ src: image(), alt: z.string().min(3) })).min(1),
      variants: z
        .array(
          z.object({
            sku: z.string().min(2),
            size: z.string().min(2),
            color: z.string().optional(),
            cost: z.number().positive(), // nunca renderizado
            price: z.number().int().positive(),
          }),
        )
        .min(1),
    }),
});

export const collections = { products };
