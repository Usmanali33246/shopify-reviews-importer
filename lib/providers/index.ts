// Base interface for review data
export interface ScrapedReview {
    id: string;
    authorName: string;
    authorEmail?: string;
    rating: number;
    title?: string;
    content: string;
    date?: string;
    verifiedPurchase: boolean;
    helpfulCount: number;
    images: string[];
}

// Provider interface
export interface ReviewProvider {
    name: string;
    isUrlSupported: (url: string) => boolean;
    scrapeReviews: (url: string, options?: ScrapeOptions) => Promise<ScrapedReview[]>;
}

export interface ScrapeOptions {
    minRating?: number;
    maxReviews?: number;
}

// Demo provider for testing
export const demoProvider: ReviewProvider = {
    name: 'demo',

    isUrlSupported: (url: string) => {
        return url.includes('demo.example.com') || url.includes('demo');
    },

    scrapeReviews: async (url: string, options?: ScrapeOptions): Promise<ScrapedReview[]> => {
        // Generate fake reviews for demo/testing
        const minRating = options?.minRating || 4;
        const maxReviews = options?.maxReviews || 15;

        const names = [
            'Sarah Johnson', 'Michael Chen', 'Emily Davis', 'David Wilson',
            'Jessica Brown', 'Christopher Lee', 'Amanda Martinez', 'Daniel Taylor',
            'Ashley Anderson', 'Matthew Thomas', 'Nicole Jackson', 'Ryan White',
            'Stephanie Harris', 'Brandon Martin', 'Megan Thompson'
        ];

        const reviewTexts = [
            'Absolutely love this product! Exceeded all my expectations. The quality is outstanding and shipping was fast.',
            'Great value for money. I would definitely recommend this to anyone looking for a reliable product.',
            'This is exactly what I was looking for. Perfect fit and great quality materials.',
            'Five stars! Customer service was excellent and the product arrived quickly.',
            'Very happy with my purchase. The product looks even better in person than in the photos.',
            'High quality product at a reasonable price. Will definitely buy again.',
            'Amazing! I have already recommended this to my friends and family.',
            'The best purchase I have made this year. Truly exceptional quality.',
            'Fast shipping, great packaging, and the product itself is fantastic.',
            'Could not be happier with this product. It works exactly as described.',
            'Superb quality and craftsmanship. You can tell this was made with care.',
            'I was skeptical at first but this product proved me wrong. Highly recommend!',
            'Perfect in every way. This is now my go-to brand for products like this.',
            'Excellent product! The attention to detail is impressive.',
            'Worth every penny. I will definitely be ordering more in the future.'
        ];

        const reviews: ScrapedReview[] = [];

        for (let i = 0; i < maxReviews; i++) {
            // Generate rating between minRating and 5
            const rating = Math.floor(Math.random() * (6 - minRating)) + minRating;

            // Random date within last 6 months
            const date = new Date();
            date.setDate(date.getDate() - Math.floor(Math.random() * 180));

            reviews.push({
                id: `demo-review-${Date.now()}-${i}`,
                authorName: names[i % names.length],
                rating,
                title: rating >= 4 ? 'Great product!' : 'Good but could be better',
                content: reviewTexts[i % reviewTexts.length],
                date: date.toISOString(),
                verifiedPurchase: Math.random() > 0.3,
                helpfulCount: Math.floor(Math.random() * 50),
                images: [],
            });
        }

        // Simulate network delay
        await new Promise((resolve) => setTimeout(resolve, 1000));

        return reviews;
    },
};

// Get all providers
export const providers: ReviewProvider[] = [demoProvider];

// Find provider for URL
export function findProviderForUrl(url: string): ReviewProvider | null {
    return providers.find((p) => p.isUrlSupported(url)) || null;
}

// Helper function to filter reviews by rating
export function filterReviewsByRating(reviews: ScrapedReview[], filter: string): ScrapedReview[] {
    switch (filter) {
        case 'only_5':
            return reviews.filter((r) => r.rating === 5);
        case 'four_to_five':
            return reviews.filter((r) => r.rating >= 4);
        case 'three_to_five':
            return reviews.filter((r) => r.rating >= 3);
        default:
            return reviews;
    }
}
