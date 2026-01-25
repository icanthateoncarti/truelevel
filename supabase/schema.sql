-- =============================================
-- SeeMyLevel - Database Schema
-- Run this in Supabase SQL Editor
-- =============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- Profiles Table (extends auth.users)
-- =============================================
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    username TEXT UNIQUE,
    display_name TEXT,
    avatar_url TEXT,
    bio TEXT,
    is_public BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for username lookups
CREATE INDEX IF NOT EXISTS idx_profiles_username ON public.profiles(username);

-- =============================================
-- Assessments Table (stores all evaluations)
-- =============================================
CREATE TABLE IF NOT EXISTS public.assessments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    language_code TEXT NOT NULL,
    language_name TEXT NOT NULL,
    cefr_level TEXT NOT NULL CHECK (cefr_level IN ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
    confidence_score DECIMAL(3,2) NOT NULL CHECK (confidence_score >= 0 AND confidence_score <= 1),
    justification TEXT,
    proof_snippet TEXT,
    strengths TEXT[],
    weaknesses TEXT[],
    transcript TEXT,
    assessed_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for common queries
CREATE INDEX IF NOT EXISTS idx_assessments_user ON public.assessments(user_id);
CREATE INDEX IF NOT EXISTS idx_assessments_language ON public.assessments(user_id, language_code);
CREATE INDEX IF NOT EXISTS idx_assessments_date ON public.assessments(user_id, assessed_at DESC);

-- =============================================
-- User Badges (current best level per language)
-- =============================================
CREATE TABLE IF NOT EXISTS public.user_badges (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    language_code TEXT NOT NULL,
    language_name TEXT NOT NULL,
    cefr_level TEXT NOT NULL CHECK (cefr_level IN ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
    confidence_score DECIMAL(3,2) NOT NULL,
    achieved_at TIMESTAMPTZ DEFAULT NOW(),
    assessment_id UUID REFERENCES public.assessments(id),
    UNIQUE(user_id, language_code)
);

-- Create index for leaderboard queries
CREATE INDEX IF NOT EXISTS idx_badges_level ON public.user_badges(language_code, cefr_level DESC);

-- =============================================
-- Follows Table (for community)
-- =============================================
CREATE TABLE IF NOT EXISTS public.follows (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    follower_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    following_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(follower_id, following_id),
    CHECK (follower_id != following_id)
);

-- Indexes for follow queries
CREATE INDEX IF NOT EXISTS idx_follows_follower ON public.follows(follower_id);
CREATE INDEX IF NOT EXISTS idx_follows_following ON public.follows(following_id);

-- =============================================
-- Activity Feed Table
-- =============================================
CREATE TABLE IF NOT EXISTS public.activities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    activity_type TEXT NOT NULL CHECK (activity_type IN ('new_assessment', 'level_up', 'new_language', 'badge_earned')),
    language_code TEXT,
    cefr_level TEXT,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for feed queries
CREATE INDEX IF NOT EXISTS idx_activities_user ON public.activities(user_id, created_at DESC);

-- =============================================
-- Reactions Table
-- =============================================
CREATE TABLE IF NOT EXISTS public.reactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    activity_id UUID REFERENCES public.activities(id) ON DELETE CASCADE,
    reaction_type TEXT NOT NULL CHECK (reaction_type IN ('👏', '🔥', '💪', '🌟', '💅')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, activity_id)
);

-- =============================================
-- Special Badges Table
-- =============================================
CREATE TABLE IF NOT EXISTS public.special_badges (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    badge_type TEXT NOT NULL CHECK (badge_type IN ('polyglot_3', 'polyglot_5', 'polyglot_10', 'first_c2', 'speed_learner', 'consistent')),
    badge_name TEXT NOT NULL,
    badge_description TEXT,
    earned_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, badge_type)
);

-- =============================================
-- Row Level Security (RLS)
-- =============================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.special_badges ENABLE ROW LEVEL SECURITY;

-- Profiles: Public can read public profiles, users can update own
CREATE POLICY "Public profiles are viewable by everyone" ON public.profiles
    FOR SELECT USING (is_public = true);

CREATE POLICY "Users can view own profile" ON public.profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.profiles
    FOR INSERT WITH CHECK (auth.uid() = id);

-- Assessments: Users can CRUD own, public can view if profile is public
CREATE POLICY "Users can view own assessments" ON public.assessments
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Public can view assessments of public profiles" ON public.assessments
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE id = user_id AND is_public = true)
    );

CREATE POLICY "Users can insert own assessments" ON public.assessments
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- User Badges: Same as assessments
CREATE POLICY "Users can view own badges" ON public.user_badges
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Public can view badges of public profiles" ON public.user_badges
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE id = user_id AND is_public = true)
    );

CREATE POLICY "Users can manage own badges" ON public.user_badges
    FOR ALL USING (auth.uid() = user_id);

-- Follows: Authenticated users can follow/unfollow
CREATE POLICY "Anyone can view follows" ON public.follows
    FOR SELECT USING (true);

CREATE POLICY "Users can manage own follows" ON public.follows
    FOR ALL USING (auth.uid() = follower_id);

-- Activities: Public can view activities of public profiles
CREATE POLICY "Public can view activities" ON public.activities
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE id = user_id AND is_public = true)
    );

CREATE POLICY "Users can insert own activities" ON public.activities
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Reactions: Anyone can view, users can manage own
CREATE POLICY "Anyone can view reactions" ON public.reactions
    FOR SELECT USING (true);

CREATE POLICY "Users can manage own reactions" ON public.reactions
    FOR ALL USING (auth.uid() = user_id);

-- Special Badges: Public can view
CREATE POLICY "Public can view special badges" ON public.special_badges
    FOR SELECT USING (true);

CREATE POLICY "System can insert badges" ON public.special_badges
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- =============================================
-- Functions & Triggers
-- =============================================

-- Function to auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, display_name, avatar_url)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
        NEW.raw_user_meta_data->>'avatar_url'
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new user
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to update user_badges when new assessment is added
CREATE OR REPLACE FUNCTION public.update_badge_on_assessment()
RETURNS TRIGGER AS $$
DECLARE
    level_order INTEGER;
    current_level_order INTEGER;
BEGIN
    -- Get numeric order for CEFR levels
    SELECT CASE NEW.cefr_level
        WHEN 'A1' THEN 1
        WHEN 'A2' THEN 2
        WHEN 'B1' THEN 3
        WHEN 'B2' THEN 4
        WHEN 'C1' THEN 5
        WHEN 'C2' THEN 6
    END INTO level_order;
    
    -- Get current badge level if exists
    SELECT CASE cefr_level
        WHEN 'A1' THEN 1
        WHEN 'A2' THEN 2
        WHEN 'B1' THEN 3
        WHEN 'B2' THEN 4
        WHEN 'C1' THEN 5
        WHEN 'C2' THEN 6
    END INTO current_level_order
    FROM public.user_badges
    WHERE user_id = NEW.user_id AND language_code = NEW.language_code;
    
    -- Insert or update badge if new level is higher
    IF current_level_order IS NULL OR level_order > current_level_order THEN
        INSERT INTO public.user_badges (user_id, language_code, language_name, cefr_level, confidence_score, assessment_id)
        VALUES (NEW.user_id, NEW.language_code, NEW.language_name, NEW.cefr_level, NEW.confidence_score, NEW.id)
        ON CONFLICT (user_id, language_code) DO UPDATE SET
            cefr_level = NEW.cefr_level,
            confidence_score = NEW.confidence_score,
            assessment_id = NEW.id,
            achieved_at = NOW();
    END IF;
    
    -- Create activity
    INSERT INTO public.activities (user_id, activity_type, language_code, cefr_level)
    VALUES (NEW.user_id, 'new_assessment', NEW.language_code, NEW.cefr_level);
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new assessment
DROP TRIGGER IF EXISTS on_new_assessment ON public.assessments;
CREATE TRIGGER on_new_assessment
    AFTER INSERT ON public.assessments
    FOR EACH ROW EXECUTE FUNCTION public.update_badge_on_assessment();

-- =============================================
-- Views for Leaderboard
-- =============================================

CREATE OR REPLACE VIEW public.leaderboard AS
SELECT 
    p.id,
    p.username,
    p.display_name,
    p.avatar_url,
    COUNT(DISTINCT b.language_code) as language_count,
    ROUND(AVG(CASE b.cefr_level
        WHEN 'A1' THEN 1
        WHEN 'A2' THEN 2
        WHEN 'B1' THEN 3
        WHEN 'B2' THEN 4
        WHEN 'C1' THEN 5
        WHEN 'C2' THEN 6
    END), 2) as avg_level,
    COUNT(DISTINCT b.language_code) * AVG(CASE b.cefr_level
        WHEN 'A1' THEN 1
        WHEN 'A2' THEN 2
        WHEN 'B1' THEN 3
        WHEN 'B2' THEN 4
        WHEN 'C1' THEN 5
        WHEN 'C2' THEN 6
    END) as composite_score
FROM public.profiles p
LEFT JOIN public.user_badges b ON p.id = b.user_id
WHERE p.is_public = true
GROUP BY p.id, p.username, p.display_name, p.avatar_url
ORDER BY composite_score DESC NULLS LAST;
