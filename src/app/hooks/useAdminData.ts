// src/app/hooks/useAdminData.ts
'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Article, Professional } from '@/types';
import {
    getArticles,
    getProfessionalsForAdmin,
    ProfessionalsSortBy,
    SortDir,
    toggleActiveProfessional,
    toggleFeaturedProfessional,
} from '@/lib/data/dataStore';
import { notifyError } from '@/lib/utils/toast';

export function useAdminData() {
    const [professionals, setProfessionals] = useState<Professional[]>([]);
    const [articles, setArticles] = useState<Article[]>([]);
    const [sortBy, setSortBy] = useState<ProfessionalsSortBy>('created_at');
    const [sortDir, setSortDir] = useState<SortDir>('desc');
    const [loading, setLoading] = useState(false);
    const latestRequest = useRef(0);

    const reload = useCallback(async () => {
        const requestId = ++latestRequest.current;
        setLoading(true);
        try {
            const [arts, profs] = await Promise.all([
                getArticles(),
                getProfessionalsForAdmin({ sortBy, sortDir }),
            ]);
            // Descartamos respuestas viejas
            if (requestId !== latestRequest.current) return;
            setArticles(arts);
            setProfessionals(profs);
        } catch (err) {
            console.error('Error cargando datos del admin:', err);
            notifyError('No se pudieron cargar los datos.');
        } finally {
            if (requestId === latestRequest.current) setLoading(false);
        }
    }, [sortBy, sortDir]);

    useEffect(() => {
        reload();
        window.addEventListener('red_epsilon_data_changed', reload);
        return () => window.removeEventListener('red_epsilon_data_changed', reload);
    }, [reload]);

    const toggleSort = (column: 'hired_at' | 'is_active') => {
        if (sortBy !== column) {
            setSortBy(column);
            // hired_at: recientes primero. is_active: inactivos primero.
            setSortDir(column === 'hired_at' ? 'desc' : 'asc');
            return;
        }
        setSortDir((dir) => (dir === 'asc' ? 'desc' : 'asc'));
    };

    // No recargan a mano: dataStore emite el evento y el listener recarga.
    const runToggle = async (action: Promise<void>) => {
        try {
            await action;
        } catch (err) {
            notifyError(err instanceof Error ? err.message : 'No se pudo actualizar.');
        }
    };

    return {
        professionals,
        articles,
        sortBy,
        sortDir,
        loading,
        reload,
        toggleSort,
        toggleFeatured: (p: Professional) =>
            runToggle(toggleFeaturedProfessional(p.id, p.is_featured)),
        toggleActive: (p: Professional) => runToggle(toggleActiveProfessional(p.id, p.is_active)),
    };
}
