// =========================================
// Customers Data Request Webhook (MANDATORY - GDPR)
// =========================================
// Export customer data when requested

import { NextRequest, NextResponse } from 'next/server';
import { validateWebhookRequest } from '@/lib/webhooks/verify';
import { exportCustomerData } from '@/lib/compliance/data-export';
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

        logger.webhookReceived('customers/data_request', shopDomain);

        // Export customer data
        const exportData = await exportCustomerData(customerId, shopDomain);

        const supabase = createServerClient();
        // Log the request
        await supabase.from('data_requests').insert({
            shop_domain: shopDomain,
            request_type: 'data_request',
            shopify_customer_id: customerId,
            status: 'completed',
            export_data: exportData,
            requested_at: new Date().toISOString(),
            completed_at: new Date().toISOString(),
        });

        logger.info('Customer data request processed', { customerId, shopDomain });

        // Return 200 OK - Shopify doesn't wait for the data
        // You would typically send the data to the customer separately
        return NextResponse.json({ success: true });
    } catch (error) {
        logger.error('Customer data request webhook error', error);
        return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
    }
}
