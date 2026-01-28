// =========================================
// App Uninstalled Webhook (MANDATORY)
// =========================================
// Marks shop as uninstalled for cleanup

import { NextRequest, NextResponse } from 'next/server';
import { validateWebhookRequest } from '@/lib/webhooks/verify';
import { createServerClient } from '@/lib/supabase';
import { logger } from '@/lib/logger';

export async function POST(request: NextRequest) {
    const { valid, body, shop } = await validateWebhookRequest(request);

    if (!valid) {
        logger.warn('Invalid webhook HMAC', { shop });
        return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }

    try {
        const payload = JSON.parse(body);
        const shopDomain = payload.domain || payload.myshopify_domain || shop;

        logger.webhookReceived('app/uninstalled', shopDomain);

        const supabase = createServerClient();
        // Mark shop as uninstalled
        const { error } = await supabase
            .from('shops')
            .update({
                uninstalled_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
            })
            .eq('shop_domain', shopDomain);

        if (error) {
            logger.error('Failed to mark shop as uninstalled', error);
            throw error;
        }

        logger.info('Shop marked as uninstalled', { shop: shopDomain });

        // Note: Actual data deletion happens after 48 hours via shop/redact webhook
        // or can be triggered manually

        return NextResponse.json({ success: true });
    } catch (error) {
        logger.error('App uninstalled webhook error', error);
        return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
    }
}
