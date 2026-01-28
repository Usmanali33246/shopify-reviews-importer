
import React from 'react';

export default function PrivacyPolicy() {
    return (
        <div style={{ padding: '40px', maxWidth: '800px', margin: '0 auto', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
            <h1>Privacy Policy</h1>
            <p><strong>Last Updated: January 28, 2026</strong></p>

            <h2>Introduction</h2>
            <p>This Privacy Policy describes how Review Importer ("we", "our", or "us") collects, uses, and protects information when you use our Shopify application.</p>

            <h2>Information We Collect</h2>

            <h3>Shop Information</h3>
            <ul>
                <li>Shop domain name</li>
                <li>Installation date and status</li>
                <li>App configuration settings</li>
            </ul>

            <h3>Product Information</h3>
            <ul>
                <li>Product IDs, titles, and handles</li>
                <li>Product metadata (for displaying review statistics)</li>
            </ul>

            <h3>Review Content</h3>
            <ul>
                <li>Rating (1-5 stars)</li>
                <li>Review title and body text</li>
                <li>Public author display names (if available)</li>
                <li>Review dates</li>
                <li>Verification status</li>
                <li>Public media URLs (images/videos in reviews)</li>
            </ul>

            <h2>Information We DO NOT Collect</h2>
            <p>We are committed to privacy and <strong>DO NOT</strong> collect, store, or process:</p>
            <ul>
                <li>❌ Customer email addresses</li>
                <li>❌ Customer phone numbers</li>
                <li>❌ Customer physical addresses</li>
                <li>❌ Payment information</li>
                <li>❌ Order details</li>
                <li>❌ Any personally identifiable customer information (PII)</li>
            </ul>

            <h2>How We Use Information</h2>
            <p>We use the collected information to:</p>
            <ol>
                <li><strong>Provide Services</strong>: Import and display product reviews</li>
                <li><strong>Analytics</strong>: Generate review statistics (average rating, count)</li>
                <li><strong>Improvement</strong>: Enhance app functionality and user experience</li>
            </ol>

            <h2>Data Storage</h2>
            <ul>
                <li>All data is stored securely in encrypted databases</li>
                <li>We use Supabase (PostgreSQL) with industry-standard security</li>
                <li>Data is isolated per shop (multi-tenant architecture)</li>
                <li>Session data is encrypted and securely managed</li>
            </ul>

            <h2>Data Retention</h2>
            <ul>
                <li><strong>Active Installations</strong>: Data is retained as long as the app is installed</li>
                <li><strong>After Uninstall</strong>: Data is automatically deleted 48 hours after app uninstallation</li>
                <li><strong>Manual Deletion</strong>: Merchants can delete all data anytime via app settings</li>
            </ul>

            <h2>Your Rights (GDPR Compliance)</h2>
            <p>You have the right to:</p>
            <ol>
                <li><strong>Access</strong>: Request a copy of all your data</li>
                <li><strong>Deletion</strong>: Request deletion of all your data</li>
                <li><strong>Portability</strong>: Export your data in machine-readable format</li>
            </ol>

            <h3>How to Exercise Your Rights</h3>
            <ul>
                <li><strong>In-App</strong>: Use the "Export Data" or "Delete All Data" buttons in Settings</li>
                <li><strong>Email</strong>: Contact us at support@reviewimporter.com</li>
                <li><strong>Shopify</strong>: We respond to all mandatory Shopify GDPR webhooks</li>
            </ul>

            <h2>Data Sharing</h2>
            <p>We <strong>DO NOT</strong>:</p>
            <ul>
                <li>Sell your data to third parties</li>
                <li>Share your data for marketing purposes</li>
                <li>Use your data for purposes other than providing our service</li>
            </ul>

            <p>We <strong>MAY</strong> share data:</p>
            <ul>
                <li>With Supabase (our hosting provider) for data storage</li>
                <li>When required by law or valid legal process</li>
            </ul>

            <h2>Security</h2>
            <p>We implement industry-standard security measures:</p>
            <ul>
                <li>HTTPS encryption for all data transmission</li>
                <li>Encrypted database storage</li>
                <li>Regular security updates</li>
                <li>Access controls and authentication</li>
                <li>HMAC verification for webhooks</li>
            </ul>

            <h2>Cookies and Tracking</h2>
            <ul>
                <li>We DO NOT use cookies for tracking</li>
                <li>Session management uses Shopify-approved session tokens</li>
                <li>No third-party analytics or tracking scripts</li>
            </ul>

            <h2>Children's Privacy</h2>
            <p>Our service is not directed to children under 13. We do not knowingly collect information from children.</p>

            <h2>Changes to This Policy</h2>
            <p>We may update this policy occasionally. Changes will be posted on this page with an updated "Last Updated" date.</p>

            <h2>Third-Party Services</h2>
            <p>We use the following third-party services:</p>
            <ul>
                <li><strong>Shopify</strong>: E-commerce platform (covered by Shopify's privacy policy)</li>
                <li><strong>Supabase</strong>: Database hosting (covered by Supabase's privacy policy)</li>
            </ul>

            <h2>Contact Us</h2>
            <p>For privacy-related questions or requests:</p>
            <ul>
                <li><strong>Email</strong>: support@reviewimporter.com</li>
                <li><strong>App Support</strong>: Via Shopify App Store listing</li>
            </ul>

            <hr style={{ margin: '40px 0' }} />

            <p><em>This privacy policy is part of our Terms of Service.</em></p>
        </div>
    );
}
