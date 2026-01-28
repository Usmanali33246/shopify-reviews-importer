'use client';

import { AppProvider } from '@shopify/polaris';
import '@shopify/polaris/build/esm/styles.css';
import enTranslations from '@shopify/polaris/locales/en.json';

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <head>
                <meta charSet="utf-8" />
                <meta name="viewport" content="width=device-width, initial-scale=1" />
                <title>Review Importer - Shopify App</title>
            </head>
            <body style={{ margin: 0, padding: 0 }}>
                <AppProvider i18n={enTranslations}>
                    {children}
                </AppProvider>
            </body>
        </html>
    );
}
