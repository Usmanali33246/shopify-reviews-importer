
// =========================================
// OAuth Callback Route
// =========================================
// Handles Shopify OAuth callback and creates shop record

import { NextResponse } from 'next/server';
import { shopify } from '@/lib/shopify/config';
import { createServerClient } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const shop = searchParams.get('shop');

    if (!shop) {
        return new NextResponse('Missing shop parameter', { status: 400 });
    }

    try {
        console.log(`[Auth Callback] Starting for shop: ${shop}`);
        const callbackResponse = await shopify.auth.callback({
            rawRequest: request,
            rawResponse: new NextResponse(),
        });

        const { session } = callbackResponse;
        console.log(`[Auth Callback] Session created for ${shop}`);

        // Register webhooks
        const webhooks = [
            { topic: 'APP_UNINSTALLED', callbackUrl: '/api/webhooks/app-uninstalled' },
            { topic: 'CUSTOMERS_DATA_REQUEST', callbackUrl: '/api/webhooks/customers-data-request' },
            { topic: 'CUSTOMERS_REDACT', callbackUrl: '/api/webhooks/customers-redact' },
            { topic: 'SHOP_REDACT', callbackUrl: '/api/webhooks/shop-redact' },
        ];

        console.log(`[Auth Callback] Registering webhooks...`);
        for (const webhook of webhooks) {
            try {
                const response = await shopify.webhooks.register({
                    session,
                    topic: webhook.topic as any,
                    path: webhook.callbackUrl,
                } as any);

                // Logging webhook registration result
                const topicResult = response[webhook.topic];
                if (topicResult && !topicResult[0].success) {
                    console.warn(`[Auth Callback] Failed to register ${webhook.topic}:`, topicResult[0].result);
                }
            } catch (error) {
                console.error(`[Auth Callback] Failed to register webhook ${webhook.topic}:`, error);
            }
        }

        // Store shop data in Supabase
        const supabase = createServerClient();
        console.log(`[Auth Callback] Storing shop data...`);

        const { error } = await supabase.from('shops').upsert({
            shop_domain: session.shop,
            access_token: session.accessToken,
            access_scopes: session.scope,
            installed_at: new Date().toISOString(),
            is_active: true,
            updated_at: new Date().toISOString(),
        }, { onConflict: 'shop_domain' });

        if (error) {
            console.error('[Auth Callback] Failed to store shop:', error);
        } else {
            console.log('[Auth Callback] Shop stored successfully');
        }

        // Redirect to app home
        const host = searchParams.get('host');
        // Sanitize host to prevent open redirect/XSS
        const sanitizedHost = host ? encodeURIComponent(host) : '';
        const redirectUrl = `${process.env.SHOPIFY_APP_URL}/?shop=${shop}&host=${sanitizedHost}`;

        console.log(`[Auth Callback] Redirecting to: ${redirectUrl}`);
        return NextResponse.redirect(redirectUrl);

    } catch (error) {
        console.error('[Auth Callback] Error:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}
