import { createClient } from '@supabase/supabase-js';

// Server-side Supabase client with service role key
export function createServerClient() {
    const supabaseUrl = process.env.SUPABASE_URL!;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

    if (!supabaseUrl || !supabaseServiceKey) {
        throw new Error('Missing Supabase environment variables');
    }

    return createClient(supabaseUrl, supabaseServiceKey, {
        auth: {
            autoRefreshToken: false,
            persistSession: false,
        },
    });
}

// Client-side Supabase client with anon key
export function createBrowserClient() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

    if (!supabaseUrl || !supabaseAnonKey) {
        throw new Error('Missing Supabase environment variables');
    }

    return createClient(supabaseUrl, supabaseAnonKey);
}

// Types for database tables
export interface Shop {
    id: string;
    shop_domain: string;
    access_token?: string;
    scope?: string;
    is_active: boolean;
    installed_at?: string;
    uninstalled_at?: string;
    plan_name?: string;
    created_at: string;
    updated_at: string;
}

export interface Product {
    id: string;
    shop_id: string;
    shopify_product_id: string;
    title?: string;
    handle?: string;
    image_url?: string;
    created_at: string;
    updated_at: string;
}

export interface Review {
    id: string;
    product_id: string;
    source_provider: string;
    source_review_id?: string;
    source_url?: string;
    author_name: string;
    author_email?: string;
    rating: number;
    title?: string;
    content: string;
    review_date?: string;
    verified_purchase: boolean;
    helpful_count: number;
    images?: string[];
    is_published: boolean;
    imported_at: string;
    created_at: string;
    updated_at: string;
}

export interface ImportJob {
    id: string;
    shop_id: string;
    product_id: string;
    source_provider: string;
    source_url: string;
    status: 'pending' | 'processing' | 'completed' | 'failed';
    total_reviews_found: number;
    reviews_imported: number;
    reviews_skipped: number;
    error_message?: string;
    started_at?: string;
    completed_at?: string;
    created_at: string;
}
