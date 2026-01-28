// =========================================
// OAuth Callback Route
// =========================================
// Handles Shopify OAuth callback and creates shop record

import { NextRequest, NextResponse } from 'next/server';
import { shopify } from '@/lib/shopify/config';
import { supabase } from '@/lib/supabase';
import { logger } from '@/lib/logger';

export async function GET(request: NextRequest) {
    try {
        // Complete OAuth
        const callback = await shopify.auth.callback({
            rawRequest: request,
            rawResponse: NextResponse,
        });

        const { session } = callback;

        if (!session) {
            throw new Error('No session returned from OAuth');
        }

        // Create or update shop record
        const { error: shopError } = await supabase
            .from('shops')
            .upsert(
                {
                    shop_domain: session.shop,
                    access_token: session.accessToken,
                    access_scopes: session.scope || '',
                    installed_at: new Date().toISOString(),
                    uninstalled_at: null,
                    updated_at: new Date().toISOString(),
                },
                {
                    onConflict: 'shop_domain',
                }
            );

        if (shopError) {
            logger.error('Failed to create shop record', shopError);
            throw shopError;
        }

        logger.info('App installed successfully', { shop: session.shop });

        // Register webhooks
        await registerWebhooks(session.shop, session.accessToken!);

        // Redirect to app dashboard
        const redirectUrl = `https://${session.shop}/admin/apps/${process.env.SHOPIFY_API_KEY}`;

        return NextResponse.redirect(redirectUrl);
    } catch (error) {
        logger.error('OAuth callback error', error);
        return NextResponse.json(
            { error: 'Authentication failed' },
            { status: 500 }
        );
    }
}

async function registerWebhooks(shop: string, accessToken: string) {
    const webhooks = [
        {
            topic: 'APP_UNINSTALLED',
            path: '/api/webhooks/app-uninstalled',
        },
        {
            topic: 'CUSTOMERS_DATA_REQUEST',
            path: '/api/webhooks/customers-data-request',
        },
        {
            topic: 'CUSTOMERS_REDACT',
            path: '/api/webhooks/customers-redact',
        },
        {
            topic: 'SHOP_REDACT',
            path: '/api/webhooks/shop-redact',
        },
    ];

    for (const webhook of webhooks) {
        try {
            await shopify.webhooks.register({
                session: {
                    shop,
                    accessToken,
                } as any,
                topic: webhook.topic as any,
                path: webhook.path,
            });
            logger.info(`Registered webhook: ${webhook.topic}`, { shop });
        } catch (error) {
            logger.error(`Failed to register webhook: ${webhook.topic}`, error);
        }
    }
}
