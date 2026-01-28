// =========================================
// Input Validation Schemas (Zod)
// =========================================
// Type-safe validation for all API inputs

import { z } from 'zod';

// Shop domain validation
export const shopDomainSchema = z
    .string()
    .regex(/^[a-z0-9-]+\.myshopify\.com$/, 'Invalid shop domain format');

// Rating filter validation
export const ratingFilterSchema = z.enum(['only_5', 'three_to_five', 'four_to_five']);

// Provider name validation
export const providerNameSchema = z.string().min(1).max(50);

// URL validation
export const urlSchema = z.string().url('Invalid URL format');

// Product ID validation
export const productIdSchema = z.string().min(1);

// =========================================
// API Request Schemas
// =========================================

/**
 * Import reviews request
 */
export const importRequestSchema = z.object({
    shop: shopDomainSchema,
    product_id: productIdSchema,
    source_url: urlSchema,
    rating_filter: ratingFilterSchema,
    provider: providerNameSchema.optional(),
});

export type ImportRequest = z.infer<typeof importRequestSchema>;

/**
 * Get reviews request (query params)
 */
export const getReviewsQuerySchema = z.object({
    shop: shopDomainSchema,
    product_id: productIdSchema,
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    visible_only: z
        .union([z.boolean(), z.literal('true'), z.literal('false')])
        .transform(val => val === true || val === 'true')
        .optional()
        .default(true),
});

export type GetReviewsQuery = z.infer<typeof getReviewsQuerySchema>;

/**
 * Update review request
 */
export const updateReviewSchema = z.object({
    is_visible: z.boolean().optional(),
});

export type UpdateReviewRequest = z.infer<typeof updateReviewSchema>;

/**
 * Webhook verification
 */
export const webhookHeadersSchema = z.object({
    'x-shopify-topic': z.string(),
    'x-shopify-hmac-sha256': z.string(),
    'x-shopify-shop-domain': z.string(),
    'x-shopify-api-version': z.string(),
});

/**
 * App uninstalled webhook payload
 */
export const appUninstalledWebhookSchema = z.object({
    id: z.number(),
    name: z.string(),
    email: z.string().email().optional(),
    domain: z.string(),
    province: z.string().optional(),
    country: z.string().optional(),
    address1: z.string().optional(),
    zip: z.string().optional(),
    city: z.string().optional(),
    source: z.string().nullable().optional(),
    phone: z.string().optional(),
    latitude: z.number().nullable().optional(),
    longitude: z.number().nullable().optional(),
    primary_locale: z.string().optional(),
    address2: z.string().nullable().optional(),
    created_at: z.string().optional(),
    updated_at: z.string().optional(),
    country_code: z.string().optional(),
    country_name: z.string().optional(),
    currency: z.string().optional(),
    customer_email: z.string().nullable().optional(),
    timezone: z.string().optional(),
    iana_timezone: z.string().optional(),
    shop_owner: z.string().optional(),
    money_format: z.string().optional(),
    money_with_currency_format: z.string().optional(),
    weight_unit: z.string().optional(),
    province_code: z.string().nullable().optional(),
    taxes_included: z.boolean().nullable().optional(),
    auto_configure_tax_inclusivity: z.boolean().nullable().optional(),
    tax_shipping: z.boolean().nullable().optional(),
    county_taxes: z.boolean().nullable().optional(),
    plan_display_name: z.string().optional(),
    plan_name: z.string().optional(),
    has_discounts: z.boolean().optional(),
    has_gift_cards: z.boolean().optional(),
    myshopify_domain: z.string().optional(),
    google_apps_domain: z.string().nullable().optional(),
    google_apps_login_enabled: z.boolean().nullable().optional(),
    money_in_emails_format: z.string().optional(),
    money_with_currency_in_emails_format: z.string().optional(),
    eligible_for_payments: z.boolean().optional(),
    requires_extra_payments_agreement: z.boolean().optional(),
    password_enabled: z.boolean().optional(),
    has_storefront: z.boolean().optional(),
    finances: z.boolean().optional(),
    primary_location_id: z.number().nullable().optional(),
    checkout_api_supported: z.boolean().optional(),
    multi_location_enabled: z.boolean().optional(),
    setup_required: z.boolean().optional(),
    pre_launch_enabled: z.boolean().optional(),
    enabled_presentment_currencies: z.array(z.string()).optional(),
    transactional_sms_disabled: z.boolean().optional(),
    marketing_sms_consent_enabled_at_checkout: z.boolean().optional(),
});

export type AppUninstalledWebhook = z.infer<typeof appUninstalledWebhookSchema>;

/**
 * Customer data request webhook payload
 */
export const customerDataRequestWebhookSchema = z.object({
    shop_id: z.number(),
    shop_domain: z.string(),
    orders_requested: z.array(z.number()),
    customer: z.object({
        id: z.number(),
        email: z.string().email(),
        phone: z.string().nullable().optional(),
    }),
    data_request: z.object({
        id: z.number(),
    }),
});

export type CustomerDataRequestWebhook = z.infer<typeof customerDataRequestWebhookSchema>;

/**
 * Customer redact webhook payload
 */
export const customerRedactWebhookSchema = z.object({
    shop_id: z.number(),
    shop_domain: z.string(),
    customer: z.object({
        id: z.number(),
        email: z.string().email(),
        phone: z.string().nullable().optional(),
    }),
    orders_to_redact: z.array(z.number()),
});

export type CustomerRedactWebhook = z.infer<typeof customerRedactWebhookSchema>;

/**
 * Shop redact webhook payload
 */
export const shopRedactWebhookSchema = z.object({
    shop_id: z.number(),
    shop_domain: z.string(),
});

export type ShopRedactWebhook = z.infer<typeof shopRedactWebhookSchema>;

/**
 * Helper to safely parse and validate request body
 */
export async function validateRequest<T>(
    request: Request,
    schema: z.ZodSchema<T>
): Promise<{ success: true; data: T } | { success: false; error: string }> {
    try {
        const body = await request.json();
        const result = schema.safeParse(body);

        if (!result.success) {
            return {
                success: false,
                error: result.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', '),
            };
        }

        return { success: true, data: result.data };
    } catch (error) {
        return { success: false, error: 'Invalid JSON body' };
    }
}

/**
 * Helper to validate query parameters
 */
export function validateQuery<T>(
    params: URLSearchParams | Record<string, any>,
    schema: z.ZodSchema<T>
): { success: true; data: T } | { success: false; error: string } {
    try {
        const data = params instanceof URLSearchParams
            ? Object.fromEntries(params.entries())
            : params;

        const result = schema.safeParse(data);

        if (!result.success) {
            return {
                success: false,
                error: result.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', '),
            };
        }

        return { success: true, data: result.data };
    } catch (error) {
        return { success: false, error: 'Invalid query parameters' };
    }
}
