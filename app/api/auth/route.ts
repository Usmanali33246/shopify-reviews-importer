// =========================================
// OAuth Initiation Route
// =========================================

import { NextRequest, NextResponse } from 'next/server';
import { shopify } from '@/lib/shopify/config';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
    const shop = request.nextUrl.searchParams.get('shop');

    if (!shop) {
        return NextResponse.json(
            { error: 'Missing shop parameter' },
            { status: 400 }
        );
    }

    try {
        // Begin OAuth process
        await shopify.auth.begin({
            shop: shopify.utils.sanitizeShop(shop, true)!,
            callbackPath: '/api/auth/callback',
            isOnline: false, // Offline access for webhooks
            rawRequest: request,
            rawResponse: NextResponse,
        });
    } catch (error) {
        console.error('OAuth initiation error:', error);
        return NextResponse.json(
            { error: 'Failed to initiate OAuth' },
            { status: 500 }
        );
    }
}
