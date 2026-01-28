// =========================================
// Customers Redact Webhook (MANDATORY - GDPR)
// =========================================
// Delete customer data when requested

import { NextRequest, NextResponse } from 'next/server';
import { validateWebhookRequest } from '@/lib/webhooks/verify';
import { deleteCustomerData } from '@/lib/compliance/data-deletion';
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
        const customerId = payload.customer?.id?.toString();
        const shopDomain = payload.shop_domain || shop;

        logger.webhookReceived('customers/redact', shopDomain);

        // Delete customer data
        const success = await deleteCustomerData(customerId, shopDomain);

        const supabase = createServerClient();
        // Log the request
        await supabase.from('data_requests').insert({
            shop_domain: shopDomain,
            request_type: 'customer_redact',
            shopify_customer_id: customerId,
            status: success ? 'completed' : 'failed',
            requested_at: new Date().toISOString(),
            completed_at: new Date().toISOString(),
        });

        logger.info('Customer redact processed', { customerId, shopDomain, success });

        return NextResponse.json({ success: true });
    } catch (error) {
        logger.error('Customer redact webhook error', error);
        return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
    }
}
