'use client';

import React from 'react';

import { formatDateAR } from '@/lib/utils/dates';
import { Modal } from '@/components/ui/Modal/Modal';

interface HiredAtModalProps {
    isOpen: boolean;
    currentHiredAt: string | null | undefined;
    today: string;
    onKeepCurrent: () => void;
    onUseToday: () => void;
}

export const HiredAtModal: React.FC<HiredAtModalProps> = ({
    isOpen,
    currentHiredAt,
    today,
    onKeepCurrent,
    onUseToday,
}) => {
    return (
        <Modal
            isOpen={isOpen}
            onClose={onKeepCurrent} // Escape/backdrop = mantener actual (decisión segura)
            title='Fecha de alta'
            description={`Fecha de alta actual: ${formatDateAR(currentHiredAt ?? '')}. ¿Querés mantenerla o actualizarla a hoy (${formatDateAR(today)})?`}
            dismissible
        >
            <div className='flex justify-end gap-2'>
                <button
                    type='button'
                    onClick={onKeepCurrent}
                    className='rounded border px-4 py-2 text-sm'
                >
                    Mantener actual
                </button>
                <button
                    type='button'
                    onClick={onUseToday}
                    className='rounded bg-blue-600 px-4 py-2 text-sm text-white'
                >
                    Usar fecha de hoy
                </button>
            </div>
        </Modal>
    );
};
