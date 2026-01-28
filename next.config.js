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

    // Security headers for Shopify embedding
    async headers() {
        return [
            {
                source: '/:path*',
                headers: [
                    {
                        key: 'Content-Security-Policy',
                        value: "frame-ancestors https://*.myshopify.com https://admin.shopify.com;",
                    },
                ],
            },
        ];
    },
};

module.exports = nextConfig;
