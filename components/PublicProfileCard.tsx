'use client';

// =============================================
// TrueLevel - Public Profile Card Component
// Shareable certification badge
// =============================================

import React from 'react';
import type { PublicProfileCardProps, CEFRLevel } from '@/types';

// CEFR Level styling
const LEVEL_STYLES: Record<CEFRLevel, { gradient: string; glow: string }> = {
    A1: { gradient: 'from-red-500 to-orange-500', glow: 'shadow-red-500/30' },
    A2: { gradient: 'from-orange-500 to-amber-500', glow: 'shadow-orange-500/30' },
    B1: { gradient: 'from-amber-500 to-yellow-500', glow: 'shadow-amber-500/30' },
    B2: { gradient: 'from-green-500 to-emerald-500', glow: 'shadow-green-500/30' },
    C1: { gradient: 'from-blue-500 to-indigo-500', glow: 'shadow-blue-500/30' },
    C2: { gradient: 'from-purple-500 to-violet-500', glow: 'shadow-purple-500/30' },
};

const LEVEL_DESCRIPTIONS: Record<CEFRLevel, string> = {
    A1: 'Beginner',
    A2: 'Elementary',
    B1: 'Intermediate',
    B2: 'Upper Intermediate',
    C1: 'Advanced',
    C2: 'Mastery',
};

export default function PublicProfileCard({
    username,
    avatarUrl,
    languageName,
    languageFlag,
    cefrLevel,
    assessmentDate,
    confidenceScore,
}: PublicProfileCardProps) {
    const styles = LEVEL_STYLES[cefrLevel];
    const formattedDate = new Date(assessmentDate).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });

    return (
        <div className={`
      relative w-full max-w-sm mx-auto overflow-hidden
      rounded-3xl bg-gradient-to-br from-slate-900 to-slate-800
      border border-white/10 shadow-2xl ${styles.glow}
    `}>
            {/* Background pattern */}
            <div className="absolute inset-0 opacity-5">
                <div className="absolute inset-0" style={{
                    backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 0)`,
                    backgroundSize: '24px 24px',
                }} />
            </div>

            {/* Top accent bar */}
            <div className={`h-2 bg-gradient-to-r ${styles.gradient}`} />

            {/* Content */}
            <div className="relative p-8">
                {/* Header: Avatar + Username */}
                <div className="flex items-center gap-4 mb-8">
                    <div className="relative">
                        {avatarUrl ? (
                            <img
                                src={avatarUrl}
                                alt={username}
                                className="w-16 h-16 rounded-full object-cover ring-2 ring-white/20"
                            />
                        ) : (
                            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-slate-700 to-slate-600 
                            flex items-center justify-center ring-2 ring-white/20">
                                <span className="text-2xl font-bold text-white/80">
                                    {username.charAt(0).toUpperCase()}
                                </span>
                            </div>
                        )}
                        {/* Verified badge */}
                        <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 rounded-full 
                          flex items-center justify-center ring-2 ring-slate-900">
                            <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                    </div>

                    <div>
                        <h3 className="text-xl font-bold text-white">@{username}</h3>
                        <p className="text-white/50 text-sm">Verified Assessment</p>
                    </div>
                </div>

                {/* Language + Level */}
                <div className="text-center mb-8">
                    <div className="flex items-center justify-center gap-3 mb-4">
                        <span className="text-4xl">{languageFlag}</span>
                        <span className="text-xl text-white/80">{languageName}</span>
                    </div>

                    {/* Level Badge */}
                    <div className={`
            inline-block px-8 py-4 rounded-2xl
            bg-gradient-to-r ${styles.gradient}
            shadow-lg ${styles.glow}
          `}>
                        <div className="text-6xl font-black text-white tracking-tight">
                            {cefrLevel}
                        </div>
                        <div className="text-sm text-white/80 font-medium mt-1">
                            {LEVEL_DESCRIPTIONS[cefrLevel]}
                        </div>
                    </div>
                </div>

                {/* Confidence Score */}
                <div className="flex items-center justify-center gap-2 mb-6">
                    <div className="w-24 h-2 bg-white/10 rounded-full overflow-hidden">
                        <div
                            className={`h-full bg-gradient-to-r ${styles.gradient}`}
                            style={{ width: `${confidenceScore * 100}%` }}
                        />
                    </div>
                    <span className="text-sm text-white/50">
                        {Math.round(confidenceScore * 100)}% confidence
                    </span>
                </div>

                {/* Footer: Date + TrueLevel branding */}
                <div className="flex items-center justify-between pt-6 border-t border-white/10">
                    <div className="text-xs text-white/40">
                        Assessed on {formattedDate}
                    </div>
                    <div className="flex items-center gap-1.5">
                        <div className="w-5 h-5 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 
                          flex items-center justify-center">
                            <span className="text-[10px] font-bold text-white">T</span>
                        </div>
                        <span className="text-sm font-semibold text-white/60">TrueLevel</span>
                    </div>
                </div>
            </div>

            {/* Holographic effect overlay */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent 
                      transform -skew-x-12 translate-x-full animate-shimmer" />
            </div>
        </div>
    );
}

// =============================================
// Shareable Meta Component (for page head)
// =============================================
export function generateProfileMetadata({
    username,
    languageName,
    cefrLevel,
}: {
    username: string;
    languageName: string;
    cefrLevel: CEFRLevel;
}) {
    const title = `${username}'s ${languageName} Level: ${cefrLevel} | TrueLevel`;
    const description = `Verified ${languageName} proficiency: ${cefrLevel} (${LEVEL_DESCRIPTIONS[cefrLevel]}). Assessed by AI with strict Cambridge standards.`;

    return {
        title,
        description,
        openGraph: {
            title,
            description,
            type: 'profile',
            images: [`/api/og?username=${username}&lang=${languageName}&level=${cefrLevel}`],
        },
        twitter: {
            card: 'summary_large_image',
            title,
            description,
        },
    };
}
