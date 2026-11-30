// src/app/hooks/useAsyncModal.ts
'use client';

import { useCallback, useState } from 'react';

/** Modal que se abre con open() y resuelve una promesa al cerrarse con close(). */
export function useAsyncModal<TInput, TResult>() {
    const [state, setState] = useState<{
        input: TInput;
        resolve: (result: TResult) => void;
    } | null>(null);

    const open = useCallback(
        (input: TInput) => new Promise<TResult>((resolve) => setState({ input, resolve })),
        [],
    );

    const close = useCallback(
        (result: TResult) => {
            state?.resolve(result);
            setState(null);
        },
        [state],
    );

    return { isOpen: state !== null, input: state?.input, open, close };
}
