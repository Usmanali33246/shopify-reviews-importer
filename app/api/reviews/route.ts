import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';

// GET /api/reviews - Get reviews for a product
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const productId = searchParams.get('productId');
        const shopDomain = searchParams.get('shop');
        const limit = parseInt(searchParams.get('limit') || '50');
        const offset = parseInt(searchParams.get('offset') || '0');

        if (!productId || !shopDomain) {
            return NextResponse.json(
                { error: 'Missing productId or shop parameter' },
                { status: 400 }
            );
        }

        const supabase = createServerClient();

        // Get shop
        const { data: shop } = await supabase
            .from('shops')
            .select('id')
            .eq('shop_domain', shopDomain)
            .single();

        if (!shop) {
            return NextResponse.json({ reviews: [], total: 0 });
        }

        // Get product
        const { data: product } = await supabase
            .from('products')
            .select('id')
            .eq('shop_id', shop.id)
            .eq('shopify_product_id', productId)
            .single();

        if (!product) {
            return NextResponse.json({ reviews: [], total: 0 });
        }

        // Get total count
        const { count } = await supabase
            .from('reviews')
            .select('*', { count: 'exact', head: true })
            .eq('product_id', product.id)
            .eq('is_published', true);

        // Get reviews
        const { data: reviews, error } = await supabase
            .from('reviews')
            .select('*')
            .eq('product_id', product.id)
            .eq('is_published', true)
            .order('rating', { ascending: false })
            .order('created_at', { ascending: false })
            .range(offset, offset + limit - 1);

        if (error) {
            console.error('Error fetching reviews:', error);
            return NextResponse.json({ error: 'Failed to fetch reviews' }, { status: 500 });
        }

        // Calculate stats
        const totalRatings = reviews?.reduce((sum, r) => sum + r.rating, 0) || 0;
        const averageRating = reviews?.length ? (totalRatings / reviews.length).toFixed(1) : '0';

        return NextResponse.json({
            reviews: reviews || [],
            total: count || 0,
            averageRating: parseFloat(averageRating),
            stats: {
                5: reviews?.filter((r) => r.rating === 5).length || 0,
                4: reviews?.filter((r) => r.rating === 4).length || 0,
                3: reviews?.filter((r) => r.rating === 3).length || 0,
                2: reviews?.filter((r) => r.rating === 2).length || 0,
                1: reviews?.filter((r) => r.rating === 1).length || 0,
            },
        });
    } catch (error) {
        console.error('Error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// DELETE /api/reviews - Delete a review
export async function DELETE(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const reviewId = searchParams.get('id');

        if (!reviewId) {
            return NextResponse.json({ error: 'Missing review id' }, { status: 400 });
        }

        const supabase = createServerClient();

        const { error } = await supabase
            .from('reviews')
            .delete()
            .eq('id', reviewId);

        if (error) {
            console.error('Error deleting review:', error);
            return NextResponse.json({ error: 'Failed to delete review' }, { status: 500 });
        }

        return NextResponse.json({ success: true, message: 'Review deleted' });
    } catch (error) {
        console.error('Error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// PATCH /api/reviews - Update review (publish/unpublish)
export async function PATCH(request: NextRequest) {
    try {
        const body = await request.json();
        const { reviewId, isPublished } = body;

        if (!reviewId) {
            return NextResponse.json({ error: 'Missing review id' }, { status: 400 });
        }

        const supabase = createServerClient();

        const { error } = await supabase
            .from('reviews')
            .update({ is_published: isPublished })
            .eq('id', reviewId);

        if (error) {
            console.error('Error updating review:', error);
            return NextResponse.json({ error: 'Failed to update review' }, { status: 500 });
        }

        return NextResponse.json({ success: true, message: 'Review updated' });
    } catch (error) {
        console.error('Error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
