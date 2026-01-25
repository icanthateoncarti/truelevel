'use client';

import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';
import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';

// SeeMyLevel Logo Component - Per Brand Guidelines
function Logo() {
    return (
        <div className="flex items-center gap-4">
            {/* Ascending bars icon with gradient and progressive opacity */}
            <svg
                width={56}
                height={52}
                viewBox="0 0 56 52"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                <defs>
                    <linearGradient id="barGradientLogin" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#e85d75" />
                        <stop offset="100%" stopColor="#c94158" />
                    </linearGradient>
                </defs>
                <rect x="0" y="36" width="12" height="16" rx="3" ry="3" fill="url(#barGradientLogin)" opacity="0.4" />
                <rect x="16" y="24" width="12" height="28" rx="3" ry="3" fill="url(#barGradientLogin)" opacity="0.6" />
                <rect x="32" y="12" width="12" height="40" rx="3" ry="3" fill="url(#barGradientLogin)" opacity="0.8" />
                <rect x="48" y="0" width="12" height="52" rx="3" ry="3" fill="url(#barGradientLogin)" opacity="1" />
            </svg>
            {/* Brand text - Syne 800, NO italic */}
            <span
                className="text-2xl font-extrabold"
                style={{ fontFamily: 'Syne, sans-serif', letterSpacing: '-1px' }}
            >
                <span className="text-[#fafafa]">See</span>
                <span className="text-[#e85d75]">My</span>
                <span className="text-[#fafafa]">Level</span>
            </span>
        </div>
    );
}

export default function LoginPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleGoogleLogin = async () => {
        setIsLoading(true);
        setError(null);

        try {
            const supabase = createClient();
            const { error } = await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo: `${window.location.origin}/auth/callback`,
                },
            });

            if (error) {
                setError(error.message);
                setIsLoading(false);
            }
        } catch {
            setError('An unexpected error occurred');
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center px-6">
            {/* Back link */}
            <Link
                href="/"
                className="absolute top-6 left-6 flex items-center gap-2 text-white/60 hover:text-white transition-colors"
            >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
            </Link>

            {/* Login Card */}
            <div className="w-full max-w-md glass-card rounded-3xl p-8">
                {/* Logo */}
                <div className="flex items-center justify-center mb-8">
                    <Logo />
                </div>

                <h1 className="text-2xl font-bold text-white text-center mb-2">
                    Welcome back
                </h1>
                <p className="text-white/50 text-center mb-8">
                    Sign in to see your language levels
                </p>

                {/* Error message */}
                {error && (
                    <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20">
                        <p className="text-red-400 text-sm text-center">{error}</p>
                    </div>
                )}

                {/* Google Sign In Button */}
                <button
                    onClick={handleGoogleLogin}
                    disabled={isLoading}
                    className="w-full flex items-center justify-center gap-3 px-6 py-4 
                     bg-white hover:bg-white/90 disabled:bg-white/50
                     rounded-xl font-semibold text-gray-800
                     transition-all duration-200
                     shadow-[0_0_20px_rgba(255,255,255,0.1)]
                     hover:shadow-[0_0_30px_rgba(255,255,255,0.15)]
                     disabled:cursor-not-allowed"
                >
                    {isLoading ? (
                        <div className="w-5 h-5 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                    ) : (
                        <>
                            {/* Google Icon */}
                            <svg className="w-5 h-5" viewBox="0 0 24 24">
                                <path
                                    fill="#4285F4"
                                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                />
                                <path
                                    fill="#34A853"
                                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                />
                                <path
                                    fill="#FBBC05"
                                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                                />
                                <path
                                    fill="#EA4335"
                                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                                />
                            </svg>
                            <span>Continue with Google</span>
                        </>
                    )}
                </button>

                {/* Terms */}
                <p className="mt-6 text-xs text-white/40 text-center">
                    By signing in, you agree to our Terms of Service and Privacy Policy
                </p>
            </div>
        </div>
    );
}
