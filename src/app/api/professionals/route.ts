//src/app/api/professionals/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase';
import { rateLimit } from '@/lib/rate-limit';
import { professionalCreateSchema } from '@/lib/validators/professional';

// Columnas permitidas para ordenar (whitelist para evitar inyección)
const SORTABLE_COLUMNS = ['hired_at', 'is_active', 'name', 'created_at'] as const;
type SortableColumn = (typeof SORTABLE_COLUMNS)[number];

export async function POST(req: NextRequest) {
    // 1) Auth
    const session = await getSession();
    if (!session) {
        return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
    }
    if (session.role !== 'admin') {
        return NextResponse.json({ error: 'No autorizado' }, { status: 403 });
    }

    // 2) Rate limit: 60 POST / 5 min por usuario
    const rl = rateLimit(`post:${session.userId ?? session.email ?? 'admin'}`, 60, 5 * 60_000);
    if (!rl.ok) {
        return NextResponse.json(
            { error: 'Demasiadas peticiones, intenta más tarde' },
            {
                status: 429,
                headers: {
                    'Retry-After': String(Math.ceil((rl.resetAt - Date.now()) / 1000)),
                },
            },
        );
    }

    try {
        const json = await req.json();

        // 3) Validación de esquema (requeridos, tipos, enums, photo_url, strict)
        const parsed = professionalCreateSchema.safeParse(json);
        if (!parsed.success) {
            return NextResponse.json(
                { error: 'Datos inválidos', details: parsed.error.flatten() },
                { status: 400 },
            );
        }

        // 4) Insert contra Supabase (admin client).
        //    hired_at, created_at y updated_at los pone la DB.
        const supabaseAdmin = getSupabaseAdmin();
        const { data, error } = await supabaseAdmin
            .from('professionals')
            .insert({ ...parsed.data })
            .select()
            .single();

        if (error) {
            // 5) No filtrar el mensaje interno de Postgres al cliente
            if (error.code === '23505') {
                return NextResponse.json(
                    { error: 'Ya existe un profesional con ese slug' },
                    { status: 409 },
                );
            }
            console.error('[api/professionals] create error', {
                fields: Object.keys(parsed.data),
                error,
            });
            return NextResponse.json({ error: 'Error interno' }, { status: 500 });
        }

        return NextResponse.json({ professional: data }, { status: 201 });
    } catch (err) {
        console.error('Error creando profesional:', err);
        return NextResponse.json({ error: 'Error interno' }, { status: 500 });
    }
}

export async function GET(req: NextRequest) {
    const session = await getSession();
    if (!session) {
        return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
    }
    if (session.role !== 'admin') {
        return NextResponse.json({ error: 'No autorizado' }, { status: 403 });
    }

    // === leer query params de ordenamiento ===
    const { searchParams } = new URL(req.url);
    const sortByParam = searchParams.get('sortBy');
    const sortDirParam = searchParams.get('sortDir');

    const sortBy: SortableColumn =
        sortByParam && (SORTABLE_COLUMNS as readonly string[]).includes(sortByParam)
            ? (sortByParam as SortableColumn)
            : 'created_at';

    const ascending = sortDirParam === 'asc';

    const supabaseAdmin = getSupabaseAdmin();
    const { data, error } = await supabaseAdmin
        .from('professionals')
        .select('*')
        .order(sortBy, { ascending });

    if (error) {
        console.error('Error leyendo profesionales (admin):', error);
        return NextResponse.json({ error: 'Error interno' }, { status: 500 });
    }

    return NextResponse.json({ professionals: data });
}
