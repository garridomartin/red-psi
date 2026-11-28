import { z } from 'zod';

const SUPABASE_STORAGE_PREFIX = (() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (!url) return null;
    return `${url.replace(/\/$/, '')}/storage/v1/object/public/professionals-photos/`;
})();

export const photoUrlSchema = z
    .string()
    .url('photo_url debe ser una URL válida')
    .refine((v) => SUPABASE_STORAGE_PREFIX !== null && v.startsWith(SUPABASE_STORAGE_PREFIX), {
        message: 'photo_url debe apuntar al storage propio',
    })
    .refine((v) => !/^(data:|javascript:)/i.test(v), {
        message: 'photo_url inválida',
    });

export const professionalPatchSchema = z
    .object({
        name: z.string().trim().min(3).max(200),
        slug: z
            .string()
            .trim()
            .min(1)
            .max(200)
            .regex(/^[a-z0-9-]+$/i, 'slug inválido'),
        title: z.string().trim().min(3).max(200),
        license: z.string().trim().min(3).max(100),
        bio: z.string().max(5000),
        photo_url: photoUrlSchema,
        gender: z.enum(['femenino', 'masculino', 'no-binario', 'otro']),
        age: z.number().int().min(22).max(99),
        birth_date: z
            .string()
            .regex(/^\d{4}-\d{2}-\d{2}$/, 'birth_date debe ser YYYY-MM-DD')
            .refine((v) => !Number.isNaN(Date.parse(v)), 'birth_date inválida'),
        specialties: z.array(z.string().trim().max(100)).min(1).max(50),
        insurances: z.array(z.string().trim().max(100)).min(1).max(50),
        modality: z.enum(['presencial', 'online', 'ambas']),
        address: z.string().trim().min(5).max(300),
        neighborhood: z.string().trim().max(100),
        city: z.string().trim().max(100),
        lat: z.number().min(-90).max(90),
        lng: z.number().min(-180).max(180),
        instagram_url: z
            .string()
            .refine((val) => val === '' || /^https?:\/\/(www\.)?instagram\.com\//i.test(val), {
                message: 'Debe ser una URL de Instagram',
            }),
        contact_email: z.string().email().max(254),
        contact_phone: z.string().trim().min(8).max(30),
        whatsapp_number: z.string().trim().max(30),
        session_price: z.string().min(0).max(1_000_000).optional(),
        approach: z.string().max(2000),
        client_age: z.array(z.string().trim().max(50)).max(20),

        // ── Campos de negocio (importantes para ti) ──
        example: z.union([z.literal(1), z.literal(2), z.null()]),
        hired_at: z
            .string()
            .datetime({ offset: true })
            .or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/))
            .nullable(),

        // ── Flags ──
        is_active: z.boolean(),
        is_featured: z.boolean(),
    })
    .partial()
    .strict();

export type ProfessionalPatch = z.infer<typeof professionalPatchSchema>;

export const professionalCreateSchema = professionalPatchSchema
    .omit({ hired_at: true })
    .extend({
        // NOT NULL sin default en DB → requeridos en creación
        name: z.string().trim().min(3).max(200),
        slug: z
            .string()
            .trim()
            .min(1)
            .max(200)
            .regex(/^[a-z0-9-]+$/i, 'slug inválido'),
        bio: z.string().max(5000),
        photo_url: photoUrlSchema,
        gender: z.enum(['femenino', 'masculino', 'no-binario', 'otro']),
        age: z.number().int().min(22).max(99),
        modality: z.enum(['presencial', 'online', 'ambas']),
        address: z.string().trim().min(5).max(300),
        lat: z.number().min(-90).max(90),
        lng: z.number().min(-180).max(180),
        contact_email: z.string().email().max(254),
        contact_phone: z.string().trim().min(8).max(30),

        // Arrays vacíos permitidos en creación (la DB tiene DEFAULT '{}')
        specialties: z.array(z.string().trim().max(100)).min(0).max(50),
        insurances: z.array(z.string().trim().max(100)).min(0).max(50),
    })
    .strict();

export type ProfessionalCreate = z.infer<typeof professionalCreateSchema>;
