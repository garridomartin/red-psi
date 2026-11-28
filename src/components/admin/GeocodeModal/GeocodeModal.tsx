'use client';

import { GeocodeCandidate } from '@/types';

import CandidateButton from './CandidateButton';
import { Modal } from '@/components/ui/Modal/Modal';

interface GeocodeModalProps {
    isOpen: boolean;
    address: string;
    candidates: GeocodeCandidate[];
    onSelect: (candidate: GeocodeCandidate) => void;
    onCancel: () => void;
    // opcionales
    title?: string;
    cancelLabel?: string;
}

export default function GeocodeModal({
    isOpen,
    address,
    candidates,
    onSelect,
    onCancel,
    title = 'Elegí la dirección correcta',
    cancelLabel = 'Cancelar',
}: GeocodeModalProps) {
    return (
        <Modal
            isOpen={isOpen}
            onClose={onCancel}
            title={title}
            description={
                <>
                    Georef encontró varias coincidencias para <strong>{address}</strong>. Seleccioná
                    la que corresponda.
                </>
            }
            size='lg'
            // No dismissible por backdrop/Escape: el admin DEBE elegir.
            // El botón "Cancelar" explícito es la única salida (además de onSelect).
            dismissible={false}
        >
            <div className='space-y-2'>
                {candidates.length === 0 ? (
                    <p className='text-xs text-neutral-500 text-center py-6'>
                        No hay coincidencias para mostrar.
                    </p>
                ) : (
                    candidates.map((c, idx) => (
                        <CandidateButton
                            key={`${c.lat}-${c.lng}-${idx}`}
                            candidate={c}
                            onSelect={onSelect}
                        />
                    ))
                )}
            </div>

            <div className='mt-4 pt-4 border-t border-neutral-200 dark:border-neutral-800 flex justify-end gap-2'>
                <button
                    type='button'
                    onClick={onCancel}
                    className='py-2 px-4 text-xs font-bold rounded-xl text-neutral-600 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                >
                    {cancelLabel}
                </button>
            </div>
        </Modal>
    );
}
