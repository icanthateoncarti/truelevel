// =============================================
// TrueLevel - Type Definitions
// =============================================

// CEFR Levels
export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

// Assessment Status
export type AssessmentStatus = 'pending' | 'processing' | 'completed' | 'failed';

// Strictness Factor
export type StrictnessFactor = 'low' | 'medium' | 'high' | 'very_high';

// =============================================
// Database Types (matching Supabase schema)
// =============================================

export interface Profile {
  id: string;
  username: string;
  avatar_url: string | null;
  bio: string | null;
  created_at: string;
  updated_at: string;
}

export interface Language {
  id: number;
  code: string;
  name: string;
  native_name: string | null;
  flag_icon: string;
  is_active: boolean;
}

export interface UserLanguage {
  id: string;
  user_id: string;
  language_code: string;
  declared_level: CEFRLevel | 'native' | null;
  is_native: boolean;
  created_at: string;
}

// AI Result structure stored in JSONB
export interface AIAssessmentResult {
  cefr_level: CEFRLevel;
  confidence_score: number; // 0.0 - 1.0
  strictness_factor: StrictnessFactor;
  justification: string;
  proof_snippet: string;
  strengths: string[];
  weaknesses: string[];
  detailed_feedback?: string;
}

export interface Assessment {
  id: string;
  user_id: string;
  language_code: string;
  status: AssessmentStatus;
  audio_url: string | null;
  transcript: string | null;
  input_text: string | null;
  ai_result: AIAssessmentResult | null;
  is_public: boolean;
  public_slug: string | null;
  created_at: string;
  completed_at: string | null;
  duration_seconds: number | null;
  word_count: number | null;
}

// =============================================
// API Types
// =============================================

// Request to /api/assess
export interface AssessmentRequest {
  text?: string;
  transcript?: string;
  audio_url?: string;
  language: string;
  assessment_id?: string;
}

// Response from /api/assess
export interface AssessmentResponse {
  success: boolean;
  assessment_id: string;
  result?: AIAssessmentResult;
  error?: string;
}

// Gemini API structured output
export interface GeminiAssessmentOutput {
  cefr_level: CEFRLevel;
  justification: string;
  proof_snippet: string;
  confidence_score: number;
  strengths: string[];
  weaknesses: string[];
}

// =============================================
// Component Props
// =============================================

export interface LanguageSelectorProps {
  selectedLanguage: string | null;
  onSelect: (code: string) => void;
  languages?: Language[];
}

export interface AssessmentInterfaceProps {
  languageCode: string;
  languageName: string;
  onComplete?: (result: AIAssessmentResult) => void;
}

export interface PublicProfileCardProps {
  username: string;
  avatarUrl?: string | null;
  languageName: string;
  languageFlag: string;
  cefrLevel: CEFRLevel;
  assessmentDate: string;
  confidenceScore: number;
}

// =============================================
// UI State Types
// =============================================

export type RecordingState = 'idle' | 'recording' | 'processing' | 'complete' | 'error';

export interface RecordingProgress {
  state: RecordingState;
  elapsedSeconds: number;
  maxSeconds: number;
}
