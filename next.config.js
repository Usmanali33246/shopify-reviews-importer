/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,

    // Allow Shopify domains for images if needed
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: '*.myshopify.com',
            },
            {
                protocol: 'https',
                hostname: 'cdn.shopify.com',
            },
        ],
    },

    // Security headers are handled in middleware.ts to allow X-Frame-Options deletion
    // async headers() { ... }
};

module.exports = nextConfig;
