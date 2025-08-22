# 🚀 Quick Supabase Setup (10 minutes)

## Part 1: Supabase Project (5 minutes)

1. **Go to** → https://supabase.com/dashboard/projects
2. **Create Project** → Name: `ecommerce-showcase`, Set password
3. **Wait** → Project initialization (2-3 minutes)
4. **Get URL** → Settings → Database → Copy "Connection string"

## Part 2: Update Replit (2 minutes)

1. **Replit** → Your project → **Secrets** tab (🔒)
2. **Edit** → `DATABASE_URL` 
3. **Paste** → Your Supabase connection string
4. **Save**

## Part 3: Run Migration (3 minutes)

Open Replit Shell and run:

```bash
# 1. Push database schema
npx drizzle-kit push

# 2. Seed with sample data
npx tsx scripts/seed-supabase.ts

# 3. Restart your app
# The workflow will auto-restart when you save any file
```

## ✅ Verification

Your app should now:
- Load products from Supabase
- Show search results
- Handle all existing functionality
- Display "Found X products" in search

## 🎯 Key Benefits

- **Zero Code Changes** - Only DATABASE_URL changes
- **Managed Database** - No maintenance required
- **Automatic Backups** - Built-in data protection
- **Real-time Ready** - For future live updates
- **Scalable** - Grows with your app

## 🆘 Need Help?

If you encounter issues:
1. Check DATABASE_URL format matches exactly
2. Verify Supabase project is "Active" status
3. Confirm password in connection string is correct
4. Try the connection pooler URL (port 6543) vs direct (port 5432)

Your current PostgreSQL setup will work identically with Supabase!