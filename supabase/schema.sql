-- =============================================
-- TrueLevel - Supabase Database Schema
-- Language Assessment SaaS MVP
-- =============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- 1. PROFILES TABLE
-- =============================================
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    username TEXT UNIQUE NOT NULL,
    avatar_url TEXT,
    bio TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    
    CONSTRAINT username_length CHECK (char_length(username) >= 3 AND char_length(username) <= 30),
    CONSTRAINT username_format CHECK (username ~ '^[a-zA-Z0-9_]+$')
);

-- Index for fast username lookups (public profiles)
CREATE INDEX idx_profiles_username ON profiles(username);

-- =============================================
-- 2. LANGUAGES TABLE
-- =============================================
CREATE TABLE languages (
    id SERIAL PRIMARY KEY,
    code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    native_name TEXT,
    flag_icon TEXT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    
    CONSTRAINT code_format CHECK (code ~ '^[a-z]{2}$')
);

-- Seed initial languages
INSERT INTO languages (code, name, native_name, flag_icon) VALUES
    ('en', 'English', 'English', '🇬🇧'),
    ('es', 'Spanish', 'Español', '🇪🇸'),
    ('fr', 'French', 'Français', '🇫🇷'),
    ('de', 'German', 'Deutsch', '🇩🇪'),
    ('it', 'Italian', 'Italiano', '🇮🇹'),
    ('pt', 'Portuguese', 'Português', '🇵🇹'),
    ('zh', 'Chinese', '中文', '🇨🇳'),
    ('ja', 'Japanese', '日本語', '🇯🇵'),
    ('ko', 'Korean', '한국어', '🇰🇷'),
    ('ar', 'Arabic', 'العربية', '🇸🇦'),
    ('ru', 'Russian', 'Русский', '🇷🇺'),
    ('nl', 'Dutch', 'Nederlands', '🇳🇱');

-- =============================================
-- 3. USER_LANGUAGES TABLE
-- =============================================
CREATE TABLE user_languages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    language_code TEXT NOT NULL REFERENCES languages(code) ON DELETE CASCADE,
    declared_level TEXT CHECK (declared_level IN ('A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'native')),
    is_native BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    
    UNIQUE(user_id, language_code)
);

CREATE INDEX idx_user_languages_user_id ON user_languages(user_id);

-- =============================================
-- 4. ASSESSMENTS TABLE
-- =============================================
CREATE TABLE assessments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    language_code TEXT NOT NULL REFERENCES languages(code),
    
    -- Status tracking
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    
    -- Input data
    audio_url TEXT,
    transcript TEXT,
    input_text TEXT,
    
    -- AI Evaluation Result (JSONB for flexibility)
    ai_result JSONB,
    -- Expected structure:
    -- {
    --   "cefr_level": "B2",
    --   "confidence_score": 0.85,
    --   "strictness_factor": "high",
    --   "justification": "...",
    --   "proof_snippet": "...",
    --   "strengths": ["vocabulary", "fluency"],
    --   "weaknesses": ["grammar accuracy", "complex structures"],
    --   "detailed_feedback": "..."
    -- }
    
    -- Public sharing
    is_public BOOLEAN DEFAULT FALSE,
    public_slug TEXT UNIQUE,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    completed_at TIMESTAMPTZ,
    
    -- Metadata
    duration_seconds INTEGER,
    word_count INTEGER
);

CREATE INDEX idx_assessments_user_id ON assessments(user_id);
CREATE INDEX idx_assessments_language ON assessments(language_code);
CREATE INDEX idx_assessments_public ON assessments(is_public) WHERE is_public = TRUE;
CREATE INDEX idx_assessments_public_slug ON assessments(public_slug) WHERE public_slug IS NOT NULL;

-- =============================================
-- 5. ROW LEVEL SECURITY (RLS)
-- =============================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE languages ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_languages ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessments ENABLE ROW LEVEL SECURITY;

-- PROFILES Policies
CREATE POLICY "Public profiles are viewable by everyone"
    ON profiles FOR SELECT
    USING (true);

CREATE POLICY "Users can update their own profile"
    ON profiles FOR UPDATE
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
    ON profiles FOR INSERT
    WITH CHECK (auth.uid() = id);

-- LANGUAGES Policies (read-only for everyone)
CREATE POLICY "Languages are viewable by everyone"
    ON languages FOR SELECT
    USING (true);

-- USER_LANGUAGES Policies
CREATE POLICY "User languages are viewable by everyone"
    ON user_languages FOR SELECT
    USING (true);

CREATE POLICY "Users can manage their own languages"
    ON user_languages FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- ASSESSMENTS Policies
CREATE POLICY "Users can view their own assessments"
    ON assessments FOR SELECT
    USING (auth.uid() = user_id OR is_public = TRUE);

CREATE POLICY "Users can create their own assessments"
    ON assessments FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own assessments"
    ON assessments FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own assessments"
    ON assessments FOR DELETE
    USING (auth.uid() = user_id);

-- =============================================
-- 6. FUNCTIONS & TRIGGERS
-- =============================================

-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO profiles (id, username)
    VALUES (
        NEW.id,
        COALESCE(
            NEW.raw_user_meta_data->>'username',
            'user_' || substr(NEW.id::text, 1, 8)
        )
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION handle_new_user();

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Generate public slug for assessments
CREATE OR REPLACE FUNCTION generate_public_slug()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.is_public = TRUE AND NEW.public_slug IS NULL THEN
        NEW.public_slug := encode(gen_random_bytes(6), 'hex');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER generate_assessment_slug
    BEFORE INSERT OR UPDATE ON assessments
    FOR EACH ROW
    EXECUTE FUNCTION generate_public_slug();

-- =============================================
-- 7. STORAGE BUCKETS (Run in Supabase Dashboard)
-- =============================================
-- Note: Execute these in Supabase SQL Editor or Dashboard

-- CREATE BUCKET for audio files:
-- INSERT INTO storage.buckets (id, name, public) 
-- VALUES ('assessments-audio', 'assessments-audio', false);

-- Storage policy for audio uploads:
-- CREATE POLICY "Users can upload their own audio"
--     ON storage.objects FOR INSERT
--     WITH CHECK (
--         bucket_id = 'assessments-audio' 
--         AND auth.uid()::text = (storage.foldername(name))[1]
--     );

-- CREATE POLICY "Users can view their own audio"
--     ON storage.objects FOR SELECT
--     USING (
--         bucket_id = 'assessments-audio' 
--         AND auth.uid()::text = (storage.foldername(name))[1]
--     );
