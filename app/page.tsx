'use client';

import { useState } from 'react';
import Link from 'next/link';
import LanguageSelector from '@/components/LanguageSelector';
import Header from '@/components/Header';
import { ArrowRight, Sparkles, Trophy, Globe } from 'lucide-react';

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
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#E85D75]/10 border border-[#E85D75]/20 mb-8">
                        <Sparkles className="w-4 h-4 text-[#E85D75]" />
                        <span className="text-sm text-[#F8C8D0]">Prove your level, for real</span>
                    </div>

                    <h1
                        className="text-5xl md:text-7xl font-extrabold text-white mb-6 leading-tight"
                        style={{ fontFamily: 'Syne, sans-serif', letterSpacing: '-1px' }}
                    >
                        <span className="text-[#fafafa]">See</span>
                        <span className="text-[#e85d75]">My</span>
                        <span className="text-[#fafafa]">Level</span>
                    </h1>

                    <p className="text-xl text-white/50 max-w-xl mx-auto mb-4">
                        AI-powered CEFR assessment that doesn't sugarcoat.
                    </p>
                    <p className="text-lg text-[#F8C8D0]/70 max-w-xl mx-auto mb-12">
                        Because some of us actually <em>know</em> our languages. 💅
                    </p>

                    {/* Features */}
                    <div className="flex flex-wrap justify-center gap-6 mb-12">
                        <div className="flex items-center gap-2 text-white/60">
                            <Trophy className="w-5 h-5 text-[#E85D75]" />
                            <span>Certified results</span>
                        </div>
                        <div className="flex items-center gap-2 text-white/60">
                            <Sparkles className="w-5 h-5 text-[#F8C8D0]" />
                            <span>3-minute test</span>
                        </div>
                        <div className="flex items-center gap-2 text-white/60">
                            <Globe className="w-5 h-5 text-[#E85D75]/70" />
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
                                 bg-gradient-to-r from-[#E85D75] to-[#D64A62]
                                 hover:from-[#F06A82] hover:to-[#E85D75]
                                 text-white font-semibold text-lg
                                 shadow-[0_0_40px_rgba(232,93,117,0.3)]
                                 hover:shadow-[0_0_60px_rgba(232,93,117,0.4)]
                                 transition-all duration-300"
                            >
                                Prove It
                                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </Link>
                        </div>
                    )}
                </div>
            </section>

            {/* Footer */}
            <footer className="py-8 px-6 text-center text-white/30 text-sm">
                <p>© 2024 SeeMyLevel. For polyglots who know their worth.</p>
            </footer>
        </div>
    );
}
