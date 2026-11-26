// src/app/api/professionals/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase';
import { rateLimit } from '@/lib/rate-limit';
import { professionalPatchSchema } from '@/lib/validators';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
    // 1) Auth PRIMERO (ya lo tenías bien)
    const session = await getSession();
    if (!session) {
        return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
    }
    if (session.role !== 'admin') {
        return NextResponse.json({ error: 'No autorizado' }, { status: 403 });
    }

    // 2) Rate limit: 60 PATCH / 5 min por usuario
    const rl = rateLimit(`patch:${session.userId ?? session.email ?? 'admin'}`, 60, 5 * 60_000);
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

        // 3) Validación de esquema (tipos, longitudes, enums, photo_url, strict)
        const parsed = professionalPatchSchema.safeParse(json);
        if (!parsed.success) {
            return NextResponse.json(
                { error: 'Datos inválidos', details: parsed.error.flatten() },
                { status: 400 },
            );
        }
        const update: Record<string, unknown> = { ...parsed.data };
        if (Object.keys(update).length === 0) {
            return NextResponse.json({ error: 'No hay campos válidos' }, { status: 400 });
        }
        update.updated_at = new Date().toISOString();

        // 4) Update contra Supabase (admin client)
        const supabaseAdmin = getSupabaseAdmin();
        const { data, error } = await supabaseAdmin
            .from('professionals')
            .update(update)
            .eq('id', params.id)
            .select()
            .single();

        if (error) {
            // 5) No filtrar el mensaje interno de Postgres al cliente
            console.error('[api/professionals] update error', {
                id: params.id,
                fields: Object.keys(update),
                error,
            });
            return NextResponse.json({ error: 'Error interno' }, { status: 500 });
        }
        if (!data) {
            return NextResponse.json({ error: 'No encontrado' }, { status: 404 });
        }
        return NextResponse.json({ professional: data });
    } catch (err) {
        console.error('Error actualizando:', err);
        return NextResponse.json({ error: 'Error interno' }, { status: 500 });
    }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
    const session = await getSession();
    if (!session) {
        return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
    }
    if (session.role !== 'admin') {
        return NextResponse.json({ error: 'No autorizado' }, { status: 403 });
    }

    const supabaseAdmin = getSupabaseAdmin();

    // .select() + .single() nos permite detectar si el id no existía (404)
    const { data, error } = await supabaseAdmin
        .from('professionals')
        .delete()
        .eq('id', params.id)
        .select('id')
        .single();

    if (error) {
        if (error.code === 'PGRST116') {
            // No rows returned: el id no existe
            return NextResponse.json({ error: 'No encontrado' }, { status: 404 });
        }
        console.error('Error eliminando profesional:', error);
        return NextResponse.json({ error: 'Error interno' }, { status: 500 });
    }

    return NextResponse.json({ ok: true, deleted: data.id });
}
