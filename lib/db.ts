// =============================================
// SeeMyLevel - Database Helper Functions
// =============================================

import { createClient } from '@/lib/supabase/client';
import type { Assessment, UserBadge, Profile, Activity, LeaderboardEntry, CEFRLevel } from '@/types/database';

// =============================================
// Profile Functions
// =============================================

export async function getProfile(userId: string): Promise<Profile | null> {
    const supabase = createClient();
    const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

    if (error) {
        console.error('Error fetching profile:', error);
        return null;
    }
    return data;
}

export async function getProfileByUsername(username: string): Promise<Profile | null> {
    const supabase = createClient();
    const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('username', username)
        .eq('is_public', true)
        .single();

    if (error) return null;
    return data;
}

export async function updateProfile(userId: string, updates: Partial<Profile>): Promise<Profile | null> {
    const supabase = createClient();
    const { data, error } = await supabase
        .from('profiles')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', userId)
        .select()
        .single();

    if (error) {
        console.error('Error updating profile:', error);
        return null;
    }
    return data;
}

// =============================================
// Assessment Functions
// =============================================

export async function saveAssessment(assessment: {
    user_id: string;
    language_code: string;
    language_name: string;
    cefr_level: CEFRLevel;
    confidence_score: number;
    justification?: string;
    proof_snippet?: string;
    strengths?: string[];
    weaknesses?: string[];
    transcript?: string;
}): Promise<Assessment | null> {
    const supabase = createClient();
    const { data, error } = await supabase
        .from('assessments')
        .insert(assessment)
        .select()
        .single();

    if (error) {
        console.error('Error saving assessment:', error);
        return null;
    }
    return data;
}

export async function getAssessmentHistory(userId: string, languageCode?: string): Promise<Assessment[]> {
    const supabase = createClient();
    let query = supabase
        .from('assessments')
        .select('*')
        .eq('user_id', userId)
        .order('assessed_at', { ascending: false });

    if (languageCode) {
        query = query.eq('language_code', languageCode);
    }

    const { data, error } = await query;

    if (error) {
        console.error('Error fetching assessment history:', error);
        return [];
    }
    return data || [];
}

// =============================================
// Badge Functions
// =============================================

export async function getUserBadges(userId: string): Promise<UserBadge[]> {
    const supabase = createClient();
    const { data, error } = await supabase
        .from('user_badges')
        .select('*')
        .eq('user_id', userId)
        .order('achieved_at', { ascending: false });

    if (error) {
        console.error('Error fetching badges:', error);
        return [];
    }
    return data || [];
}

export async function getPublicBadges(username: string): Promise<UserBadge[]> {
    const supabase = createClient();

    // First get the user ID from username
    const { data: profile } = await supabase
        .from('profiles')
        .select('id')
        .eq('username', username)
        .eq('is_public', true)
        .single();

    if (!profile) return [];

    const { data, error } = await supabase
        .from('user_badges')
        .select('*')
        .eq('user_id', profile.id)
        .order('achieved_at', { ascending: false });

    if (error) return [];
    return data || [];
}

// =============================================
// Follow Functions
// =============================================

export async function followUser(followingId: string): Promise<boolean> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;

    const { error } = await supabase
        .from('follows')
        .insert({ follower_id: user.id, following_id: followingId });

    return !error;
}

export async function unfollowUser(followingId: string): Promise<boolean> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;

    const { error } = await supabase
        .from('follows')
        .delete()
        .eq('follower_id', user.id)
        .eq('following_id', followingId);

    return !error;
}

export async function isFollowing(followingId: string): Promise<boolean> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;

    const { data } = await supabase
        .from('follows')
        .select('id')
        .eq('follower_id', user.id)
        .eq('following_id', followingId)
        .single();

    return !!data;
}

export async function getFollowerCount(userId: string): Promise<number> {
    const supabase = createClient();
    const { count } = await supabase
        .from('follows')
        .select('*', { count: 'exact', head: true })
        .eq('following_id', userId);

    return count || 0;
}

export async function getFollowingCount(userId: string): Promise<number> {
    const supabase = createClient();
    const { count } = await supabase
        .from('follows')
        .select('*', { count: 'exact', head: true })
        .eq('follower_id', userId);

    return count || 0;
}

// =============================================
// Activity Feed Functions
// =============================================

export async function getActivityFeed(limit = 20): Promise<Activity[]> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        // Public feed - recent activities from public profiles
        const { data } = await supabase
            .from('activities')
            .select(`
                *,
                profile:profiles(id, username, display_name, avatar_url)
            `)
            .order('created_at', { ascending: false })
            .limit(limit);

        return data || [];
    }

    // Get activities from followed users + own
    const { data: follows } = await supabase
        .from('follows')
        .select('following_id')
        .eq('follower_id', user.id);

    const followingIds = follows?.map(f => f.following_id) || [];
    followingIds.push(user.id);

    const { data } = await supabase
        .from('activities')
        .select(`
            *,
            profile:profiles(id, username, display_name, avatar_url)
        `)
        .in('user_id', followingIds)
        .order('created_at', { ascending: false })
        .limit(limit);

    return data || [];
}

// =============================================
// Leaderboard Functions
// =============================================

export async function getLeaderboard(limit = 50): Promise<LeaderboardEntry[]> {
    const supabase = createClient();
    const { data, error } = await supabase
        .from('leaderboard')
        .select('*')
        .limit(limit);

    if (error) {
        console.error('Error fetching leaderboard:', error);
        return [];
    }
    return data || [];
}

export async function getLeaderboardByLanguage(languageCode: string, limit = 50): Promise<{
    user: Profile;
    badge: UserBadge;
}[]> {
    const supabase = createClient();
    const { data, error } = await supabase
        .from('user_badges')
        .select(`
            *,
            profile:profiles(*)
        `)
        .eq('language_code', languageCode)
        .order('cefr_level', { ascending: false })
        .order('confidence_score', { ascending: false })
        .limit(limit);

    if (error) {
        console.error('Error fetching language leaderboard:', error);
        return [];
    }

    return (data || []).map(item => ({
        user: item.profile,
        badge: item,
    }));
}

// =============================================
// Reaction Functions
// =============================================

export async function addReaction(activityId: string, reactionType: '👏' | '🔥' | '💪' | '🌟' | '💅'): Promise<boolean> {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;

    const { error } = await supabase
        .from('reactions')
        .upsert({
            user_id: user.id,
            activity_id: activityId,
            reaction_type: reactionType
        });

    return !error;
}

export async function getReactions(activityId: string): Promise<{ type: string; count: number }[]> {
    const supabase = createClient();
    const { data } = await supabase
        .from('reactions')
        .select('reaction_type')
        .eq('activity_id', activityId);

    if (!data) return [];

    const counts: Record<string, number> = {};
    data.forEach(r => {
        counts[r.reaction_type] = (counts[r.reaction_type] || 0) + 1;
    });

    return Object.entries(counts).map(([type, count]) => ({ type, count }));
}
