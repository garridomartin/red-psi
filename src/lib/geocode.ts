// src/lib/geocode.ts
import { GeocodeCandidate } from '@/types';

/** Devuelve [] si la dirección es muy corta, no hay resultados o falla el servicio. */
export async function geocodeAddress(
    address: string,
    neighborhood?: string | null,
): Promise<GeocodeCandidate[]> {
    const fullAddress = [address, neighborhood]
        .map((s) => s?.trim())
        .filter(Boolean)
        .join(', ');

    if (fullAddress.length < 5) return [];

    try {
        const res = await fetch('/api/geocode', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ address: fullAddress }),
        });
        if (!res.ok) {
            console.error('Error geocodificando:', res.status);
            return [];
        }
        const data = await res.json();
        return data.candidates ?? [];
    } catch (err) {
        console.error('Error geocodificando:', err);
        return [];
    }
}
