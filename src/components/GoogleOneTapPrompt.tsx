'use client';

import { useEffect, useRef } from 'react';
import { getGoogleId, setCredentialHandler } from '@/lib/googleIdentity';

interface Props {
    enabled: boolean;
    onCredential: (credential: string) => void | Promise<void>;
}

// Si el usuario lo cierra, no se vuelve a mostrar hasta recargar la página
let dismissed = false;

export function GoogleOneTapPrompt({ enabled, onCredential }: Props) {
    const onCredentialRef = useRef(onCredential);

    useEffect(() => {
        onCredentialRef.current = onCredential;
    });

    useEffect(() => {
        if (!enabled || dismissed) return;

        let active = true;
        let googleId: any;
        let unregister: (() => void) | undefined;

        const removeListeners = () => {
            document.removeEventListener('pointerdown', dismiss);
            document.removeEventListener('keydown', onKeyDown);
        };

        function dismiss() {
            dismissed = true;
            googleId?.cancel();
            removeListeners();
        }

        function onKeyDown(e: KeyboardEvent) {
            if (e.key === 'Escape') dismiss();
        }

        // El timeout evita el doble prompt() del Strict Mode en desarrollo
        const timer = setTimeout(async () => {
            try {
                googleId = await getGoogleId();
                if (!active) return;

                unregister = setCredentialHandler('prompt', (c) => onCredentialRef.current(c));
                googleId.prompt();

                document.addEventListener('pointerdown', dismiss);
                document.addEventListener('keydown', onKeyDown);
            } catch (error) {
                console.error(error);
            }
        }, 300);

        return () => {
            active = false;
            clearTimeout(timer);
            removeListeners();
            unregister?.();
            googleId?.cancel();
        };
    }, [enabled]);

    return null;
}
