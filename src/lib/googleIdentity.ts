const SRC = 'https://accounts.google.com/gsi/client';

type CredentialHandler = (credential: string) => void | Promise<void>;
type Source = 'button' | 'prompt';

const handlers: Partial<Record<Source, CredentialHandler>> = {};
let scriptPromise: Promise<any> | null = null;
let initialized = false;
let processing = false;

export function setCredentialHandler(source: Source, handler: CredentialHandler) {
    handlers[source] = handler;
    return () => {
        if (handlers[source] === handler) delete handlers[source];
    };
}

async function handleResponse({ credential }: { credential?: string }) {
    const handler = handlers.button ?? handlers.prompt;
    if (!credential || !handler || processing) return;

    processing = true;
    try {
        await handler(credential);
    } catch (error) {
        console.error(error);
    } finally {
        processing = false;
    }
}

function loadScript(): Promise<any> {
    if (scriptPromise) return scriptPromise;

    scriptPromise = new Promise((resolve, reject) => {
        const w = window as any;
        if (w.google?.accounts?.id) return resolve(w.google.accounts.id);

        const script = document.createElement('script');
        script.src = SRC;
        script.async = true;
        script.onload = () => resolve(w.google.accounts.id);
        script.onerror = () => {
            script.remove();
            scriptPromise = null;
            reject(new Error('No se pudo cargar Google Identity Services'));
        };
        document.head.appendChild(script);
    });

    return scriptPromise;
}

export async function getGoogleId() {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId) throw new Error('Falta NEXT_PUBLIC_GOOGLE_CLIENT_ID');

    const googleId = await loadScript();

    if (!initialized) {
        googleId.initialize({
            client_id: clientId,
            callback: handleResponse,
            auto_select: false,
            cancel_on_tap_outside: true,
            use_fedcm_for_prompt: true,
        });
        initialized = true;
    }

    return googleId;
}
