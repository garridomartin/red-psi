'use client';

import { useEffect, useRef } from 'react';
import { getGoogleId, setCredentialHandler } from '@/lib/googleIdentity';

interface GoogleOneTapProps {
    onCredential: (credential: string) => Promise<void> | void;
    onError?: (message: string) => void;
}

export function GoogleOneTap({ onCredential, onError }: GoogleOneTapProps) {
    const buttonDiv = useRef<HTMLDivElement>(null);
    const onCredentialRef = useRef(onCredential);
    const onErrorRef = useRef(onError);

    useEffect(() => {
        onCredentialRef.current = onCredential;
        onErrorRef.current = onError;
    });

    useEffect(() => {
        let active = true;

        const unregister = setCredentialHandler('button', async (credential) => {
            try {
                await onCredentialRef.current(credential);
            } catch (err: any) {
                onErrorRef.current?.(err?.message || 'No se pudo iniciar sesión');
            }
        });

        getGoogleId()
            .then((googleId) => {
                if (!active || !buttonDiv.current) return;
                googleId.renderButton(buttonDiv.current, {
                    theme: 'outline',
                    size: 'large',
                    text: 'continue_with',
                    shape: 'rectangular',
                    width: 320,
                    logo_alignment: 'left',
                });
            })
            .catch((err) => {
                console.error(err);
                onErrorRef.current?.(err.message);
            });

        return () => {
            active = false;
            unregister();
        };
    }, []);

    return (
        <div className='flex flex-col items-center justify-center min-h-[50px]'>
            <div ref={buttonDiv} />
        </div>
    );
}
