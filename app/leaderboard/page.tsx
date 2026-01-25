// =============================================
// SeeMyLevel - Leaderboard Page
// Shows top polyglots ranked by composite score
// =============================================

import { Suspense } from 'react';
import Link from 'next/link';
import { ArrowLeft, Trophy } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';

// Language data for filter
const LANGUAGES = [
    { code: 'all', name: 'Toutes les langues', flag: '🌍' },
    { code: 'en', name: 'Anglais', flag: '🇬🇧' },
    { code: 'es', name: 'Espagnol', flag: '🇪🇸' },
    { code: 'fr', name: 'Français', flag: '🇫🇷' },
    { code: 'de', name: 'Allemand', flag: '🇩🇪' },
    { code: 'it', name: 'Italien', flag: '🇮🇹' },
    { code: 'pt', name: 'Portugais', flag: '🇵🇹' },
    { code: 'zh', name: 'Chinois', flag: '🇨🇳' },
    { code: 'ja', name: 'Japonais', flag: '🇯🇵' },
];

const LEVEL_ORDER: Record<string, number> = {
    A1: 1, A2: 2, B1: 3, B2: 4, C1: 5, C2: 6
};

async function LeaderboardContent({ language }: { language: string }) {
    const supabase = await createClient();

    let entries: any[] = [];

    if (language && language !== 'all') {
        // Leaderboard for specific language
        const { data } = await supabase
            .from('user_badges')
            .select(`
                *,
                profile:profiles(id, username, display_name, avatar_url, is_public)
            `)
            .eq('language_code', language)
            .order('cefr_level', { ascending: false })
            .order('confidence_score', { ascending: false })
            .limit(50);

        entries = (data || [])
            .filter(d => d.profile?.is_public)
            .map((entry, index) => ({
                rank: index + 1,
                id: entry.profile?.id,
                username: entry.profile?.username,
                display_name: entry.profile?.display_name,
                avatar_url: entry.profile?.avatar_url,
                level: entry.cefr_level,
                confidence: entry.confidence_score,
            }));
    } else {
        // Global leaderboard
        const { data } = await supabase
            .from('leaderboard')
            .select('*')
            .limit(50);

        entries = (data || []).map((entry, index) => ({
            rank: index + 1,
            ...entry,
        }));
    }

    if (entries.length === 0) {
        return (
            <div className="text-center py-16 bg-white/5 rounded-2xl border border-white/10">
                <Trophy className="w-16 h-16 text-white/20 mx-auto mb-4" />
                <p className="text-white/40 text-lg">Aucun classement disponible</p>
                <p className="text-white/30 text-sm mt-2">Soyez la première ! 💅</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* Top 3 Podium */}
            <div className="grid grid-cols-3 gap-4 mb-8">
                {entries.slice(0, 3).map((entry, index) => (
                    <Link
                        key={entry.id || index}
                        href={`/u/${entry.username || entry.id}`}
                        className={`
                            relative p-6 rounded-2xl text-center transition-transform hover:scale-105
                            ${index === 0
                                ? 'bg-gradient-to-br from-[#e85d75]/30 to-[#c94158]/20 border-2 border-[#e85d75]/40 order-2 -mt-4'
                                : index === 1
                                    ? 'bg-white/5 border border-white/10 order-1'
                                    : 'bg-white/5 border border-white/10 order-3'
                            }
                        `}
                    >
                        {/* Rank Badge */}
                        <div className={`
                            absolute -top-4 left-1/2 -translate-x-1/2
                            w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold
                            ${index === 0
                                ? 'bg-[#e85d75] text-white'
                                : index === 1
                                    ? 'bg-gray-400 text-gray-900'
                                    : 'bg-amber-600 text-white'
                            }
                        `}>
                            {index === 0 ? '👑' : index + 1}
                        </div>

                        {/* Avatar */}
                        {entry.avatar_url ? (
                            <img
                                src={entry.avatar_url}
                                alt=""
                                className="w-16 h-16 rounded-full mx-auto mb-3 ring-2 ring-[#e85d75]/20"
                            />
                        ) : (
                            <div className="w-16 h-16 rounded-full bg-[#e85d75]/20 flex items-center justify-center mx-auto mb-3">
                                <span className="text-[#e85d75] text-2xl font-bold">
                                    {(entry.display_name || 'U').charAt(0).toUpperCase()}
                                </span>
                            </div>
                        )}

                        <p className="text-white font-semibold truncate">
                            {entry.display_name || entry.username || 'Anonyme'}
                        </p>

                        <div className="mt-2 text-sm">
                            {entry.level ? (
                                <span className="text-[#e85d75] font-bold">{entry.level}</span>
                            ) : (
                                <>
                                    <span className="text-[#e85d75] font-bold">{entry.language_count}</span>
                                    <span className="text-white/40"> langues</span>
                                </>
                            )}
                        </div>
                    </Link>
                ))}
            </div>

            {/* Rest of leaderboard */}
            {entries.length > 3 && (
                <div className="space-y-2">
                    {entries.slice(3).map((entry) => (
                        <Link
                            key={entry.id}
                            href={`/u/${entry.username || entry.id}`}
                            className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
                        >
                            <div className="w-8 text-center text-white/40 font-medium">
                                {entry.rank}
                            </div>

                            {entry.avatar_url ? (
                                <img src={entry.avatar_url} alt="" className="w-10 h-10 rounded-full" />
                            ) : (
                                <div className="w-10 h-10 rounded-full bg-[#e85d75]/10 flex items-center justify-center">
                                    <span className="text-[#e85d75] text-sm font-medium">
                                        {(entry.display_name || 'U').charAt(0).toUpperCase()}
                                    </span>
                                </div>
                            )}

                            <div className="flex-1">
                                <p className="text-white font-medium">
                                    {entry.display_name || entry.username || 'Anonyme'}
                                </p>
                                {entry.username && (
                                    <p className="text-white/40 text-xs">@{entry.username}</p>
                                )}
                            </div>

                            <div className="text-right">
                                {entry.level ? (
                                    <p className="text-[#e85d75] font-bold">{entry.level}</p>
                                ) : (
                                    <>
                                        <p className="text-[#e85d75] font-semibold">{entry.language_count} langues</p>
                                        <p className="text-white/40 text-xs">
                                            Score: {Math.round(entry.composite_score * 10) / 10}
                                        </p>
                                    </>
                                )}
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}

export default async function LeaderboardPage({
    searchParams,
}: {
    searchParams: Promise<{ language?: string }>;
}) {
    const { language = 'all' } = await searchParams;

    return (
        <div className="min-h-screen">
            {/* Header */}
            <header className="py-6 px-8 border-b border-[#e85d75]/10">
                <nav className="max-w-4xl mx-auto flex items-center justify-between">
                    <Link
                        href="/"
                        className="flex items-center gap-2 text-white/60 hover:text-white transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Accueil</span>
                    </Link>

                    {/* Logo */}
                    <div className="flex items-center gap-4">
                        <svg width="32" height="30" viewBox="0 0 56 52" fill="none">
                            <defs>
                                <linearGradient id="leaderboardGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                                    <stop offset="0%" stopColor="#e85d75" />
                                    <stop offset="100%" stopColor="#c94158" />
                                </linearGradient>
                            </defs>
                            <rect x="0" y="36" width="12" height="16" rx="3" fill="url(#leaderboardGradient)" opacity="0.4" />
                            <rect x="16" y="24" width="12" height="28" rx="3" fill="url(#leaderboardGradient)" opacity="0.6" />
                            <rect x="32" y="12" width="12" height="40" rx="3" fill="url(#leaderboardGradient)" opacity="0.8" />
                            <rect x="48" y="0" width="12" height="52" rx="3" fill="url(#leaderboardGradient)" opacity="1" />
                        </svg>
                        <span
                            className="text-lg font-extrabold"
                            style={{ fontFamily: 'Syne, sans-serif', letterSpacing: '-1px' }}
                        >
                            <span className="text-[#fafafa]">See</span>
                            <span className="text-[#e85d75]">My</span>
                            <span className="text-[#fafafa]">Level</span>
                        </span>
                    </div>
                </nav>
            </header>

            <main className="max-w-4xl mx-auto px-6 py-12">
                {/* Title */}
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-white mb-2 flex items-center justify-center gap-3">
                        <Trophy className="w-8 h-8 text-[#e85d75]" />
                        Classement
                    </h1>
                    <p className="text-white/50">Les polyglottes qui prouvent leur niveau 💅</p>
                </div>

                {/* Language Filter */}
                <div className="flex flex-wrap justify-center gap-2 mb-8">
                    {LANGUAGES.map(lang => (
                        <Link
                            key={lang.code}
                            href={lang.code === 'all' ? '/leaderboard' : `/leaderboard?language=${lang.code}`}
                            className={`
                                flex items-center gap-2 px-4 py-2 rounded-full text-sm transition-all
                                ${language === lang.code
                                    ? 'bg-[#e85d75] text-white'
                                    : 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white'
                                }
                            `}
                        >
                            <span>{lang.flag}</span>
                            <span className="hidden sm:inline">{lang.name}</span>
                        </Link>
                    ))}
                </div>

                {/* Leaderboard */}
                <Suspense fallback={
                    <div className="text-center py-12">
                        <div className="w-8 h-8 border-2 border-white/20 border-t-[#e85d75] rounded-full animate-spin mx-auto" />
                    </div>
                }>
                    <LeaderboardContent language={language} />
                </Suspense>
            </main>
        </div>
    );
}
