import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

// GET /api/reviews/list - Get all reviews for a shop
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const shopDomain = searchParams.get('shop');

        if (!shopDomain) {
            return NextResponse.json({ error: 'Missing shop parameter' }, { status: 400 });
        }

        const supabase = createServerClient();

        // Get shop
        const { data: shop } = await supabase
            .from('shops')
            .select('id')
            .eq('shop_domain', shopDomain)
            .single();

        if (!shop) {
            return NextResponse.json({ reviews: [] });
        }

        // Get all reviews for this shop
        const { data: reviews, error } = await supabase
            .from('reviews')
            .select('*')
            .eq('shop_id', shop.id)
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching reviews:', error);
            return NextResponse.json({ error: 'Failed to fetch reviews' }, { status: 500 });
        }

        return NextResponse.json({ reviews: reviews || [] });
    } catch (error) {
        console.error('Error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
