-- =========================================
-- RLS Policies and Additional Setup
-- =========================================
-- Run this AFTER the initial schema migration

-- Enable Row Level Security
ALTER TABLE shops ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE imports ENABLE ROW LEVEL SECURITY;
ALTER TABLE review_sources ENABLE ROW LEVEL SECURITY;

-- Note: For server-side app, we use service role key which bypasses RLS
-- These policies are for future client-side access or additional security

-- Shops: No direct client access
CREATE POLICY "Service role only" ON shops
  FOR ALL
  USING (false);

-- Products: Shop-isolated
CREATE POLICY "Shop isolation" ON products
  FOR ALL
  USING (
    shop_id IN (
      SELECT id FROM shops WHERE shop_domain = current_setting('app.shop_domain', true)
    )
  );

-- Reviews: Shop-isolated, public read for visible reviews
CREATE POLICY "Shop isolation - reviews" ON reviews
  FOR ALL
  USING (
    shop_id IN (
      SELECT id FROM shops WHERE shop_domain = current_setting('app.shop_domain', true)
    )
  );

CREATE POLICY "Public read visible reviews" ON reviews
  FOR SELECT
  USING (is_visible = true);

-- Imports: Shop-isolated
CREATE POLICY "Shop isolation - imports" ON imports
  FOR ALL
  USING (
    shop_id IN (
      SELECT id FROM shops WHERE shop_domain = current_setting('app.shop_domain', true)
    )
  );

-- Review sources: Shop-isolated
CREATE POLICY "Shop isolation - sources" ON review_sources
  FOR ALL
  USING (
    shop_id IN (
      SELECT id FROM shops WHERE shop_domain = current_setting('app.shop_domain', true)
    )
  );

-- =========================================
-- Additional indexes for performance
-- =========================================

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_reviews_shop_product_visible
  ON reviews(shop_id, shopify_product_id, is_visible);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_imports_shop_status
  ON imports(shop_id, status, created_at DESC);

-- =========================================
-- Helper function for storefront access
-- =========================================

CREATE OR REPLACE FUNCTION get_visible_reviews(
  p_shop_domain TEXT,
  p_product_id TEXT,
  p_limit INT DEFAULT 20,
  p_offset INT DEFAULT 0
)
RETURNS TABLE (
  id UUID,
  rating INT,
  title TEXT,
  body TEXT,
  author_name TEXT,
  review_date TIMESTAMPTZ,
  verified_purchase BOOLEAN,
  created_at TIMESTAMPTZ
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    r.id,
    r.rating,
    r.title,
    r.body,
    r.author_name,
    r.review_date,
    r.verified_purchase,
    r.created_at
  FROM reviews r
  JOIN shops s ON s.id = r.shop_id
  WHERE s.shop_domain = p_shop_domain
    AND r.shopify_product_id = p_product_id
    AND r.is_visible = TRUE
  ORDER BY r.created_at DESC
  LIMIT p_limit
  OFFSET p_offset;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
