'use client';

import { useCallback, useRef, useState } from 'react';
import { Professional, ProfFormData, MatriculaStatus } from '@/types';

const EMPTY_FORM: ProfFormData = {
    name: '',
    title: 'Licenciada/o en Psicología',
    license: '',
    bio: '',
    example: null,
    photo_url: '',
    gender: 'femenino',
    age: 32,
    specialties: ['Terapia Cognitivo Conductual (TCC)'],
    insurances: ['Particular'],
    modality: 'ambas',
    address: 'Ej: Calle 12 esquina Calle 55',
    neighborhood: 'La Plata',
    city: 'La Plata',
    lat: -34.9192637,
    lng: -57.9558382,
    instagram_url: '',
    contact_email: '',
    contact_phone: '+549221',
    session_price: 'consultar',
    approach: 'Integrativo y Basado en Evidencia',
    client_age: [],
    is_active: true,
    is_featured: false,
    hired_at: '',
};

const EMPTY_MATRICULA: MatriculaStatus = {
    checking: false,
    found: null,
    nombreSugerido: null,
};

/**
 * Encapsula el estado del formulario de profesional:
 * - datos del form y modo edición
 * - validación de matrícula (status + debounce ref)
 * - helpers de reset / carga para edición
 *
 * NO maneja: guardado, geocode, hired_at modal, navegación de tabs.
 * Eso queda en el dashboard o en hooks posteriores (useGeocodeFlow).
 */
export function useProfessionalForm() {
    const [profFormData, setProfFormData] = useState<ProfFormData>(EMPTY_FORM);
    const [editingProfId, setEditingProfId] = useState<string | null>(null);
    const [originalProf, setOriginalProf] = useState<Professional | null>(null);
    // Estado para validación de matrícula
    const [matriculaStatus, setMatriculaStatus] = useState<MatriculaStatus>(EMPTY_MATRICULA);
    // Debounce ref para no spamear la API
    const matriculaDebounceRef = useRef<NodeJS.Timeout | null>(null);

    const clearMatriculaDebounce = useCallback(() => {
        if (matriculaDebounceRef.current) {
            clearTimeout(matriculaDebounceRef.current);
            matriculaDebounceRef.current = null;
        }
    }, []);

    const resetProfForm = useCallback(() => {
        clearMatriculaDebounce();
        setEditingProfId(null);
        setProfFormData(EMPTY_FORM);
        setMatriculaStatus(EMPTY_MATRICULA);
        setOriginalProf(null);
    }, [clearMatriculaDebounce]);

    const loadProfForEdit = useCallback(
        (prof: Professional) => {
            clearMatriculaDebounce();
            setMatriculaStatus(EMPTY_MATRICULA);
            setOriginalProf(prof);
            setEditingProfId(prof.id);
            setProfFormData({
                name: prof.name,
                title: prof.title || '',
                license: prof.license || '',
                bio: prof.bio,
                example: prof.example ?? null,
                photo_url: prof.photo_url || '',
                gender: prof.gender,
                age: prof.age,
                specialties: prof.specialties,
                insurances: prof.insurances,
                modality: prof.modality,
                address: prof.address,
                neighborhood: prof.neighborhood || '',
                city: prof.city || 'La Plata',
                lat: prof.lat,
                lng: prof.lng,
                instagram_url: prof.instagram_url ?? '',
                contact_email: prof.contact_email,
                contact_phone: prof.contact_phone,
                session_price: prof.session_price || '',
                approach: prof.approach || '',
                client_age: prof.client_age || [],
                is_active: prof.is_active,
                is_featured: prof.is_featured,
                hired_at: prof.hired_at ?? '',
            });
        },
        [clearMatriculaDebounce],
    );

    return {
        // estado
        profFormData,
        setProfFormData,
        editingProfId,
        originalProf,
        matriculaStatus,
        setMatriculaStatus,
        matriculaDebounceRef,
        // helpers
        resetProfForm,
        loadProfForEdit,
        clearMatriculaDebounce,
    };
}
