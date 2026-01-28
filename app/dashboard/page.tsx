'use client';

import { useState, useEffect, useCallback } from 'react';
import {
    Page,
    Layout,
    Card,
    Text,
    TextField,
    Select,
    Button,
    Banner,
    BlockStack,
    InlineStack,
    Box,
    ProgressBar,
    DataTable,
    Badge,
    Spinner,
} from '@shopify/polaris';

interface Stats {
    totalReviews: number;
    importsToday: number;
    averageRating: number;
}

interface ImportResult {
    success: boolean;
    message: string;
    imported?: number;
    skipped?: number;
}

export default function DashboardPage() {
    const [productId, setProductId] = useState('');
    const [sourceUrl, setSourceUrl] = useState('');
    const [ratingFilter, setRatingFilter] = useState('four_to_five');
    const [isImporting, setIsImporting] = useState(false);
    const [progress, setProgress] = useState(0);
    const [result, setResult] = useState<ImportResult | null>(null);
    const [stats, setStats] = useState<Stats>({ totalReviews: 0, importsToday: 0, averageRating: 0 });
    const [isLoadingStats, setIsLoadingStats] = useState(true);

    // Get shop domain from URL or use default for development
    const getShopDomain = () => {
        if (typeof window !== 'undefined') {
            // Try to get from URL params first
            const urlParams = new URLSearchParams(window.location.search);
            const shop = urlParams.get('shop');
            if (shop) return shop;

            // Check if embedded in Shopify
            if (window.location.hostname.includes('myshopify.com')) {
                return window.location.hostname;
            }
        }
        // Default for development
        return 'review-importer.myshopify.com';
    };

    const ratingOptions = [
        { label: '5 Stars Only', value: 'only_5' },
        { label: '4-5 Stars', value: 'four_to_five' },
        { label: '3-5 Stars', value: 'three_to_five' },
    ];

    // Fetch stats from API
    const fetchStats = useCallback(async () => {
        try {
            setIsLoadingStats(true);
            const shopDomain = getShopDomain();
            const response = await fetch(`/api/stats?shop=${encodeURIComponent(shopDomain)}`);

            if (response.ok) {
                const data = await response.json();
                setStats({
                    totalReviews: data.totalReviews || 0,
                    importsToday: data.importsToday || 0,
                    averageRating: data.averageRating || 0,
                });
            }
        } catch (error) {
            console.error('Error fetching stats:', error);
        } finally {
            setIsLoadingStats(false);
        }
    }, []);

    useEffect(() => {
        fetchStats();
    }, [fetchStats]);

    const handleImport = async () => {
        if (!productId || !sourceUrl) {
            setResult({ success: false, message: 'Please enter Product ID and Source URL' });
            return;
        }

        setIsImporting(true);
        setProgress(0);
        setResult(null);

        // Simulate progress
        const progressInterval = setInterval(() => {
            setProgress((prev) => {
                if (prev >= 90) {
                    clearInterval(progressInterval);
                    return 90;
                }
                return prev + 10;
            });
        }, 300);

        try {
            const shopDomain = getShopDomain();

            const response = await fetch('/api/scrape', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    shopDomain,
                    productId,
                    sourceUrl,
                    ratingFilter,
                }),
            });

            clearInterval(progressInterval);
            setProgress(100);

            const data = await response.json();

            if (response.ok && data.success) {
                setResult({
                    success: true,
                    message: data.message,
                    imported: data.imported,
                    skipped: data.skipped,
                });
                // Refresh stats after successful import
                fetchStats();
            } else {
                setResult({
                    success: false,
                    message: data.error || 'Import failed',
                });
            }
        } catch (error) {
            clearInterval(progressInterval);
            console.error('Import error:', error);
            setResult({
                success: false,
                message: 'Failed to connect to server',
            });
        } finally {
            setIsImporting(false);
        }
    };

    return (
        <Page title="Review Importer" subtitle="Import product reviews from external sources">
            <Layout>
                <Layout.Section>
                    {result && (
                        <Box paddingBlockEnd="400">
                            <Banner
                                title={result.success ? 'Import Complete' : 'Error'}
                                tone={result.success ? 'success' : 'critical'}
                                onDismiss={() => setResult(null)}
                            >
                                <p>{result.message}</p>
                                {result.imported !== undefined && (
                                    <p>Imported: {result.imported} | Skipped: {result.skipped}</p>
                                )}
                            </Banner>
                        </Box>
                    )}

                    <Card>
                        <BlockStack gap="400">
                            <Text as="h2" variant="headingMd">
                                Import Reviews
                            </Text>

                            <TextField
                                label="Shopify Product ID"
                                value={productId}
                                onChange={setProductId}
                                placeholder="9126303826173"
                                helpText="Enter the Shopify product numeric ID (from Products page URL)"
                                autoComplete="off"
                            />

                            <TextField
                                label="Source URL"
                                value={sourceUrl}
                                onChange={setSourceUrl}
                                placeholder="https://demo.example.com/product/123"
                                helpText="URL of the product page to import reviews from (use demo.example.com for testing)"
                                autoComplete="off"
                            />

                            <Select
                                label="Rating Filter"
                                options={ratingOptions}
                                value={ratingFilter}
                                onChange={setRatingFilter}
                                helpText="Only import reviews with selected star ratings"
                            />

                            {isImporting && (
                                <Box paddingBlockStart="200">
                                    <BlockStack gap="200">
                                        <Text as="p" variant="bodySm">
                                            Importing reviews... {progress}%
                                        </Text>
                                        <ProgressBar progress={progress} size="small" />
                                    </BlockStack>
                                </Box>
                            )}

                            <InlineStack align="end">
                                <Button
                                    variant="primary"
                                    onClick={handleImport}
                                    loading={isImporting}
                                    disabled={isImporting}
                                >
                                    Import Reviews
                                </Button>
                            </InlineStack>
                        </BlockStack>
                    </Card>
                </Layout.Section>

                <Layout.Section variant="oneThird">
                    <Card>
                        <BlockStack gap="300">
                            <Text as="h2" variant="headingMd">
                                Quick Stats
                            </Text>
                            {isLoadingStats ? (
                                <Box padding="400">
                                    <InlineStack align="center">
                                        <Spinner size="small" />
                                    </InlineStack>
                                </Box>
                            ) : (
                                <BlockStack gap="200">
                                    <InlineStack align="space-between">
                                        <Text as="span" variant="bodyMd">Total Reviews</Text>
                                        <Text as="span" variant="bodyMd" fontWeight="bold">{stats.totalReviews}</Text>
                                    </InlineStack>
                                    <InlineStack align="space-between">
                                        <Text as="span" variant="bodyMd">Imports Today</Text>
                                        <Text as="span" variant="bodyMd" fontWeight="bold">{stats.importsToday}</Text>
                                    </InlineStack>
                                    <InlineStack align="space-between">
                                        <Text as="span" variant="bodyMd">Average Rating</Text>
                                        <Text as="span" variant="bodyMd" fontWeight="bold">
                                            {stats.averageRating > 0 ? `${stats.averageRating} ⭐` : '-'}
                                        </Text>
                                    </InlineStack>
                                    <Box paddingBlockStart="200">
                                        <Button url="/dashboard/reviews" fullWidth>
                                            Manage Reviews →
                                        </Button>
                                    </Box>
                                </BlockStack>
                            )}
                        </BlockStack>
                    </Card>

                    <Box paddingBlockStart="400">
                        <Card>
                            <BlockStack gap="300">
                                <Text as="h2" variant="headingMd">
                                    Supported Providers
                                </Text>
                                <BlockStack gap="100">
                                    <InlineStack gap="200">
                                        <Badge tone="success">Active</Badge>
                                        <Text as="p" variant="bodySm">Demo Provider (for testing)</Text>
                                    </InlineStack>
                                    <InlineStack gap="200">
                                        <Badge tone="attention">Coming Soon</Badge>
                                        <Text as="p" variant="bodySm">Amazon</Text>
                                    </InlineStack>
                                    <InlineStack gap="200">
                                        <Badge tone="attention">Coming Soon</Badge>
                                        <Text as="p" variant="bodySm">AliExpress</Text>
                                    </InlineStack>
                                    <InlineStack gap="200">
                                        <Badge tone="attention">Coming Soon</Badge>
                                        <Text as="p" variant="bodySm">Trustpilot</Text>
                                    </InlineStack>
                                </BlockStack>
                            </BlockStack>
                        </Card>
                    </Box>

                    <Box paddingBlockStart="400">
                        <Card>
                            <BlockStack gap="300">
                                <Text as="h2" variant="headingMd">
                                    How to Use
                                </Text>
                                <BlockStack gap="100">
                                    <Text as="p" variant="bodySm">1. Go to Products in Shopify Admin</Text>
                                    <Text as="p" variant="bodySm">2. Click on a product, copy ID from URL</Text>
                                    <Text as="p" variant="bodySm">3. Paste Product ID above</Text>
                                    <Text as="p" variant="bodySm">4. Enter source URL (use demo.example.com)</Text>
                                    <Text as="p" variant="bodySm">5. Click Import Reviews</Text>
                                </BlockStack>
                            </BlockStack>
                        </Card>
                    </Box>
                </Layout.Section>
            </Layout>
        </Page>
    );
}
