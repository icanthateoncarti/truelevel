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
        return { title: 'Language Not Found | SeeMyLevel' };
    }

    return {
        title: `${language.name} Assessment | SeeMyLevel`,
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
                        className="inline-flex items-center gap-2 text-[#e85d75] hover:text-[#F8C8D0]"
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

                    {/* SeeMyLevel Logo - Per Brand Guidelines */}
                    <div className="flex items-center gap-4">
                        <svg width="42" height="39" viewBox="0 0 56 52" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <defs>
                                <linearGradient id="barGradientAssess" x1="0%" y1="0%" x2="0%" y2="100%">
                                    <stop offset="0%" stopColor="#e85d75" />
                                    <stop offset="100%" stopColor="#c94158" />
                                </linearGradient>
                            </defs>
                            <rect x="0" y="36" width="12" height="16" rx="3" ry="3" fill="url(#barGradientAssess)" opacity="0.4" />
                            <rect x="16" y="24" width="12" height="28" rx="3" ry="3" fill="url(#barGradientAssess)" opacity="0.6" />
                            <rect x="32" y="12" width="12" height="40" rx="3" ry="3" fill="url(#barGradientAssess)" opacity="0.8" />
                            <rect x="48" y="0" width="12" height="52" rx="3" ry="3" fill="url(#barGradientAssess)" opacity="1" />
                        </svg>
                        <span
                            className="text-lg font-extrabold"
                            style={{ fontFamily: 'Syne, sans-serif', letterSpacing: '-1px' }}
                        >
                            <span className="text-[#fafafa]">See</span>
                            <span className="text-[#e85d75]">My</span>
                            <span className="text-[#fafafa]">Level</span>
                        </span>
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
