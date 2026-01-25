'use client';

import { createClient } from '@/lib/supabase/client';
import { User } from '@supabase/supabase-js';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { LogOut, Menu, X, Trophy, User as UserIcon, Home, Globe } from 'lucide-react';

// SeeMyLevel Logo Component - Per Brand Guidelines
function Logo({ size = 'default' }: { size?: 'default' | 'large' }) {
    const isLarge = size === 'large';
    const iconScale = isLarge ? 1.5 : 1;
    const textSize = isLarge ? 'text-2xl' : 'text-xl';

    return (
        <div className="flex items-center gap-4">
            {/* Ascending bars icon with gradient and progressive opacity */}
            <svg
                width={56 * iconScale}
                height={52 * iconScale}
                viewBox="0 0 56 52"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                <defs>
                    <linearGradient id="barGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#e85d75" />
                        <stop offset="100%" stopColor="#c94158" />
                    </linearGradient>
                </defs>
                {/* Bar 1: height 16px, opacity 0.4 */}
                <rect x="0" y="36" width="12" height="16" rx="3" ry="3" fill="url(#barGradient)" opacity="0.4" />
                {/* Bar 2: height 28px, opacity 0.6 */}
                <rect x="16" y="24" width="12" height="28" rx="3" ry="3" fill="url(#barGradient)" opacity="0.6" />
                {/* Bar 3: height 40px, opacity 0.8 */}
                <rect x="32" y="12" width="12" height="40" rx="3" ry="3" fill="url(#barGradient)" opacity="0.8" />
                {/* Bar 4: height 52px, opacity 1.0 */}
                <rect x="48" y="0" width="12" height="52" rx="3" ry="3" fill="url(#barGradient)" opacity="1" />
            </svg>
            {/* Brand text - Syne 800, NO italic, letter-spacing -1px */}
            <span
                className={`${textSize} font-extrabold tracking-tight`}
                style={{ fontFamily: 'Syne, sans-serif', letterSpacing: '-1px' }}
            >
                <span className="text-[#fafafa]">See</span>
                <span className="text-[#e85d75]">My</span>
                <span className="text-[#fafafa]">Level</span>
            </span>
        </div>
    );
}

// Navigation links
const NAV_LINKS = [
    { href: '/', label: 'Accueil', icon: Home },
    { href: '/leaderboard', label: 'Classement', icon: Trophy },
];

export default function Header() {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isMenuOpen, setIsMenuOpen] = useState(false);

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
        <header className="py-6 px-8 relative">
            <nav className="max-w-6xl mx-auto flex items-center justify-between">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-2 hover:opacity-90 transition-opacity">
                    <Logo />
                </Link>

                {/* Desktop Navigation */}
                <div className="hidden md:flex items-center gap-6">
                    {/* Nav Links */}
                    {NAV_LINKS.map(link => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className="flex items-center gap-2 text-white/60 hover:text-white transition-colors text-sm"
                        >
                            <link.icon className="w-4 h-4" />
                            {link.label}
                        </Link>
                    ))}

                    <div className="w-px h-6 bg-white/10" />

                    {isLoading ? (
                        <div className="w-24 h-8 bg-white/10 rounded-full animate-pulse" />
                    ) : user ? (
                        <>
                            <Link
                                href="/profile"
                                className="flex items-center gap-2 text-white/60 hover:text-white transition-colors"
                            >
                                {user.user_metadata?.avatar_url ? (
                                    <img
                                        src={user.user_metadata.avatar_url}
                                        alt="Avatar"
                                        className="w-8 h-8 rounded-full ring-2 ring-[#e85d75]/30"
                                    />
                                ) : (
                                    <div className="w-8 h-8 rounded-full bg-[#e85d75]/20 flex items-center justify-center ring-2 ring-[#e85d75]/30">
                                        <span className="text-[#e85d75] text-sm font-medium">
                                            {user.email?.charAt(0).toUpperCase()}
                                        </span>
                                    </div>
                                )}
                                <span className="text-sm">
                                    {user.user_metadata?.full_name || user.email?.split('@')[0]}
                                </span>
                            </Link>
                            <button
                                onClick={handleSignOut}
                                className="flex items-center gap-2 px-4 py-2 text-white/60 hover:text-white 
                                 hover:bg-white/10 rounded-full transition-all text-sm"
                            >
                                <LogOut className="w-4 h-4" />
                                Déconnexion
                            </button>
                        </>
                    ) : (
                        <>
                            <Link
                                href="/profile"
                                className="flex items-center gap-2 text-white/60 hover:text-white transition-colors text-sm"
                            >
                                <UserIcon className="w-4 h-4" />
                                Mon Profil
                            </Link>
                            <Link
                                href="/login"
                                className="px-4 py-2 bg-[#e85d75]/20 hover:bg-[#e85d75]/30 border border-[#e85d75]/30 
                                 rounded-full text-[#fafafa] text-sm transition-all hover:shadow-[0_0_20px_rgba(232,93,117,0.2)]"
                            >
                                Connexion
                            </Link>
                        </>
                    )}
                </div>

                {/* Mobile Menu Button */}
                <button
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    className="md:hidden p-2 text-white/60 hover:text-white transition-colors"
                >
                    {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
            </nav>

            {/* Mobile Menu */}
            {isMenuOpen && (
                <div className="md:hidden absolute top-full left-0 right-0 bg-[#0a0a0a]/95 backdrop-blur-lg border-b border-[#e85d75]/10 z-50">
                    <div className="max-w-6xl mx-auto px-6 py-4 space-y-2">
                        {NAV_LINKS.map(link => (
                            <Link
                                key={link.href}
                                href={link.href}
                                onClick={() => setIsMenuOpen(false)}
                                className="flex items-center gap-3 px-4 py-3 rounded-xl text-white/60 hover:text-white hover:bg-white/5 transition-colors"
                            >
                                <link.icon className="w-5 h-5" />
                                {link.label}
                            </Link>
                        ))}

                        <div className="h-px bg-white/10 my-2" />

                        <Link
                            href="/profile"
                            onClick={() => setIsMenuOpen(false)}
                            className="flex items-center gap-3 px-4 py-3 rounded-xl text-white/60 hover:text-white hover:bg-white/5 transition-colors"
                        >
                            <UserIcon className="w-5 h-5" />
                            Mon Profil
                        </Link>

                        {user ? (
                            <button
                                onClick={() => {
                                    handleSignOut();
                                    setIsMenuOpen(false);
                                }}
                                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-white/60 hover:text-white hover:bg-white/5 transition-colors"
                            >
                                <LogOut className="w-5 h-5" />
                                Déconnexion
                            </button>
                        ) : (
                            <Link
                                href="/login"
                                onClick={() => setIsMenuOpen(false)}
                                className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#e85d75] hover:bg-[#d64a62] text-white font-medium transition-colors"
                            >
                                Connexion
                            </Link>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
}

// Export Logo for use in other components
export { Logo };
