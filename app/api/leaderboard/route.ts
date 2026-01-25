// =============================================
// SeeMyLevel - Leaderboard API
// Returns top polyglots ranked by composite score
// =============================================

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const language = searchParams.get('language');
    const limit = parseInt(searchParams.get('limit') || '50');

    const supabase = await createClient();

    if (language) {
        // Leaderboard for specific language
        const { data, error } = await supabase
            .from('user_badges')
            .select(`
                *,
                profile:profiles(id, username, display_name, avatar_url, is_public)
            `)
            .eq('language_code', language)
            .order('cefr_level', { ascending: false })
            .order('confidence_score', { ascending: false })
            .limit(limit);

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        // Filter to only public profiles
        const publicEntries = data?.filter(d => d.profile?.is_public) || [];

        return NextResponse.json({
            success: true,
            language,
            entries: publicEntries.map((entry, index) => ({
                rank: index + 1,
                user: entry.profile,
                level: entry.cefr_level,
                confidence: entry.confidence_score,
                achieved_at: entry.achieved_at,
            })),
        });
    }

    // Global leaderboard
    const { data, error } = await supabase
        .from('leaderboard')
        .select('*')
        .limit(limit);

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
        success: true,
        entries: data?.map((entry, index) => ({
            rank: index + 1,
            ...entry,
        })) || [],
    });
}
