import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';

// POST /api/reviews/import - Import reviews for a product
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { shopDomain, productId, sourceUrl, sourceProvider, reviews } = body;

        if (!shopDomain || !productId || !reviews || !Array.isArray(reviews)) {
            return NextResponse.json(
                { error: 'Missing required fields: shopDomain, productId, reviews' },
                { status: 400 }
            );
        }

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
                .insert({ shop_domain: shopDomain, is_active: true })
                .select('id')
                .single();

            if (shopError) {
                console.error('Error creating shop:', shopError);
                return NextResponse.json({ error: 'Failed to create shop' }, { status: 500 });
            }
            shop = newShop;
        }

        // 2. Get or create product
        let { data: product } = await supabase
            .from('products')
            .select('id')
            .eq('shop_id', shop.id)
            .eq('shopify_product_id', productId)
            .single();

        if (!product) {
            const { data: newProduct, error: productError } = await supabase
                .from('products')
                .insert({
                    shop_id: shop.id,
                    shopify_product_id: productId,
                })
                .select('id')
                .single();

            if (productError) {
                console.error('Error creating product:', productError);
                return NextResponse.json({ error: 'Failed to create product' }, { status: 500 });
            }
            product = newProduct;
        }

        // 3. Create import job
        const { data: importJob, error: jobError } = await supabase
            .from('import_jobs')
            .insert({
                shop_id: shop.id,
                product_id: product.id,
                source_provider: sourceProvider || 'manual',
                source_url: sourceUrl || '',
                status: 'processing',
                total_reviews_found: reviews.length,
            })
            .select('id')
            .single();

        if (jobError) {
            console.error('Error creating import job:', jobError);
            return NextResponse.json({ error: 'Failed to create import job' }, { status: 500 });
        }

        // 4. Insert reviews
        let importedCount = 0;
        let skippedCount = 0;

        for (const review of reviews) {
            // Check for duplicate
            const { data: existing } = await supabase
                .from('reviews')
                .select('id')
                .eq('product_id', product.id)
                .eq('source_review_id', review.sourceReviewId || review.id)
                .single();

            if (existing) {
                skippedCount++;
                continue;
            }

            // Insert review
            const { error: reviewError } = await supabase.from('reviews').insert({
                product_id: product.id,
                source_provider: sourceProvider || 'manual',
                source_review_id: review.sourceReviewId || review.id || null,
                source_url: sourceUrl || null,
                author_name: review.authorName || review.author || 'Anonymous',
                author_email: review.authorEmail || null,
                rating: review.rating || 5,
                title: review.title || null,
                content: review.content || review.text || '',
                review_date: review.date || null,
                verified_purchase: review.verifiedPurchase || false,
                helpful_count: review.helpfulCount || 0,
                images: review.images || [],
                is_published: true,
            });

            if (reviewError) {
                console.error('Error inserting review:', reviewError);
                skippedCount++;
            } else {
                importedCount++;
            }
        }

        // 5. Update import job status
        await supabase
            .from('import_jobs')
            .update({
                status: 'completed',
                reviews_imported: importedCount,
                reviews_skipped: skippedCount,
                completed_at: new Date().toISOString(),
            })
            .eq('id', importJob.id);

        return NextResponse.json({
            success: true,
            message: `Successfully imported ${importedCount} reviews`,
            imported: importedCount,
            skipped: skippedCount,
            total: reviews.length,
            jobId: importJob.id,
        });
    } catch (error) {
        console.error('Import error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// GET /api/reviews/import - Get import history
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const shopDomain = searchParams.get('shop');

        if (!shopDomain) {
            return NextResponse.json({ error: 'Missing shop parameter' }, { status: 400 });
        }

        const supabase = createServerClient();

        const { data: shop } = await supabase
            .from('shops')
            .select('id')
            .eq('shop_domain', shopDomain)
            .single();

        if (!shop) {
            return NextResponse.json({ imports: [] });
        }

        const { data: imports, error } = await supabase
            .from('import_jobs')
            .select('*')
            .eq('shop_id', shop.id)
            .order('created_at', { ascending: false })
            .limit(20);

        if (error) {
            console.error('Error fetching imports:', error);
            return NextResponse.json({ error: 'Failed to fetch imports' }, { status: 500 });
        }

        return NextResponse.json({ imports });
    } catch (error) {
        console.error('Error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
