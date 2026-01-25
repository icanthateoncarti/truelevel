'use client';

// =============================================
// SeeMyLevel - Social Share Card Generator
// Creates beautiful shareable images
// =============================================

import React from 'react';
import { Share2, Download, Instagram, Twitter } from 'lucide-react';
import type { UserBadge, Profile } from '@/types/database';

interface ShareCardProps {
    profile: Profile;
    badges: UserBadge[];
}

// CEFR Level styling
const LEVEL_COLORS: Record<string, string> = {
    A1: '#ef4444',
    A2: '#f97316',
    B1: '#eab308',
    B2: '#e85d75',
    C1: '#F8C8D0',
    C2: '#a855f7',
};

export default function ShareCard({ profile, badges }: ShareCardProps) {
    const [copied, setCopied] = React.useState(false);

    const shareUrl = typeof window !== 'undefined'
        ? `${window.location.origin}/u/${profile.username || profile.id}`
        : '';

    const badgeCount = badges.length;
    const highestLevel = badges.reduce((highest, b) => {
        const order = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5, C2: 6 };
        return order[b.cefr_level as keyof typeof order] > order[highest as keyof typeof order] ? b.cefr_level : highest;
    }, 'A1');

    const handleCopyLink = async () => {
        await navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleDownloadCard = async () => {
        // Generate image using API
        const response = await fetch(`/api/share-card?userId=${profile.id}`);
        if (response.ok) {
            const blob = await response.blob();
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `seemylevel-${profile.username || 'profile'}.png`;
            a.click();
            URL.revokeObjectURL(url);
        }
    };

    const handleShareTwitter = () => {
        const text = `Je parle ${badgeCount} langue${badgeCount > 1 ? 's' : ''} ! Mon niveau le plus haut : ${highestLevel} 💅\n\nVois mon profil sur SeeMyLevel :`;
        const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl)}`;
        window.open(url, '_blank');
    };

    return (
        <div className="space-y-6">
            {/* Preview Card */}
            <div
                className="relative overflow-hidden rounded-2xl p-6 bg-gradient-to-br from-[#0a0a0a] to-[#1a1a1a] border border-[#e85d75]/20"
                style={{ aspectRatio: '1.91/1' }}
            >
                {/* Background decoration */}
                <div className="absolute top-0 right-0 w-40 h-40 bg-[#e85d75]/10 rounded-full blur-3xl" />
                <div className="absolute bottom-0 left-0 w-32 h-32 bg-[#e85d75]/5 rounded-full blur-2xl" />

                {/* Content */}
                <div className="relative z-10 h-full flex flex-col justify-between">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            {profile.avatar_url ? (
                                <img
                                    src={profile.avatar_url}
                                    alt={profile.display_name || ''}
                                    className="w-12 h-12 rounded-full ring-2 ring-[#e85d75]/30"
                                />
                            ) : (
                                <div className="w-12 h-12 rounded-full bg-[#e85d75]/20 flex items-center justify-center ring-2 ring-[#e85d75]/30">
                                    <span className="text-[#e85d75] text-xl font-bold">
                                        {(profile.display_name || 'U').charAt(0).toUpperCase()}
                                    </span>
                                </div>
                            )}
                            <div>
                                <p className="text-white font-semibold">{profile.display_name || 'Polyglotte'}</p>
                                {profile.username && (
                                    <p className="text-white/40 text-sm">@{profile.username}</p>
                                )}
                            </div>
                        </div>

                        {/* Logo */}
                        <div className="flex items-center gap-2">
                            <svg width="28" height="26" viewBox="0 0 56 52" fill="none">
                                <defs>
                                    <linearGradient id="shareCardGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                                        <stop offset="0%" stopColor="#e85d75" />
                                        <stop offset="100%" stopColor="#c94158" />
                                    </linearGradient>
                                </defs>
                                <rect x="0" y="36" width="12" height="16" rx="3" fill="url(#shareCardGradient)" opacity="0.4" />
                                <rect x="16" y="24" width="12" height="28" rx="3" fill="url(#shareCardGradient)" opacity="0.6" />
                                <rect x="32" y="12" width="12" height="40" rx="3" fill="url(#shareCardGradient)" opacity="0.8" />
                                <rect x="48" y="0" width="12" height="52" rx="3" fill="url(#shareCardGradient)" opacity="1" />
                            </svg>
                        </div>
                    </div>

                    {/* Badges */}
                    <div className="flex flex-wrap gap-2">
                        {badges.slice(0, 6).map(badge => (
                            <div
                                key={badge.id}
                                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10"
                            >
                                <span className="text-lg">{getFlagEmoji(badge.language_code)}</span>
                                <span
                                    className="font-bold text-sm"
                                    style={{ color: LEVEL_COLORS[badge.cefr_level] }}
                                >
                                    {badge.cefr_level}
                                </span>
                            </div>
                        ))}
                        {badges.length > 6 && (
                            <div className="flex items-center px-3 py-1.5 rounded-full bg-white/5 text-white/40 text-sm">
                                +{badges.length - 6}
                            </div>
                        )}
                    </div>

                    {/* Stats */}
                    <div className="flex items-center gap-6 text-sm">
                        <div>
                            <span className="text-[#e85d75] font-bold text-xl">{badgeCount}</span>
                            <span className="text-white/40 ml-1">langue{badgeCount > 1 ? 's' : ''}</span>
                        </div>
                        <div>
                            <span className="text-[#F8C8D0] font-bold text-xl">{highestLevel}</span>
                            <span className="text-white/40 ml-1">max</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Share Buttons */}
            <div className="flex flex-wrap gap-3">
                <button
                    onClick={handleCopyLink}
                    className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                >
                    <Share2 className="w-4 h-4" />
                    {copied ? 'Lien copié !' : 'Copier le lien'}
                </button>

                <button
                    onClick={handleDownloadCard}
                    className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#e85d75]/20 hover:bg-[#e85d75]/30 text-[#F8C8D0] transition-colors"
                >
                    <Download className="w-4 h-4" />
                    Télécharger
                </button>

                <button
                    onClick={handleShareTwitter}
                    className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#1DA1F2]/20 hover:bg-[#1DA1F2]/30 text-[#1DA1F2] transition-colors"
                >
                    <Twitter className="w-4 h-4" />
                    Twitter
                </button>
            </div>
        </div>
    );
}

// Helper to get flag emoji from language code
function getFlagEmoji(code: string): string {
    const flags: Record<string, string> = {
        en: '🇬🇧', es: '🇪🇸', fr: '🇫🇷', de: '🇩🇪',
        it: '🇮🇹', pt: '🇵🇹', zh: '🇨🇳', ja: '🇯🇵',
        ko: '🇰🇷', ru: '🇷🇺', ar: '🇸🇦', nl: '🇳🇱',
    };
    return flags[code] || '🌐';
}
