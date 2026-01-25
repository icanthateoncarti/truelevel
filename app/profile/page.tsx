'use client';

// =============================================
// SeeMyLevel - Profile Page with Language Badges
// =============================================

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Plus, Share2, Trophy, Sparkles } from 'lucide-react';
import type { CEFRLevel } from '@/types';

// Language data
const LANGUAGES: Record<string, { name: string; flag: string }> = {
    en: { name: 'English', flag: '🇬🇧' },
    es: { name: 'Spanish', flag: '🇪🇸' },
    fr: { name: 'French', flag: '🇫🇷' },
    de: { name: 'German', flag: '🇩🇪' },
    it: { name: 'Italian', flag: '🇮🇹' },
    pt: { name: 'Portuguese', flag: '🇵🇹' },
    zh: { name: 'Chinese', flag: '🇨🇳' },
    ja: { name: 'Japanese', flag: '🇯🇵' },
    ko: { name: 'Korean', flag: '🇰🇷' },
    ru: { name: 'Russian', flag: '🇷🇺' },
    ar: { name: 'Arabic', flag: '🇸🇦' },
    nl: { name: 'Dutch', flag: '🇳🇱' },
};

// CEFR Level styling - Rose theme
const LEVEL_STYLES: Record<CEFRLevel, { gradient: string; glow: string; bg: string }> = {
    A1: { gradient: 'from-red-500 to-orange-500', glow: 'shadow-red-500/30', bg: 'bg-red-500' },
    A2: { gradient: 'from-orange-500 to-amber-500', glow: 'shadow-orange-500/30', bg: 'bg-orange-500' },
    B1: { gradient: 'from-amber-500 to-yellow-500', glow: 'shadow-amber-500/30', bg: 'bg-yellow-500' },
    B2: { gradient: 'from-[#E85D75] to-[#F8C8D0]', glow: 'shadow-[#E85D75]/30', bg: 'bg-[#E85D75]' },
    C1: { gradient: 'from-[#F8C8D0] to-[#E85D75]', glow: 'shadow-[#F8C8D0]/30', bg: 'bg-[#F8C8D0]' },
    C2: { gradient: 'from-purple-500 to-violet-500', glow: 'shadow-purple-500/30', bg: 'bg-purple-500' },
};

const LEVEL_DESCRIPTIONS: Record<CEFRLevel, string> = {
    A1: 'Beginner',
    A2: 'Elementary',
    B1: 'Intermediate',
    B2: 'Upper Intermediate',
    C1: 'Advanced',
    C2: 'Mastery',
};

interface Badge {
    level: CEFRLevel;
    confidence: number;
    date: string;
    language: string;
}

interface Badges {
    [languageCode: string]: Badge;
}

// SeeMyLevel Logo Component - Per Brand Guidelines
function Logo() {
    return (
        <div className="flex items-center gap-4">
            {/* Ascending bars icon with gradient and progressive opacity */}
            <svg width="42" height="39" viewBox="0 0 56 52" fill="none" xmlns="http://www.w3.org/2000/svg">
                <defs>
                    <linearGradient id="barGradientProfile" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#e85d75" />
                        <stop offset="100%" stopColor="#c94158" />
                    </linearGradient>
                </defs>
                <rect x="0" y="36" width="12" height="16" rx="3" ry="3" fill="url(#barGradientProfile)" opacity="0.4" />
                <rect x="16" y="24" width="12" height="28" rx="3" ry="3" fill="url(#barGradientProfile)" opacity="0.6" />
                <rect x="32" y="12" width="12" height="40" rx="3" ry="3" fill="url(#barGradientProfile)" opacity="0.8" />
                <rect x="48" y="0" width="12" height="52" rx="3" ry="3" fill="url(#barGradientProfile)" opacity="1" />
            </svg>
            {/* Brand text - Syne 800, NO italic */}
            <span
                className="text-lg font-extrabold"
                style={{ fontFamily: 'Syne, sans-serif', letterSpacing: '-1px' }}
            >
                <span className="text-[#fafafa]">See</span>
                <span className="text-[#e85d75]">My</span>
                <span className="text-[#fafafa]">Level</span>
            </span>
        </div>
    );
}

// Badge Component
function LanguageBadge({
    languageCode,
    badge
}: {
    languageCode: string;
    badge: Badge;
}) {
    const lang = LANGUAGES[languageCode] || { name: badge.language, flag: '🌐' };
    const styles = LEVEL_STYLES[badge.level];
    const date = new Date(badge.date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });

    return (
        <div className={`
      relative overflow-hidden rounded-2xl p-6
      bg-gradient-to-br from-[#2D1F24]/80 to-[#0F0A0C]/80
      border border-[#E85D75]/10 backdrop-blur-sm
      hover:scale-105 transition-transform duration-300
      shadow-lg ${styles.glow}
    `}>
            {/* Top accent */}
            <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${styles.gradient}`} />

            {/* Flag and Language */}
            <div className="flex items-center gap-3 mb-4">
                <span className="text-4xl">{lang.flag}</span>
                <div>
                    <h3 className="font-semibold text-white">{lang.name}</h3>
                    <p className="text-xs text-white/40">{date}</p>
                </div>
            </div>

            {/* Level Badge */}
            <div className={`
        inline-flex items-center gap-2 px-4 py-2 rounded-xl
        bg-gradient-to-r ${styles.gradient}
      `}>
                <span className="text-2xl font-black text-white">{badge.level}</span>
                <span className="text-sm text-white/80">{LEVEL_DESCRIPTIONS[badge.level]}</span>
            </div>

            {/* Confidence */}
            <div className="mt-4 flex items-center gap-2">
                <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div
                        className={`h-full bg-gradient-to-r ${styles.gradient}`}
                        style={{ width: `${badge.confidence * 100}%` }}
                    />
                </div>
                <span className="text-xs text-white/40">
                    {Math.round(badge.confidence * 100)}%
                </span>
            </div>
        </div>
    );
}

// Empty State
function EmptyState() {
    return (
        <div className="text-center py-16">
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-[#E85D75]/10 flex items-center justify-center">
                <Trophy className="w-12 h-12 text-[#E85D75]/40" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">No badges yet</h3>
            <p className="text-white/40 mb-8 max-w-sm mx-auto">
                Complete your first assessment to earn a badge and prove your skills! 💅
            </p>
            <Link
                href="/"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full
                 bg-gradient-to-r from-[#E85D75] to-[#D64A62]
                 hover:from-[#F06A82] hover:to-[#E85D75]
                 text-white font-semibold transition-all
                 shadow-[0_0_20px_rgba(232,93,117,0.3)]"
            >
                <Sparkles className="w-4 h-4" />
                Prove Your Level
            </Link>
        </div>
    );
}

// Main Profile Page
export default function ProfilePage() {
    const [badges, setBadges] = useState<Badges>({});
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        // Load badges from localStorage (check both old and new key for migration)
        const saved = localStorage.getItem('seemylevel_badges') || localStorage.getItem('truelevel_badges');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                setBadges(parsed);
                // Migrate old key to new key
                if (!localStorage.getItem('seemylevel_badges') && localStorage.getItem('truelevel_badges')) {
                    localStorage.setItem('seemylevel_badges', saved);
                }
            } catch (e) {
                console.error('Failed to parse badges:', e);
            }
        }
        setIsLoaded(true);
    }, []);

    const badgeCount = Object.keys(badges).length;
    const badgeEntries = Object.entries(badges);

    // Calculate stats
    const averageLevel = badgeEntries.length > 0
        ? badgeEntries.reduce((acc, [, b]) => {
            const levelOrder = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5, C2: 6 };
            return acc + levelOrder[b.level];
        }, 0) / badgeEntries.length
        : 0;

    const highestLevel = badgeEntries.length > 0
        ? badgeEntries.reduce((highest, [, b]) => {
            const levelOrder = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5, C2: 6 };
            return levelOrder[b.level] > levelOrder[highest.level] ? b : highest;
        }, badgeEntries[0][1])
        : null;

    return (
        <div className="min-h-screen">
            {/* Header */}
            <header className="py-6 px-8 border-b border-[#E85D75]/10">
                <nav className="max-w-4xl mx-auto flex items-center justify-between">
                    <Link
                        href="/"
                        className="flex items-center gap-2 text-white/60 hover:text-white transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back</span>
                    </Link>

                    <Logo />
                </nav>
            </header>

            <main className="max-w-4xl mx-auto px-6 py-12">
                {/* Profile Header */}
                <div className="text-center mb-12">
                    <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-gradient-to-br from-[#2D1F24] to-[#0F0A0C] 
                        flex items-center justify-center ring-4 ring-[#E85D75]/20">
                        <span className="text-4xl">👩‍💼</span>
                    </div>
                    <h1
                        className="text-3xl font-extrabold text-white mb-2"
                        style={{ fontFamily: 'Syne, sans-serif', letterSpacing: '-1px' }}
                    >
                        <span className="text-[#e85d75]">My</span> Profile
                    </h1>
                    <p className="text-white/50">Your language achievements</p>
                </div>

                {/* Stats */}
                {badgeCount > 0 && (
                    <div className="grid grid-cols-3 gap-4 mb-12">
                        <div className="text-center p-4 rounded-xl bg-[#E85D75]/5 border border-[#E85D75]/10">
                            <div className="text-3xl font-bold text-[#F8C8D0] mb-1">{badgeCount}</div>
                            <div className="text-sm text-white/40">Languages</div>
                        </div>
                        <div className="text-center p-4 rounded-xl bg-[#E85D75]/5 border border-[#E85D75]/10">
                            <div className="text-3xl font-bold text-[#F8C8D0] mb-1">
                                {highestLevel?.level || '-'}
                            </div>
                            <div className="text-sm text-white/40">Highest Level</div>
                        </div>
                        <div className="text-center p-4 rounded-xl bg-[#E85D75]/5 border border-[#E85D75]/10">
                            <div className="text-3xl font-bold text-[#F8C8D0] mb-1">
                                {averageLevel > 0 ? (['A1', 'A2', 'B1', 'B2', 'C1', 'C2'][Math.round(averageLevel) - 1] || '-') : '-'}
                            </div>
                            <div className="text-sm text-white/40">Average Level</div>
                        </div>
                    </div>
                )}

                {/* Badges Section */}
                <div className="mb-8 flex items-center justify-between">
                    <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                        <Trophy className="w-5 h-5 text-[#E85D75]" />
                        My Badges
                    </h2>
                    {badgeCount > 0 && (
                        <Link
                            href="/"
                            className="flex items-center gap-1 text-sm text-[#E85D75] hover:text-[#F8C8D0]"
                        >
                            <Plus className="w-4 h-4" />
                            Add Language
                        </Link>
                    )}
                </div>

                {/* Loading State */}
                {!isLoaded && (
                    <div className="text-center py-12">
                        <div className="w-8 h-8 border-2 border-white/20 border-t-[#E85D75] rounded-full animate-spin mx-auto" />
                    </div>
                )}

                {/* Badges Grid or Empty State */}
                {isLoaded && badgeCount === 0 && <EmptyState />}

                {isLoaded && badgeCount > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {badgeEntries.map(([code, badge]) => (
                            <LanguageBadge key={code} languageCode={code} badge={badge} />
                        ))}

                        {/* Add More Card */}
                        <Link
                            href="/"
                            className="flex flex-col items-center justify-center p-6 rounded-2xl
                       border-2 border-dashed border-[#E85D75]/20 hover:border-[#E85D75]/50
                       text-white/30 hover:text-[#F8C8D0] transition-colors
                       min-h-[180px]"
                        >
                            <Plus className="w-8 h-8 mb-2" />
                            <span className="text-sm">Add Language</span>
                        </Link>
                    </div>
                )}

                {/* Share Button */}
                {badgeCount > 0 && (
                    <div className="mt-12 text-center">
                        <button
                            onClick={() => {
                                // In production: generate shareable link
                                navigator.clipboard.writeText(window.location.href);
                                alert('Profile link copied! 💅');
                            }}
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-full
                       bg-[#E85D75]/20 hover:bg-[#E85D75]/30 border border-[#E85D75]/30
                       text-[#F8C8D0] transition-colors"
                        >
                            <Share2 className="w-4 h-4" />
                            Share Profile
                        </button>
                    </div>
                )}
            </main>
        </div>
    );
}
