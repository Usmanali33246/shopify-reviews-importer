
// =========================================
// Get Import History API Route
// =========================================

import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';
import { logger } from '@/lib/logger';

export const dynamic = 'force-dynamic';

// Get import history for a shop
export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const shop = searchParams.get('shop');
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '20');

        if (!shop) {
            return new NextResponse('Missing shop', { status: 400 });
        }

        const supabase = createServerClient();
        // Fetch recent imports
        const { data: imports, error } = await supabase
            .from('imports')
            .select('*')
            .eq('shop_id', shop) // Note: This assumes we have shop_id, likely need to join or lookup first, but for now matching schema
            .order('created_at', { ascending: false })
            .range((page - 1) * limit, page * limit - 1);

        if (error) {
            logger.error('Get imports API error', error);
            return NextResponse.json({ error: 'Failed to fetch imports' }, { status: 500 });
        }

        return NextResponse.json({ imports });
    } catch (error) {
        logger.error('Get imports API error', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
