# Supabase Migration Guide

## Step 1: Supabase Project Setup

1. **Create Supabase Project**
   - Visit: https://supabase.com/dashboard
   - Create new project: "ecommerce-showcase"
   - Set secure database password
   - Wait for initialization

2. **Get Connection String**
   - Go to Settings → Database
   - Copy "Connection string" under "Connection pooling"
   - Format: `postgresql://postgres.[PROJECT_REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres`

## Step 2: Update Environment Variables

In Replit:
1. Go to your project → **Secrets** tab (lock icon in sidebar)
2. Find `DATABASE_URL` and click **Edit**
3. Replace with your Supabase connection string:
   ```
   postgresql://postgres.[PROJECT_REF]:[YOUR_PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres
   ```
4. Click **Save**

## Step 3: Database Migration Commands

Execute these commands in Replit Shell (bottom panel):

### 1. Push Schema to Supabase
```bash
npx drizzle-kit push
```

### 2. Seed Database with Sample Data
```bash
npx tsx scripts/seed-supabase.ts
```

### 3. Verify Migration (Optional)
```bash
npx drizzle-kit studio
```
This opens a database browser in a new tab.

## Step 4: Supabase-Specific Configuration

### Enable Row Level Security (Optional)
```sql
-- Run in Supabase SQL Editor
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
```

### Create Policies (Optional - for future auth integration)
```sql
-- Allow public read access to products and categories
CREATE POLICY "Public products access" ON products FOR SELECT USING (true);
CREATE POLICY "Public categories access" ON categories FOR SELECT USING (true);

-- User-specific policies for orders and reviews
CREATE POLICY "Users can view own orders" ON orders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create orders" ON orders FOR INSERT WITH CHECK (auth.uid() = user_id);
```

## Step 5: Test Application

1. Start the development server:
   ```bash
   npm run dev
   ```

2. Test core functionality:
   - Products page loading
   - Search functionality
   - Category filtering
   - Cart operations
   - Contact form
   - Payment flow (if configured)

## Troubleshooting

### Connection Issues
- Verify DATABASE_URL format
- Check Supabase project is active
- Ensure password is correct
- Try connection pooler vs direct connection

### Migration Errors
- Clear any existing data conflicts
- Check PostgreSQL version compatibility
- Verify all tables are created

### Performance
- Monitor Supabase dashboard for query performance
- Consider adding indexes for frequently queried columns

## Benefits of Supabase Migration

1. **Managed Infrastructure**: No database maintenance required
2. **Automatic Backups**: Built-in backup and point-in-time recovery
3. **Scaling**: Automatic scaling as your app grows
4. **Dashboard**: Visual database management interface
5. **Real-time Features**: Built-in real-time subscriptions (for future use)
6. **Authentication**: Ready-to-use auth system (for future integration)
7. **Storage**: File upload capabilities for product images
8. **Edge Functions**: Serverless functions for complex operations

## Next Steps After Migration

1. **Enable Supabase Auth** (optional)
2. **Add Real-time Subscriptions** for live updates
3. **Implement File Storage** for product images
4. **Set up Database Backups**
5. **Configure Production Environment**

## Current Project Compatibility

✅ **Fully Compatible Features:**
- Drizzle ORM (works perfectly with Supabase)
- All existing queries and operations
- PostgreSQL-specific features (UUID, JSONB, arrays)
- Current authentication system
- Payment processing with Razorpay
- All API endpoints and business logic

The migration requires ZERO code changes - only the DATABASE_URL needs to be updated!