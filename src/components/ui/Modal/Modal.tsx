'use client';

import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    description?: React.ReactNode;
    children: React.ReactNode;
    /** Ancho máximo del panel. Default: 'md' */
    size?: 'sm' | 'md' | 'lg';
    /** Si es false, no se cierra con backdrop ni Escape (ej: flujos que requieren decisión) */
    dismissible?: boolean;
}

const SIZE_CLASSES: Record<NonNullable<ModalProps['size']>, string> = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-2xl',
};

export const Modal: React.FC<ModalProps> = ({
    isOpen,
    onClose,
    title,
    description,
    children,
    size = 'md',
    dismissible = true,
}) => {
    // Cerrar con Escape
    useEffect(() => {
        if (!isOpen || !dismissible) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [isOpen, dismissible, onClose]);

    // Bloquear scroll del body
    useEffect(() => {
        if (!isOpen) return;
        const prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = prev;
        };
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div
            className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4'
            onClick={dismissible ? onClose : undefined}
            role='presentation'
        >
            <div
                className={`w-full ${SIZE_CLASSES[size]} rounded-lg bg-white p-6 shadow-xl dark:bg-neutral-900`}
                onClick={(e) => e.stopPropagation()}
                role='dialog'
                aria-modal='true'
            >
                {(title || dismissible) && (
                    <div className='mb-4 flex items-start justify-between gap-4'>
                        <div>
                            {title && <h2 className='text-lg font-bold'>{title}</h2>}
                            {description && (
                                <p className='mt-1 text-sm text-neutral-600 dark:text-neutral-300'>
                                    {description}
                                </p>
                            )}
                        </div>
                        {dismissible && (
                            <button
                                type='button'
                                onClick={onClose}
                                aria-label='Cerrar'
                                className='rounded p-1 text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                            >
                                <X className='h-4 w-4' />
                            </button>
                        )}
                    </div>
                )}
                {children}
            </div>
        </div>
    );
};
