// =========================================
// Webhook HMAC Verification
// =========================================
// Security: Verify webhooks are from Shopify

import { createHmac } from 'crypto';

export function verifyWebhookHmac(
    body: string,
    hmacHeader: string | null
): boolean {
    if (!hmacHeader) {
        return false;
    }

    const secret = process.env.SHOPIFY_API_SECRET!;

    const hash = createHmac('sha256', secret)
        .update(body, 'utf8')
        .digest('base64');

    return hash === hmacHeader;
}

export async function validateWebhookRequest(
    request: Request
): Promise<{ valid: boolean; body: string; topic: string; shop: string }> {
    const hmac = request.headers.get('x-shopify-hmac-sha256');
    const topic = request.headers.get('x-shopify-topic') || '';
    const shop = request.headers.get('x-shopify-shop-domain') || '';

    const body = await request.text();

    const valid = verifyWebhookHmac(body, hmac);

    return { valid, body, topic, shop };
}
