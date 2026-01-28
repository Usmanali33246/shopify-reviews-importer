// =======================================
// Session Token Verification (App Store Required)
// =========================================
// Uses JWT session tokens for embedded app authentication

import { shopify } from './config';
import { Session } from '@shopify/shopify-api';

/**
 * Verify session token from App Bridge
 * App Store Requirement: Use session tokens instead of cookies
 */
export async function verifySessionToken(
    authHeader: string | null
): Promise<{ valid: boolean; shop?: string; session?: Session }> {
    if (!authHeader) {
        return { valid: false };
    }

    try {
        // Extract Bearer token
        const token = authHeader.replace('Bearer ', '');

        if (!token) {
            return { valid: false };
        }

        // Decode and verify JWT
        const payload = await shopify.session.decodeSessionToken(token);

        if (!payload) {
            return { valid: false };
        }

        const shop = payload.dest.replace('https://', '');

        // Load session from storage
        const sessionId = shopify.session.getOfflineId(shop);
        const session = await shopify.config.sessionStorage.loadSession(sessionId);

        if (!session) {
            return { valid: false, shop };
        }

        return { valid: true, shop, session };
    } catch (error) {
        console.error('Session token verification failed:', error);
        return { valid: false };
    }
}

/**
 * Get session from request headers
 */
export async function getSessionFromRequest(
    request: Request
): Promise<Session | null> {
    const authHeader = request.headers.get('authorization');
    const result = await verifySessionToken(authHeader);

    return result.session || null;
}

/**
 * Verify request is from authenticated shop
 */
export async function verifyAuthenticatedRequest(
    request: Request
): Promise<{ authenticated: boolean; shop?: string; session?: Session }> {
    const authHeader = request.headers.get('authorization');
    const result = await verifySessionToken(authHeader);

    return {
        authenticated: result.valid,
        shop: result.shop,
        session: result.session,
    };
}
