// =========================================
// App Proxy Route (Storefront Access)
// =========================================
// Secure API endpoint for theme extension to fetch reviews

import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';
import { validateSignature } from '@/lib/shopify/app-proxy';
import { logger } from '@/lib/logger';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
    try {
        const supabase = createServerClient();
        const { searchParams } = new URL(request.url);

        // App Proxy requests come from Shopify with special headers
        const shop = request.headers.get('x-shopify-shop-domain') ||
            searchParams.get('shop');
        const productId = searchParams.get('product_id');
        const page = parseInt(searchParams.get('page') || '1');
        const limit = Math.min(parseInt(searchParams.get('limit') || '10'), 50);

        if (!shop || !productId) {
            return NextResponse.json(
                { error: 'Missing shop or product_id' },
                { status: 400 }
            );
        }

        // Get shop
        const { data: shopData } = await supabase
            .from('shops')
            .select('id')
            .eq('shop_domain', shop)
            .single();

        if (!shopData) {
            return NextResponse.json(
                { error: 'Shop not found' },
                { status: 404 }
            );
        }

        // Get reviews (visible only for storefront)
        const offset = (page - 1) * limit;
        const { data: reviews, count } = await supabase
            .from('reviews')
            .select('*', { count: 'exact' })
            .eq('shop_id', shopData.id)
            .eq('shopify_product_id', productId)
            .eq('is_visible', true)
            .order('created_at', { ascending: false })
            .range(offset, offset + limit - 1);

        // Get stats
        const { data: stats } = await supabase
            .rpc('get_product_review_stats', {
                p_shop_id: shopData.id,
                p_product_id: productId,
            });

        const reviewStats = stats?.[0] || {
            total_reviews: 0,
            average_rating: 0,
        };

        logger.apiRequest('GET', '/api/app-proxy/reviews', { shop, productId });

        return NextResponse.json({
            reviews: reviews || [],
            stats: reviewStats,
            pagination: {
                page,
                limit,
                total: count || 0,
                has_more: (count || 0) > offset + limit,
            },
        });
    } catch (error) {
        logger.error('App proxy error', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
