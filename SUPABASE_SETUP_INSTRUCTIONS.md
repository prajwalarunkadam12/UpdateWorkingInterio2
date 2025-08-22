# Complete Supabase Setup Instructions

## Step 1: Create Supabase Project
1. Visit: https://supabase.com/dashboard
2. Create new project: "ecommerce-showcase"
3. Set secure database password (SAVE THIS!)
4. Choose your region
5. Wait for initialization (2-3 minutes)

## Step 2: Get Database URL
1. Go to Settings → Database
2. Copy "Connection string" under "Connection pooling"
3. Replace [YOUR_PASSWORD] with your actual password
4. Format: `postgresql://postgres.[PROJECT_REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres`

## Step 3: Update Replit Secrets
1. In your Replit project, click the **Secrets** tab (lock icon in sidebar)
2. Find `DATABASE_URL` and click **Edit**
3. Replace with your Supabase connection string
4. Click **Save**

## Step 4: Create Database Tables
Run these commands in the Replit Shell (bottom panel):

```bash
# Create all tables in Supabase
npx drizzle-kit push
```

## Step 5: Seed with Sample Data
```bash
# Add sample products and categories
npx tsx scripts/seed-supabase.ts
```

## Step 6: Verify Setup
```bash
# Optional: Open database browser
npx drizzle-kit studio
```

## Tables That Will Be Created:
- **users** - User accounts and authentication
- **products** - Product catalog with images, pricing, stock
- **categories** - Product categories
- **orders** - Customer orders with shipping info
- **order_items** - Individual items within orders
- **reviews** - Product reviews and ratings

## Your Project Features:
✅ Complete e-commerce platform
✅ Razorpay payment integration
✅ Multi-step checkout flow
✅ Product management
✅ Shopping cart
✅ Order tracking
✅ User authentication
✅ Product search and filtering

## After Setup:
- Your app will use Supabase's managed PostgreSQL
- All existing functionality will work unchanged
- You get automatic backups and scaling
- Access to Supabase dashboard for database management

## Need Help?
If you encounter issues:
1. Verify the DATABASE_URL format is correct
2. Check your Supabase project is active
3. Ensure password matches exactly
4. Try refreshing the connection