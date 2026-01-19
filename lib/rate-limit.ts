// =============================================
// Simple In-Memory Rate Limiter
// =============================================

interface RateLimitEntry {
    count: number;
    resetTime: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();

// Clean up old entries every 5 minutes
setInterval(() => {
    const now = Date.now();
    const keys = Array.from(rateLimitStore.keys());
    for (const key of keys) {
        const entry = rateLimitStore.get(key);
        if (entry && now > entry.resetTime) {
            rateLimitStore.delete(key);
        }
    }
}, 5 * 60 * 1000);

export interface RateLimitConfig {
    windowMs: number;      // Time window in milliseconds
    maxRequests: number;   // Max requests per window
}

export interface RateLimitResult {
    allowed: boolean;
    remaining: number;
    resetIn: number;       // Seconds until reset
}

/**
 * Check if a request should be rate limited
 * @param identifier - Unique identifier (IP address, user ID, etc.)
 * @param config - Rate limit configuration
 * @returns Whether the request is allowed and remaining quota
 */
export function checkRateLimit(
    identifier: string,
    config: RateLimitConfig
): RateLimitResult {
    const now = Date.now();
    const entry = rateLimitStore.get(identifier);

    // No existing entry or expired - create new
    if (!entry || now > entry.resetTime) {
        rateLimitStore.set(identifier, {
            count: 1,
            resetTime: now + config.windowMs,
        });
        return {
            allowed: true,
            remaining: config.maxRequests - 1,
            resetIn: Math.ceil(config.windowMs / 1000),
        };
    }

    // Check if under limit
    if (entry.count < config.maxRequests) {
        entry.count++;
        return {
            allowed: true,
            remaining: config.maxRequests - entry.count,
            resetIn: Math.ceil((entry.resetTime - now) / 1000),
        };
    }

    // Over limit
    return {
        allowed: false,
        remaining: 0,
        resetIn: Math.ceil((entry.resetTime - now) / 1000),
    };
}

// =============================================
// Pre-configured Rate Limiters
// =============================================

// Assessment API: 10 requests per minute per IP
export const ASSESSMENT_RATE_LIMIT: RateLimitConfig = {
    windowMs: 60 * 1000,  // 1 minute
    maxRequests: 10,
};

// Auth API: 5 requests per minute per IP
export const AUTH_RATE_LIMIT: RateLimitConfig = {
    windowMs: 60 * 1000,
    maxRequests: 5,
};
