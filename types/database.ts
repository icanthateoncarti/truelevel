// =============================================
// SeeMyLevel - Database Types
// =============================================

export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export interface Profile {
    id: string;
    username: string | null;
    display_name: string | null;
    avatar_url: string | null;
    bio: string | null;
    is_public: boolean;
    created_at: string;
    updated_at: string;
}

export interface Assessment {
    id: string;
    user_id: string;
    language_code: string;
    language_name: string;
    cefr_level: CEFRLevel;
    confidence_score: number;
    justification: string | null;
    proof_snippet: string | null;
    strengths: string[] | null;
    weaknesses: string[] | null;
    transcript: string | null;
    assessed_at: string;
}

export interface UserBadge {
    id: string;
    user_id: string;
    language_code: string;
    language_name: string;
    cefr_level: CEFRLevel;
    confidence_score: number;
    achieved_at: string;
    assessment_id: string | null;
}

export interface Follow {
    id: string;
    follower_id: string;
    following_id: string;
    created_at: string;
}

export interface Activity {
    id: string;
    user_id: string;
    activity_type: 'new_assessment' | 'level_up' | 'new_language' | 'badge_earned';
    language_code: string | null;
    cefr_level: string | null;
    metadata: Record<string, unknown>;
    created_at: string;
    // Joined data
    profile?: Profile;
}

export interface Reaction {
    id: string;
    user_id: string;
    activity_id: string;
    reaction_type: '👏' | '🔥' | '💪' | '🌟' | '💅';
    created_at: string;
}

export interface SpecialBadge {
    id: string;
    user_id: string;
    badge_type: 'polyglot_3' | 'polyglot_5' | 'polyglot_10' | 'first_c2' | 'speed_learner' | 'consistent';
    badge_name: string;
    badge_description: string | null;
    earned_at: string;
}

export interface LeaderboardEntry {
    id: string;
    username: string | null;
    display_name: string | null;
    avatar_url: string | null;
    language_count: number;
    avg_level: number;
    composite_score: number;
}

// Database type for Supabase client
export interface Database {
    public: {
        Tables: {
            profiles: {
                Row: Profile;
                Insert: Partial<Profile> & { id: string };
                Update: Partial<Profile>;
            };
            assessments: {
                Row: Assessment;
                Insert: Omit<Assessment, 'id' | 'assessed_at'> & { id?: string; assessed_at?: string };
                Update: Partial<Assessment>;
            };
            user_badges: {
                Row: UserBadge;
                Insert: Omit<UserBadge, 'id' | 'achieved_at'>;
                Update: Partial<UserBadge>;
            };
            follows: {
                Row: Follow;
                Insert: Omit<Follow, 'id' | 'created_at'>;
                Update: never;
            };
            activities: {
                Row: Activity;
                Insert: Omit<Activity, 'id' | 'created_at'>;
                Update: never;
            };
            reactions: {
                Row: Reaction;
                Insert: Omit<Reaction, 'id' | 'created_at'>;
                Update: Partial<Reaction>;
            };
            special_badges: {
                Row: SpecialBadge;
                Insert: Omit<SpecialBadge, 'id' | 'earned_at'>;
                Update: never;
            };
        };
        Views: {
            leaderboard: {
                Row: LeaderboardEntry;
            };
        };
    };
}
