'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Home } from 'lucide-react';
import type { DuprResult } from '@/lib/dupr';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmtShort = (t: number) => {
    const d = new Date(t);
    return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
};
const fmtLong = (t: number) => `${fmtShort(t)} ${new Date(t).getFullYear()}`;

export default function RankingPage() {
    const [data, setData] = useState<DuprResult | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [showProvisional, setShowProvisional] = useState(true);

    const toggleProvisional = () => {
        setShowProvisional(prev => {
            const next = !prev;
            try { localStorage.setItem('ranking.showProvisional', String(next)); } catch { /* ignore */ }
            return next;
        });
    };

    const rows = data ? data.rows.filter(r => showProvisional || !r.provisional) : [];
    const provisionalCount = data ? data.rows.filter(r => r.provisional).length : 0;

    useEffect(() => {
        fetch('/api/dupr')
            .then(r => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
            .then((d: DuprResult) => {
                try {
                    if (localStorage.getItem('ranking.showProvisional') === 'false') setShowProvisional(false);
                } catch { /* storage unavailable */ }
                setData(d);
            })
            .catch(e => setError(String(e)));
    }, []);

    return (
        <>
            <header className="bg-gradient-to-r from-emerald-600 to-emerald-700 shadow-md">
                <div className="max-w-6xl mx-auto px-4 md:px-8 py-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-extrabold text-white tracking-tight">Pickleball Club</h1>
                            <p className="text-emerald-100">DUPR Ranking</p>
                        </div>
                        <Link
                            href="/"
                            className="flex items-center gap-2 text-white hover:text-emerald-100 transition-colors"
                        >
                            <Home className="w-5 h-5" />
                            <span className="font-semibold">Home</span>
                        </Link>
                    </div>
                </div>
            </header>

            <main className="min-h-screen bg-gray-50 p-4 md:p-8 font-[family-name:var(--font-geist-sans)]">
                <div className="max-w-2xl mx-auto space-y-6">

                    {/* Status bar */}
                    <div className="flex items-center justify-between flex-wrap gap-3">
                        <p className="text-sm text-gray-500">
                            Active in the last {data?.config.ACTIVE_MONTHS ?? 6} months
                            {data && <> · updated {fmtLong(data.asOf)}</>}
                        </p>
                        {data && provisionalCount > 0 && (
                            <button
                                onClick={toggleProvisional}
                                className={`text-xs px-2.5 py-1 rounded-full border font-medium transition-colors ${
                                    !showProvisional
                                        ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                                        : 'bg-gray-50 border-gray-300 text-gray-500'
                                }`}
                            >
                                {showProvisional ? 'All players' : '20+ games'}
                            </button>
                        )}
                    </div>

                    {/* Rankings table */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                        {error && <p className="p-6 text-red-500">Could not load ranking: {error}</p>}
                        {!data && !error && <p className="p-6 text-gray-400">Calculating…</p>}
                        {data && (
                            <table className="w-full text-left tabular-nums">
                                <thead>
                                    <tr className="border-b border-gray-100 text-xs uppercase tracking-wider text-gray-400">
                                        <th className="px-4 py-3 font-medium">#</th>
                                        <th className="px-4 py-3 font-medium">Player</th>
                                        <th className="px-4 py-3 text-right font-medium">Rating</th>
                                        <th className="px-4 py-3 text-right font-medium">Games</th>
                                        <th className="hidden px-4 py-3 font-medium sm:table-cell">Last match</th>
                                        <th className="px-4 py-3 text-right font-medium">W-L</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {rows.map((r, i) => (
                                        <tr key={r.playerId} className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors">
                                            <td className="px-4 py-3 text-gray-400 font-medium">{i + 1}</td>
                                            <td className="px-4 py-3 font-semibold text-gray-800">
                                                {r.name}
                                                {r.provisional && (
                                                    <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-amber-600" title="Fewer than 20 matches: provisional rating">
                                                        prov
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-right font-bold text-emerald-600">{r.rating.toFixed(3)}</td>
                                            <td className="px-4 py-3 text-right text-gray-600">{r.matches}</td>
                                            <td className="hidden px-4 py-3 text-gray-500 sm:table-cell">{fmtShort(r.lastMatch)}</td>
                                            <td className="px-4 py-3 text-right text-gray-600">{r.wins}–{r.losses}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>

                    {/* How is it calculated */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 text-sm leading-relaxed text-gray-600">
                        <h2 className="mb-2 text-base font-bold text-gray-800">How is it calculated?</h2>
                        <p>
                            Everyone started at 3.000. The simulation uses a modified Elo: it compares each pair&apos;s
                            average rating, the proportion of points scored, and accumulated experience. Club matches
                            use a base weight of 0.20 with a doubles adjustment; provisional ratings (fewer than 20
                            matches) move more. This is not an official DUPR rating.
                        </p>
                    </div>

                    {/* Footer */}
                    {data && (
                        <p className="text-xs text-gray-400">
                            W-L = wins–losses · {data.matchesAnalyzed} matches analyzed.{' '}
                            Excludes players with no matches in the last six months.
                            {!showProvisional && provisionalCount > 0 && <> Hiding {provisionalCount} provisional players (fewer than 20 matches).</>}
                        </p>
                    )}
                </div>
            </main>
        </>
    );
}
