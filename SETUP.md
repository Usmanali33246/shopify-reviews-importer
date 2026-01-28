# Complete Setup & Deployment Guide

## 📋 Prerequisites Checklist

Before starting, ensure you have:

- [ ] **Node.js 18+** installed (`node --version`)
- [ ] **npm** or **yarn** package manager
- [ ] **Git** for version control
- [ ] **Shopify Partners Account** ([partners.shopify.com](https://partners.shopify.com))
- [ ] **Development Store** created in Partners dashboard
- [ ] **Supabase Account** ([supabase.com](https://supabase.com))
- [ ] **Supabase Project** created
- [ ] **Supabase CLI** installed globally

---

## 🚀 Step 1: Install Supabase CLI

```bash
# Windows (PowerShell)
scoop install supabase

# macOS
brew install supabase/tap/supabase

# Linux
curl -fsSL https://raw.githubusercontent.com/supabase/cli/main/install.sh | sh

# Verify installation
supabase --version
```

---

## 🔧 Step 2: Install Shopify CLI

```bash
npm install -g @shopify/cli@latest

# Verify installation
shopify version
```

---

## 📦 Step 3: Project Setup

### 3.1 Clone and Install Dependencies

```bash
cd c:\Users\lenovo\Desktop\review
npm install
```

### 3.2 Configure Supabase

```bash
# Login to Supabase
supabase login

# Link to your project
supabase link --project-ref YOUR_PROJECT_REF
```

To get your `YOUR_PROJECT_REF`:
1. Go to your Supabase project dashboard
2. Project Settings → General
3. Copy the "Reference ID"

### 3.3 Run Database Migrations

```bash
# Push migrations to Supabase
npm run db:push

# Generate TypeScript types
npm run db:types
```

This will:
- Create all tables (shops, products, reviews, imports, etc.)
- Set up indexes for performance
- Apply RLS policies
- Generate TypeScript types in `lib/db/supabase-types.ts`

### 3.4 Set Up Environment Variables

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
# ===== SHOPIFY =====
# Get these from Partners Dashboard → Apps → [Your App]
SHOPIFY_API_KEY=your_api_key_here
SHOPIFY_API_SECRET=your_api_secret_here
SHOPIFY_SCOPES=read_products,write_products,write_content
SHOPIFY_APP_URL=https://your-ngrok-url.ngrok.io  # Will be provided by Shopify CLI
SHOPIFY_API_VERSION=2024-01

# ===== SUPABASE =====
# Get these from Supabase Dashboard → Project Settings → API
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
DATABASE_URL=postgresql://postgres:[password]@db.xxxxx.supabase.co:5432/postgres

# ===== APP CONFIGURATION =====
NODE_ENV=development
NEXT_PUBLIC_SHOPIFY_API_KEY=your_api_key_here
NEXT_PUBLIC_APP_URL=https://your-ngrok-url.ngrok.io

# ===== RATE LIMITS =====
RATE_LIMIT_IMPORTS_PER_HOUR=10
RATE_LIMIT_API_PER_MINUTE=100

# ===== DATA RETENTION =====
DEFAULT_DATA_RETENTION_DAYS=365
```

---

## 🏪 Step 4: Create Shopify App

### 4.1 Create App in Partners Dashboard

1. Go to [partners.shopify.com](https://partners.shopify.com)
2. Click **Apps** → **Create app**
3. Choose **Custom app** or **Public app**
4. Enter app name: "Review Importer"
5. Note down the **API key** and **API secret**

### 4.2 Configure App Settings

1. **App URL**: `https://your-domain.com` (temporary, will update after deployment)
2. **Allowed redirection URLs**:
   ```
   https://your-domain.com/api/auth/callback
   ```

3. **API scopes**:
   - `read_products`
   - `write_products`
   - `write_content`

4. **App distribution**: Development store (for testing)

### 4.3 Configure Webhooks

Add these webhook endpoints:

| Topic | URL |
|-------|-----|
| `app/uninstalled` | `https://your-domain.com/api/webhooks/app-uninstalled` |
| `customers/data_request` | `https://your-domain.com/api/webhooks/customers-data-request` |
| `customers/redact` | `https://your-domain.com/api/webhooks/customers-redact` |
| `shop/redact` | `https://your-domain.com/api/webhooks/shop-redact` |

---

## 💻 Step 5: Local Development

### 5.1 Start Development Server

Open **TWO terminal windows**:

#### Terminal 1: Next.js Dev Server
```bash
npm run dev
```

#### Terminal 2: Shopify CLI
```bash
npm run shopify
```

Shopify CLI will:
- Create an ngrok tunnel
- Provide a preview URL
- Update your `.env` with the tunnel URL

### 5.2 Install App in Dev Store

1. Shopify CLI will provide a URL like:
   ```
   https://partners.shopify.com/[org-id]/apps/[app-id]/test
   ```

2. Open that URL in your browser
3. Select your development store
4. Click **Install app**
5. Authorize the requested scopes

### 5.3 Test the App

1. App should open in Shopify Admin
2. Navigate to **Apps** → **Review Importer**
3. Try importing reviews:
   - Product ID: Any valid Shopify product GID
   - Source URL: `https://demo.example.com/product/123`
   - Rating Filter: Choose any option
   - Click **Import Reviews**

---

## 🎨 Step 6: Deploy Theme Extension

### 6.1 Deploy Extension

```bash
npm run deploy
```

This will:
- Build the theme extension
- Push it to Shopify
- Make it available in the theme editor

### 6.2 Add to Theme

1. In Shopify Admin, go to **Online Store** → **Themes**
2. Click **Customize** on your active theme
3. Navigate to a **product page**
4. Click **Add section** or **Add block**
5. Under **Apps**, select **Product Reviews**
6. Configure block settings:
   - Reviews per page: 10
   - Show rating summary: ✓
   - Sort order: Most recent
7. **Save** theme

### 6.3 Verify Storefront Display

1. Visit a product page in your store
2. Reviews should display if you've imported any
3. Test pagination (Load More button)
4. Check responsive design on mobile

---

## 🌐 Step 7: Production Deployment

### Option A: Deploy to Vercel

#### 7.1 Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit - Shopify Review Importer"
git branch -M main
git remote add origin https://github.com/your-username/review-importer.git
git push -u origin main
```

#### 7.2 Deploy to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click **New Project**
3. Import from GitHub
4. Select your repository
5. **Environment Variables**: Add all from `.env.local`
   - `SHOPIFY_API_KEY`
   - `SHOPIFY_API_SECRET`
   - All Supabase variables
   - etc.
6. Click **Deploy**

#### 7.3 Get Production URL

After deployment, Vercel provides:
```
https://review-importer-xxxxx.vercel.app
```

#### 7.4 Update Shopify App

1. Go to Partners Dashboard → Your App
2. Update **App URL**: `https://review-importer-xxxxx.vercel.app`
3. Update **Redirect URLs**:
   ```
   https://review-importer-xxxxx.vercel.app/api/auth/callback
   ```
4. Update **Webhook URLs** (all 4 endpoints)

#### 7.5 Update Environment Variables

In Vercel dashboard:
- Update `SHOPIFY_APP_URL` to Vercel URL
- Update `NEXT_PUBLIC_APP_URL` to Vercel URL

Redeploy:
```bash
vercel --prod
```

### Option B: Deploy to Railway

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Initialize
railway init

# Add environment variables
railway variables set SHOPIFY_API_KEY=xxx
railway variables set SHOPIFY_API_SECRET=xxx
# ... add all variables

# Deploy
railway up
```

Get production URL from Railway dashboard and update Shopify app settings accordingly.

---

## ✅ Step 8: App Store Submission

### 8.1 Pre-Submission Checklist

- [ ] All mandatory webhooks working
- [ ] Privacy policy accessible at `/privacy-policy`
- [ ] App tested thoroughly in dev store
- [ ] Session tokens working (not cookies)
- [ ] Theme extension functional
- [ ] No customer PII stored
- [ ] GDPR export/delete working
- [ ] Rate limiting active
- [ ] Error handling in place
- [ ] Logging functional

### 8.2 Prepare Listing

1. **App Name**: Review Importer
2. **Tagline**: Import product reviews from external sources
3. **Description**: Write compelling description
4. **Screenshots**: Take 5-7 screenshots (1600x1200):
   - Dashboard with import interface
   - Review management page
   - Settings page
   - Storefront review display
   - Import results
5. **Demo Video**: 30-60 second screen recording
6. **Support Email**: your-email@domain.com
7. **Privacy Policy URL**: `https://your-domain.com/privacy-policy`

### 8.3 Submit for Review

1. Go to Partners Dashboard → Apps → Your App
2. Click **Select sales channel**
3. Choose **Shopify App Store**
4. Fill out all required information
5. Submit for review

**Review Timeline**: 5-10 business days

### 8.4 App Store Requirements Met

| Requirement | Status |
|-------------|--------|
| Session Tokens |✅ Implemented in `lib/shopify/session-tokens.ts` |
| OAuth 2.0 | ✅ Implemented in `app/api/auth/` |
| Mandatory Webhooks | ✅ All 4 webhooks implemented |
| Privacy Policy | ✅ Available at `/privacy-policy` |
| No Customer PII | ✅ Database schema excludes PII |
| GDPR Export | ✅ `lib/compliance/data-export.ts` |
| GDPR Deletion | ✅ `lib/compliance/data-deletion.ts` |
| Merchant Controls | ✅ Delete/hide reviews, data export |
| Theme Extension | ✅ App block for Online Store 2.0 |
| App Proxy | ✅ Secure storefront API |

---

## 🔍 Step 9: Testing & Debugging

### Test OAuth Flow

```bash
# Uninstall and reinstall app
# Verify:
# - Redirect to Shopify works
# - Authorization completes
# - Shop record created in database
# - Webhooks registered
```

### Test Import

```bash
# Import reviews
# Verify:
# - Reviews appear in database
# - Deduplication works (import twice)
# - Rating filters work correctly
# - Import summary accurate
```

### Test Webhooks

Use Shopify Partners dashboard:
1. Go to App → Webhooks
2. Click "Send test webhook"
3. Verify webhook received and processed

### Check Logs

```bash
# Vercel logs
vercel logs --follow

# Railway logs
railway logs

# Supabase logs
# Check in Supabase Dashboard → Logs
```

---

## 📊 Step 10: Monitoring & Maintenance

### Database Monitoring

```bash
# Check database size
supabase db inspect

# View active connections
# Use Supabase Dashboard → Database → Connections
```

### Performance

- Monitor API response times
- Check Supabase query performance
- Review rate limit logs
- Optimize slow queries

### Regular Maintenance

- [ ] Weekly: Check error logs
- [ ] Monthly: Review database performance
- [ ] Quarterly: Update dependencies
- [ ] As needed: Add new providers

---

## 🆘 Troubleshooting

### Issue: OAuth Fails

**Solution**:
1. Check `SHOPIFY_API_KEY` and `SHOPIFY_API_SECRET`
2. Verify redirect URL matches exactly
3. Clear browser cache
4. Check app is not paused in Partners dashboard

### Issue: Database Connection Failed

**Solution**:
1. Verify `DATABASE_URL` is correct
2. Check Supabase project is active
3. Verify service role key has right permissions
4. Test connection: `supabase db inspect`

### Issue: Webhooks Not Received

**Solution**:
1. Verify webhook URLs are HTTPS
2. Check HMAC verification logic
3. Test with Shopify webhook testing tool
4. Check webhook delivery history in Partners

### Issue: Theme Extension Not Showing

**Solution**:
1. Redeploy extension: `npm run deploy`
2. Check block is added in theme editor
3. Verify App Proxy configured in `shopify.app.toml`
4. Check browser console for errors

---

## 📚 Additional Resources

- [Shopify App Development](https://shopify.dev/docs/apps)
- [Next.js Documentation](https://nextjs.org/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [Shopify Polaris](https://polaris.shopify.com)
- [App Store Requirements](https://shopify.dev/docs/apps/store/requirements)

---

## 🎉 Success!

Your Shopify Review Importer app is now:
- ✅ Fully functional
- ✅ App Store compliant
- ✅ GDPR compliant
- ✅ Production-ready
- ✅ Scalable

**Next Steps:**
1. Add more providers (Amazon, Trustpilot via APIs)
2. Implement auto-sync scheduling
3. Add review moderation features
4. Build analytics dashboard
5. Expand to more marketplaces

Good luck with your App Store submission! 🚀
