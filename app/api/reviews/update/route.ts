import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';

// PATCH /api/reviews/update - Update review visibility
export async function PATCH(request: NextRequest) {
    try {
        const body = await request.json();
        const { reviewId, isVisible } = body;

        if (!reviewId) {
            return NextResponse.json({ error: 'Missing review id' }, { status: 400 });
        }

        const supabase = createServerClient();

        const { error } = await supabase
            .from('reviews')
            .update({ is_visible: isVisible })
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
