// =============================================
// TrueLevel - Audio Assessment API Route
// /api/assess-audio - Gemini Multimodal (Audio Direct)
// =============================================

import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from '@google/generative-ai';
import { checkRateLimit, ASSESSMENT_RATE_LIMIT } from '@/lib/rate-limit';
import type { CEFRLevel, StrictnessFactor } from '@/types';

// =============================================
// SYSTEM PROMPT - Force High Scores for Natives
// =============================================
const SYSTEM_PROMPT = `Tu évalues le niveau CECRL à partir d'un audio. Suis ces règles STRICTEMENT:

ÉTAPE 1 - VÉRIFICATION DE LA LANGUE:
Si l'audio est dans une AUTRE langue que celle demandée, réponds:
{
  "transcript": "Ce que tu as entendu",
  "cefr_level": "INVALID",
  "justification": "L'utilisateur a parlé en [langue détectée] au lieu de [langue demandée]",
  "proof_snippet": "Citation",
  "confidence_score": 1.0,
  "strengths": [],
  "weaknesses": ["Mauvaise langue"]
}

ÉTAPE 2 - ÉVALUATION (si bonne langue):

RÈGLE 1: Argot ou expressions familières (merde, putain, bordel, mec, nana, kiffer, ouf, etc.) → C1 ou C2 OBLIGATOIRE (seul un natif dit ça).

RÈGLE 2: Phrases fluides de plus de 10 mots → C1 minimum.

RÈGLE 3: Sujet technique ou abstrait bien expliqué → C1 minimum.

RÈGLE 4: "euh", "donc", "voilà", "genre", "en fait" = MARQUEURS de natif → C1/C2.

NIVEAUX BAS RÉSERVÉS À:
- A1/A2: Phrases ultra-courtes, vocabulaire enfantin
- B1/B2: Erreurs de grammaire fréquentes ET vocabulaire limité

JSON OBLIGATOIRE:
{
  "transcript": "Transcription de l'audio",
  "cefr_level": "C1",
  "justification": "Raison courte",
  "proof_snippet": "Citation",
  "confidence_score": 0.95,
  "strengths": ["force"],
  "weaknesses": ["faiblesse"]
}`;

// Language Name Mapping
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
// LANGUAGE DETECTION - Code-based verification
// =============================================
const LANGUAGE_PATTERNS: Record<string, RegExp[]> = {
    fr: [
        /\b(je|tu|il|elle|nous|vous|ils|elles|est|sont|suis|être|avoir|fait|faire|donc|voilà|parce que|mais|avec|dans|pour|sur|qui|que|quoi|comment|pourquoi|oui|non|très|bien|aussi|plus|moins|encore|déjà|toujours|jamais|cette|mon|ma|mes|ton|ta|tes|son|sa|ses|notre|votre|leur|c'est|qu'il|qu'elle|d'un|d'une|l'|n'|m'|t'|s')\b/gi,
    ],
    en: [
        /\b(the|is|are|was|were|been|being|have|has|had|do|does|did|will|would|could|should|can|may|might|must|shall|this|that|these|those|what|which|who|whose|where|when|why|how|because|although|however|I|you|he|she|it|we|they|my|your|his|her|its|our|their|I'm|you're|he's|she's|it's|we're|they're|don't|doesn't|didn't|won't|wouldn't|couldn't|shouldn't)\b/gi,
    ],
    es: [
        /\b(el|la|los|las|un|una|es|son|está|están|soy|eres|somos|tengo|tienes|tiene|tenemos|tienen|hacer|hago|hace|porque|pero|con|para|por|que|qué|cómo|cuándo|dónde|quién|muy|también|más|menos|yo|tú|él|ella|nosotros|ellos)\b/gi,
    ],
    de: [
        /\b(der|die|das|ein|eine|ist|sind|war|waren|haben|hat|hatte|werden|wird|wurde|können|kann|müssen|muss|ich|du|er|sie|es|wir|ihr|Sie|mein|dein|sein|ihr|unser|was|wer|wie|wo|wann|warum|weil|aber|und|oder|nicht|auch)\b/gi,
    ],
};

function detectLanguageFromText(text: string): { detected: string; confidence: number } {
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

function determineStrictness(level: CEFRLevel, confidence: number): StrictnessFactor {
    if (confidence >= 0.9) return 'very_high';
    if (confidence >= 0.75) return 'high';
    if (confidence >= 0.5) return 'medium';
    return 'low';
}

export async function POST(request: NextRequest) {
    try {
        // Rate limiting
        const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown';
        const rateLimitResult = checkRateLimit(`audio:${ip}`, ASSESSMENT_RATE_LIMIT);

        if (!rateLimitResult.allowed) {
            return NextResponse.json(
                {
                    success: false,
                    error: `Too many requests. Please wait ${rateLimitResult.resetIn} seconds before trying again.`
                },
                { status: 429 }
            );
        }

        // Get form data with audio file
        const formData = await request.formData();
        const audioFile = formData.get('audio') as File | null;
        const language = formData.get('language') as string | null;

        if (!audioFile) {
            return NextResponse.json(
                { success: false, error: 'No audio file provided' },
                { status: 400 }
            );
        }

        if (!language) {
            return NextResponse.json(
                { success: false, error: 'Language code is required' },
                { status: 400 }
            );
        }

        // Convert audio file to base64
        const arrayBuffer = await audioFile.arrayBuffer();
        const base64Audio = Buffer.from(arrayBuffer).toString('base64');

        // Determine MIME type
        const mimeType = audioFile.type || 'audio/webm';

        // Initialize Gemini
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            return NextResponse.json(
                { success: false, error: 'GEMINI_API_KEY is not configured' },
                { status: 500 }
            );
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({
            model: 'gemini-2.0-flash-exp',
            generationConfig: {
                temperature: 0.7,
                topP: 0.8,
                topK: 40,
                maxOutputTokens: 2048,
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

        const languageName = LANGUAGE_PROMPTS[language] || language;

        // Build multimodal prompt with audio
        const userPrompt = `LANGUE ATTENDUE: ${languageName}

⚠️ VÉRIFIE D'ABORD: L'audio est-il en ${languageName}? Si NON, réponds avec "INVALID".

Si l'audio est en ${languageName}:
1. Transcris ce que tu entends
2. Si c'est fluide et naturel → donne C1 ou C2
3. L'argot et les expressions familières = preuve de natif = C1/C2

Réponds en JSON.`;

        // Send audio to Gemini
        const result = await model.generateContent([
            { text: SYSTEM_PROMPT },
            { text: userPrompt },
            {
                inlineData: {
                    mimeType: mimeType,
                    data: base64Audio,
                },
            },
        ]);

        const response = result.response;
        const responseText = response.text();

        // Parse response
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

        const parsed = JSON.parse(cleaned);

        // =============================================
        // LANGUAGE VERIFICATION - Check transcript language
        // =============================================
        const transcript = parsed.transcript || '';
        if (transcript.length > 10) {
            const { detected, confidence } = detectLanguageFromText(transcript);
            if (confidence > 0.3 && detected !== language && detected !== 'unknown') {
                const expectedLangName = LANGUAGE_PROMPTS[language] || language;
                const detectedLangName = LANGUAGE_PROMPTS[detected] || detected;
                return NextResponse.json({
                    success: false,
                    error: `Wrong language detected! You spoke in ${detectedLangName} but this is a ${expectedLangName} test. Please speak in ${expectedLangName}.`,
                    transcript: transcript,
                    detectedLanguage: detected,
                    expectedLanguage: language,
                });
            }
        }

        const validLevels: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
        if (!validLevels.includes(parsed.cefr_level)) {
            throw new Error(`Invalid CEFR level: ${parsed.cefr_level}`);
        }

        const aiResult = {
            cefr_level: parsed.cefr_level as CEFRLevel,
            confidence_score: Math.max(0, Math.min(1, Number(parsed.confidence_score) || 0.5)),
            strictness_factor: determineStrictness(parsed.cefr_level, parsed.confidence_score),
            justification: String(parsed.justification || ''),
            proof_snippet: String(parsed.proof_snippet || ''),
            strengths: Array.isArray(parsed.strengths) ? parsed.strengths.map(String) : [],
            weaknesses: Array.isArray(parsed.weaknesses) ? parsed.weaknesses.map(String) : [],
        };

        return NextResponse.json({
            success: true,
            transcript: parsed.transcript || '',
            result: aiResult,
        });

    } catch (error) {
        console.error('Audio assessment error:', error);

        const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred';

        return NextResponse.json(
            { success: false, error: errorMessage },
            { status: 500 }
        );
    }
}
