# Shopify Review Importer

**App Store-Ready** Shopify embedded app for importing product reviews from external sources with GDPR compliance, merchant controls, and storefront display.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![Next.js](https://img.shields.io/badge/Next.js-15.1-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)
![License](https://img.shields.io/badge/license-MIT-green)

---

## 🎯 Features

### For Merchants
- ✅ **Product Review Import** - Import reviews from supported external sources
- ✅ **Rating Filters** - Choose to import only 5-star, 3-5 star, or 4-5 star reviews
- ✅ **Review Management** - View, hide, or delete imported reviews
- ✅ **Storefront Display** - Display reviews on product pages via theme app extension
- ✅ **Progress Tracking** - Real-time import progress and status
- ✅ **Data Controls** - Export or delete all data with one click

### For Developers
- ✅ **App Store Compliant** - Meets all Shopify App Store requirements
- ✅ **Session Tokens** - Proper embedded app authentication
- ✅ **GDPR Compliance** - Mandatory webhooks for data requests and deletion
- ✅ **No Customer PII** - Reviews contain only public data
- ✅ **Provider Architecture** - Extensible system for adding new sources
- ✅ **TypeScript** - Full type safety
- ✅ **Supabase** - Reliable PostgreSQL database

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Shopify Admin (Embedded)                  │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  Dashboard  │  │   Reviews    │  │   Settings   │      │
│  │  (Import)   │  │ (Management) │  │ (Data Ctrl)  │      │
│  └─────────────┘  └──────────────┘  └──────────────┘      │
└───────────────────────────┬─────────────────────────────────┘
                            │ Session Tokens
┌───────────────────────────▼─────────────────────────────────┐
│                  Next.js App (Hosted)                        │
│  ┌────────────┐  ┌───────────┐  ┌──────────────┐          │
│  │   Auth     │  │    API    │  │  Compliance  │          │
│  │ (OAuth +   │  │  Routes   │  │  Webhooks    │          │
│  │  Tokens)   │  │(Import etc)│  │  (GDPR)      │          │
│  └────────────┘  └───────────┘  └──────────────┘          │
│  ┌────────────────────────────────────────────┐            │
│  │        Provider System                      │            │
│  │  ┌─────────┐  ┌─────────┐  ┌─────────┐   │            │
│  │  │  Demo   │  │ Future  │  │ Future  │   │            │
│  │  └─────────┘  └─────────┘  └─────────┘   │            │
│  └────────────────────────────────────────────┘            │
└───────────────────────────┬─────────────────────────────────┘
                            │
┌───────────────────────────▼─────────────────────────────────┐
│                    Supabase (PostgreSQL)                     │
│  ┌─────────┐  ┌─────────┐  ┌────────┐  ┌─────────────┐   │
│  │  Shops  │  │Reviews  │  │Imports │  │Data Requests│   │
│  │(NO PII) │  │(NO PII) │  │(Logs)  │  │(GDPR Log)   │   │
│  └─────────┘  └─────────┘  └────────┘  └─────────────┘   │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                  Storefront (Theme Extension)                │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Reviews Block (App Proxy → Secure API Access)      │  │
│  │  • Star ratings  • Reviews list  • Pagination       │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

---

## 📋 App Store Compliance

| Requirement | Status | Implementation |
|-------------|--------|----------------|
| Session Tokens | ✅ | `lib/shopify/session-tokens.ts` |
| OAuth 2.0 | ✅ | `app/api/auth/` |
| Mandatory Webhooks | ✅ | `app/api/webhooks/` |
| Privacy Policy | ✅ | `app/privacy-policy/page.tsx` |
| No Customer PII | ✅ | Database schema + validation |
| GDPR Export | ✅ | `lib/compliance/data-export.ts` |
| GDPR Deletion | ✅ | `lib/compliance/data-deletion.ts` |
| Merchant Controls | ✅ | `components/ReviewsManagement.tsx` |
| Theme Extension | ✅ | `extensions/review-block/` |
| App Proxy | ✅ | `app/api/app-proxy/` |

---

## 🚀 Quick Start

### Prerequisites

1. **Node.js 18+**
   ```bash
   node --version  # Should be >= 18.0.0
   ```

2. **Shopify Partners Account**
   - Sign up at [partners.shopify.com](https://partners.shopify.com)
   - Create a development store

3. **Supabase Project**
   - Create at [supabase.com](https://supabase.com)
   - Note your Project URL and API keys

4. **Shopify CLI**
   ```bash
   npm install -g @shopify/cli@latest
   shopify version
   ```

### Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Set Up Environment**
   ```bash
   cp .env.example .env.local
   ```

   Edit `.env.local` with your credentials:
   ```env
   # Shopify (from Partners dashboard)
   SHOPIFY_API_KEY=your_api_key
   SHOPIFY_API_SECRET=your_api_secret
   SHOPIFY_SCOPES=read_products,write_products,write_content
   SHOPIFY_APP_URL=https://your-ngrok-url.ngrok.io
   
   # Supabase (from Supabase project settings)
   SUPABASE_URL=https://xxxxx.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   DATABASE_URL=postgresql://postgres:[password]@db.xxxxx.supabase.co:5432/postgres
   
   # App
   NODE_ENV=development
   NEXT_PUBLIC_SHOPIFY_API_KEY=your_api_key
   NEXT_PUBLIC_APP_URL=https://your-ngrok-url.ngrok.io
   ```

3. **Run Database Migrations**
   
   First, create the sessions table:
   ```sql
   CREATE TABLE shopify_sessions (
     id TEXT PRIMARY KEY,
     shop TEXT NOT NULL,
     state TEXT NOT NULL,
     is_online BOOLEAN DEFAULT FALSE,
     scope TEXT,
     expires TIMESTAMPTZ,
     access_token TEXT,
     user_id TEXT,
     created_at TIMESTAMPTZ DEFAULT NOW(),
     updated_at TIMESTAMPTZ DEFAULT NOW()
   );
   
   CREATE TABLE rate_limit_log (
     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
     key TEXT NOT NULL,
     shop_id UUID,
     created_at TIMESTAMPTZ DEFAULT NOW()
   );
   
   CREATE INDEX idx_rate_limit_key ON rate_limit_log(key, created_at);
   ```

   Then run the main migration:
   ```bash
   # Copy the SQL from supabase/migrations/001_initial_schema.sql
   # and run it in Supabase SQL Editor
   ```

4. **Start Development**
   ```bash
   # Terminal 1: Start Next.js
   npm run dev
   
   # Terminal 2: Start Shopify CLI (creates ngrok tunnel)
   npm run shopify
   ```

5. **Install in Dev Store**
   - Shopify CLI will provide a URL
   - Open that URL in your browser
   - Click "Install app"
   - Authorize the requested scopes

6. **Add Theme Extension**
   ```bash
   shopify app deploy
   ```
   
   Then in your dev store:
   - Go to **Online Store → Themes**
   - Click **Customize**
   - Navigate to a product page
   - Click **Add section** or **Add block**
   - Select **Apps → Review Block**
   - Save theme

---

## 📁 Project Structure

```
review/
├── app/                        # Next.js App Router
│   ├── api/                    # API routes
│   │   ├── auth/               # OAuth flow
│   │   │   ├── route.ts        # Initiate OAuth
│   │   │   └── callback/       #OAuth callback
│   │   │       └── route.ts
│   │   ├── import/             # Review import
│   │   │   └── route.ts
│   │   ├── reviews/            # Review CRUD
│   │   │   ├── route.ts        # List reviews
│   │   │   └── [id]/
│   │   │       └── route.ts    # Update/delete review
│   │   ├── imports/            # Import history
│   │   │   └── route.ts
│   │   ├── app-proxy/          # Storefront API (App Proxy)
│   │   │   └── reviews/
│   │   │       └── route.ts
│   │   └── webhooks/           # Shopify webhooks
│   │       ├── app-uninstalled/
│   │       ├── customers-data-request/
│   │       ├── customers-redact/
│   │       └── shop-redact/
│   ├── dashboard/              # Main import UI
│   ├── reviews/                # Review management
│   ├── settings/               # Settings & data controls
│   ├── privacy-policy/         # Public privacy policy
│   ├── layout.tsx              # Root layout
│   └── page.tsx                # Home (redirects)
├── components/                 # React components
│   ├── Dashboard.tsx
│   ├── ReviewsManagement.tsx
│   ├── Settings.tsx
│   └── ui/
├── extensions/                 # Shopify extensions
│   └── review-block/           # Theme app extension
│       ├── blocks/
│       │   └── reviews.liquid
│       ├── assets/
│       │   ├── reviews.css
│       │   ├── reviews.js
│       │   └── star-icon.svg
│       └── shopify.extension.toml
├── lib/                        # Utilities & business logic
│   ├── shopify/
│   │   ├── config.ts           # Shopify API setup
│   │   ├── session-storage.ts  # Supabase session storage
│   │   └── session-tokens.ts   # JWT verification
│   ├── providers/
│   │   ├── types.ts            # Provider interface
│   │   ├── demo-provider.ts    # MVP demo provider
│   │   └── registry.ts         # Provider registry
│   ├── compliance/
│   │   ├── data-export.ts      # GDPR export
│   │   └── data-deletion.ts    # GDPR deletion
│   ├── webhooks/
│   │   └── verify.ts           # HMAC verification
│   ├── db/
│   │   └── types.ts            # Database types
│   ├── supabase.ts             # Supabase client
│   ├── validation.ts           # Zod schemas
│   ├── rate-limiter.ts         # Rate limiting
│   └── logger.ts               # Structured logging
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql
├── .env.example                # Environment template
├── .gitignore
├── middleware.ts               # Session verification
├── next.config.js
├── package.json
├── shopify.app.toml            # Shopify app config
├── tsconfig.json
└── README.md
```

---

## 🔌 Supported Providers

### MVP (v1.0)

| Provider | Status | URL Pattern | Notes |
|----------|--------|-------------|-------|
| **Demo** | ✅ Active | `demo.example.com/*` | Mock data for testing |

**Demo Provider Usage:**
```
Source URL: https://demo.example.com/product/12345
Provider: Detected automatically
Returns: 20 realistic mock reviews (mix of ratings)
```

### Future Providers

| Provider | Status | Requirements |
|----------|--------|--------------|
| Amazon | 📋 Planned | Product Advertising API key + approval |
| Trustpilot | 📋 Planned | Business API account |
| Judge.me | 📋 Planned | Integration key |
| Yotpo | 📋 Planned | API credentials |
| AliExpress | 📋 Planned | Open Platform API access |

---

## 🎨 Using the App

### Import Reviews

1. **Open Dashboard** in Shopify Admin (Apps → Review Importer)
2. **Select Product** using the product picker
3. **Enter Source URL**:
   - For testing: `https://demo.example.com/product/123`
4. **Choose Rating Filter**:
   - Only 5-star
   - 3-5 stars
   - 4-5 stars
5. **Click "Import Reviews"**
6. **Monitor Progress** - real-time status updates
7. **View Results** - import summary with counts

### Manage Reviews

1. Navigate to **Reviews** page
2. **View all imported reviews** with filters
3. **Actions per review**:
   - Hide/Show (toggle visibility)
   - Delete (permanent removal)
4. **Bulk actions**:
   - Select multiple reviews
   - Hide or delete in bulk

### Display Reviews

1. In Shopify Admin, go to **Online Store → Themes**
2. Click **Customize** on your theme
3. Navigate to a **product page**
4. Click **Add block** in the product template
5. Select **Apps → Review Block**
6. Configure block settings:
   - Show/hide average rating
   - Reviews per page
   - Sort order
7. **Save** theme

Reviews will now display on product pages for products with imported reviews.

---

## 🔒 Security & Privacy

### Data We Store
- ✅ Shop domain and installation data
- ✅ Product information (ID, title, handle)
- ✅ Review content (rating, title, body)
- ✅ Public author display names

### Data We DON'T Store (GDPR Compliant)
- ❌ Customer email addresses
- ❌ Customer phone numbers
- ❌ Customer physical addresses
- ❌ Payment information
- ❌ Order details

### Security Measures
- ✅ Session token verification (not cookies)
- ✅ HMAC verification for webhooks
- ✅ Input validation on all endpoints
- ✅ Rate limiting per shop
- ✅ SQL injection protection (parameterized queries)
- ✅ No secrets in client code
- ✅ HTTPS required

### GDPR Compliance
- ✅ **Data Export**: Merchants can export all data
- ✅ **Data Deletion**: Merchants can delete all data
- ✅ **Automated Cleanup**: Data deleted 48 hours after uninstall
- ✅ **Mandatory Webhooks**: All compliance webhooks implemented

---

## 🌐 API Reference

### Import Reviews

```http
POST /api/import
Authorization: Bearer {session_token}
Content-Type: application/json

{
  "shop": "example.myshopify.com",
  "product_id": "gid://shopify/Product/123456789",
  "source_url": "https://demo.example.com/product/abc",
  "rating_filter": "only_5"
}
```

**Response:**
```json
{
  "import_id": "uuid",
  "total_found": 20,
  "imported": 15,
  "skipped_low_rating": 3,
  "skipped_duplicate": 2,
  "failed": 0,
  "status": "completed"
}
```

### Get Reviews

```http
GET /api/reviews?shop=example.myshopify.com&product_id=123&page=1&limit=20
Authorization: Bearer {session_token}
```

**Response:**
```json
{
  "reviews": [...],
  "total": 15,
  "page": 1,
  "limit": 20,
  "has_more": false
}
```

### Update Review Visibility

```http
PATCH /api/reviews/{id}
Authorization: Bearer {session_token}
Content-Type: application/json

{
  "is_visible": false
}
```

### Delete Review

```http
DELETE /api/reviews/{id}
Authorization: Bearer {session_token}
```

---

## 🚢 Deployment

### Option 1: Vercel (Recommended)

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Import to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import from GitHub
   - Configure environment variables (copy from `.env.local`)
   - Deploy

3. **Update Shopify App**
   - In Partners dashboard, update:
     - App URL: `https://your-app.vercel.app`
     - Redirect URLs: `https://your-app.vercel.app/api/auth/callback`
     - Webhook URLs: Update all webhook endpoints

4. **Deploy Extension**
   ```bash
   shopify app deploy
   ```

### Option 2: Railway

1. **Install Railway CLI**
   ```bash
   npm install -g @railway/cli
   railway login
   ```

2. **Deploy**
   ```bash
   railway init
   railway up
   ```

3. **Set Environment Variables**
   ```bash
   railway variables set SHOPIFY_API_KEY=xxx
   # ... set all variables
   ```

---

## 🧪 Testing

### Local Testing

```bash
# Run tests (when implemented)
npm test

# Type check
npm run type-check

# Lint
npm run lint
```

### Manual Testing Checklist

- [ ] Install app in dev store
- [ ] OAuth flow completes successfully
- [ ] Import reviews with demo provider
- [ ] Verify reviews appear in database
- [ ] Test all rating filters
- [ ] Import same reviews twice (deduplication)
- [ ] Hide/show reviews
- [ ] Delete reviews
- [ ] View reviews on storefront
- [ ] Test pagination
- [ ] Trigger app uninstall webhook
- [ ] Test data export
- [ ] Test data deletion

---

## 🐛 Troubleshooting

### Session Token Errors

**Problem**: "Session token verification failed"

**Solutions**:
- Verify `SHOPIFY_API_SECRET` is correct
- Ensure app is loaded in embedded context
- Check App Bridge is initialized properly
- Clear browser cache and reinstall app

### Reviews Not Displaying on Storefront

**Problem**: Reviews don't show on product page

**Solutions**:
- Verify extension is deployed: `shopify app deploy`
- Check App Proxy is configured in `shopify.app.toml`
- Ensure review block is added to product page in theme editor
- Check browser console for JavaScript errors
- Verify product has imported reviews

### Import Fails

**Problem**: Import shows "failed" status

**Solutions**:
- Check provider supports the URL (demo provider only for MVP)
- Verify rate limits not exceeded (10/hour)
- Check error message in import record
- Review server logs for detailed error

### Webhooks Not Received

**Problem**: Compliance webhooks not triggering

**Solutions**:
- Verify webhook URLs are HTTPS
- Check HMAC verification in webhook handlers
- Test webhooks in Partners dashboard
- Check webhook delivery attempts in Partners dashboard
- Verify database connection is working

---

## 📚 Resources

- [Shopify App Development Docs](https://shopify.dev/docs/apps)
- [Shopify Polaris Design System](https://polaris.shopify.com)
- [Shopify App Bridge](https://shopify.dev/docs/api/app-bridge)
- [Next.js Documentation](https://nextjs.org/docs)
- [Supabase Docs](https://supabase.com/docs)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

---

## 📄 License

MIT License - see LICENSE file for details

---

## 🤝 Support

- **Documentation**: This README
- **Issues**: [GitHub Issues](https://github.com/your-repo/issues)
- **Email**: support@your-app.com

---

## 🎉 What's Next?

After successful App Store approval, planned features include:

- 📊 **Analytics Dashboard** - Review performance metrics
- 🔄 **Auto-Sync** - Scheduled import updates
- 🎨 **Review Moderation** - Approve/reject before display
- 📧 **Email Notifications** - Import completion alerts
- 🌍 **Multi-Language** - Translate reviews
- 🤖 **Sentiment Analysis** - AI-powered insights
- 📤 **CSV Export** - Bulk review export
- 🔗 **More Providers** - Amazon, Trustpilot, etc.

---

**Built with ❤️ using Next.js, TypeScript, Shopify, and Supabase**
