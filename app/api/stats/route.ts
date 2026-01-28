import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

// GET /api/stats - Get dashboard stats for a shop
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
            return NextResponse.json({
                totalReviews: 0,
                importsToday: 0,
                averageRating: 0,
                recentImports: [],
            });
        }

        // Get total reviews count for this shop
        const { count: totalReviews } = await supabase
            .from('reviews')
            .select('*', { count: 'exact', head: true })
            .eq('shop_id', shop.id);

        // Get today's imports
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const { count: importsToday } = await supabase
            .from('imports')
            .select('*', { count: 'exact', head: true })
            .eq('shop_id', shop.id)
            .gte('created_at', today.toISOString());

        // Get average rating (using is_visible instead of is_published)
        const { data: reviews } = await supabase
            .from('reviews')
            .select('rating')
            .eq('shop_id', shop.id)
            .eq('is_visible', true);

        let averageRating = 0;
        if (reviews && reviews.length > 0) {
            const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0);
            averageRating = parseFloat((totalRating / reviews.length).toFixed(1));
        }

        // Get recent imports
        const { data: recentImports } = await supabase
            .from('imports')
            .select('*')
            .eq('shop_id', shop.id)
            .order('created_at', { ascending: false })
            .limit(5);

        return NextResponse.json({
            totalReviews: totalReviews || 0,
            importsToday: importsToday || 0,
            averageRating,
            recentImports: recentImports || [],
        });
    } catch (error) {
        console.error('Error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
