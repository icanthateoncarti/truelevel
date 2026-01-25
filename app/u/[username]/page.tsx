// =============================================
// SeeMyLevel - Public Profile Page
// Shareable public profile with badges and stats
// =============================================

import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Globe, Users } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';

interface PageProps {
    params: Promise<{ username: string }>;
}

// Language data
const FLAGS: Record<string, string> = {
    en: '🇬🇧', es: '🇪🇸', fr: '🇫🇷', de: '🇩🇪',
    it: '🇮🇹', pt: '🇵🇹', zh: '🇨🇳', ja: '🇯🇵',
    ko: '🇰🇷', ru: '🇷🇺', ar: '🇸🇦', nl: '🇳🇱',
};

const LEVEL_COLORS: Record<string, { gradient: string; text: string }> = {
    A1: { gradient: 'from-red-500 to-orange-500', text: 'text-red-400' },
    A2: { gradient: 'from-orange-500 to-amber-500', text: 'text-orange-400' },
    B1: { gradient: 'from-amber-500 to-yellow-500', text: 'text-yellow-400' },
    B2: { gradient: 'from-[#E85D75] to-[#F8C8D0]', text: 'text-[#E85D75]' },
    C1: { gradient: 'from-[#F8C8D0] to-[#E85D75]', text: 'text-[#F8C8D0]' },
    C2: { gradient: 'from-purple-500 to-violet-500', text: 'text-purple-400' },
};

const LEVEL_DESCRIPTIONS: Record<string, string> = {
    A1: 'Débutant', A2: 'Élémentaire', B1: 'Intermédiaire',
    B2: 'Intermédiaire+', C1: 'Avancé', C2: 'Maîtrise',
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { username } = await params;
    const supabase = await createClient();

    const { data: profile } = await supabase
        .from('profiles')
        .select('display_name, username')
        .eq('username', username)
        .eq('is_public', true)
        .single();

    if (!profile) {
        return { title: 'Profil introuvable | SeeMyLevel' };
    }

    return {
        title: `${profile.display_name || profile.username} | SeeMyLevel`,
        description: `Découvrez le profil linguistique de ${profile.display_name || profile.username} sur SeeMyLevel.`,
        openGraph: {
            title: `${profile.display_name} sur SeeMyLevel`,
            description: `Voir les niveaux de langue de ${profile.display_name}`,
            type: 'profile',
        },
    };
}

export default async function PublicProfilePage({ params }: PageProps) {
    const { username } = await params;
    const supabase = await createClient();

    // Fetch profile
    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('username', username)
        .eq('is_public', true)
        .single();

    if (!profile) {
        notFound();
    }

    // Fetch badges
    const { data: badges } = await supabase
        .from('user_badges')
        .select('*')
        .eq('user_id', profile.id)
        .order('achieved_at', { ascending: false });

    // Fetch follower count
    const { count: followerCount } = await supabase
        .from('follows')
        .select('*', { count: 'exact', head: true })
        .eq('following_id', profile.id);

    // Calculate stats
    const badgeCount = badges?.length || 0;
    const avgLevel = badges && badges.length > 0
        ? badges.reduce((acc, b) => {
            const order = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5, C2: 6 };
            return acc + (order[b.cefr_level as keyof typeof order] || 0);
        }, 0) / badges.length
        : 0;
    const avgLevelName = avgLevel > 0 ? ['', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'][Math.round(avgLevel)] : '-';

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
                                <linearGradient id="publicProfileGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                                    <stop offset="0%" stopColor="#e85d75" />
                                    <stop offset="100%" stopColor="#c94158" />
                                </linearGradient>
                            </defs>
                            <rect x="0" y="36" width="12" height="16" rx="3" fill="url(#publicProfileGradient)" opacity="0.4" />
                            <rect x="16" y="24" width="12" height="28" rx="3" fill="url(#publicProfileGradient)" opacity="0.6" />
                            <rect x="32" y="12" width="12" height="40" rx="3" fill="url(#publicProfileGradient)" opacity="0.8" />
                            <rect x="48" y="0" width="12" height="52" rx="3" fill="url(#publicProfileGradient)" opacity="1" />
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
                {/* Profile Header */}
                <div className="text-center mb-12">
                    {profile.avatar_url ? (
                        <img
                            src={profile.avatar_url}
                            alt={profile.display_name || ''}
                            className="w-24 h-24 rounded-full mx-auto mb-4 ring-4 ring-[#e85d75]/20"
                        />
                    ) : (
                        <div className="w-24 h-24 rounded-full mx-auto mb-4 bg-gradient-to-br from-[#2D1F24] to-[#0F0A0C] 
                            flex items-center justify-center ring-4 ring-[#e85d75]/20">
                            <span className="text-4xl text-[#e85d75]">
                                {(profile.display_name || 'U').charAt(0).toUpperCase()}
                            </span>
                        </div>
                    )}

                    <h1 className="text-3xl font-bold text-white mb-1">
                        {profile.display_name || profile.username}
                    </h1>
                    {profile.username && (
                        <p className="text-white/40 mb-4">@{profile.username}</p>
                    )}
                    {profile.bio && (
                        <p className="text-white/60 max-w-md mx-auto">{profile.bio}</p>
                    )}

                    {/* Follower count */}
                    <div className="flex items-center justify-center gap-2 mt-4 text-white/40">
                        <Users className="w-4 h-4" />
                        <span>{followerCount || 0} followers</span>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4 mb-12">
                    <div className="text-center p-4 rounded-xl bg-[#e85d75]/5 border border-[#e85d75]/10">
                        <div className="text-3xl font-bold text-[#F8C8D0] mb-1">{badgeCount}</div>
                        <div className="text-sm text-white/40">Langues</div>
                    </div>
                    <div className="text-center p-4 rounded-xl bg-[#e85d75]/5 border border-[#e85d75]/10">
                        <div className="text-3xl font-bold text-[#F8C8D0] mb-1">{avgLevelName}</div>
                        <div className="text-sm text-white/40">Niveau moyen</div>
                    </div>
                    <div className="text-center p-4 rounded-xl bg-[#e85d75]/5 border border-[#e85d75]/10">
                        <div className="text-3xl font-bold text-[#F8C8D0] mb-1">
                            {badges && badges.length > 0 ? badges[0].cefr_level : '-'}
                        </div>
                        <div className="text-sm text-white/40">Dernier niveau</div>
                    </div>
                </div>

                {/* Badges Grid */}
                <div>
                    <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                        <Globe className="w-5 h-5 text-[#e85d75]" />
                        Langues maîtrisées
                    </h2>

                    {badges && badges.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {badges.map((badge) => {
                                const colors = LEVEL_COLORS[badge.cefr_level] || LEVEL_COLORS.B2;
                                return (
                                    <div
                                        key={badge.id}
                                        className="relative overflow-hidden rounded-2xl p-6
                                            bg-gradient-to-br from-[#2D1F24]/80 to-[#0F0A0C]/80
                                            border border-[#e85d75]/10"
                                    >
                                        <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${colors.gradient}`} />

                                        <div className="flex items-center gap-3 mb-4">
                                            <span className="text-4xl">{FLAGS[badge.language_code] || '🌐'}</span>
                                            <div>
                                                <h3 className="font-semibold text-white">{badge.language_name}</h3>
                                                <p className="text-xs text-white/40">
                                                    {new Date(badge.achieved_at).toLocaleDateString('fr-FR', {
                                                        month: 'short',
                                                        year: 'numeric',
                                                    })}
                                                </p>
                                            </div>
                                        </div>

                                        <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r ${colors.gradient}`}>
                                            <span className="text-2xl font-black text-white">{badge.cefr_level}</span>
                                            <span className="text-sm text-white/80">{LEVEL_DESCRIPTIONS[badge.cefr_level]}</span>
                                        </div>

                                        <div className="mt-4 flex items-center gap-2">
                                            <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full bg-gradient-to-r ${colors.gradient}`}
                                                    style={{ width: `${badge.confidence_score * 100}%` }}
                                                />
                                            </div>
                                            <span className="text-xs text-white/40">
                                                {Math.round(badge.confidence_score * 100)}%
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="text-center py-12 bg-white/5 rounded-2xl border border-white/10">
                            <Globe className="w-12 h-12 text-white/20 mx-auto mb-4" />
                            <p className="text-white/40">Aucune langue évaluée pour le moment</p>
                        </div>
                    )}
                </div>
            </main>

            {/* Footer */}
            <footer className="py-8 px-6 text-center text-white/30 text-sm border-t border-white/5">
                <p>Profil SeeMyLevel • Pour les polyglottes qui savent 💅</p>
            </footer>
        </div>
    );
}
