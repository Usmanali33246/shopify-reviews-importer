// =========================================
// GDPR Data Export
// =========================================
// Export shop data for compliance

import { createServerClient } from '@/lib/supabase';

export async function exportShopData(shopDomain: string) {
    try {
        const supabase = createServerClient();
        // Get shop
        const { data: shop } = await supabase
            .from('shops')
            .select('*')
            .eq('shop_domain', shopDomain)
            .single();

        if (!shop) {
            return null;
        }

        // Get products
        const { data: products } = await supabase
            .from('products')
            .select('*')
            .eq('shop_id', shop.id);

        // Get reviews (NO customer PII)
        const { data: reviews } = await supabase
            .from('reviews')
            .select('*')
            .eq('shop_id', shop.id);

        // Get imports
        const { data: imports } = await supabase
            .from('imports')
            .select('*')
            .eq('shop_id', shop.id);

        return {
            shop: {
                domain: shop.shop_domain,
                installed_at: shop.installed_at,
                data_retention_days: shop.data_retention_days,
                // Exclude access_token for security
            },
            products: products || [],
            reviews: (reviews || []).map(r => ({
                product_id: r.shopify_product_id,
                rating: r.rating,
                title: r.title,
                body: r.body,
                author_name: r.author_name, // Public name only
                review_date: r.review_date,
                provider: r.provider,
                created_at: r.created_at,
                // NO customer email, phone, or address
            })),
            imports: imports || [],
            exported_at: new Date().toISOString(),
        };
    } catch (error) {
        console.error('Data export failed:', error);
        throw error;
    }
}

export async function exportCustomerData(customerId: string, shopDomain: string) {
    // Since we don't store customer PII, return empty or minimal data
    return {
        customer_id: customerId,
        shop_domain: shopDomain,
        data: {
            note: 'This app does not store customer personal information (email, phone, address).',
            reviews: 'No customer-identifiable review data stored.',
        },
        exported_at: new Date().toISOString(),
    };
}
