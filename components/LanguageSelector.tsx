'use client';

// =============================================
// SeeMyLevel - Language Selector Component
// Grid of language flags with rose theme
// =============================================

import React from 'react';
import type { Language, LanguageSelectorProps } from '@/types';

// Default languages if none provided
const DEFAULT_LANGUAGES: Language[] = [
    { id: 1, code: 'en', name: 'English', native_name: 'English', flag_icon: '🇬🇧', is_active: true },
    { id: 2, code: 'es', name: 'Spanish', native_name: 'Español', flag_icon: '🇪🇸', is_active: true },
    { id: 3, code: 'fr', name: 'French', native_name: 'Français', flag_icon: '🇫🇷', is_active: true },
    { id: 4, code: 'de', name: 'German', native_name: 'Deutsch', flag_icon: '🇩🇪', is_active: true },
    { id: 5, code: 'it', name: 'Italian', native_name: 'Italiano', flag_icon: '🇮🇹', is_active: true },
    { id: 6, code: 'pt', name: 'Portuguese', native_name: 'Português', flag_icon: '🇵🇹', is_active: true },
    { id: 7, code: 'zh', name: 'Chinese', native_name: '中文', flag_icon: '🇨🇳', is_active: true },
    { id: 8, code: 'ja', name: 'Japanese', native_name: '日本語', flag_icon: '🇯🇵', is_active: true },
    { id: 9, code: 'ko', name: 'Korean', native_name: '한국어', flag_icon: '🇰🇷', is_active: true },
    { id: 10, code: 'ru', name: 'Russian', native_name: 'Русский', flag_icon: '🇷🇺', is_active: true },
    { id: 11, code: 'ar', name: 'Arabic', native_name: 'العربية', flag_icon: '🇸🇦', is_active: true },
    { id: 12, code: 'nl', name: 'Dutch', native_name: 'Nederlands', flag_icon: '🇳🇱', is_active: true },
];

export default function LanguageSelector({
    selectedLanguage,
    onSelect,
    languages = DEFAULT_LANGUAGES,
}: LanguageSelectorProps) {
    return (
        <div className="w-full max-w-2xl mx-auto">
            <h2 className="text-xl font-semibold text-white text-center mb-6">
                Select a language to assess
            </h2>

            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4">
                {languages.filter(l => l.is_active).map((lang) => {
                    const isSelected = selectedLanguage === lang.code;

                    return (
                        <button
                            key={lang.code}
                            onClick={() => onSelect(lang.code)}
                            className={`
                group relative flex flex-col items-center justify-center
                p-4 rounded-2xl transition-all duration-300
                ${isSelected
                                    ? 'bg-[#E85D75]/20 ring-2 ring-[#E85D75]/50 scale-105'
                                    : 'bg-white/5 hover:bg-[#E85D75]/10 hover:scale-105'
                                }
              `}
                        >
                            {/* Flag */}
                            <span className="text-5xl mb-2 group-hover:scale-110 transition-transform">
                                {lang.flag_icon}
                            </span>

                            {/* Language name */}
                            <span className={`text-sm font-medium ${isSelected ? 'text-[#F8C8D0]' : 'text-white/70'}`}>
                                {lang.name}
                            </span>

                            {/* Native name */}
                            <span className="text-xs text-white/40">
                                {lang.native_name}
                            </span>

                            {/* Selected indicator */}
                            {isSelected && (
                                <div className="absolute -top-1 -right-1 w-4 h-4 bg-[#E85D75] rounded-full 
                              flex items-center justify-center shadow-[0_0_10px_rgba(232,93,117,0.5)]">
                                    <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                    </svg>
                                </div>
                            )}
                        </button>
                    );
                })}
            </div>

            {selectedLanguage && (
                <p className="text-center text-[#F8C8D0]/60 text-sm mt-6">
                    Ready to prove it? 💅
                </p>
            )}
        </div>
    );
}
