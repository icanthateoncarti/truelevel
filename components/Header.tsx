'use client';

import { createClient } from '@/lib/supabase/client';
import { User } from '@supabase/supabase-js';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { LogOut } from 'lucide-react';

// SeeMyLevel Logo Component
function Logo() {
    return (
        <div className="flex items-center gap-3">
            {/* Ascending bars icon */}
            <svg width="32" height="28" viewBox="0 0 32 28" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="0" y="18" width="6" height="10" rx="2" fill="#F8C8D0" />
                <rect x="9" y="12" width="6" height="16" rx="2" fill="#E85D75" opacity="0.7" />
                <rect x="18" y="6" width="6" height="22" rx="2" fill="#E85D75" opacity="0.85" />
                <rect x="27" y="0" width="6" height="28" rx="2" fill="#E85D75" />
            </svg>
            {/* Brand text */}
            <span className="text-xl font-bold tracking-tight">
                <span className="text-white">See</span>
                <span className="text-[#E85D75] italic">My</span>
                <span className="text-white">Level</span>
            </span>
        </div>
    );
}

export default function Header() {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const supabase = createClient();

        // Get initial session
        supabase.auth.getUser().then(({ data: { user } }) => {
            setUser(user);
            setIsLoading(false);
        });

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            (_event, session) => {
                setUser(session?.user ?? null);
            }
        );

        return () => subscription.unsubscribe();
    }, []);

    const handleSignOut = async () => {
        const supabase = createClient();
        await supabase.auth.signOut();
        window.location.href = '/';
    };

    return (
        <header className="py-6 px-8">
            <nav className="max-w-6xl mx-auto flex items-center justify-between">
                <Link href="/" className="flex items-center gap-2 hover:opacity-90 transition-opacity">
                    <Logo />
                </Link>

                <div className="flex items-center gap-4">
                    {isLoading ? (
                        // Loading skeleton
                        <div className="w-24 h-8 bg-white/10 rounded-full animate-pulse" />
                    ) : user ? (
                        // Logged in state
                        <>
                            <Link
                                href="/profile"
                                className="flex items-center gap-2 text-white/60 hover:text-white transition-colors"
                            >
                                {user.user_metadata?.avatar_url ? (
                                    <img
                                        src={user.user_metadata.avatar_url}
                                        alt="Avatar"
                                        className="w-8 h-8 rounded-full ring-2 ring-[#E85D75]/30"
                                    />
                                ) : (
                                    <div className="w-8 h-8 rounded-full bg-[#E85D75]/20 flex items-center justify-center ring-2 ring-[#E85D75]/30">
                                        <span className="text-[#E85D75] text-sm font-medium">
                                            {user.email?.charAt(0).toUpperCase()}
                                        </span>
                                    </div>
                                )}
                                <span className="text-sm hidden sm:inline">
                                    {user.user_metadata?.full_name || user.email?.split('@')[0]}
                                </span>
                            </Link>
                            <button
                                onClick={handleSignOut}
                                className="flex items-center gap-2 px-4 py-2 text-white/60 hover:text-white 
                                 hover:bg-white/10 rounded-full transition-all text-sm"
                            >
                                <LogOut className="w-4 h-4" />
                                <span className="hidden sm:inline">Sign Out</span>
                            </button>
                        </>
                    ) : (
                        // Logged out state
                        <>
                            <Link
                                href="/profile"
                                className="text-white/60 hover:text-white transition-colors text-sm"
                            >
                                My Profile
                            </Link>
                            <Link
                                href="/login"
                                className="text-white/60 hover:text-white transition-colors text-sm"
                            >
                                Sign In
                            </Link>
                            <Link
                                href="/login"
                                className="px-4 py-2 bg-[#E85D75]/20 hover:bg-[#E85D75]/30 border border-[#E85D75]/30 
                                 rounded-full text-[#F8C8D0] text-sm transition-all hover:shadow-[0_0_20px_rgba(232,93,117,0.2)]"
                            >
                                Get Started
                            </Link>
                        </>
                    )}
                </div>
            </nav>
        </header>
    );
}
