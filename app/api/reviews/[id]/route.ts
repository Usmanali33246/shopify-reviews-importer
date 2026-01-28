// =========================================
// Single Review API Route
// =========================================
// Update or delete a review

import { NextRequest, NextResponse } from 'next/server';
import { verifyAuthenticatedRequest } from '@/lib/shopify/session-tokens';
import { validateRequest, updateReviewSchema } from '@/lib/validation';
import { createServerClient } from '@/lib/supabase';
import { logger } from '@/lib/logger';

export async function PATCH(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const { authenticated, shop } = await verifyAuthenticatedRequest(request);

        if (!authenticated || !shop) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const reviewId = params.id;

        // Validate request body
        const validation = await validateRequest(request, updateReviewSchema);
        if (!validation.success) {
            return NextResponse.json({ error: validation.error }, { status: 400 });
        }

        const supabase = createServerClient();
        // Get shop
        const { data: shopData } = await supabase
            .from('shops')
            .select('id')
            .eq('shop_domain', shop)
            .single();

        if (!shopData) {
            return NextResponse.json({ error: 'Shop not found' }, { status: 404 });
        }

        // Update review
        const { data, error } = await supabase
            .from('reviews')
            .update(validation.data)
            .eq('id', reviewId)
            .eq('shop_id', shopData.id) // Ensure shop owns this review
            .select()
            .single();

        if (error) {
            logger.error('Failed to update review', error);
            return NextResponse.json({ error: 'Failed to update review' }, { status: 500 });
        }

        if (!data) {
            return NextResponse.json({ error: 'Review not found' }, { status: 404 });
        }

        logger.info('Review updated', { reviewId, shop });

        return NextResponse.json({ success: true, review: data });
    } catch (error) {
        logger.error('Update review API error', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const { authenticated, shop } = await verifyAuthenticatedRequest(request);

        if (!authenticated || !shop) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const reviewId = params.id;

        const supabase = createServerClient();
        // Get shop
        const { data: shopData } = await supabase
            .from('shops')
            .select('id')
            .eq('shop_domain', shop)
            .single();

        if (!shopData) {
            return NextResponse.json({ error: 'Shop not found' }, { status: 404 });
        }

        // Delete review
        const { error } = await supabase
            .from('reviews')
            .delete()
            .eq('id', reviewId)
            .eq('shop_id', shopData.id); // Ensure shop owns this review

        if (error) {
            logger.error('Failed to delete review', error);
            return NextResponse.json({ error: 'Failed to delete review' }, { status: 500 });
        }

        logger.info('Review deleted', { reviewId, shop });

        return NextResponse.json({ success: true });
    } catch (error) {
        logger.error('Delete review API error', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
