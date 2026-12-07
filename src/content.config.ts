import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const thoughts = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/thoughts" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date().optional(),
    series: z.string().optional(),
    seriesNumber: z.number().optional(),
    draft: z.boolean().optional(),
  }),
});

export const collections = { thoughts };
