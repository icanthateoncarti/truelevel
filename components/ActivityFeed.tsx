'use client';

// =============================================
// SeeMyLevel - Activity Feed Component
// Shows recent activities from followed users
// =============================================

import React from 'react';
import Link from 'next/link';
import { Trophy, TrendingUp, Globe, Award } from 'lucide-react';
import type { Activity } from '@/types/database';

interface ActivityFeedProps {
    activities: Activity[];
    onReact?: (activityId: string, reaction: string) => void;
}

const REACTIONS = ['👏', '🔥', '💪', '🌟', '💅'] as const;

const FLAGS: Record<string, string> = {
    en: '🇬🇧', es: '🇪🇸', fr: '🇫🇷', de: '🇩🇪',
    it: '🇮🇹', pt: '🇵🇹', zh: '🇨🇳', ja: '🇯🇵',
    ko: '🇰🇷', ru: '🇷🇺', ar: '🇸🇦', nl: '🇳🇱',
};

function ActivityIcon({ type }: { type: string }) {
    switch (type) {
        case 'new_assessment':
            return <Trophy className="w-4 h-4 text-[#e85d75]" />;
        case 'level_up':
            return <TrendingUp className="w-4 h-4 text-green-400" />;
        case 'new_language':
            return <Globe className="w-4 h-4 text-blue-400" />;
        case 'badge_earned':
            return <Award className="w-4 h-4 text-amber-400" />;
        default:
            return <Trophy className="w-4 h-4 text-white/40" />;
    }
}

function getActivityText(activity: Activity): string {
    const flag = activity.language_code ? FLAGS[activity.language_code] || '🌐' : '';

    switch (activity.activity_type) {
        case 'new_assessment':
            return `a passé une évaluation en ${flag} et obtenu ${activity.cefr_level}`;
        case 'level_up':
            return `a atteint le niveau ${activity.cefr_level} en ${flag}`;
        case 'new_language':
            return `a commencé à apprendre ${flag}`;
        case 'badge_earned':
            return `a gagné un nouveau badge !`;
        default:
            return 'a fait quelque chose de cool';
    }
}

function timeAgo(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (seconds < 60) return 'à l\'instant';
    if (seconds < 3600) return `il y a ${Math.floor(seconds / 60)} min`;
    if (seconds < 86400) return `il y a ${Math.floor(seconds / 3600)} h`;
    if (seconds < 604800) return `il y a ${Math.floor(seconds / 86400)} j`;
    return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}

export default function ActivityFeed({ activities, onReact }: ActivityFeedProps) {
    const [selectedReactions, setSelectedReactions] = React.useState<Record<string, string>>({});

    if (activities.length === 0) {
        return (
            <div className="text-center py-12 bg-white/5 rounded-2xl border border-white/10">
                <Globe className="w-12 h-12 text-white/20 mx-auto mb-4" />
                <p className="text-white/40">Aucune activité récente</p>
                <p className="text-white/30 text-sm mt-1">Suivez des utilisateurs pour voir leur activité</p>
            </div>
        );
    }

    const handleReaction = (activityId: string, reaction: string) => {
        setSelectedReactions(prev => ({ ...prev, [activityId]: reaction }));
        onReact?.(activityId, reaction);
    };

    return (
        <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <Globe className="w-5 h-5 text-[#e85d75]" />
                Activité Récente
            </h3>

            <div className="space-y-3">
                {activities.map(activity => (
                    <div
                        key={activity.id}
                        className="p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/[0.07] transition-colors"
                    >
                        <div className="flex items-start gap-3">
                            {/* Avatar */}
                            {activity.profile?.avatar_url ? (
                                <img
                                    src={activity.profile.avatar_url}
                                    alt=""
                                    className="w-10 h-10 rounded-full"
                                />
                            ) : (
                                <div className="w-10 h-10 rounded-full bg-[#e85d75]/20 flex items-center justify-center">
                                    <span className="text-[#e85d75] text-sm font-medium">
                                        {(activity.profile?.display_name || 'U').charAt(0).toUpperCase()}
                                    </span>
                                </div>
                            )}

                            <div className="flex-1">
                                {/* Content */}
                                <p className="text-sm text-white/80">
                                    <Link
                                        href={`/u/${activity.profile?.username || activity.user_id}`}
                                        className="font-semibold text-white hover:text-[#e85d75] transition-colors"
                                    >
                                        {activity.profile?.display_name || 'Utilisateur'}
                                    </Link>
                                    {' '}
                                    {getActivityText(activity)}
                                </p>

                                {/* Time & Icon */}
                                <div className="flex items-center gap-2 mt-1">
                                    <ActivityIcon type={activity.activity_type} />
                                    <span className="text-xs text-white/40">
                                        {timeAgo(activity.created_at)}
                                    </span>
                                </div>

                                {/* Reactions */}
                                <div className="flex items-center gap-1 mt-3">
                                    {REACTIONS.map(reaction => (
                                        <button
                                            key={reaction}
                                            onClick={() => handleReaction(activity.id, reaction)}
                                            className={`
                                                p-1.5 rounded-lg text-sm transition-all
                                                ${selectedReactions[activity.id] === reaction
                                                    ? 'bg-[#e85d75]/20 scale-110'
                                                    : 'hover:bg-white/10'
                                                }
                                            `}
                                        >
                                            {reaction}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
