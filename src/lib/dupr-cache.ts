import type { DuprResult } from './dupr';

const TTL_MS = 5 * 60 * 1000; // 5 minutes

let cached: DuprResult | null = null;
let cachedAt = 0;

export function getDuprCache(): DuprResult | null {
    if (cached && Date.now() - cachedAt < TTL_MS) return cached;
    return null;
}

export function setDuprCache(result: DuprResult): void {
    cached = result;
    cachedAt = Date.now();
}

export function invalidateDuprCache(): void {
    cached = null;
    cachedAt = 0;
}
