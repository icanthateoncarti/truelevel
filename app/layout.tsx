import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/react";
import "./globals.css";

export const metadata: Metadata = {
    title: "SeeMyLevel - Prove Your Language Level",
    description: "Show your real language level with AI-powered CEFR assessments. No sugarcoating, just proof. Made for polyglots who know their worth.",
    keywords: ["language level", "CEFR test", "polyglot", "language assessment", "prove fluency", "language proof"],
    authors: [{ name: "SeeMyLevel" }],
    openGraph: {
        title: "SeeMyLevel - Prove Your Language Level",
        description: "Show your real language level. No sugarcoating, just proof.",
        type: "website",
        locale: "en_US",
    },
    twitter: {
        card: "summary_large_image",
        title: "SeeMyLevel - Prove Your Language Level",
        description: "Show your real language level. No sugarcoating, just proof.",
    },
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <head>
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Syne:wght@800&display=swap" rel="stylesheet" />
            </head>
            <body className="min-h-screen bg-[#0F0A0C]">
                {/* Background gradient - Rose theme */}
                <div className="fixed inset-0 -z-10">
                    <div className="absolute inset-0 bg-gradient-to-br from-[#E85D75]/8 via-transparent to-[#2D1F24]/20" />
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-[#E85D75]/5 rounded-full blur-3xl" />
                    <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-[#F8C8D0]/3 rounded-full blur-3xl" />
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
