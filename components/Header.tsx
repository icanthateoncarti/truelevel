'use client';

import { createClient } from '@/lib/supabase/client';
import { User } from '@supabase/supabase-js';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { LogOut } from 'lucide-react';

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
                <Link href="/" className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 
                      flex items-center justify-center">
                        <span className="text-sm font-bold text-white">T</span>
                    </div>
                    <span className="text-xl font-bold text-white">TrueLevel</span>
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
                                        className="w-8 h-8 rounded-full"
                                    />
                                ) : (
                                    <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center">
                                        <span className="text-emerald-400 text-sm font-medium">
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
                                className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-full text-white text-sm transition-colors"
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
