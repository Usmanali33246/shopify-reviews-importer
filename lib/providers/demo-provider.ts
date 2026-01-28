// =========================================
// Demo Provider (MVP)
// =========================================
// Returns realistic mock data for testing
// Clearly labeled as demo data

import {
    ReviewProvider,
    NormalizedReview,
    FetchOptions,
} from './types';

const DEMO_REVIEWS: Omit<NormalizedReview, 'provider' | 'source_url' | 'raw_payload'>[] = [
    {
        provider_review_id: 'demo-001',
        rating: 5,
        title: 'Absolutely love it!',
        body: 'This product exceeded all my expectations. The quality is outstanding and it arrived quickly. Would definitely recommend to anyone looking for something like this.',
        author_name: 'Sarah Mitchell',
        author_avatar_url: null,
        review_date: new Date('2024-01-15'),
        verified_purchase: true,
        language: 'en',
        media_urls: [],
    },
    {
        provider_review_id: 'demo-002',
        rating: 4,
        title: 'Great product, minor issues',
        body: 'Overall very happy with this purchase. The only reason I didn\'t give 5 stars is because it took a bit longer to arrive than expected. But the product itself is fantastic.',
        author_name: 'John Davis',
        author_avatar_url: null,
        review_date: new Date('2024-01-14'),
        verified_purchase: true,
        language: 'en',
        media_urls: [],
    },
    {
        provider_review_id: 'demo-003',
        rating: 5,
        title: 'Perfect!',
        body: 'Exactly what I was looking for. High quality, great value for money.',
        author_name: 'Emma Thompson',
        author_avatar_url: null,
        review_date: new Date('2024-01-12'),
        verified_purchase: false,
        language: 'en',
        media_urls: [],
    },
    {
        provider_review_id: 'demo-004',
        rating: 3,
        title: 'It\'s okay',
        body: 'The product is decent but nothing special. It does what it\'s supposed to do, but I expected a bit more given the price.',
        author_name: 'Michael Brown',
        author_avatar_url: null,
        review_date: new Date('2024-01-10'),
        verified_purchase: true,
        language: 'en',
        media_urls: [],
    },
    {
        provider_review_id: 'demo-005',
        rating: 5,
        title: 'Best purchase this year',
        body: 'I can\'t say enough good things about this product. It\'s well-made, looks great, and functions perfectly. The customer service was also excellent.',
        author_name: 'Lisa Anderson',
        author_avatar_url: null,
        review_date: new Date('2024-01-08'),
        verified_purchase: true,
        language: 'en',
        media_urls: [],
    },
    {
        provider_review_id: 'demo-006',
        rating: 4,
        title: 'Very satisfied',
        body: 'Good quality product. Shipping was fast and packaging was secure. Would buy again.',
        author_name: 'David Wilson',
        author_avatar_url: null,
        review_date: new Date('2024-01-07'),
        verified_purchase: true,
        language: 'en',
        media_urls: [],
    },
    {
        provider_review_id: 'demo-007',
        rating: 2,
        title: 'Not what I expected',
        body: 'The product arrived but it wasn\'t quite what I was hoping for based on the description. It works, but I\'m a bit disappointed.',
        author_name: 'Jennifer Martinez',
        author_avatar_url: null,
        review_date: new Date('2024-01-06'),
        verified_purchase: true,
        language: 'en',
        media_urls: [],
    },
    {
        provider_review_id: 'demo-008',
        rating: 5,
        title: 'Highly recommend!',
        body: 'Amazing quality and great attention to detail. You can tell this was made with care. Super happy with this purchase!',
        author_name: 'Robert Taylor',
        author_avatar_url: null,
        review_date: new Date('2024-01-05'),
        verified_purchase: true,
        language: 'en',
        media_urls: [],
    },
    {
        provider_review_id: 'demo-009',
        rating: 4,
        title: 'Good value',
        body: 'For the price, this is a great deal. It\'s not perfect but it\'s definitely worth the money.',
        author_name: 'Amanda White',
        author_avatar_url: null,
        review_date: new Date('2024-01-04'),
        verified_purchase: false,
        language: 'en',
        media_urls: [],
    },
    {
        provider_review_id: 'demo-010',
        rating: 5,
        title: 'Love it!',
        body: 'This is exactly what I needed. Great quality, fast shipping, and excellent customer support.',
        author_name: 'Christopher Lee',
        author_avatar_url: null,
        review_date: new Date('2024-01-03'),
        verified_purchase: true,
        language: 'en',
        media_urls: [],
    },
    {
        provider_review_id: 'demo-011',
        rating: 1,
        title: 'Very disappointed',
        body: 'Unfortunately, this product did not meet my expectations at all. The quality is poor and it broke after just a few uses.',
        author_name: 'Patricia Harris',
        author_avatar_url: null,
        review_date: new Date('2024-01-02'),
        verified_purchase: true,
        language: 'en',
        media_urls: [],
    },
    {
        provider_review_id: 'demo-012',
        rating: 5,
        title: 'Excellent product',
        body: 'Top-notch quality and functionality. I\'ve been using it daily and it\'s held up perfectly.',
        author_name: 'Daniel Clark',
        author_avatar_url: null,
        review_date: new Date('2024-01-01'),
        verified_purchase: true,
        language: 'en',
        media_urls: [],
    },
    {
        provider_review_id: 'demo-013',
        rating: 4,
        title: 'Pretty good',
        body: 'No major complaints. It does what it\'s supposed to do and seems well-made.',
        author_name: 'Mary Lewis',
        author_avatar_url: null,
        review_date: new Date('2023-12-30'),
        verified_purchase: true,
        language: 'en',
        media_urls: [],
    },
    {
        provider_review_id: 'demo-014',
        rating: 5,
        title: 'Outstanding!',
        body: 'This exceeded all my expectations. The build quality is superb and it looks even better in person.',
        author_name: 'James Robinson',
        author_avatar_url: null,
        review_date: new Date('2023-12-28'),
        verified_purchase: true,
        language: 'en',
        media_urls: [],
    },
    {
        provider_review_id: 'demo-015',
        rating: 3,
        title: 'Average product',
        body: 'It\'s fine. Nothing special but nothing terrible either. Gets the job done.',
        author_name: 'Nancy Walker',
        author_avatar_url: null,
        review_date: new Date('2023-12-27'),
        verified_purchase: false,
        language: 'en',
        media_urls: [],
    },
    // Add more reviews for realistic volume
    {
        provider_review_id: 'demo-016',
        rating: 5,
        title: 'Can\'t fault it',
        body: 'Brilliant product, arrived quickly, exactly as described. Very happy customer.',
        author_name: 'Paul Young',
        author_avatar_url: null,
        review_date: new Date('2023-12-25'),
        verified_purchase: true,
        language: 'en',
        media_urls: [],
    },
    {
        provider_review_id: 'demo-017',
        rating: 4,
        title: 'Solid purchase',
        body: 'Good quality for the price. Would recommend.',
        author_name: 'Karen King',
        author_avatar_url: null,
        review_date: new Date('2023-12-24'),
        verified_purchase: true,
        language: 'en',
        media_urls: [],
    },
    {
        provider_review_id: 'demo-018',
        rating: 5,
        title: 'Fantastic quality',
        body: 'The craftsmanship is excellent. You can really see the attention to detail.',
        author_name: 'Steven Wright',
        author_avatar_url: null,
        review_date: new Date('2023-12-22'),
        verified_purchase: true,
        language: 'en',
        media_urls: [],
    },
    {
        provider_review_id: 'demo-019',
        rating: 2,
        title: 'Could be better',
        body: 'It works but there are some quality issues. Not sure if I would buy again.',
        author_name: 'Betty Allen',
        author_avatar_url: null,
        review_date: new Date('2023-12-20'),
        verified_purchase: true,
        language: 'en',
        media_urls: [],
    },
    {
        provider_review_id: 'demo-020',
        rating: 5,
        title: 'Perfect fit',
        body: 'Exactly what I was looking for. Fits perfectly and works great!',
        author_name: 'Kevin Scott',
        author_avatar_url: null,
        review_date: new Date('2023-12-18'),
        verified_purchase: true,
        language: 'en',
        media_urls: [],
    },
];

export class DemoProvider implements ReviewProvider {
    name = 'demo';
    displayName = 'Demo Provider';
    description = 'Returns mock review data for testing purposes';

    canHandle(url: string): boolean {
        try {
            const urlObj = new URL(url);
            return (
                urlObj.hostname.includes('demo.example.com') ||
                urlObj.hostname.includes('test.example.com') ||
                urlObj.searchParams.get('provider') === 'demo'
            );
        } catch {
            return false;
        }
    }

    parseProductId(url: string): string | null {
        try {
            const urlObj = new URL(url);
            const pathParts = urlObj.pathname.split('/').filter(Boolean);
            return pathParts[pathParts.length - 1] || null;
        } catch {
            return null;
        }
    }

    async fetchReviews(url: string, options?: FetchOptions): Promise<NormalizedReview[]> {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 500));

        const maxReviews = options?.maxReviews || DEMO_REVIEWS.length;
        const reviews = DEMO_REVIEWS.slice(0, maxReviews);

        return reviews.map(review => ({
            ...review,
            provider: this.name,
            source_url: url,
            raw_payload: {
                demo: true,
                note: 'This is mock data from the demo provider',
                original: review,
            },
        }));
    }
}

export const demoProvider = new DemoProvider();
