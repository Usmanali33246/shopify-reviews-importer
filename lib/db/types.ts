// =========================================
// Database TypeScript Types
// Generated from Supabase schema
// =========================================

export interface Shop {
    id: string;
    shop_domain: string;
    access_token: string;
    access_scopes: string;
    installed_at: string;
    uninstalled_at: string | null;
    data_retention_days: number;
    created_at: string;
    updated_at: string;
}

export interface Product {
    id: string;
    shop_id: string;
    shopify_product_id: string;
    title: string | null;
    handle: string | null;
    image_url: string | null;
    created_at: string;
    updated_at: string;
}

export interface ReviewSource {
    id: string;
    shop_id: string;
    provider: string;
    source_url: string;
    is_active: boolean;
    created_at: string;
}

export type ImportStatus = 'queued' | 'running' | 'completed' | 'failed';
export type RatingFilter = 'only_5' | 'three_to_five' | 'four_to_five';

export interface Import {
    id: string;
    shop_id: string;
    shopify_product_id: string;
    provider: string;
    source_url: string;
    rating_filter: RatingFilter;
    status: ImportStatus;
    progress_percent: number;
    total_found: number;
    imported_count: number;
    skipped_low_rating: number;
    skipped_duplicate: number;
    failed_count: number;
    error_message: string | null;
    started_at: string | null;
    finished_at: string | null;
    created_at: string;
}

export interface Review {
    id: string;
    shop_id: string;
    shopify_product_id: string;
    provider: string;
    provider_review_id: string | null;
    source_url: string;
    rating: 1 | 2 | 3 | 4 | 5;
    title: string | null;
    body: string;
    author_name: string | null;
    author_avatar_url: string | null;
    review_date: string | null;
    verified_purchase: boolean;
    language: string;
    media_urls: string[];
    raw_payload: Record<string, any>;
    content_hash: string;
    is_visible: boolean;
    created_at: string;
    updated_at: string;
}

export type DataRequestType = 'data_request' | 'customer_redact' | 'shop_redact';
export type DataRequestStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface DataRequest {
    id: string;
    shop_id: string | null;
    request_type: DataRequestType;
    shopify_customer_id: string | null;
    shop_domain: string | null;
    status: DataRequestStatus;
    requested_at: string;
    completed_at: string | null;
    export_data: Record<string, any> | null;
    error_message: string | null;
    created_at: string;
}

// Helper types for API responses
export interface ImportSummary {
    import_id: string;
    total_found: number;
    imported: number;
    skipped_low_rating: number;
    skipped_duplicate: number;
    failed: number;
    status: ImportStatus;
}

export interface ProductReviewStats {
    total_reviews: number;
    average_rating: number;
    rating_1_count: number;
    rating_2_count: number;
    rating_3_count: number;
    rating_4_count: number;
    rating_5_count: number;
}

export interface PaginatedReviews {
    reviews: Review[];
    total: number;
    page: number;
    limit: number;
    has_more: boolean;
}
