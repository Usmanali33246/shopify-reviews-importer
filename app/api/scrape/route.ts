import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';
import { findProviderForUrl, filterReviewsByRating, demoProvider } from '@/lib/providers';
import crypto from 'crypto';

export const dynamic = 'force-dynamic';

// Helper to generate content hash
function generateContentHash(content: string): string {
    return crypto.createHash('md5').update(content).digest('hex');
}

// POST /api/scrape - Scrape reviews from external source and save to database
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { shopDomain, productId, sourceUrl, ratingFilter } = body;

        if (!shopDomain || !productId || !sourceUrl) {
            return NextResponse.json(
                { error: 'Missing required fields: shopDomain, productId, sourceUrl' },
                { status: 400 }
            );
        }

        // Find provider for URL
        let provider = findProviderForUrl(sourceUrl);

        // Default to demo provider if no specific provider found
        if (!provider) {
            console.log('No specific provider found, using demo provider');
            provider = demoProvider;
        }

        // Scrape reviews
        console.log(`Scraping reviews from ${sourceUrl} using ${provider.name} provider`);

        let reviews = await provider.scrapeReviews(sourceUrl, {
            minRating: ratingFilter === 'only_5' ? 5 : ratingFilter === 'four_to_five' ? 4 : 3,
            maxReviews: 20,
        });

        // Filter by rating
        reviews = filterReviewsByRating(reviews, ratingFilter || 'four_to_five');

        if (reviews.length === 0) {
            return NextResponse.json({
                success: true,
                message: 'No reviews found matching criteria',
                imported: 0,
                skipped: 0,
                total: 0,
            });
        }

        // Save to database
        const supabase = createServerClient();

        // 1. Get or create shop
        let { data: shop } = await supabase
            .from('shops')
            .select('id')
            .eq('shop_domain', shopDomain)
            .single();

        if (!shop) {
            const { data: newShop, error: shopError } = await supabase
                .from('shops')
                .insert({
                    shop_domain: shopDomain,
                    access_token: 'pending',
                    access_scopes: 'read_products,write_products'
                })
                .select('id')
                .single();

            if (shopError) {
                console.error('Error creating shop:', shopError);
                return NextResponse.json({ error: 'Failed to create shop: ' + shopError.message }, { status: 500 });
            }
            shop = newShop;
        }

        // 2. Get or create product
        const numericProductId = productId.includes('gid://')
            ? productId.split('/').pop()
            : productId;

        let { data: product } = await supabase
            .from('products')
            .select('id')
            .eq('shop_id', shop.id)
            .eq('shopify_product_id', numericProductId)
            .single();

        if (!product) {
            const { data: newProduct, error: productError } = await supabase
                .from('products')
                .insert({
                    shop_id: shop.id,
                    shopify_product_id: numericProductId,
                })
                .select('id')
                .single();

            if (productError) {
                console.error('Error creating product:', productError);
                return NextResponse.json({ error: 'Failed to create product: ' + productError.message }, { status: 500 });
            }
            product = newProduct;
        }

        // 3. Create import record
        const { data: importRecord, error: importError } = await supabase
            .from('imports')
            .insert({
                shop_id: shop.id,
                product_id: product.id,
                provider: provider.name,
                source_url: sourceUrl,
                status: 'processing',
                total_reviews: reviews.length,
                imported_count: 0,
                skipped_count: 0,
            })
            .select('id')
            .single();

        if (importError) {
            console.error('Error creating import:', importError);
        }

        // 4. Insert reviews with ALL required columns
        let importedCount = 0;
        let skippedCount = 0;
        const errors: string[] = [];

        for (const review of reviews) {
            // Generate content hash for deduplication
            const contentHash = generateContentHash(review.content + review.authorName + review.rating);

            // Check for duplicate by content_hash
            const { data: existing } = await supabase
                .from('reviews')
                .select('id')
                .eq('shop_id', shop.id)
                .eq('content_hash', contentHash)
                .single();

            if (existing) {
                skippedCount++;
                continue;
            }

            // Insert review with ALL required columns
            const { error: reviewError } = await supabase.from('reviews').insert({
                shop_id: shop.id,
                shopify_product_id: numericProductId,
                provider: provider.name,
                provider_review_id: review.id,
                source_url: sourceUrl,
                author_name: review.authorName,
                rating: review.rating,
                title: review.title || null,
                body: review.content,
                review_date: review.date || null,
                verified_purchase: review.verifiedPurchase,
                media_urls: review.images || [],
                content_hash: contentHash,  // Required column!
                is_visible: true,
            });

            if (reviewError) {
                console.error('Error inserting review:', reviewError);
                errors.push(reviewError.message);
                skippedCount++;
            } else {
                importedCount++;
            }
        }

        // 5. Update import record
        if (importRecord) {
            await supabase
                .from('imports')
                .update({
                    status: importedCount > 0 ? 'completed' : 'failed',
                    imported_count: importedCount,
                    skipped_count: skippedCount,
                    completed_at: new Date().toISOString(),
                })
                .eq('id', importRecord.id);
        }

        return NextResponse.json({
            success: importedCount > 0,
            message: importedCount > 0
                ? `Successfully imported ${importedCount} reviews`
                : `Import failed: ${errors[0] || 'Unknown error'}`,
            imported: importedCount,
            skipped: skippedCount,
            total: reviews.length,
            provider: provider.name,
            errors: errors.length > 0 ? errors.slice(0, 3) : undefined,
        });
    } catch (error) {
        console.error('Scrape error:', error);
        return NextResponse.json(
            { error: 'Failed to scrape reviews: ' + (error as Error).message },
            { status: 500 }
        );
    }
}
