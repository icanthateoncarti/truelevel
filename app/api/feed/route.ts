// =============================================
// SeeMyLevel - Activity Feed API
// Returns recent activities for feed
// =============================================

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '20');
    const userId = searchParams.get('userId');

    const supabase = await createClient();

    if (userId) {
        // Activities for a specific user
        const { data, error } = await supabase
            .from('activities')
            .select(`
                *,
                profile:profiles(id, username, display_name, avatar_url)
            `)
            .eq('user_id', userId)
            .order('created_at', { ascending: false })
            .limit(limit);

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json({
            success: true,
            activities: data || [],
        });
    }

    // Get current user
    const { data: { user } } = await supabase.auth.getUser();

    if (user) {
        // Get activities from followed users + own
        const { data: follows } = await supabase
            .from('follows')
            .select('following_id')
            .eq('follower_id', user.id);

        const followingIds = follows?.map(f => f.following_id) || [];
        followingIds.push(user.id);

        const { data, error } = await supabase
            .from('activities')
            .select(`
                *,
                profile:profiles(id, username, display_name, avatar_url)
            `)
            .in('user_id', followingIds)
            .order('created_at', { ascending: false })
            .limit(limit);

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json({
            success: true,
            activities: data || [],
        });
    }

    // Public feed - recent activities from public profiles
    const { data, error } = await supabase
        .from('activities')
        .select(`
            *,
            profile:profiles(id, username, display_name, avatar_url, is_public)
        `)
        .order('created_at', { ascending: false })
        .limit(limit);

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Filter to only public profiles
    const publicActivities = data?.filter(a => a.profile?.is_public) || [];

    return NextResponse.json({
        success: true,
        activities: publicActivities,
    });
}
