# DO EASY — Complete AI-Powered Business Management Platform

Universal multi-tenant SaaS business management platform built with **React + TypeScript + Vite + Tailwind CSS** and **Supabase (PostgreSQL + Auth + RLS + Edge Functions)**.

## Quick Start
1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Configure environment variables**:
   Copy `.env.example` to `.env.local` and fill in your Supabase URL and Anon Key.
3. **Run Database Migrations**:
   Execute the SQL files in `supabase/migrations/` in order (`001_initial_schema.sql` → `002_rls_policies.sql` → `003_functions_triggers.sql`) in your Supabase SQL Editor.
4. **Enable Google Sign-In**:
   In Supabase Dashboard → Authentication → Providers → Google, add your OAuth Client ID & Secret.
5. **Deploy AI Assistant Edge Function** (keeps API keys off the frontend):
   ```bash
   supabase secrets set GEMINI_API_KEY=your_key
   supabase functions deploy ai-assistant
   ```
6. **Start Development / Build**:
   ```bash
   npm run dev
   npm run build
   ```

## Preserving Existing Records
See `MIGRATION_GUIDE.md` for exporting your existing 5 customers, 4 orders, 4 products, and 3 transactions and importing them via **Settings → Data Import / Migration**.
