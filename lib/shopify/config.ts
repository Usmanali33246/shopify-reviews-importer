// =========================================
// Shopify API Configuration
// =========================================
// App Store Ready: Session tokens + OAuth

import { shopifyApi, ApiVersion, LATEST_API_VERSION } from '@shopify/shopify-api';
import '@shopify/shopify-api/adapters/node';
import { SupabaseSessionStorage } from './session-storage';

const {
    SHOPIFY_API_KEY,
    SHOPIFY_API_SECRET,
    SHOPIFY_SCOPES,
    SHOPIFY_APP_URL,
    SHOPIFY_API_VERSION,
} = process.env;

if (!SHOPIFY_API_KEY) {
    throw new Error('Missing env.SHOPIFY_API_KEY');
}

if (!SHOPIFY_API_SECRET) {
    throw new Error('Missing env.SHOPIFY_API_SECRET');
}

if (!SHOPIFY_SCOPES) {
    throw new Error('Missing env.SHOPIFY_SCOPES');
}

if (!SHOPIFY_APP_URL) {
    throw new Error('Missing env.SHOPIFY_APP_URL');
}

// Initialize Shopify API
export const shopify = shopifyApi({
    apiKey: SHOPIFY_API_KEY,
    apiSecretKey: SHOPIFY_API_SECRET,
    scopes: SHOPIFY_SCOPES.split(','),
    hostName: SHOPIFY_APP_URL.replace(/https?:\/\//, ''),
    hostScheme: 'https',
    apiVersion: (SHOPIFY_API_VERSION as ApiVersion) || LATEST_API_VERSION,
    isEmbeddedApp: true,
    sessionStorage: new SupabaseSessionStorage(),
});

// Export configuration values
export const config = {
    apiKey: SHOPIFY_API_KEY,
    apiSecret: SHOPIFY_API_SECRET,
    scopes: SHOPIFY_SCOPES.split(','),
    appUrl: SHOPIFY_APP_URL,
    apiVersion: SHOPIFY_API_VERSION || LATEST_API_VERSION,
};
