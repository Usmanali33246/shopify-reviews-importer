'use client';

import { AppProvider } from '@shopify/polaris';
import '@shopify/polaris/build/esm/styles.css';
import enTranslations from '@shopify/polaris/locales/en.json';
import { useEffect, useState } from 'react';

// For Shopify embedded apps with App Bridge v4, we need to:
// 1. Use Polaris for UI components
// 2. App Bridge v4 auto-initializes when loaded via the Shopify CDN in embedded mode

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

    return (
        <html lang="en">
            <head>
                <meta charSet="utf-8" />
                <meta name="viewport" content="width=device-width, initial-scale=1" />
                <title>Review Importer - Shopify App</title>
                {/* App Bridge CDN - auto-initializes in embedded mode */}
                <script
                    src="https://cdn.shopify.com/shopifycloud/app-bridge.js"
                    data-api-key={process.env.NEXT_PUBLIC_SHOPIFY_API_KEY}
                />
            </head>
            <body style={{ margin: 0, padding: 0 }}>
                {isClient ? (
                    <AppProvider i18n={enTranslations}>
                        {children}
                    </AppProvider>
                ) : (
                    <div style={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        height: '100vh'
                    }}>
                        Loading...
                    </div>
                )}
            </body>
        </html>
    );
}
