# Supabase MCP Integration Guide

## Overview

This guide shows how to connect AI tools (like Claude Desktop or other MCP clients) to your Supabase project using the Model Context Protocol (MCP).

> **Security Note**: This setup should only be used for development. Never expose service role keys to clients in production.

---

## What is MCP?

The **Model Context Protocol** allows AI assistants to securely interact with external tools and data sources. The Supabase MCP server provides:

- Execute SQL queries
- Apply schema migrations
- Generate TypeScript types
- List tables and inspect schema
- Manage database objects

---

## Prerequisites

- Supabase project created
- Service role key (from Supabase Dashboard)
- MCP-compatible client (e.g., Claude Desktop)

---

## Setup Instructions

### 1. Install Supabase MCP Server

The MCP server is typically installed by your AI client automatically. For manual installation:

```bash
npm install -g @supabase/mcp-server
```

### 2. Configure MCP Client

For **Claude Desktop**, edit the configuration file:

**Windows**: `%APPDATA%\Claude\claude_desktop_config.json`
**macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
**Linux**: `~/.config/Claude/claude_desktop_config.json`

```json
{
  "mcpServers": {
    "supabase-review-importer": {
      "command": "npx",
      "args": [
        "-y",
        "@supabase/mcp-server",
        "--project-id", "YOUR_PROJECT_REF",
        "--access-token", "YOUR_ACCESS_TOKEN"
      ]
    }
  }
}
```

### 3. Get Your Credentials

#### Project Reference ID
1. Go to Supabase Dashboard
2. Project Settings → General
3. Copy "Reference ID"

#### Access Token
1. Go to [https://supabase.com/dashboard/account/tokens](https://supabase.com/dashboard/account/tokens)
2. Click "Generate new token"
3. Name it "MCP Access"
4. Copy the token

---

## Security Best Practices

### 🔒 DO

- ✅ Use project-specific access tokens
- ✅ Restrict MCP to development environment only
- ✅ Use read-only connections when possible
- ✅ Regularly rotate access tokens
- ✅ Monitor MCP server logs
- ✅ Use environment variables for secrets

### ❌ DON'T

- ❌ Use service role key in MCP config (use access tokens)
- ❌ Expose MCP config in version control
- ❌ Use MCP in production environments
- ❌ Grant unnecessary permissions
- ❌ Share access tokens publicly

---

## Safe Configuration Example

### Option 1: Environment Variables (Recommended)

Create `.env.mcp` (add to `.gitignore`):

```env
SUPABASE_PROJECT_ID=your_project_ref
SUPABASE_ACCESS_TOKEN=your_access_token
```

Update MCP config to use environment variables:

```json
{
  "mcpServers": {
    "supabase-review-importer": {
      "command": "npx",
      "args": [
        "-y",
        "@supabase/mcp-server",
        "--project-id", "${SUPABASE_PROJECT_ID}",
        "--access-token", "${SUPABASE_ACCESS_TOKEN}"
      ]
    }
  }
}
```

### Option 2: Scoped Permissions

Create a **read-only** PostgreSQL role:

```sql
-- Create read-only role
CREATE ROLE mcp_readonly;

-- Grant read access to specific schemas
GRANT USAGE ON SCHEMA public TO mcp_readonly;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO mcp_readonly;

-- Create user for MCP
CREATE USER mcp_user WITH PASSWORD 'secure_password';
GRANT mcp_readonly TO mcp_user;
```

Then use connection string with limited user:
```
postgresql://mcp_user:secure_password@db.xxxxx.supabase.co:5432/postgres
```

---

## Available MCP Tools

When connected, you can ask your AI assistant to:

### Query Data
```
"Show me the last 10 imports from the database"
"Count how many reviews are in the system"
"Find all 5-star reviews from yesterday"
```

### Schema Management
```
"List all tables in the database"
"Show me the schema for the reviews table"
"What indexes exist on the products table?"
```

### Migrations
```
"Apply a migration to add a new column"
"Generate TypeScript types for the current schema"
```

### Analytics
```
"Calculate average rating across all products"
"Show product with most reviews"
"Count reviews by provider"
```

---

## Example Queries via MCP

### Get Import Statistics

```sql
SELECT 
  COUNT(*) as total_imports,
  SUM(imported_count) as total_reviews_imported,
  AVG(imported_count) as avg_per_import,
  MAX(imported_count) as max_import
FROM imports 
WHERE status = 'completed';
```

### Find Top Reviewed Products

```sql
SELECT 
  p.title,
  COUNT(r.id) as review_count,
  AVG(r.rating) as avg_rating
FROM products p
LEFT JOIN reviews r ON r.shopify_product_id = p.shopify_product_id
GROUP BY p.id, p.title
ORDER BY review_count DESC
LIMIT 10;
```

### Monitor App Health

```sql
SELECT 
  shop_domain,
  installed_at,
  uninstalled_at,
  data_retention_days
FROM shops
ORDER BY installed_at DESC;
```

---

## Troubleshooting

### Connection Issues

**Problem**: "Failed to connect to Supabase"

**Solutions**:
1. Verify project ID is correct
2. Check access token is valid and not expired
3. Ensure MCP server has network access
4. Check Supabase project is not paused

### Permission Errors

**Problem**: "Permission denied"

**Solutions**:
1. Verify access token has necessary permissions
2. Check RLS policies if using client keys
3. Use service role key for full access (dev only)

### Slow Queries

**Problem**: Queries timing out

**Solutions**:
1. Add appropriate indexes
2. Limit result sets
3. Use pagination
4. Optimize complex queries

---

## Advanced: Custom MCP Tools

You can extend the MCP server with custom tools for your app:

```typescript
// Example: Custom tool to get review stats
{
  name: "get_review_stats",
  description: "Get comprehensive review statistics",
  inputSchema: {
    type: "object",
    properties: {
      shop_id: { type: "string" }
    }
  },
  handler: async (args) => {
    const { data } = await supabase
      .from('reviews')
      .select('rating')
      .eq('shop_id', args.shop_id);
    
    return {
      total: data.length,
      average: data.reduce((sum, r) => sum + r.rating, 0) / data.length,
      distribution: /* calculate distribution */
    };
  }
}
```

---

## Monitoring MCP Usage

### Log MCP Queries

Enable query logging in Supabase:
1. Dashboard → Settings → API
2. Enable "Log SQL statements"
3. Monitor in Logs Explorer

### Rate Limiting

Implement rate limiting for MCP access:

```sql
CREATE TABLE mcp_rate_limits (
  client_id TEXT,
  request_count INT,
  window_start TIMESTAMPTZ
);
```

---

## Production Considerations

### For Production Use

If you need MCP-like functionality in production:

1. **Build Custom API**: Create specific API endpoints instead
2. **Use GraphQL**: Supabase provides GraphQL API
3. **Implement Auth**: Proper authentication and authorization
4. **Rate Limiting**: Protect against abuse
5. **Audit Logs**: Track all data access

### Alternative: Supabase Edge Functions

Instead of MCP, use Supabase Edge Functions:

```typescript
// supabase/functions/get-stats/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

serve(async (req) => {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  )

  const { data } = await supabase
    .from('reviews')
    .select('rating')
  
  return new Response(JSON.stringify({ data }))
})
```

---

## Summary

MCP provides powerful database access for AI assistants but should be used carefully:

- ✅ **Development**: Great for schema exploration and testing
- ⚠️ **Staging**: Use with caution and monitoring
- ❌ **Production**: Build dedicated APIs instead

Always prioritize security and use the minimum permissions necessary.

---

## Resources

- [Supabase MCP Documentation](https://github.com/supabase/mcp-server)
- [Model Context Protocol](https://modelcontextprotocol.io/)
- [Supabase Security Best Practices](https://supabase.com/docs/guides/auth/row-level-security)

---

**Remember**: MCP is a development tool. For production, build purpose-built APIs with proper authentication, authorization, and monitoring.
