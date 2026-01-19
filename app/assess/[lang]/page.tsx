import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import AssessmentInterface from '@/components/AssessmentInterface';

// Language data
const LANGUAGES: Record<string, { name: string; flag: string }> = {
    en: { name: 'English', flag: '🇬🇧' },
    es: { name: 'Spanish', flag: '🇪🇸' },
    fr: { name: 'French', flag: '🇫🇷' },
    de: { name: 'German', flag: '🇩🇪' },
    it: { name: 'Italian', flag: '🇮🇹' },
    pt: { name: 'Portuguese', flag: '🇵🇹' },
    zh: { name: 'Chinese', flag: '🇨🇳' },
    ja: { name: 'Japanese', flag: '🇯🇵' },
    ko: { name: 'Korean', flag: '🇰🇷' },
    ru: { name: 'Russian', flag: '🇷🇺' },
    ar: { name: 'Arabic', flag: '🇸🇦' },
    nl: { name: 'Dutch', flag: '🇳🇱' },
};

interface PageProps {
    params: Promise<{ lang: string }>;
}

export async function generateStaticParams() {
    return Object.keys(LANGUAGES).map((lang) => ({
        lang,
    }));
}

export async function generateMetadata({ params }: PageProps) {
    const { lang } = await params;
    const language = LANGUAGES[lang];

    if (!language) {
        return { title: 'Language Not Found | TrueLevel' };
    }

    return {
        title: `${language.name} Assessment | TrueLevel`,
        description: `Test your ${language.name} proficiency with our AI-powered CEFR assessment. Get your true level in 3 minutes.`,
    };
}

export default async function AssessmentPage({ params }: PageProps) {
    const { lang } = await params;
    const language = LANGUAGES[lang];

    if (!language) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-4xl font-bold text-white mb-4">Language Not Found</h1>
                    <p className="text-white/50 mb-8">The requested language is not available.</p>
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 text-emerald-400 hover:text-emerald-300"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Back to Home
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen">
            {/* Header */}
            <header className="py-6 px-8">
                <nav className="max-w-4xl mx-auto flex items-center justify-between">
                    <Link
                        href="/"
                        className="flex items-center gap-2 text-white/60 hover:text-white transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back</span>
                    </Link>

                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 
                          flex items-center justify-center">
                            <span className="text-xs font-bold text-white">T</span>
                        </div>
                        <span className="text-lg font-bold text-white">TrueLevel</span>
                    </div>
                </nav>
            </header>

            {/* Assessment Interface */}
            <AssessmentInterface
                languageCode={lang}
                languageName={language.name}
                languageFlag={language.flag}
            />
        </div>
    );
}
