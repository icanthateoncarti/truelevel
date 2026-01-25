'use client';

// =============================================
// SeeMyLevel - Leaderboard Component
// Shows top polyglots ranked by composite score
// =============================================

import React from 'react';
import Link from 'next/link';
import { Trophy, Medal, Crown } from 'lucide-react';
import type { LeaderboardEntry } from '@/types/database';

interface LeaderboardProps {
    entries: LeaderboardEntry[];
    currentUserId?: string;
}

const LEVEL_NAMES = ['', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export default function Leaderboard({ entries, currentUserId }: LeaderboardProps) {
    if (entries.length === 0) {
        return (
            <div className="text-center py-12 bg-white/5 rounded-2xl border border-white/10">
                <Trophy className="w-12 h-12 text-white/20 mx-auto mb-4" />
                <p className="text-white/40">Aucun classement disponible</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[#e85d75]" />
                Classement des Polyglottes
            </h3>

            {/* Top 3 Podium */}
            <div className="grid grid-cols-3 gap-3 mb-6">
                {entries.slice(0, 3).map((entry, index) => (
                    <div
                        key={entry.id}
                        className={`
                            relative p-4 rounded-2xl text-center
                            ${index === 0
                                ? 'bg-gradient-to-br from-[#e85d75]/20 to-[#c94158]/20 border-2 border-[#e85d75]/30 order-2'
                                : index === 1
                                    ? 'bg-white/5 border border-white/10 order-1'
                                    : 'bg-white/5 border border-white/10 order-3'
                            }
                            ${currentUserId === entry.id ? 'ring-2 ring-[#e85d75]' : ''}
                        `}
                    >
                        {/* Rank Badge */}
                        <div className={`
                            absolute -top-3 left-1/2 -translate-x-1/2
                            w-6 h-6 rounded-full flex items-center justify-center
                            ${index === 0
                                ? 'bg-[#e85d75] text-white'
                                : index === 1
                                    ? 'bg-gray-300 text-gray-800'
                                    : 'bg-amber-600 text-white'
                            }
                            text-xs font-bold
                        `}>
                            {index === 0 ? <Crown className="w-3 h-3" /> : index + 1}
                        </div>

                        {/* Avatar */}
                        {entry.avatar_url ? (
                            <img
                                src={entry.avatar_url}
                                alt={entry.display_name || ''}
                                className="w-12 h-12 rounded-full mx-auto mb-2"
                            />
                        ) : (
                            <div className="w-12 h-12 rounded-full bg-[#e85d75]/20 flex items-center justify-center mx-auto mb-2">
                                <span className="text-[#e85d75] font-bold">
                                    {(entry.display_name || 'U').charAt(0).toUpperCase()}
                                </span>
                            </div>
                        )}

                        {/* Name */}
                        <Link
                            href={`/u/${entry.username || entry.id}`}
                            className="text-white font-medium text-sm hover:text-[#e85d75] transition-colors line-clamp-1"
                        >
                            {entry.display_name || entry.username || 'Anonyme'}
                        </Link>

                        {/* Stats */}
                        <div className="mt-2 text-xs text-white/60">
                            <span className="text-[#e85d75] font-semibold">{entry.language_count}</span> langues
                        </div>
                        <div className="text-xs text-white/40">
                            Moy: {LEVEL_NAMES[Math.round(entry.avg_level)] || '-'}
                        </div>
                    </div>
                ))}
            </div>

            {/* Rest of the leaderboard */}
            {entries.length > 3 && (
                <div className="space-y-2">
                    {entries.slice(3).map((entry, index) => (
                        <Link
                            key={entry.id}
                            href={`/u/${entry.username || entry.id}`}
                            className={`
                                flex items-center gap-4 p-3 rounded-xl
                                bg-white/5 hover:bg-white/10 transition-colors
                                ${currentUserId === entry.id ? 'ring-2 ring-[#e85d75]/50' : ''}
                            `}
                        >
                            {/* Rank */}
                            <div className="w-8 text-center text-white/40 font-medium">
                                {index + 4}
                            </div>

                            {/* Avatar */}
                            {entry.avatar_url ? (
                                <img
                                    src={entry.avatar_url}
                                    alt=""
                                    className="w-10 h-10 rounded-full"
                                />
                            ) : (
                                <div className="w-10 h-10 rounded-full bg-[#e85d75]/10 flex items-center justify-center">
                                    <span className="text-[#e85d75] text-sm font-medium">
                                        {(entry.display_name || 'U').charAt(0).toUpperCase()}
                                    </span>
                                </div>
                            )}

                            {/* Name */}
                            <div className="flex-1">
                                <p className="text-white font-medium text-sm">
                                    {entry.display_name || entry.username || 'Anonyme'}
                                </p>
                                {entry.username && (
                                    <p className="text-white/40 text-xs">@{entry.username}</p>
                                )}
                            </div>

                            {/* Stats */}
                            <div className="text-right">
                                <p className="text-[#e85d75] font-semibold">{entry.language_count} langues</p>
                                <p className="text-white/40 text-xs">
                                    Score: {Math.round(entry.composite_score * 10) / 10}
                                </p>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
