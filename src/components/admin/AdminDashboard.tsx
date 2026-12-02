//AdminDashboard.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { Plus, Users, FileText, BarChart3 } from 'lucide-react';
import { Professional } from '@/types';
import { formatDateAR, todayISO } from '@/lib/utils/dates';
import { useProfessionalForm } from '@/app/hooks/useProfessionalForm';
import { useAdminData } from '@/app/hooks/useAdminData';

import ProfesionalForm from './ProfesionalForm/ProfesionalForm';
import ArticlesManager from './ArticlesManager/ArticlesManager';
import StatsPanel from './StatsPanel/StatsPanel';
import GeocodeModal from './GeocodeModal/GeocodeModal';
import ProfessionalsList from './ProfessionalsList/ProfessionalsList';
import { HiredAtModal } from './Modals/HiredAtModal';
import { useSaveProfessional } from '@/app/hooks/useSaveProfessional';

type Tab = 'list' | 'create-prof' | 'articles' | 'stats';

// TODO: valores de ejemplo hasta tener estadísticas reales
const PLACEHOLDER_STATS = { totalViews: 12480, totalContacts: 342, totalFavorites: 89 };

export const AdminDashboard: React.FC = () => {
    const [activeTab, setActiveTab] = useState<Tab>('list');
    const data = useAdminData();

    const form = useProfessionalForm();
    const { clearMatriculaDebounce } = form;
    const licenses: string[] = data.professionals
        .map((p) => p.license)
        .filter((l): l is string => typeof l === 'string');
    

    const { save, hiredAtModal, geocodeModal, isSaving } = useSaveProfessional({
        profFormData: form.profFormData,
        editingProfId: form.editingProfId,
        originalProf: form.originalProf,
        onSaved: () => {
            form.resetProfForm();
            setActiveTab('list');
        },
    });

    useEffect(() => clearMatriculaDebounce, [clearMatriculaDebounce]);

    const handleNewProf = () => {
        form.resetProfForm();
        setActiveTab('create-prof');
    };

    const handleEditProf = (prof: Professional) => {
        form.loadProfForEdit(prof);
        setActiveTab('create-prof');
    };

    const tabs: { id: Tab; label: string; icon: typeof Users }[] = [
        { id: 'list', label: `Profesionales (${data.professionals.length})`, icon: Users },
        {
            id: 'create-prof',
            label: form.editingProfId ? 'Editar profesional' : 'Cargar profesional',
            icon: Plus,
        },
        { id: 'articles', label: `Artículos (${data.articles.length})`, icon: FileText },
        { id: 'stats', label: 'Estadísticas & Catálogos', icon: BarChart3 },
    ];

    return (
        <div className='space-y-8'>
            {/* Header Info */}
            <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-200 dark:border-neutral-800'>
                <div>
                    <span className='px-2.5 py-1 text-[11px] font-bold rounded-lg bg-primary-400 text-neutral-950'>
                        ROL: ADMINISTRADOR
                    </span>
                    <h2 className='text-2xl font-bold font-display text-neutral-900 dark:text-neutral-50 mt-1'>
                        Gestión de Agencia y Profesionales
                    </h2>
                </div>

                <button
                    onClick={handleNewProf}
                    disabled={isSaving}
                    className='inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-primary-400 hover:bg-primary-300 text-neutral-950 font-bold text-xs shadow-sm transition-all disabled:opacity-50'
                >
                    <Plus className='w-4 h-4' />
                    <span>Cargar nuevo profesional</span>
                </button>
            </div>

            {/* Tabs */}
            <div className='flex flex-wrap gap-2 border-b border-neutral-200 dark:border-neutral-800 pb-3'>
                {tabs.map(({ id, label, icon: Icon }) => (
                    <button
                        key={id}
                        onClick={() => setActiveTab(id)}
                        className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                            activeTab === id
                                ? 'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 shadow-sm'
                                : 'bg-white dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200 border border-neutral-200 dark:border-neutral-800'
                        }`}
                    >
                        <Icon className='w-4 h-4' />
                        <span>{label}</span>
                    </button>
                ))}
            </div>

            {activeTab === 'list' && (
                <ProfessionalsList
                    professionals={data.professionals}
                    formatHiredAt={formatDateAR}
                    onToggleFeatured={data.toggleFeatured}
                    onToggleActive={data.toggleActive}
                    onEdit={handleEditProf}
                    sortBy={data.sortBy}
                    sortDir={data.sortDir}
                    sortLoading={data.loading}
                    onSortByHiredAt={() => data.toggleSort('hired_at')}
                    onSortByStatus={() => data.toggleSort('is_active')}
                />
            )}

            {activeTab === 'create-prof' && (
                <ProfesionalForm
                    profFormData={form.profFormData}
                    setProfFormData={form.setProfFormData}
                    editingProfId={form.editingProfId}
                    onSubmit={save}
                    isSubmitting={isSaving}
                    onCancelEdit={form.resetProfForm}
                    onCancel={() => setActiveTab('list')}
                    matriculaDebounceRef={form.matriculaDebounceRef}
                    matriculaStatus={form.matriculaStatus}
                    setMatriculaStatus={form.setMatriculaStatus}
                    licenses={licenses}
                />
            )}

            {/* Queda montado para no perder el borrador */}
            <div className={activeTab === 'articles' ? '' : 'hidden'}>
                <ArticlesManager
                    professionals={data.professionals}
                    articles={data.articles}
                    onRefresh={data.reload}
                />
            </div>

            {activeTab === 'stats' && <StatsPanel stats={PLACEHOLDER_STATS} />}

            <HiredAtModal
                isOpen={hiredAtModal.isOpen}
                currentHiredAt={form.originalProf?.hired_at}
                today={todayISO()}
                onKeepCurrent={() => hiredAtModal.close('keep')}
                onUseToday={() => hiredAtModal.close('today')}
            />

            {geocodeModal.isOpen && (
                <GeocodeModal
                    isOpen
                    address={form.profFormData.address}
                    candidates={geocodeModal.input ?? []}
                    onSelect={geocodeModal.close}
                    onCancel={() => geocodeModal.close(null)}
                />
            )}
        </div>
    );
};
