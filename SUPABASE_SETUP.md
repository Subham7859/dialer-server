# Supabase CLI Installation & Project Setup Guide

## Step 1: Install Supabase CLI

### Windows Installation (Choose one method):

**Option A: Using Scoop (Recommended)**
```powershell
scoop install supabase
```

**Option B: Using npm (if scoop fails)**
```powershell
npm install -g supabase@latest
```

**Option C: Direct Download**
Download from: https://github.com/supabase/cli/releases

---

## Step 2: Get Your Supabase Credentials

### Create a Supabase Project (if you don't have one):

1. Go to https://supabase.com/dashboard
2. Click **"New Project"**
3. Fill in:
   - **Name**: CloudBridge Dialer
   - **Database Password**: (Choose a strong password - save it!)
   - **Region**: Choose closest to you
   - **Pricing Plan**: Free tier is fine
4. Click **"Create new project"** (takes ~2 minutes)

### Retrieve Your API Credentials:

1. Once your project is created, go to **Settings** → **API**
2. Copy these two values:
   - **Project URL** (e.g., `https://abcdefgh.supabase.co`)
   - **anon/public key** (long string starting with `eyJ...`)

---

## Step 3: Create `.env` File Locally

In your project root (`C:\Users\admin\Downloads\Dialer`), create a file named `.env`:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
VITE_SOCKET_SERVER=http://localhost:3001
```

Replace the placeholder values with your actual credentials from Step 2.

---

## Step 4: Connect CLI to Your Project

```powershell
cd C:\Users\admin\Downloads\Dialer
supabase login
```

You'll be prompted to create an access token. Follow the browser link and authorize.

---

## Step 5: Link Your Local Project

```powershell
supabase link --project-ref <your-project-ref>
```

Your project ref is the subdomain from your URL (e.g., if URL is `https://abcdefgh.supabase.co`, ref is `abcdefgh`)

---

## Step 6: Apply Database Schema

```powershell
supabase db push --db-url "postgresql://postgres:[YOUR-DB-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres" --file supabase_schema.sql
```

Or manually:
1. Go to your Supabase Dashboard → **SQL Editor**
2. Copy the entire contents of `supabase_schema.sql`
3. Paste and click **Run**

---

## Step 7: Deploy Environment Variables to Vercel

```powershell
npx vercel env add VITE_SUPABASE_URL
npx vercel env add VITE_SUPABASE_ANON_KEY
npx vercel env add VITE_SOCKET_SERVER
```

When prompted, enter the values from your `.env` file.

---

## Verification

Run your dev server and test registration:
```powershell
npm run dev
```

Visit http://localhost:5173/register and create an account. If successful, you'll be redirected to the dashboard!
