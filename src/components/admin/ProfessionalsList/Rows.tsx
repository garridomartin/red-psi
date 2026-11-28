'use client';

import { deleteProfessional } from '@/lib/data/dataStore';
import { Professional, ProfessionalListItem } from '@/types';
import { Star, Edit3, Trash2, Check, X } from 'lucide-react';
import { toast } from 'sonner';

interface ProfessionalRowProps {
    professional: Professional;
    formatHiredAt: (date: string) => string;
    onToggleFeatured: (p: Professional) => void;
    onToggleActive: (p: Professional) => void;
    onEdit: (p: Professional) => void;
}

export default function ProfessionalRow({
    professional: p,
    formatHiredAt,
    onToggleFeatured,
    onToggleActive,
    onEdit,
}: ProfessionalRowProps) {
    const handleDeleteProf = (id: string, name: string) => {
        toast.custom(
            (t) => (
                <div className='flex flex-col gap-3 p-4 rounded-2xl border bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-700 shadow-lg w-full'>
                    <div>
                        <p className='text-sm font-bold text-neutral-900 dark:text-neutral-100'>
                            ¿Eliminar a &quot;{name}&quot;?
                        </p>
                        <p className='text-xs text-neutral-500 mt-0.5'>
                            Esta acción no se puede deshacer.
                        </p>
                    </div>
                    <div className='flex gap-2 justify-end'>
                        {/* Cancelar: ícono en mobile, texto en desktop */}
                        <button
                            onClick={() => toast.dismiss(t)}
                            className='inline-flex items-center justify-center gap-1.5 text-xs font-bold rounded-lg px-4 py-2 min-w-[88px] bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300'
                            aria-label='Cancelar'
                        >
                            <X className='w-4 h-4 sm:hidden' />
                            <span className='hidden sm:inline'>Cancelar</span>
                        </button>
                        {/* Eliminar: ícono en mobile, texto en desktop */}
                        <button
                            onClick={async () => {
                                toast.dismiss(t);
                                const loadingId = toast.loading('Eliminando profesional…');
                                try {
                                    await deleteProfessional(id);

                                    toast.success(`Profesional "${name}" eliminado.`, {
                                        id: loadingId,
                                    });
                                } catch (err: any) {
                                    toast.error('No se pudo eliminar el profesional.', {
                                        id: loadingId,
                                        description:
                                            err?.message ?? 'Intentá de nuevo en unos segundos.',
                                        duration: 8000,
                                    });
                                }
                            }}
                            className='inline-flex items-center justify-center gap-1.5 text-xs font-bold rounded-lg px-4 py-2 min-w-[88px] bg-red-600 text-white'
                            aria-label='Eliminar'
                        >
                            <Check className='w-4 h-4 sm:hidden' />
                            <span className='hidden sm:inline'>Eliminar</span>
                        </button>
                    </div>
                </div>
            ),
            { duration: Infinity },
        );
    };
    return (
        <tr className='hover:bg-neutral-50/50 dark:hover:bg-neutral-800/30 transition-colors'>
            <td className='p-4'>
                <div className='flex items-center gap-3'>
                    <img
                        src={p.photo_url}
                        alt={p.name}
                        className='w-10 h-10 rounded-xl object-cover shrink-0 ring-1 ring-neutral-200 dark:ring-neutral-700'
                    />
                    <div>
                        <p className='font-bold text-neutral-900 dark:text-neutral-100'>{p.name}</p>
                        <p className='text-[11px] text-neutral-500'>
                            M.P. {p.license} • {p.age} años
                        </p>
                    </div>
                </div>
            </td>
            <td className='p-4 text-neutral-600 dark:text-neutral-300 max-w-[200px] truncate'>
                {p.specialties.join(', ')}
            </td>
            <td className='p-4 capitalize'>
                <span className='px-2 py-0.5 rounded-md font-medium text-[11px] bg-neutral-100 dark:bg-neutral-800'>
                    {p.modality}
                </span>
            </td>
            <td className='p-4 text-neutral-600 dark:text-neutral-300'>
                {p.neighborhood || p.city}
            </td>
            <td className='p-4 text-center'>
                <button
                    onClick={() => onToggleFeatured(p)}
                    className={`p-1.5 rounded-lg transition-colors ${
                        p.is_featured
                            ? 'text-amber-500 bg-amber-50 dark:bg-amber-950/40'
                            : 'text-neutral-300 hover:text-neutral-500'
                    }`}
                    title='Alternar destacado'
                >
                    <Star className={`w-4 h-4 ${p.is_featured ? 'fill-amber-400' : ''}`} />
                </button>
            </td>
            <td className='p-4 text-center text-neutral-600 dark:text-neutral-300'>
                {formatHiredAt(p.hired_at)}
            </td>
            <td className='p-4 text-center'>
                <button
                    onClick={() => onToggleActive(p)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold transition-colors ${
                        p.is_active
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                            : 'bg-neutral-200 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-400'
                    }`}
                >
                    {p.is_active ? 'Activo' : 'Oculto'}
                </button>
            </td>
            <td className='p-4 text-right space-x-1'>
                <button
                    onClick={() => onEdit(p)}
                    className='p-1.5 rounded-lg text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                    title='Editar'
                >
                    <Edit3 className='w-4 h-4' />
                </button>
                <button
                    onClick={() => handleDeleteProf(p.id, p.name)}
                    className='p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40'
                    title='Eliminar'
                >
                    <Trash2 className='w-4 h-4' />
                </button>
            </td>
        </tr>
    );
}
