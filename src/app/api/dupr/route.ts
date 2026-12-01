import { NextResponse } from 'next/server';
import { db } from '@/lib/storage';
import { computeDuprRatings } from '@/lib/dupr';
import { getDuprCache, setDuprCache } from '@/lib/dupr-cache';

export const dynamic = 'force-dynamic';

export async function GET() {
    const hit = getDuprCache();
    if (hit) return NextResponse.json(hit);

    const [players, matches] = await Promise.all([db.getPlayers(), db.getMatches()]);
    const result = computeDuprRatings(players, matches);
    setDuprCache(result);
    return NextResponse.json(result);
}
