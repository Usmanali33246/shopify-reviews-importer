// =========================================
// Rate Limiter
// =========================================
// Prevents abuse by limiting requests per shop

import { createServerClient } from './supabase';

interface RateLimit {
    key: string;
    limit: number;
    window: number; // in seconds
}

const RATE_LIMITS = {
    import: {
        limit: parseInt(process.env.RATE_LIMIT_IMPORTS_PER_HOUR || '10'),
        window: 3600, // 1 hour
    },
    api: {
        limit: parseInt(process.env.RATE_LIMIT_API_PER_MINUTE || '100'),
        window: 60, // 1 minute
    },
};

/**
 * Check if a shop has exceeded rate limit
 * @param shopId - Shop UUID
 * @param limitType - Type of limit ('import' or 'api')
 * @returns true if allowed, false if rate limited
 */
export async function checkRateLimit(
    shopId: string,
    limitType: 'import' | 'api'
): Promise<{ allowed: boolean; remaining: number; resetAt: Date }> {
    const config = RATE_LIMITS[limitType];
    const key = `${limitType}:${shopId}`;
    const now = new Date();
    const windowStart = new Date(now.getTime() - config.window * 1000);

    try {
        const supabase = createServerClient();
        // Count recent requests
        const { data, error } = await supabase
            .from('rate_limit_log')
            .select('id', { count: 'exact' })
            .eq('key', key)
            .gte('created_at', windowStart.toISOString());

        if (error) {
            console.error('Rate limit check error:', error);
            // Fail open in case of error
            return {
                allowed: true,
                remaining: config.limit,
                resetAt: new Date(now.getTime() + config.window * 1000),
            };
        }

        const count = data?.length || 0;
        const allowed = count < config.limit;

        return {
            allowed,
            remaining: Math.max(0, config.limit - count),
            resetAt: new Date(now.getTime() + config.window * 1000),
        };
    } catch (error) {
        console.error('Rate limit exception:', error);
        // Fail open
        return {
            allowed: true,
            remaining: config.limit,
            resetAt: new Date(now.getTime() + config.window * 1000),
        };
    }
}

/**
 * Record a request for rate limiting
 */
export async function recordRequest(
    shopId: string,
    limitType: 'import' | 'api'
): Promise<void> {
    const key = `${limitType}:${shopId}`;

    try {
        const supabase = createServerClient();
        await supabase
            .from('rate_limit_log')
            .insert({
                key,
                shop_id: shopId,
                created_at: new Date().toISOString(),
            });
    } catch (error) {
        console.error('Failed to record request:', error);
    }
}

/**
 * Clean up old rate limit records
 * Should be run periodically (e.g., via cron)
 */
export async function cleanupRateLimitLogs(): Promise<void> {
    const cutoff = new Date();
    cutoff.setHours(cutoff.getHours() - 2); // Keep 2 hours of data

    try {
        const supabase = createServerClient();
        await supabase
            .from('rate_limit_log')
            .delete()
            .lt('created_at', cutoff.toISOString());
    } catch (error) {
        console.error('Failed to cleanup rate limit logs:', error);
    }
}
