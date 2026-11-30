// src/app/hooks/useSaveProfessional.ts
'use client';

import React, { useRef, useState } from 'react';
import { toast } from 'sonner';
import { GeocodeCandidate, Professional, ProfFormData } from '@/types';
import { addProfessional, updateProfessional } from '@/lib/data/dataStore';
import { professionalSchema } from '@/lib/validations';

import { notifyError } from '@/lib/utils/toast';
import { todayISO } from '@/lib/utils/dates';
import { slugify } from '@/lib/utils/slug';
import { useAsyncModal } from './useAsyncModal';
import { geocodeAddress } from '@/lib/geocode';

type ProfPersistPayload = Omit<ProfFormData, 'hired_at'> & {
    slug: string;
    hired_at?: string;
};

interface Options {
    profFormData: ProfFormData;
    editingProfId: string | null;
    originalProf: Professional | null;
    onSaved: () => void;
}

export function useSaveProfessional({
    profFormData,
    editingProfId,
    originalProf,
    onSaved,
}: Options) {
    const hiredAtModal = useAsyncModal<void, 'keep' | 'today'>();
    const geocodeModal = useAsyncModal<GeocodeCandidate[], GeocodeCandidate | null>();
    const [isSaving, setIsSaving] = useState(false);
    const savingRef = useRef(false);

    const persist = async (payload: ProfPersistPayload) => {
        const toastId = toast.loading(
            editingProfId ? 'Actualizando profesional…' : 'Guardando profesional…',
        );
        try {
            if (editingProfId) {
                await updateProfessional(editingProfId, payload);
            } else {
                await addProfessional(payload);
            }
        } catch (err) {
            console.error('Error al guardar profesional:', err);
            toast.error('No se pudo guardar el profesional.', {
                id: toastId,
                description: err instanceof Error ? err.message : 'Revisá los datos.',
                duration: 8000,
            });
            return;
        }

        toast.success(
            editingProfId
                ? `Profesional "${payload.name}" actualizado.`
                : `Nuevo profesional "${payload.name}" registrado.`,
            { id: toastId },
        );
        onSaved();
    };

    const save = async (e: React.FormEvent) => {
        e.preventDefault();
        if (savingRef.current) return;

        const validated = professionalSchema.safeParse(profFormData);
        if (!validated.success) {
            notifyError(validated.error.issues[0]?.message ?? 'Verificá los datos del formulario');
            return;
        }

        savingRef.current = true;
        setIsSaving(true);
        try {
            // Sin hired_at: en alta usa el default de la base, en edición no se toca.
            const { hired_at: _ignored, ...base } = profFormData;
            const payload: ProfPersistPayload = { ...base, slug: slugify(base.name) };
            const isEdit = Boolean(editingProfId && originalProf);

            if (isEdit && (await hiredAtModal.open()) === 'today') {
                payload.hired_at = todayISO();
            }

            const addressChanged =
                !isEdit ||
                originalProf!.address !== base.address ||
                (originalProf!.neighborhood ?? '') !== (base.neighborhood ?? '');

            if (addressChanged) {
                const candidates = await geocodeAddress(base.address, base.neighborhood);
                let chosen: GeocodeCandidate | null = candidates[0] ?? null;

                if (candidates.length > 1) {
                    chosen = await geocodeModal.open(candidates);
                    if (!chosen) {
                        notifyError('Elegí una dirección para continuar. No se guardó nada.');
                        return;
                    }
                }

                if (chosen) {
                    payload.lat = chosen.lat;
                    payload.lng = chosen.lng;
                } else {
                    toast.warning('No se pudo ubicar la dirección. Revisá las coordenadas.');
                }
            }

            await persist(payload);
        } finally {
            savingRef.current = false;
            setIsSaving(false);
        }
    };

    return { save, isSaving, hiredAtModal, geocodeModal };
}
