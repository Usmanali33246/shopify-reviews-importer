import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
    const response = NextResponse.next();

    // Allow Shopify to embed this app in an iframe
    const cspHeader = `frame-ancestors https://*.myshopify.com https://admin.shopify.com https://cloud.shopify.com;`;

    response.headers.set('Content-Security-Policy', cspHeader);

    // Remove X-Frame-Options to allow iframe embedding
    response.headers.delete('X-Frame-Options');

    return response;
}

export const config = {
    matcher: '/:path*',
};
