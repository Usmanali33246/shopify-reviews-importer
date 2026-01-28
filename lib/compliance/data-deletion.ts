// =========================================
// GDPR Data Deletion
// =========================================
// Delete shop/customer data for compliance

import { createServerClient } from '@/lib/supabase';
import { logger } from '@/lib/logger';

export async function deleteShopData(shopDomain: string): Promise<boolean> {
    try {
        const supabase = createServerClient();
        // Get shop ID
        const { data: shop } = await supabase
            .from('shops')
            .select('id')
            .eq('shop_domain', shopDomain)
            .single();

        if (!shop) {
            logger.warn('Shop not found for deletion', { shopDomain });
            return false;
        }

        // Delete all related data (CASCADE will handle most)
        // But we'll be explicit for clarity

        // Delete reviews
        await supabase
            .from('reviews')
            .delete()
            .eq('shop_id', shop.id);

        // Delete imports
        await supabase
            .from('imports')
            .delete()
            .eq('shop_id', shop.id);

        // Delete review sources
        await supabase
            .from('review_sources')
            .delete()
            .eq('shop_id', shop.id);

        // Delete products
        await supabase
            .from('products')
            .delete()
            .eq('shop_id', shop.id);

        // Delete sessions
        await supabase
            .from('shopify_sessions')
            .delete()
            .eq('shop', shopDomain);

        // Finally, delete shop
        const { error } = await supabase
            .from('shops')
            .delete()
            .eq('shop_domain', shopDomain);

        if (error) {
            logger.error('Failed to delete shop', error);
            throw error;
        }

        logger.info('Shop data deleted successfully', { shopDomain });
        return true;
    } catch (error) {
        logger.error('Shop data deletion failed', error);
        return false;
    }
}

export async function deleteCustomerData(customerId: string, shopDomain: string): Promise<boolean> {
    try {
        // Since we don't store customer PII, there's nothing to delete
        // Log the request for compliance
        logger.info('Customer redact request processed (no PII stored)', {
            customerId,
            shopDomain,
        });

        return true;
    } catch (error) {
        logger.error('Customer data deletion failed', error);
        return false;
    }
}
