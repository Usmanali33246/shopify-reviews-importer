'use client';

import { useState, useEffect, useCallback } from 'react';
import {
    Page,
    Layout,
    Card,
    Text,
    Button,
    Banner,
    BlockStack,
    InlineStack,
    Box,
    Badge,
    Spinner,
    Modal,
    TextField,
    Select,
    Thumbnail,
    Icon,
    EmptyState,
} from '@shopify/polaris';
import { DeleteIcon, ViewIcon, HideIcon, StarFilledIcon } from '@shopify/polaris-icons';

interface Review {
    id: string;
    author_name: string;
    rating: number;
    title: string;
    body: string;
    review_date: string;
    verified_purchase: boolean;
    media_urls: string[];
    is_visible: boolean;
    provider: string;
    shopify_product_id: string;
    created_at: string;
}

export default function ReviewsPage() {
    const [reviews, setReviews] = useState<Review[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedReview, setSelectedReview] = useState<Review | null>(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [ratingFilter, setRatingFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    const getShopDomain = () => {
        if (typeof window !== 'undefined') {
            const urlParams = new URLSearchParams(window.location.search);
            const shop = urlParams.get('shop');
            if (shop) return shop;
        }
        return 'review-importer.myshopify.com';
    };

    const fetchReviews = useCallback(async () => {
        try {
            setIsLoading(true);
            const shopDomain = getShopDomain();
            const response = await fetch(`/api/reviews/list?shop=${encodeURIComponent(shopDomain)}`);

            if (response.ok) {
                const data = await response.json();
                setReviews(data.reviews || []);
            }
        } catch (error) {
            console.error('Error fetching reviews:', error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchReviews();
    }, [fetchReviews]);

    const handleToggleVisibility = async (review: Review) => {
        try {
            const response = await fetch('/api/reviews/update', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    reviewId: review.id,
                    isVisible: !review.is_visible,
                }),
            });

            if (response.ok) {
                setMessage({ type: 'success', text: `Review ${review.is_visible ? 'hidden' : 'shown'} successfully` });
                fetchReviews();
            } else {
                setMessage({ type: 'error', text: 'Failed to update review' });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Error updating review' });
        }
    };

    const handleDelete = async () => {
        if (!selectedReview) return;

        try {
            const response = await fetch(`/api/reviews/delete?id=${selectedReview.id}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                setMessage({ type: 'success', text: 'Review deleted successfully' });
                setShowDeleteModal(false);
                setSelectedReview(null);
                fetchReviews();
            } else {
                setMessage({ type: 'error', text: 'Failed to delete review' });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Error deleting review' });
        }
    };

    const filteredReviews = reviews.filter((review) => {
        // Rating filter
        if (ratingFilter !== 'all' && review.rating !== parseInt(ratingFilter)) {
            return false;
        }
        // Search filter
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            return (
                review.author_name?.toLowerCase().includes(query) ||
                review.body?.toLowerCase().includes(query) ||
                review.title?.toLowerCase().includes(query)
            );
        }
        return true;
    });

    const renderStars = (rating: number) => {
        return '⭐'.repeat(rating);
    };

    const formatDate = (dateString: string) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    return (
        <Page
            title="Manage Reviews"
            subtitle={`${reviews.length} total reviews`}
            backAction={{ content: 'Dashboard', url: '/dashboard' }}
        >
            <Layout>
                <Layout.Section>
                    {message && (
                        <Box paddingBlockEnd="400">
                            <Banner
                                tone={message.type === 'success' ? 'success' : 'critical'}
                                onDismiss={() => setMessage(null)}
                            >
                                {message.text}
                            </Banner>
                        </Box>
                    )}

                    <Card>
                        <BlockStack gap="400">
                            {/* Filters */}
                            <InlineStack gap="400" align="start">
                                <Box minWidth="200px">
                                    <TextField
                                        label="Search reviews"
                                        value={searchQuery}
                                        onChange={setSearchQuery}
                                        placeholder="Search by author or content..."
                                        autoComplete="off"
                                        clearButton
                                        onClearButtonClick={() => setSearchQuery('')}
                                    />
                                </Box>
                                <Box minWidth="150px">
                                    <Select
                                        label="Filter by rating"
                                        options={[
                                            { label: 'All Ratings', value: 'all' },
                                            { label: '5 Stars', value: '5' },
                                            { label: '4 Stars', value: '4' },
                                            { label: '3 Stars', value: '3' },
                                            { label: '2 Stars', value: '2' },
                                            { label: '1 Star', value: '1' },
                                        ]}
                                        value={ratingFilter}
                                        onChange={setRatingFilter}
                                    />
                                </Box>
                            </InlineStack>

                            {/* Reviews List */}
                            {isLoading ? (
                                <Box padding="800">
                                    <InlineStack align="center">
                                        <Spinner size="large" />
                                    </InlineStack>
                                </Box>
                            ) : filteredReviews.length === 0 ? (
                                <EmptyState
                                    heading="No reviews found"
                                    image=""
                                >
                                    <p>Import some reviews from the dashboard to get started.</p>
                                </EmptyState>
                            ) : (
                                <BlockStack gap="400">
                                    {filteredReviews.map((review) => (
                                        <Card key={review.id}>
                                            <BlockStack gap="300">
                                                {/* Header */}
                                                <InlineStack align="space-between">
                                                    <InlineStack gap="200" align="center">
                                                        <Text as="span" variant="headingSm" fontWeight="bold">
                                                            {review.author_name || 'Anonymous'}
                                                        </Text>
                                                        {review.verified_purchase && (
                                                            <Badge tone="success">Verified</Badge>
                                                        )}
                                                        <Badge tone={review.is_visible ? 'info' : 'attention'}>
                                                            {review.is_visible ? 'Visible' : 'Hidden'}
                                                        </Badge>
                                                    </InlineStack>
                                                    <InlineStack gap="200">
                                                        <Button
                                                            icon={review.is_visible ? HideIcon : ViewIcon}
                                                            onClick={() => handleToggleVisibility(review)}
                                                            variant="plain"
                                                        >
                                                            {review.is_visible ? 'Hide' : 'Show'}
                                                        </Button>
                                                        <Button
                                                            icon={DeleteIcon}
                                                            onClick={() => {
                                                                setSelectedReview(review);
                                                                setShowDeleteModal(true);
                                                            }}
                                                            variant="plain"
                                                            tone="critical"
                                                        >
                                                            Delete
                                                        </Button>
                                                    </InlineStack>
                                                </InlineStack>

                                                {/* Rating & Date */}
                                                <InlineStack gap="400">
                                                    <Text as="span" variant="bodyMd">
                                                        {renderStars(review.rating)} ({review.rating}/5)
                                                    </Text>
                                                    <Text as="span" variant="bodySm" tone="subdued">
                                                        {formatDate(review.review_date || review.created_at)}
                                                    </Text>
                                                    <Text as="span" variant="bodySm" tone="subdued">
                                                        via {review.provider}
                                                    </Text>
                                                </InlineStack>

                                                {/* Title */}
                                                {review.title && (
                                                    <Text as="p" variant="bodyMd" fontWeight="semibold">
                                                        {review.title}
                                                    </Text>
                                                )}

                                                {/* Body */}
                                                <Text as="p" variant="bodyMd">
                                                    {review.body}
                                                </Text>

                                                {/* Images */}
                                                {review.media_urls && review.media_urls.length > 0 && (
                                                    <InlineStack gap="200">
                                                        {review.media_urls.map((url, index) => (
                                                            <Thumbnail
                                                                key={index}
                                                                source={url}
                                                                alt={`Review image ${index + 1}`}
                                                                size="medium"
                                                            />
                                                        ))}
                                                    </InlineStack>
                                                )}
                                            </BlockStack>
                                        </Card>
                                    ))}
                                </BlockStack>
                            )}
                        </BlockStack>
                    </Card>
                </Layout.Section>

                {/* Stats Sidebar */}
                <Layout.Section variant="oneThird">
                    <Card>
                        <BlockStack gap="300">
                            <Text as="h2" variant="headingMd">Quick Actions</Text>
                            <Button url="/dashboard" fullWidth>
                                ← Back to Import
                            </Button>
                            <Button onClick={fetchReviews} fullWidth variant="secondary">
                                Refresh Reviews
                            </Button>
                        </BlockStack>
                    </Card>

                    <Box paddingBlockStart="400">
                        <Card>
                            <BlockStack gap="300">
                                <Text as="h2" variant="headingMd">Statistics</Text>
                                <BlockStack gap="100">
                                    <InlineStack align="space-between">
                                        <Text as="span">Total Reviews</Text>
                                        <Text as="span" fontWeight="bold">{reviews.length}</Text>
                                    </InlineStack>
                                    <InlineStack align="space-between">
                                        <Text as="span">Visible</Text>
                                        <Text as="span" fontWeight="bold">
                                            {reviews.filter(r => r.is_visible).length}
                                        </Text>
                                    </InlineStack>
                                    <InlineStack align="space-between">
                                        <Text as="span">Hidden</Text>
                                        <Text as="span" fontWeight="bold">
                                            {reviews.filter(r => !r.is_visible).length}
                                        </Text>
                                    </InlineStack>
                                    <InlineStack align="space-between">
                                        <Text as="span">5 Stars</Text>
                                        <Text as="span" fontWeight="bold">
                                            {reviews.filter(r => r.rating === 5).length}
                                        </Text>
                                    </InlineStack>
                                    <InlineStack align="space-between">
                                        <Text as="span">4 Stars</Text>
                                        <Text as="span" fontWeight="bold">
                                            {reviews.filter(r => r.rating === 4).length}
                                        </Text>
                                    </InlineStack>
                                </BlockStack>
                            </BlockStack>
                        </Card>
                    </Box>
                </Layout.Section>
            </Layout>

            {/* Delete Confirmation Modal */}
            <Modal
                open={showDeleteModal}
                onClose={() => {
                    setShowDeleteModal(false);
                    setSelectedReview(null);
                }}
                title="Delete Review?"
                primaryAction={{
                    content: 'Delete',
                    destructive: true,
                    onAction: handleDelete,
                }}
                secondaryActions={[
                    {
                        content: 'Cancel',
                        onAction: () => {
                            setShowDeleteModal(false);
                            setSelectedReview(null);
                        },
                    },
                ]}
            >
                <Modal.Section>
                    <Text as="p">
                        Are you sure you want to delete this review by{' '}
                        <strong>{selectedReview?.author_name || 'Anonymous'}</strong>?
                        This action cannot be undone.
                    </Text>
                </Modal.Section>
            </Modal>
        </Page>
    );
}
