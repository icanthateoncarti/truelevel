'use client';

import { useState } from 'react';
import Link from 'next/link';
import LanguageSelector from '@/components/LanguageSelector';
import Header from '@/components/Header';
import { ArrowRight, Shield, Zap, Globe } from 'lucide-react';

// Language data for routing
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

export default function HomePage() {
    const [selectedLanguage, setSelectedLanguage] = useState<string | null>(null);

    return (
        <div className="min-h-screen flex flex-col">
            {/* Header */}
            <Header />

            {/* Hero Section */}
            <section className="flex-1 flex flex-col items-center justify-center px-6 py-12">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8">
                        <Shield className="w-4 h-4 text-emerald-400" />
                        <span className="text-sm text-white/70">Brutally honest assessments</span>
                    </div>

                    <h1 className="text-5xl md:text-7xl font-black text-white mb-6 leading-tight">
                        Know Your{' '}
                        <span className="gradient-text">True</span>
                        {' '}Language Level
                    </h1>

                    <p className="text-xl text-white/50 max-w-xl mx-auto mb-12">
                        Get an AI-powered CEFR assessment that doesn't sugarcoat.
                        No vanity metrics. Just your real level.
                    </p>

                    {/* Features */}
                    <div className="flex flex-wrap justify-center gap-6 mb-12">
                        <div className="flex items-center gap-2 text-white/60">
                            <Zap className="w-5 h-5 text-amber-400" />
                            <span>3-minute test</span>
                        </div>
                        <div className="flex items-center gap-2 text-white/60">
                            <Shield className="w-5 h-5 text-emerald-400" />
                            <span>Strict Cambridge standards</span>
                        </div>
                        <div className="flex items-center gap-2 text-white/60">
                            <Globe className="w-5 h-5 text-blue-400" />
                            <span>12 languages</span>
                        </div>
                    </div>
                </div>

                {/* Language Selection */}
                <div className="w-full max-w-2xl mx-auto glass-card rounded-3xl p-8">
                    <LanguageSelector
                        selectedLanguage={selectedLanguage}
                        onSelect={setSelectedLanguage}
                    />

                    {selectedLanguage && (
                        <div className="mt-8 flex justify-center">
                            <Link
                                href={`/assess/${selectedLanguage}`}
                                className="group flex items-center gap-3 px-8 py-4 rounded-full
                         bg-gradient-to-r from-emerald-500 to-emerald-600
                         hover:from-emerald-400 hover:to-emerald-500
                         text-white font-semibold text-lg
                         shadow-[0_0_40px_rgba(16,185,129,0.3)]
                         hover:shadow-[0_0_60px_rgba(16,185,129,0.4)]
                         transition-all duration-300"
                            >
                                Start Assessment
                                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </Link>
                        </div>
                    )}
                </div>
            </section>

            {/* Footer */}
            <footer className="py-8 px-6 text-center text-white/30 text-sm">
                <p>© 2024 TrueLevel. Honest assessments for serious learners.</p>
            </footer>
        </div>
    );
}
