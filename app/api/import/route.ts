// =========================================
// Import Reviews API Route
// =========================================
// Main endpoint for importing reviews

import { NextRequest, NextResponse } from 'next/server';
import { verifyAuthenticatedRequest } from '@/lib/shopify/session-tokens';
import { createServerClient } from '@/lib/supabase';
import { shopify } from '@/lib/shopify/config';
import { validateRequest, importRequestSchema } from '@/lib/validation';
import { selectProvider, getProviderByName } from '@/lib/providers/registry';
import { processReviews, updateProductMetafields } from '@/lib/review-processor';
import { checkRateLimit, recordRequest } from '@/lib/rate-limiter';
import { logger } from '@/lib/logger';
import { z } from 'zod';

// Input validation schema
const importSchema = z.object({
    shop: z.string(),
    productId: z.string(),
    sourceUrl: z.string().url(),
    ratingFilter: z.enum(['only_5', 'three_to_five', 'four_to_five']),
    provider: z.string().optional(),
});

export async function POST(request: NextRequest) { // Keep NextRequest for now, as the user's snippet only shows the start
    const startTime = Date.now();

    try {
        const supabase = createServerClient(); // Instantiate supabase locally

        // 1. Verify session token
        const { authenticated, shop, session } = await verifyAuthenticatedRequest(request);

        if (!authenticated || !shop || !session) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        // 2. Get shop from database
        const { data: shopData, error: shopError } = await supabase
            .from('shops')
            .select('id')
            .eq('shop_domain', shop)
            .single();

        if (shopError || !shopData) {
            return NextResponse.json(
                { error: 'Shop not found' },
                { status: 404 }
            );
        }

        const shopId = shopData.id;

        // 3. Check rate limit
        const rateLimit = await checkRateLimit(shopId, 'import');
        if (!rateLimit.allowed) {
            logger.rateLimitExceeded(shopId, 'import');
            return NextResponse.json(
                {
                    error: 'Rate limit exceeded',
                    remaining: rateLimit.remaining,
                    resetAt: rateLimit.resetAt,
                },
                { status: 429 }
            );
        }

        // 4. Validate request
        const validation = await validateRequest(request.clone(), importRequestSchema);
        if (!validation.success) {
            return NextResponse.json(
                { error: validation.error },
                { status: 400 }
            );
        }

        const { product_id, source_url, rating_filter, provider: providerName } = validation.data;

        logger.apiRequest('POST', '/api/import', {
            shop,
            product_id,
            provider: providerName,
        });

        // 5. Select provider
        const provider = providerName
            ? getProviderByName(providerName)
            : selectProvider(source_url);

        if (!provider) {
            return NextResponse.json(
                { error: 'No provider found for this URL' },
                { status: 400 }
            );
        }

        // 6. Create import record
        const { data: importRecord, error: importError } = await supabase
            .from('imports')
            .insert({
                shop_id: shopId,
                shopify_product_id: product_id,
                provider: provider.name,
                source_url,
                rating_filter,
                status: 'running',
                started_at: new Date().toISOString(),
            })
            .select()
            .single();

        if (importError || !importRecord) {
            logger.error('Failed to create import record', importError);
            return NextResponse.json(
                { error: 'Failed to start import' },
                { status: 500 }
            );
        }

        // Record rate limit
        await recordRequest(shopId, 'import');

        // 7. Fetch reviews from provider
        logger.importStarted(shopId, product_id, provider.name);

        let reviews;
        try {
            reviews = await provider.fetchReviews(source_url);
        } catch (providerError) {
            logger.error('Provider fetch failed', providerError);

            await supabase
                .from('imports')
                .update({
                    status: 'failed',
                    error_message: 'Failed to fetch reviews from provider',
                    finished_at: new Date().toISOString(),
                })
                .eq('id', importRecord.id);

            return NextResponse.json(
                { error: 'Failed to fetch reviews from source' },
                { status: 500 }
            );
        }

        // 8. Process reviews
        const results = await processReviews(
            shopId,
            product_id,
            reviews,
            rating_filter,
            importRecord.id
        );

        // 9. Update import record
        await supabase
            .from('imports')
            .update({
                status: 'completed',
                progress_percent: 100,
                total_found: reviews.length,
                imported_count: results.imported,
                skipped_low_rating: results.skipped_low_rating,
                skipped_duplicate: results.skipped_duplicate,
                failed_count: results.failed,
                finished_at: new Date().toISOString(),
            })
            .eq('id', importRecord.id);

        // 10. Update product metafields
        if (results.imported > 0) {
            await updateProductMetafields(shop, session.accessToken!, product_id, shopId);
        }

        const duration = Date.now() - startTime;

        logger.importCompleted(shopId, product_id, {
            total: reviews.length,
            imported: results.imported,
            skipped: results.skipped_low_rating + results.skipped_duplicate,
            failed: results.failed,
        });

        logger.apiResponse('POST', '/api/import', 200, duration);

        // 11. Return summary
        return NextResponse.json({
            import_id: importRecord.id,
            total_found: reviews.length,
            imported: results.imported,
            skipped_low_rating: results.skipped_low_rating,
            skipped_duplicate: results.skipped_duplicate,
            failed: results.failed,
            status: 'completed',
        });
    } catch (error) {
        logger.error('Import API error', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
