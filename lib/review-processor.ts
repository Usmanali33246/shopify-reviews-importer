// =========================================
// Review Processing Logic
// =========================================
// Core business logic for importing and managing reviews

import { createServerClient } from './supabase';
import { NormalizedReview, RatingFilter, generateContentHash } from './providers/types';
import { logger } from './logger';
import type { Review, Import } from './db/types';

/**
 * Process and import reviews into database
 */
export async function processReviews(
    shopId: string,
    shopifyProductId: string,
    reviews: NormalizedReview[],
    ratingFilter: RatingFilter,
    importId: string
): Promise<{
    imported: number;
    skipped_low_rating: number;
    skipped_duplicate: number;
    failed: number;
}> {
    const supabase = createServerClient();
    let imported = 0;
    let skipped_low_rating = 0;
    let skipped_duplicate = 0;
    let failed = 0;

    // Apply rating filter
    const filteredReviews = applyFilter(reviews, ratingFilter);
    skipped_low_rating = reviews.length - filteredReviews.length;

    // Process each review
    for (const review of filteredReviews) {
        try {
            const contentHash = generateContentHash(review);

            // Check for duplicates
            const { data: existing } = await supabase
                .from('reviews')
                .select('id')
                .eq('shop_id', shopId)
                .or(`content_hash.eq.${contentHash},and(provider.eq.${review.provider},provider_review_id.eq.${review.provider_review_id})`)
                .limit(1);

            if (existing && existing.length > 0) {
                skipped_duplicate++;
                continue;
            }

            // Insert review
            const { error } = await supabase.from('reviews').insert({
                shop_id: shopId,
                shopify_product_id: shopifyProductId,
                provider: review.provider,
                provider_review_id: review.provider_review_id,
                source_url: review.source_url,
                rating: review.rating,
                title: review.title,
                body: review.body,
                author_name: review.author_name,
                author_avatar_url: review.author_avatar_url,
                review_date: review.review_date?.toISOString(),
                verified_purchase: review.verified_purchase,
                language: review.language,
                media_urls: review.media_urls,
                raw_payload: review.raw_payload,
                content_hash: contentHash,
                is_visible: true,
            });

            if (error) {
                logger.error('Failed to insert review', error);
                failed++;
            } else {
                imported++;
            }
        } catch (error) {
            logger.error('Error processing review', error);
            failed++;
        }
    }

    return { imported, skipped_low_rating, skipped_duplicate, failed };
}

/**
 * Apply rating filter to reviews
 */
function applyFilter(reviews: NormalizedReview[], filter: RatingFilter): NormalizedReview[] {
    switch (filter) {
        case 'only_5':
            return reviews.filter(r => r.rating === 5);
        case 'four_to_five':
            return reviews.filter(r => r.rating >= 4);
        case 'three_to_five':
            return reviews.filter(r => r.rating >= 3);
        default:
            return reviews;
    }
}

/**
 * Update product metafields with review stats
 */
export async function updateProductMetafields(
    shop: string,
    accessToken: string,
    productId: string,
    shopId: string
): Promise<void> {
    try {
        const supabase = createServerClient();
        // Get review stats
        const { data } = await supabase
            .rpc('get_product_review_stats', {
                p_shop_id: shopId,
                p_product_id: productId,
            });

        if (!data || data.length === 0) {
            return;
        }

        const stats = data[0];

        // Update Shopify product metafields via Admin API
        // This would use Shopify GraphQL API to set metafields
        // For now, we'll log it - implementing full Shopify API client is beyond scope
        logger.info('Product stats calculated', {
            productId,
            totalReviews: stats.total_reviews,
            averageRating: stats.average_rating,
        });

        // TODO: Implement Shopify GraphQL mutation to set metafields
        // metafield namespace: "reviews"
        // metafield key: "stats"
        // metafield value: JSON.stringify(stats)
    } catch (error) {
        logger.error('Failed to update product metafields', error);
    }
}

/**
 * Get paginated reviews for a product
 */
export async function getProductReviews(
    shopId: string,
    productId: string,
    page: number = 1,
    limit: number = 20,
    visibleOnly: boolean = true
) {
    const supabase = createServerClient();
    const offset = (page - 1) * limit;

    let query = supabase
        .from('reviews')
        .select('*', { count: 'exact' })
        .eq('shop_id', shopId)
        .eq('shopify_product_id', productId)
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

    if (visibleOnly) {
        query = query.eq('is_visible', true);
    }

    const { data: reviews, count, error } = await query;

    if (error) {
        throw error;
    }

    return {
        reviews: reviews || [],
        total: count || 0,
        page,
        limit,
        has_more: (count || 0) > offset + limit,
    };
}
