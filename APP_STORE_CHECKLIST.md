# Shopify App Store Submission Checklist

## 📋 Pre-Submission Requirements

### ✅ Technical Requirements

- [ ] **App Store compliant authentication**
  - [ ] OAuth 2.0 implemented (`app/api/auth/`)
  - [ ] Session tokens used (NOT cookies)
  - [ ] App Bridge properly configured
  - [ ] Sessions stored securely (Supabase)

- [ ] **Mandatory Compliance Webhooks**
  - [ ] `app/uninstalled` - Cleanup on uninstall
  - [ ] `customers/data_request` - GDPR data export
  - [ ] `customers/redact` - GDPR customer deletion
  - [ ] `shop/redact` - GDPR shop deletion (48hrs after uninstall)
  - [ ] All webhooks verify HMAC signatures

- [ ] **Privacy & Data Handling**
  - [ ] Privacy policy accessible at `/privacy-policy`
  - [ ] NO customer PII stored (no email, phone, address)
  - [ ] Data export functionality implemented
  - [ ] Data deletion functionality implemented
  - [ ] Data retention configurable per shop

- [ ] **Security**
  - [ ] HTTPS only (enforced)
  - [ ] Input validation on all endpoints (Zod)
  - [ ] Rate limiting implemented
  - [ ] CSRF protection via session tokens
  - [ ] SQL injection prevention (parameterized queries)
  - [ ] No secrets exposed to client

- [ ] **Shopify Integration**
  - [ ] Embedded app works in Shopify Admin
  - [ ] App uses Polaris design system
  - [ ] Theme extension (app block) functional
  - [ ] App Proxy configured for storefront
  - [ ] Handles shop timezone correctly

---

## 🎨 User Experience

- [ ] **Admin Interface (Polaris)**
  - [ ] Dashboard with import controls
  - [ ] Product picker implementation
  - [ ] Import progress indicators
  - [ ] Review management page
  - [ ] Settings page with data controls
  - [ ] Loading states on all async operations
  - [ ] Error messages are user-friendly
  - [ ] Empty states provide guidance

- [ ] **Storefront (Theme Extension)**
  - [ ] Reviews display on product pages
  - [ ] Rating summary shows correctly
  - [ ] Pagination works (Load More)
  - [ ] Responsive design (mobile, tablet, desktop)
  - [ ] Works in theme editor
  - [ ] Customizable via block settings

- [ ] **Navigation**
  - [ ] App navigation clear and intuitive
  - [ ] Breadcrumbs where appropriate
  - [ ] Back buttons function correctly

---

## 🧪 Testing Checklist

### OAuth Flow
- [ ] Install app in development store
- [ ] Verify redirect to Shopify
- [ ] Authorization completes successfully
- [ ] Shop record created in database
- [ ] Sessions persist correctly
- [ ] Uninstall and reinstall works

### Core Functionality
- [ ] Import reviews (demo provider)
  - [ ] Select product
  - [ ] Enter source URL
  - [ ] Choose rating filter (test all 3)
  - [ ] Import completes successfully
  - [ ] Summary shows correct counts
- [ ] Review management
  - [ ] View reviews list
  - [ ] Hide/show individual review
  - [ ] Delete review
  - [ ] Pagination works
- [ ] Settings
  - [ ] Change default rating filter
  - [ ] Export all data
  - [ ] Delete all data (with confirmation)

### Webhooks
- [ ] Test `app/uninstalled`
  - [ ] Shop marked as uninstalled in DB
- [ ] Test `customers/data_request`
  - [ ] Returns empty/minimal data (no PII)
  - [ ] Logged in data_requests table
- [ ] Test `customers/redact`
  - [ ] Completes without errors
  - [ ] Logged properly
- [ ] Test `shop/redact`
  - [ ] All shop data deleted
  - [ ] No orphaned records

### Theme Extension
- [ ] Add block to product page in theme editor
- [ ] Reviews display correctly
- [ ] Stars render properly
- [ ] Rating summary calculates correctly
- [ ] Load More pagination works
- [ ] Responsive on mobile
- [ ] No console errors

### Security & Performance
- [ ] Rate limiting triggers at correct threshold
- [ ] Invalid inputs rejected with proper errors
- [ ] XSS attempts sanitized
- [ ] SQL injection attempts blocked
- [ ] HMAC verification rejects invalid signatures
- [ ] Page load times acceptable (<3s)
- [ ] API responses fast (<500ms typical)

### Browser Compatibility
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)
- [ ] Mobile Safari (iOS)
- [ ] Mobile Chrome (Android)

---

## 📝 App Store Listing

### Required Content

- [ ] **App Name**: Review Importer (or your chosen name)
- [ ] **Tagline**: Import product reviews from external sources (max 70 chars)
- [ ] **App Description** (detailed, 500+ words):
  ```
  [Include]:
  - What the app does
  - Key features
  - Benefits for merchants
  - Use cases
  - How it works
  - Supported providers (Demo for MVP)
  - Compliance mentions (GDPR, privacy)
  ```

- [ ] **Key Features** (bullet points):
  - Import reviews from external sources
  - Filter by rating (5-star, 4-5 stars, 3-5 stars)
  - Automatic deduplication
  - Review management (hide, delete)
  - Theme app extension for storefront
  - GDPR compliant
  - No customer data storage

- [ ] **Pricing**:
  - Free tier (limited imports)
  - Paid tier (unlimited imports)
  - Or: Free during beta

- [ ] **Support Email**: your-email@domain.com
- [ ] **Privacy Policy URL**: `https://your-domain.com/privacy-policy`
- [ ] **Support URL**: Link to documentation or help center

### Visual Assets

- [ ] **App Icon** (512x512px, PNG):
  - Clear, recognizable icon
  - Represents review/rating concept
  - Follows Shopify branding guidelines

- [ ] **Screenshots** (5-7 images, 1600x1200px):
  1. Dashboard/import interface
  2. Import in progress with results
  3. Review management page
  4. Settings page
  5. Storefront review display
  6. Mobile storefront view
  7. Theme editor configuration

- [ ] **Demo Video** (30-60 seconds):
  - Screen recording showing:
    1. Dashboard
    2. Import process
    3. Review appearing on storefront
  - Add voiceover or captions
  - Keep professional, concise

### Categorization

- [ ] **Primary Category**: Marketing
- [ ] **Secondary Category**: Products (optional)
- [ ] **Tags**:
  - Reviews
  - Social proof
  - Import
  - Product reviews
  - Rating
  - GDPR compliant

---

## 🔍 Code Review Checklist

### Code Quality
- [ ] No console.log in production code
- [ ] TypeScript strict mode enabled
- [ ] All types properly defined
- [ ] No 'any' types (or justified)
- [ ] Comments explain 'why', not 'what'
- [ ] Functions are small and focused
- [ ] DRY principle followed

### Error Handling
- [ ] All promises have error handlers
- [ ] Database errors logged
- [ ] API errors return proper status codes
- [ ] User-facing errors are friendly
- [ ] Stack traces not exposed to users

### Performance
- [ ] Database queries optimized
- [ ] Indexes on frequently queried columns
- [ ] No N+1 query problems
- [ ] Pagination implemented where needed
- [ ] Images optimized
- [ ] No unnecessary re-renders (React)

### Security
- [ ] Environment variables used for secrets
- [ ] `.env` files in `.gitignore`
- [ ] No hardcoded credentials
- [ ] User inputs validated
- [ ] SQL parameterized queries
- [ ] HTTPS enforced

---

## 📄 Documentation

- [ ] **README.md**
  - [ ] Clear project description
  - [ ] Architecture overview
  - [ ] Setup instructions
  - [ ] Environment variables documented
  - [ ] Deployment guide

- [ ] **SETUP.md**
  - [ ] Step-by-step installation
  - [ ] Supabase setup
  - [ ] Shopify app creation
  - [ ] Configuration details

- [ ] **SUPABASE_MCP.md** (optional)
  - [ ] MCP integration guide
  - [ ] Security best practices

- [ ] **Code Comments**
  - [ ] Complex logic explained
  - [ ] API routes documented
  - [ ] Database schema commented

---

## 🚀 Deployment

- [ ] **Production Environment**
  - [ ] Deployed to reliable host (Vercel/Railway)
  - [ ] HTTPS configured
  - [ ] Environment variables set
  - [ ] Database migrations applied
  - [ ] Theme extension deployed

- [ ] **DNS & URLs**
  - [ ] Custom domain configured (optional)
  - [ ] All URLs in Shopify app updated
  - [ ] Webhook URLs updated
  - [ ] Redirect URLs updated

- [ ] **Monitoring**
  - [ ] Error logging active
  - [ ] Performance monitoring set up
  - [ ] Database monitoring enabled
  - [ ] Uptime monitoring configured

---

## 📤 Submission Process

### 1. Final Testing in Development Store
- [ ] Complete end-to-end test
- [ ] All features working
- [ ] No critical bugs
- [ ] Performance acceptable

### 2. Prepare Submission
- [ ] All App Store content ready
- [ ] Screenshots taken and optimized
- [ ] Demo video recorded
- [ ] Privacy policy published
- [ ] Support email active

### 3. Submit for Review
- [ ] Go to Partners Dashboard
- [ ] Select your app
- [ ] Click "Select sales channel"
- [ ] Choose "Shopify App Store"
- [ ] Fill out all required fields
- [ ] Upload all assets
- [ ] Submit

### 4. Monitor Review
- [ ] Check Partners dashboard daily
- [ ] Respond to reviewer questions promptly
- [ ] Address any feedback quickly

**Typical Review Time**: 5-10 business days

---

## ✅ Post-Approval

### Launch Checklist
- [ ] App approved and live
- [ ] Test installation from App Store
- [ ] Monitor first installations
- [ ] Set up support system
- [ ] Announce launch (if applicable)

### Ongoing Maintenance
- [ ] Monitor error logs daily
- [ ] Respond to support requests <24hrs
- [ ] Update dependencies monthly
- [ ] Add new features based on feedback
- [ ] Maintain 4+ star rating

---

## 🎯 App Store Success Metrics

### listing optimization
- **Conversion Rate**: Installations / Views
- **Target**: >3%

### User Satisfaction
- **Average Rating**: Target 4.5+ stars
- **Support Response**: <24 hours

### Performance
- **Uptime**: >99.9%
- **API Response**: <500ms p95
- **Error Rate**: <1%

---

## 📞 Support Preparation

### Support Channels
- [ ] Support email set up and monitored
- [ ] Help documentation created
- [ ] FAQ prepared
- [ ] Video tutorials created (optional)

### Common Issues Documentation
- [ ] Installation guide
- [ ] Configuration guide
- [ ] Troubleshooting guide
- [ ] Feature usage guides

---

## 🎉 You're Ready!

If all items above are checked, your app is ready for submission!

**Good luck with your App Store review!** 🚀

---

## 📚 Resources

- [Shopify App Store Requirements](https://shopify.dev/docs/apps/store/requirements)
- [App Review Process](https://shopify.dev/docs/apps/store/review)
- [App Listing Best Practices](https://shopify.dev/docs/apps/store/listing-guidelines)
- [Privacy Requirements](https://shopify.dev/docs/apps/store/data-protection)

---

**Last Updated**: January 28, 2026
**Version**: 1.0
