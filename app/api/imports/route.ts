// =========================================
// Get Import History API Route
// =========================================

import { NextRequest, NextResponse } from 'next/server';
import { verifyAuthenticatedRequest } from '@/lib/shopify/session-tokens';
import { supabase } from '@/lib/supabase';
import { logger } from '@/lib/logger';

export async function GET(request: NextRequest) {
    try {
        const { authenticated, shop } = await verifyAuthenticatedRequest(request);

        if (!authenticated || !shop) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get shop
        const { data: shopData } = await supabase
            .from('shops')
            .select('id')
            .eq('shop_domain', shop)
            .single();

        if (!shopData) {
            return NextResponse.json({ error: 'Shop not found' }, { status: 404 });
        }

        // Get imports
        const page = parseInt(request.nextUrl.searchParams.get('page') || '1');
        const limit = parseInt(request.nextUrl.searchParams.get('limit') || '20');
        const offset = (page - 1) * limit;

        const { data: imports, count } = await supabase
            .from('imports')
            .select('*', { count: 'exact' })
            .eq('shop_id', shopData.id)
            .order('created_at', { ascending: false })
            .range(offset, offset + limit - 1);

        return NextResponse.json({
            imports: imports || [],
            pagination: {
                page,
                limit,
                total: count || 0,
                has_more: (count || 0) > offset + limit,
            },
        });
    } catch (error) {
        logger.error('Get imports API error', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
