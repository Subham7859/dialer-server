# Quick Reference: Get Your Supabase Credentials

## 🚀 Fastest Method (Manual Dashboard Setup)

### 1. Create/Access Your Project
Visit: **https://supabase.com/dashboard**

If you don't have a project:
- Click "New Project"
- Name: **CloudBridge Dialer**
- Set a database password (save it!)
- Choose your region
- Wait ~2 minutes for setup

### 2. Get Your Credentials

In your Supabase Dashboard:
1. Go to **Settings** (gear icon in sidebar)
2. Click **API**
3. Copy these two values:

```
VITE_SUPABASE_URL = [shown as "Project URL"]
VITE_SUPABASE_ANON_KEY = [shown as "anon public" key]
```

### 3. Apply Database Schema

**Option A: Web SQL Editor (Easiest)**
1. In dashboard, go to **SQL Editor** (lightning icon)
2. Click **New Query**
3. Open `supabase_schema.sql` from your project
4. Copy/paste entire contents
5. Click **Run** button

**Option B: Using CLI**
```powershell
# Install using chocolatey (if you have it)
choco install supabase

# Or download directly from:
# https://github.com/supabase/cli/releases/latest
```

### 4. Create Local `.env` File

Create `.env` in `C:\Users\admin\Downloads\Dialer`:
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
VITE_SOCKET_SERVER=http://localhost:3001
```

### 5. Test Locally
```powershell
npm run dev
```
Visit http://localhost:5173/register and create an account!

### 6. Deploy to Vercel

Add environment variables in Vercel Dashboard:
1. Go to https://vercel.com/shuhams-projects/dialer-cloudbridge
2. Settings → Environment Variables
3. Add all three variables from your `.env`
4. Redeploy

---

## ⚡ That's It!

Your credentials are just: **Project URL** + **anon key** from the Supabase API settings page.
