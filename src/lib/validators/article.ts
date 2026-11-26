import { z } from 'zod';

const SUPABASE_STORAGE_PREFIX = (() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (!url) return null;
    // Ajusta el bucket si es distinto al de profesionales
    return `${url.replace(/\/$/, '')}/storage/v1/object/public/articles-covers/`;
})();

export const coverUrlSchema = z
    .string()
    .url('cover_url debe ser una URL válida')
    .refine((v) => SUPABASE_STORAGE_PREFIX !== null && v.startsWith(SUPABASE_STORAGE_PREFIX), {
        message: 'cover_url debe apuntar al storage propio',
    })
    .refine((v) => !/^(data:|javascript:)/i.test(v), {
        message: 'cover_url inválida',
    });

export const articlePatchSchema = z
    .object({
        title: z.string().trim().min(5).max(300),
        slug: z
            .string()
            .trim()
            .min(1)
            .max(300)
            .regex(/^[a-z0-9-]+$/i, 'slug inválido'),
        cover_url: coverUrlSchema,
        excerpt: z.string().min(20).max(500),
        content: z.string().min(50).max(100_000),
        author: z.string().trim().min(3).max(200),
        author_role: z.string().trim().max(100),
        reading_time_minutes: z.number().int().min(1).max(60),
        tags: z.array(z.string().trim().max(50)).max(20),
        is_published: z.boolean(),
    })
    .partial()
    .strict();

export type ArticlePatch = z.infer<typeof articlePatchSchema>;
