/** @type {import('next').NextConfig} */
const nextConfig = {
    // Strict mode for catching React bugs
    reactStrictMode: true,

    // Image optimization for external sources
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: '**.supabase.co',
            },
        ],
    },

    // Experimental features
    experimental: {
        // Enable server actions
        serverActions: {
            allowedOrigins: ['localhost:3000'],
        },
    },
};

module.exports = nextConfig;
