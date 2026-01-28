-- =========================================
-- Shopify Review Importer Database Schema
-- =========================================
-- App Store Compliant: NO customer PII stored
-- Includes GDPR compliance tables

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =========================================
-- 1. SHOPS TABLE
-- =========================================
CREATE TABLE shops (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_domain TEXT UNIQUE NOT NULL,
  access_token TEXT NOT NULL, -- Encrypted in production
  access_scopes TEXT NOT NULL,
  installed_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  uninstalled_at TIMESTAMPTZ,
  data_retention_days INT DEFAULT 365 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_shops_domain ON shops(shop_domain);
CREATE INDEX idx_shops_installed ON shops(installed_at) WHERE uninstalled_at IS NULL;

-- =========================================
-- 2. PRODUCTS TABLE
-- =========================================
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  shopify_product_id TEXT NOT NULL,
  title TEXT,
  handle TEXT,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(shop_id, shopify_product_id)
);

CREATE INDEX idx_products_shop_id ON products(shop_id);
CREATE INDEX idx_products_shopify_id ON products(shopify_product_id);

-- =========================================
-- 3. REVIEW_SOURCES TABLE
-- =========================================
CREATE TABLE review_sources (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  provider TEXT NOT NULL,
  source_url TEXT NOT NULL,
  is_active BOOLEAN DEFAULT TRUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_review_sources_shop_id ON review_sources(shop_id);
CREATE INDEX idx_review_sources_active ON review_sources(is_active);

-- =========================================
-- 4. IMPORTS TABLE (with progress tracking)
-- =========================================
CREATE TABLE imports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  shopify_product_id TEXT NOT NULL,
  provider TEXT NOT NULL,
  source_url TEXT NOT NULL,
  rating_filter TEXT NOT NULL CHECK (rating_filter IN ('only_5', 'three_to_five', 'four_to_five')),
  status TEXT DEFAULT 'queued' NOT NULL CHECK (status IN ('queued', 'running', 'completed', 'failed')),
  progress_percent INT DEFAULT 0 CHECK (progress_percent >= 0 AND progress_percent <= 100),
  total_found INT DEFAULT 0,
  imported_count INT DEFAULT 0,
  skipped_low_rating INT DEFAULT 0,
  skipped_duplicate INT DEFAULT 0,
  failed_count INT DEFAULT 0,
  error_message TEXT,
  started_at TIMESTAMPTZ,
  finished_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_imports_shop_id ON imports(shop_id);
CREATE INDEX idx_imports_status ON imports(status);
CREATE INDEX idx_imports_created_at ON imports(created_at DESC);

-- =========================================
-- 5. REVIEWS TABLE (**NO CUSTOMER PII**)
-- =========================================
-- App Store Compliant: Only public review data
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id UUID NOT NULL REFERENCES shops(id) ON DELETE CASCADE,
  shopify_product_id TEXT NOT NULL,
  provider TEXT NOT NULL,
  provider_review_id TEXT, -- External provider's review ID
  source_url TEXT NOT NULL,
  
  -- Review content
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title TEXT,
  body TEXT NOT NULL,
  
  -- Author info (PUBLIC ONLY - NO email, phone, address)
  author_name TEXT,
  author_avatar_url TEXT,
  
  -- Metadata
  review_date TIMESTAMPTZ,
  verified_purchase BOOLEAN DEFAULT FALSE,
  language TEXT DEFAULT 'en',
  
  -- Media
  media_urls JSONB DEFAULT '[]',
  
  -- Raw data for debugging
  raw_payload JSONB,
  
  -- Deduplication
  content_hash TEXT NOT NULL,
  
  -- Merchant controls
  is_visible BOOLEAN DEFAULT TRUE NOT NULL,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Indexes for performance
CREATE INDEX idx_reviews_shop_product ON reviews(shop_id, shopify_product_id);
CREATE INDEX idx_reviews_provider ON reviews(provider, provider_review_id);
CREATE INDEX idx_reviews_content_hash ON reviews(shop_id, content_hash);
CREATE INDEX idx_reviews_visible ON reviews(is_visible);
CREATE INDEX idx_reviews_rating ON reviews(rating);
CREATE INDEX idx_reviews_created_at ON reviews(created_at DESC);

-- Unique constraint for deduplication
CREATE UNIQUE INDEX idx_reviews_provider_unique 
  ON reviews(shop_id, provider, provider_review_id) 
  WHERE provider_review_id IS NOT NULL;

CREATE UNIQUE INDEX idx_reviews_content_unique
  ON reviews(shop_id, content_hash);

-- =========================================
-- 6. DATA_REQUESTS TABLE (GDPR Compliance)
-- =========================================
CREATE TABLE data_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  shop_id UUID REFERENCES shops(id) ON DELETE CASCADE,
  request_type TEXT NOT NULL CHECK (request_type IN ('data_request', 'customer_redact', 'shop_redact')),
  shopify_customer_id TEXT,
  shop_domain TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  requested_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  completed_at TIMESTAMPTZ,
  export_data JSONB,
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE INDEX idx_data_requests_shop_id ON data_requests(shop_id);
CREATE INDEX idx_data_requests_type ON data_requests(request_type);
CREATE INDEX idx_data_requests_status ON data_requests(status);

-- =========================================
-- TRIGGERS FOR updated_at
-- =========================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_shops_updated_at BEFORE UPDATE ON shops
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reviews_updated_at BEFORE UPDATE ON reviews
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =========================================
-- FUNCTIONS FOR ANALYTICS
-- =========================================
CREATE OR REPLACE FUNCTION get_product_review_stats(p_shop_id UUID, p_product_id TEXT)
RETURNS TABLE (
  total_reviews BIGINT,
  average_rating NUMERIC,
  rating_1_count BIGINT,
  rating_2_count BIGINT,
  rating_3_count BIGINT,
  rating_4_count BIGINT,
  rating_5_count BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    COUNT(*) as total_reviews,
    ROUND(AVG(rating)::numeric, 2) as average_rating,
    COUNT(*) FILTER (WHERE rating = 1) as rating_1_count,
    COUNT(*) FILTER (WHERE rating = 2) as rating_2_count,
    COUNT(*) FILTER (WHERE rating = 3) as rating_3_count,
    COUNT(*) FILTER (WHERE rating = 4) as rating_4_count,
    COUNT(*) FILTER (WHERE rating = 5) as rating_5_count
  FROM reviews
  WHERE shop_id = p_shop_id 
    AND shopify_product_id = p_product_id
    AND is_visible = TRUE;
END;
$$ LANGUAGE plpgsql;

-- =========================================
-- COMMENTS FOR DOCUMENTATION
-- =========================================
COMMENT ON TABLE reviews IS 'App Store Compliant: Contains only public review data. NO customer PII (email, phone, address) stored.';
COMMENT ON COLUMN reviews.author_name IS 'Public display name only. NO email or real identity.';
COMMENT ON TABLE data_requests IS 'GDPR compliance tracking for mandatory Shopify webhooks.';
