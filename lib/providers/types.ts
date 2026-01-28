// =========================================
// Provider Interface & Types
// =========================================
// Extensible architecture for adding new review providers

export type RatingFilter = 'only_5' | 'three_to_five' | 'four_to_five';

/**
 * Normalized review structure (App Store Compliant - NO customer PII)
 */
export interface NormalizedReview {
    provider: string;
    provider_review_id: string | null;
    rating: 1 | 2 | 3 | 4 | 5;
    title: string | null;
    body: string;
    author_name: string | null; // PUBLIC display name only
    author_avatar_url: string | null;
    review_date: Date | null;
    verified_purchase: boolean;
    language: string;
    media_urls: string[];
    source_url: string;
    raw_payload: Record<string, any>;
}

/**
 * Provider fetch options
 */
export interface FetchOptions {
    maxReviews?: number; // Limit number of reviews to fetch
    sinceDate?: Date; // Only fetch reviews after this date
}

/**
 * Review Provider Interface
 * All providers must implement this interface
 */
export interface ReviewProvider {
    /** Unique provider name (e.g., "demo", "amazon", "trustpilot") */
    name: string;

    /** Display name for UI */
    displayName: string;

    /** Provider description */
    description?: string;

    /**
     * Check if this provider can handle the given URL
     * @param url - Source URL to check
     * @returns true if this provider can handle the URL
     */
    canHandle(url: string): boolean;

    /**
     * Extract product ID from URL (optional)
     * @param url - Source URL
     * @returns product ID or null if not extractable
     */
    parseProductId(url: string): string | null;

    /**
     * Fetch reviews from the external source
     * @param url - Source URL to fetch from
     * @param options - Optional fetch configuration
     * @returns Array of normalized reviews
     */
    fetchReviews(url: string, options?: FetchOptions): Promise<NormalizedReview[]>;
}

/**
 * Helper function to apply rating filters
 */
export function applyRatingFilter(
    reviews: NormalizedReview[],
    filter: RatingFilter
): NormalizedReview[] {
    switch (filter) {
        case 'only_5':
            return reviews.filter(r => r.rating === 5);
        case 'four_to_five':
            return reviews.filter(r => r.rating >= 4);
        case 'three_to_five':
            return reviews.filter(r => r.rating >= 3);
        default:
            return reviews;
    }
}

/**
 * Generate content hash for deduplication
 */
export function generateContentHash(review: NormalizedReview): string {
    const crypto = require('crypto');
    const content = `${review.author_name}|${review.body}|${review.review_date?.toISOString()}`;
    return crypto.createHash('sha256').update(content).digest('hex');
}
