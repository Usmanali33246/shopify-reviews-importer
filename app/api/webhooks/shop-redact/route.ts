// =========================================
// Shop Redact Webhook (MANDATORY - GDPR)
// =========================================
// Delete ALL shop data 48 hours after uninstall

import { NextRequest, NextResponse } from 'next/server';
import { validateWebhookRequest } from '@/lib/webhooks/verify';
import { deleteShopData } from '@/lib/compliance/data-deletion';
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
        const shopDomain = payload.shop_domain || shop;

        logger.webhookReceived('shop/redact', shopDomain);

        // Delete ALL shop data
        const success = await deleteShopData(shopDomain);

        const supabase = createServerClient();
        // Log the request
        await supabase.from('data_requests').insert({
            shop_domain: shopDomain,
            request_type: 'shop_redact',
            status: success ? 'completed' : 'failed',
            requested_at: new Date().toISOString(),
            completed_at: new Date().toISOString(),
        });

        logger.info('Shop redact completed', { shopDomain, success });

        return NextResponse.json({ success: true });
    } catch (error) {
        logger.error('Shop redact webhook error', error);
        return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
    }
}
