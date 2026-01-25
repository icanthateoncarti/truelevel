// =============================================
// SeeMyLevel - Share Card Image Generation API
// Generates PNG images for social sharing
// =============================================

import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export const runtime = 'edge';

const FLAGS: Record<string, string> = {
    en: '🇬🇧', es: '🇪🇸', fr: '🇫🇷', de: '🇩🇪',
    it: '🇮🇹', pt: '🇵🇹', zh: '🇨🇳', ja: '🇯🇵',
    ko: '🇰🇷', ru: '🇷🇺', ar: '🇸🇦', nl: '🇳🇱',
};

const LEVEL_COLORS: Record<string, string> = {
    A1: '#ef4444', A2: '#f97316', B1: '#eab308',
    B2: '#e85d75', C1: '#F8C8D0', C2: '#a855f7',
};

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const username = searchParams.get('username');

    if (!userId && !username) {
        return new Response('Missing userId or username', { status: 400 });
    }

    const supabase = await createClient();

    // Get profile
    let profile;
    if (username) {
        const { data } = await supabase
            .from('profiles')
            .select('*')
            .eq('username', username)
            .eq('is_public', true)
            .single();
        profile = data;
    } else {
        const { data } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .single();
        profile = data;
    }

    if (!profile) {
        return new Response('Profile not found', { status: 404 });
    }

    // Get badges
    const { data: badges } = await supabase
        .from('user_badges')
        .select('*')
        .eq('user_id', profile.id)
        .order('achieved_at', { ascending: false })
        .limit(6);

    const badgeCount = badges?.length || 0;

    return new ImageResponse(
        (
            <div
                style= {{
        width: '1200',
        height: '630',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '60px',
        background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a1a 100%)',
        fontFamily: 'Inter, sans-serif',
    }}
            >
    {/* Logo bar decoration */ }
    < div style = {{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        {/* Bars */ }
        < div style = {{ display: 'flex', alignItems: 'flex-end', gap: '4px' }}>
            <div style={ { width: '12px', height: '20px', background: '#e85d75', opacity: 0.4, borderRadius: '4px' } } />
                < div style = {{ width: '12px', height: '32px', background: '#e85d75', opacity: 0.6, borderRadius: '4px' }} />
                    < div style = {{ width: '12px', height: '44px', background: '#e85d75', opacity: 0.8, borderRadius: '4px' }} />
                        < div style = {{ width: '12px', height: '56px', background: '#e85d75', borderRadius: '4px' }} />
                            </div>
                            < span style = {{ fontSize: '32px', fontWeight: 800, letterSpacing: '-1px' }}>
                                <span style={ { color: '#fafafa' } }> See </span>
                                    < span style = {{ color: '#e85d75' }}> My </span>
                                        < span style = {{ color: '#fafafa' }}> Level </span>
                                            </span>
                                            </div>

{/* Profile */ }
<div style={ { display: 'flex', alignItems: 'center', gap: '24px' } }>
{
    profile.avatar_url ? (
        <img 
                            src= { profile.avatar_url }
                            width={ 80}
                            height={ 80}
                            style={{ borderRadius: '50%', border: '3px solid rgba(232,93,117,0.3)' }}
                        />
                    ) : (
    <div style= {{
    width: '80px',
        height: '80px',
            borderRadius: '50%',
                background: 'linear-gradient(135deg, #2D1F24, #0F0A0C)',
                    display: 'flex',
                        alignItems: 'center',
                            justifyContent: 'center',
                                color: '#e85d75',
                                    fontSize: '32px',
                                        fontWeight: 700,
                                            border: '3px solid rgba(232,93,117,0.3)',
                        }}>
    {(profile.display_name || 'U').charAt(0).toUpperCase()}
</div>
                    )}
<div>
    <p style={ { color: '#fafafa', fontSize: '36px', fontWeight: 700, margin: 0 } }>
        { profile.display_name || 'Polyglotte' }
        </p>
{
    profile.username && (
        <p style={ { color: 'rgba(250,250,250,0.4)', fontSize: '20px', margin: '4px 0 0 0' } }>
            @{ profile.username }
            </p>
                        )
}
</div>
    </div>

{/* Badges */ }
<div style={ { display: 'flex', flexWrap: 'wrap', gap: '12px' } }>
{
    badges?.slice(0, 6).map((badge: any, i: number) => (
        <div
                            key= { i }
                            style = {{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '12px 20px',
        borderRadius: '30px',
        background: 'rgba(255,255,255,0.05)',
        border: '1px solid rgba(255,255,255,0.1)',
    }}
    >
    <span style={ { fontSize: '28px' } }> { FLAGS[badge.language_code] || '🌐' } </span>
        < span style = {{
    fontSize: '24px',
        fontWeight: 700,
            color: LEVEL_COLORS[badge.cefr_level] || '#e85d75'
}}>
    { badge.cefr_level }
    </span>
    </div>
                    ))}
</div>

{/* Stats */ }
<div style={ { display: 'flex', gap: '48px' } }>
    <div>
    <span style={ { color: '#e85d75', fontSize: '48px', fontWeight: 700 } }> { badgeCount } </span>
        < span style = {{ color: 'rgba(250,250,250,0.5)', fontSize: '24px', marginLeft: '8px' }}>
            langue{ badgeCount > 1 ? 's' : '' }
</span>
    </div>
    < div style = {{ color: 'rgba(250,250,250,0.3)', fontSize: '20px', alignSelf: 'flex-end' }}>
        seemylevel.app
        </div>
        </div>
        </div>
        ),
{
    width: 1200,
        height: 630,
        }
    );
}
