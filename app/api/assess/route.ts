// =============================================
// TrueLevel - AI Assessment API Route
// /api/assess - Gemini 1.5 Pro Integration
// =============================================

import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from '@google/generative-ai';
import { createClient } from '@/lib/supabase/server';
import { checkRateLimit, ASSESSMENT_RATE_LIMIT } from '@/lib/rate-limit';
import type {
    AssessmentRequest,
    AssessmentResponse,
    GeminiAssessmentOutput,
    CEFRLevel,
    StrictnessFactor
} from '@/types';

// =============================================
// LANGUAGE DETECTION - Detect language from text
// =============================================
const LANGUAGE_PATTERNS: Record<string, RegExp[]> = {
    fr: [
        /\b(je|tu|il|elle|nous|vous|ils|elles|est|sont|suis|être|avoir|fait|faire|donc|voilà|parce que|mais|avec|dans|pour|sur|qui|que|quoi|comment|pourquoi|oui|non|très|bien|aussi|plus|moins|encore|déjà|toujours|jamais|rien|quelque|cette|cet|ces|mon|ma|mes|ton|ta|tes|son|sa|ses|notre|votre|leur)\b/gi,
    ],
    en: [
        /\b(the|is|are|was|were|been|being|have|has|had|do|does|did|will|would|could|should|can|may|might|must|shall|this|that|these|those|what|which|who|whom|whose|where|when|why|how|because|although|however|therefore|moreover|furthermore|nevertheless|I|you|he|she|it|we|they|my|your|his|her|its|our|their)\b/gi,
    ],
    es: [
        /\b(el|la|los|las|un|una|unos|unas|es|son|está|están|soy|eres|somos|tengo|tienes|tiene|tenemos|tienen|hacer|hago|hace|porque|pero|con|para|por|que|qué|cómo|cuándo|dónde|quién|muy|también|más|menos|yo|tú|él|ella|nosotros|ellos|mi|tu|su|nuestro)\b/gi,
    ],
    de: [
        /\b(der|die|das|ein|eine|ist|sind|war|waren|haben|hat|hatte|werden|wird|wurde|können|kann|müssen|muss|sollen|soll|wollen|will|ich|du|er|sie|es|wir|ihr|Sie|mein|dein|sein|ihr|unser|euer|was|wer|wie|wo|wann|warum|weil|aber|und|oder|nicht|auch|sehr|noch|schon|immer|nie)\b/gi,
    ],
    it: [
        /\b(il|lo|la|i|gli|le|un|uno|una|è|sono|era|erano|ho|hai|ha|abbiamo|hanno|fare|faccio|fa|perché|ma|con|per|che|cosa|come|quando|dove|chi|molto|anche|più|meno|io|tu|lui|lei|noi|voi|loro|mio|tuo|suo|nostro|vostro)\b/gi,
    ],
    pt: [
        /\b(o|a|os|as|um|uma|uns|umas|é|são|está|estão|sou|és|somos|tenho|tens|tem|temos|têm|fazer|faço|faz|porque|mas|com|para|por|que|quê|como|quando|onde|quem|muito|também|mais|menos|eu|tu|ele|ela|nós|eles|elas|meu|teu|seu|nosso|vosso)\b/gi,
    ],
};

function detectLanguage(text: string): { detected: string; confidence: number } {
    const scores: Record<string, number> = {};
    const words = text.toLowerCase().split(/\s+/).length;

    for (const [lang, patterns] of Object.entries(LANGUAGE_PATTERNS)) {
        let matches = 0;
        for (const pattern of patterns) {
            const found = text.match(pattern);
            if (found) {
                matches += found.length;
            }
        }
        scores[lang] = matches / Math.max(words, 1);
    }

    // Find the language with highest score
    let maxLang = 'unknown';
    let maxScore = 0;
    for (const [lang, score] of Object.entries(scores)) {
        if (score > maxScore) {
            maxScore = score;
            maxLang = lang;
        }
    }

    return { detected: maxLang, confidence: Math.min(maxScore * 2, 1) };
}

// =============================================
// SYSTEM PROMPT - Force High Scores for Natives
// =============================================
const SYSTEM_PROMPT = `Tu évalues le niveau CECRL. Suis ces règles STRICTEMENT:

RÈGLE 1: Si le texte contient de l'ARGOT ou des expressions familières françaises (merde, putain, bordel, mec, nana, kiffer, ouf, chelou, etc.) → C1 ou C2 OBLIGATOIREMENT car seul un natif utilise ça naturellement.

RÈGLE 2: Si le texte est fluide avec des phrases de plus de 10 mots → C1 minimum.

RÈGLE 3: Si le texte traite d'un sujet technique ou abstrait → C1 minimum.

RÈGLE 4: Les "euh", "donc", "voilà", "genre", "en fait" sont des MARQUEURS de natif → C1/C2.

RÉSERVE LES NIVEAUX BAS POUR:
- A1/A2: "Je suis français. J'aime le pain." (phrases ultra-courtes, vocabulaire enfantin)
- B1/B2: Erreurs de grammaire fréquentes ET vocabulaire limité

JSON OBLIGATOIRE:
{
  "cefr_level": "C1",
  "justification": "Raison courte",
  "proof_snippet": "Citation",
  "confidence_score": 0.95,
  "strengths": ["force"],
  "weaknesses": ["faiblesse"]
}`;

// =============================================
// Gemini Client Initialization
// =============================================
function getGeminiClient() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        throw new Error('GEMINI_API_KEY is not configured');
    }
    return new GoogleGenerativeAI(apiKey);
}

// =============================================
// Input Validation with Language Check
// =============================================
function validateRequest(body: AssessmentRequest): { valid: boolean; error?: string; detectedLang?: string } {
    const { text, transcript, language } = body;

    if (!language || typeof language !== 'string') {
        return { valid: false, error: 'Language code is required' };
    }

    if (!text && !transcript) {
        return { valid: false, error: 'Either text or transcript is required' };
    }

    const content = text || transcript || '';
    if (content.length < 20) {
        return { valid: false, error: 'Input too short. Minimum 20 characters required for assessment.' };
    }

    if (content.length > 10000) {
        return { valid: false, error: 'Input too long. Maximum 10000 characters allowed.' };
    }

    // Language detection
    const { detected, confidence } = detectLanguage(content);
    if (confidence > 0.3 && detected !== language && detected !== 'unknown') {
        return {
            valid: false,
            error: `Wrong language detected! You spoke in ${detected.toUpperCase()} but this is a ${language.toUpperCase()} test. Please speak in ${language.toUpperCase()}.`,
            detectedLang: detected
        };
    }

    return { valid: true };
}

// =============================================
// Parse Gemini Response
// =============================================
function parseGeminiResponse(responseText: string): GeminiAssessmentOutput {
    // Clean up response - remove markdown code blocks if present
    let cleaned = responseText.trim();
    if (cleaned.startsWith('```json')) {
        cleaned = cleaned.slice(7);
    } else if (cleaned.startsWith('```')) {
        cleaned = cleaned.slice(3);
    }
    if (cleaned.endsWith('```')) {
        cleaned = cleaned.slice(0, -3);
    }
    cleaned = cleaned.trim();

    try {
        const parsed = JSON.parse(cleaned);

        // Validate required fields
        const validLevels: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
        if (!validLevels.includes(parsed.cefr_level)) {
            throw new Error(`Invalid CEFR level: ${parsed.cefr_level}`);
        }

        return {
            cefr_level: parsed.cefr_level as CEFRLevel,
            justification: String(parsed.justification || ''),
            proof_snippet: String(parsed.proof_snippet || ''),
            confidence_score: Math.max(0, Math.min(1, Number(parsed.confidence_score) || 0.5)),
            strengths: Array.isArray(parsed.strengths) ? parsed.strengths.map(String) : [],
            weaknesses: Array.isArray(parsed.weaknesses) ? parsed.weaknesses.map(String) : [],
        };
    } catch (e) {
        console.error('Failed to parse Gemini response:', responseText);
        throw new Error('Failed to parse AI assessment result');
    }
}

// =============================================
// Determine Strictness Factor
// =============================================
function determineStrictness(level: CEFRLevel, confidence: number): StrictnessFactor {
    if (confidence >= 0.9) return 'very_high';
    if (confidence >= 0.75) return 'high';
    if (confidence >= 0.5) return 'medium';
    return 'low';
}

// =============================================
// Language Name Mapping
// =============================================
const LANGUAGE_PROMPTS: Record<string, string> = {
    en: 'English',
    es: 'Spanish (Español)',
    fr: 'French (Français)',
    de: 'German (Deutsch)',
    it: 'Italian (Italiano)',
    pt: 'Portuguese (Português)',
    zh: 'Chinese (中文)',
    ja: 'Japanese (日本語)',
    ko: 'Korean (한국어)',
    ar: 'Arabic (العربية)',
    ru: 'Russian (Русский)',
    nl: 'Dutch (Nederlands)',
};

// =============================================
// Main API Handler
// =============================================
export async function POST(request: NextRequest) {
    try {
        // Rate limiting
        const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown';
        const rateLimitResult = checkRateLimit(`text:${ip}`, ASSESSMENT_RATE_LIMIT);

        if (!rateLimitResult.allowed) {
            return NextResponse.json<AssessmentResponse>(
                {
                    success: false,
                    assessment_id: '',
                    error: `Too many requests. Please wait ${rateLimitResult.resetIn} seconds before trying again.`
                },
                { status: 429 }
            );
        }

        // 1. Parse and validate request
        const body: AssessmentRequest = await request.json();
        const validation = validateRequest(body);

        if (!validation.valid) {
            return NextResponse.json<AssessmentResponse>(
                { success: false, assessment_id: '', error: validation.error },
                { status: 400 }
            );
        }

        const { text, transcript, language, assessment_id } = body;
        const inputContent = text || transcript || '';
        const languageName = LANGUAGE_PROMPTS[language] || language;

        // 2. Initialize Gemini
        const genAI = getGeminiClient();
        const model = genAI.getGenerativeModel({
            model: 'gemini-2.0-flash-exp',
            generationConfig: {
                temperature: 0.7, // Higher temperature for better judgment
                topP: 0.8,
                topK: 40,
                maxOutputTokens: 1024,
            },
            safetySettings: [
                {
                    category: HarmCategory.HARM_CATEGORY_HARASSMENT,
                    threshold: HarmBlockThreshold.BLOCK_NONE,
                },
                {
                    category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
                    threshold: HarmBlockThreshold.BLOCK_NONE,
                },
            ],
        });

        // 3. Build prompt
        const userPrompt = `LANGUE À ÉVALUER: ${languageName}

⚠️ IMPORTANT: Vérifie d'abord que le texte ci-dessous est bien en ${languageName}. Si ce n'est pas le cas, indique "INVALID" comme niveau.

TEXTE/TRANSCRIPTION DE L'UTILISATEUR:
"""
${inputContent}
"""

Analyse ce texte et fournis ton évaluation CEFR en JSON.`;

        // 4. Call Gemini API
        const chat = model.startChat({
            history: [
                {
                    role: 'user',
                    parts: [{ text: SYSTEM_PROMPT }],
                },
                {
                    role: 'model',
                    parts: [{ text: 'Compris. Je suis prêt à évaluer avec rigueur et impartialité. Envoyez le texte à analyser.' }],
                },
            ],
        });

        const result = await chat.sendMessage(userPrompt);
        const response = result.response;
        const responseText = response.text();

        // 5. Parse AI response
        const aiOutput = parseGeminiResponse(responseText);
        const strictness = determineStrictness(aiOutput.cefr_level, aiOutput.confidence_score);

        // 6. Build full AI result
        const fullResult = {
            cefr_level: aiOutput.cefr_level,
            confidence_score: aiOutput.confidence_score,
            strictness_factor: strictness,
            justification: aiOutput.justification,
            proof_snippet: aiOutput.proof_snippet,
            strengths: aiOutput.strengths,
            weaknesses: aiOutput.weaknesses,
        };

        // 7. Save to database (if assessment_id provided)
        let savedAssessmentId = assessment_id || '';

        try {
            const supabase = await createClient();
            const { data: { user } } = await supabase.auth.getUser();

            if (user) {
                if (assessment_id) {
                    // Update existing assessment
                    await supabase
                        .from('assessments')
                        .update({
                            status: 'completed',
                            input_text: text || null,
                            transcript: transcript || null,
                            ai_result: fullResult,
                            completed_at: new Date().toISOString(),
                            word_count: inputContent.split(/\s+/).length,
                        })
                        .eq('id', assessment_id)
                        .eq('user_id', user.id);
                } else {
                    // Create new assessment
                    const { data } = await supabase
                        .from('assessments')
                        .insert({
                            user_id: user.id,
                            language_code: language,
                            status: 'completed',
                            input_text: text || null,
                            transcript: transcript || null,
                            ai_result: fullResult,
                            completed_at: new Date().toISOString(),
                            word_count: inputContent.split(/\s+/).length,
                        })
                        .select('id')
                        .single();

                    savedAssessmentId = data?.id || '';
                }
            }
        } catch (dbError) {
            console.error('Database save error:', dbError);
            // Continue - don't fail the request if DB save fails
        }

        // 8. Return result
        return NextResponse.json<AssessmentResponse>({
            success: true,
            assessment_id: savedAssessmentId,
            result: fullResult,
        });

    } catch (error) {
        console.error('Assessment API error:', error);

        const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';

        return NextResponse.json<AssessmentResponse>(
            { success: false, assessment_id: '', error: errorMessage },
            { status: 500 }
        );
    }
}

// =============================================
// GET - Check assessment status
// =============================================
export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;
    const assessmentId = searchParams.get('id');

    if (!assessmentId) {
        return NextResponse.json({ error: 'Assessment ID required' }, { status: 400 });
    }

    try {
        const supabase = await createClient();
        const { data, error } = await supabase
            .from('assessments')
            .select('*')
            .eq('id', assessmentId)
            .single();

        if (error) throw error;

        return NextResponse.json({ success: true, assessment: data });
    } catch (error) {
        return NextResponse.json({ error: 'Assessment not found' }, { status: 404 });
    }
}
