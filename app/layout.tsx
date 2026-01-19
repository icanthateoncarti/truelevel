import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/react";
import "./globals.css";

export const metadata: Metadata = {
    title: "TrueLevel - Know Your True Language Level",
    description: "Get an honest, AI-powered assessment of your language proficiency. No vanity metrics, just your real CEFR level (A1-C2).",
    keywords: ["language learning", "CEFR", "language test", "proficiency test", "AI assessment"],
    authors: [{ name: "TrueLevel" }],
    openGraph: {
        title: "TrueLevel - Know Your True Language Level",
        description: "Get an honest, AI-powered assessment of your language proficiency.",
        type: "website",
        locale: "en_US",
    },
    twitter: {
        card: "summary_large_image",
        title: "TrueLevel - Know Your True Language Level",
        description: "Get an honest, AI-powered assessment of your language proficiency.",
    },
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body className="min-h-screen bg-[#0a0a0f]">
                {/* Background gradient */}
                <div className="fixed inset-0 -z-10">
                    <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 via-transparent to-blue-500/10" />
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-emerald-500/5 rounded-full blur-3xl" />
                </div>

                {/* Main content */}
                <main className="relative">
                    {children}
                </main>

                {/* Analytics */}
                <Analytics />
            </body>
        </html>
    );
}
