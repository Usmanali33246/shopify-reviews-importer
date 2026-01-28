// =========================================
// Provider Registry
// =========================================
// Central registry for all review providers

import { ReviewProvider } from './types';
import { demoProvider } from './demo-provider';

// Future providers will be added here:
// import { amazonProvider } from './amazon-provider';
// import { trustpilotProvider } from './trustpilot-provider';

/**
 * List of all available providers
 */
export const providers: ReviewProvider[] = [
    demoProvider,
    // Future: amazonProvider,
    // Future: trustpilotProvider,
    // Future: judgeProvider,
    // Future: yotpoProvider,
];

/**
 * Select a provider based on URL pattern
 * @param url - Source URL to match
 * @returns Matching provider or null if none found
 */
export function selectProvider(url: string): ReviewProvider | null {
    return providers.find(provider => provider.canHandle(url)) || null;
}

/**
 * Get provider by name
 * @param name - Provider name (e.g., "demo", "amazon")
 * @returns Provider instance or null
 */
export function getProviderByName(name: string): ReviewProvider | null {
    return providers.find(provider => provider.name === name) || null;
}

/**
 * Get all enabled providers (for UI display)
 */
export function getAllProviders(): ReviewProvider[] {
    return providers;
}

/**
 * Check if a URL is supported by any provider
 */
export function isUrlSupported(url: string): boolean {
    return selectProvider(url) !== null;
}

/**
 * Supported providers documentation
 */
export const SUPPORTED_PROVIDERS = {
    demo: {
        name: 'Demo Provider',
        status: 'active',
        urlPattern: 'demo.example.com/*, test.example.com/*',
        method: 'Mock data generator',
        notes: 'Returns realistic mock reviews for testing',
    },
    // Future providers
    amazon: {
        name: 'Amazon',
        status: 'planned',
        urlPattern: 'amazon.com/*/product-reviews/*',
        method: 'Product Advertising API',
        notes: 'Requires API key and approval',
    },
    trustpilot: {
        name: 'Trustpilot',
        status: 'planned',
        urlPattern: 'trustpilot.com/review/*',
        method: 'Business API',
        notes: 'Requires account and API access',
    },
    judge: {
        name: 'Judge.me',
        status: 'planned',
        urlPattern: 'judge.me/*',
        method: 'Public API',
        notes: 'Requires integration key',
    },
};
