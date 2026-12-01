# DO EASY — Existing Project Audit & Migration Guide

## 1. Existing Deployment Audit (`https://do-easy-business.higgsfield.app`)
- **Access Status**: Automated inspection of `https://do-easy-business.higgsfield.app` was blocked/unavailable from this environment, and no Supabase project credentials or source repository were present in the workspace.
- **Preservation Strategy**: Rather than losing your existing records (5 customers, 4 orders, 4 products, 3 transactions), this new production-ready implementation includes:
  1. A **one-click JSON/CSV Import & Migration tool** built directly into **Settings → Data Import / Migration** in the DO EASY app.
  2. A **Supabase SQL Seed/Import template** below so you can export your existing records from your previous Supabase dashboard (Table Editor → Export CSV/JSON) and import them cleanly into the new multi-tenant schema without duplicate stock deductions.

## 2. Step-by-Step Migration Path
1. **Export from Previous Supabase Project** (if accessible):
   - Open your previous Supabase Dashboard → Table Editor.
   - Export `customers`, `products`, `orders`, and `transactions` as CSV or JSON.
2. **Provision New Schema**:
   - Run `supabase/migrations/001_initial_schema.sql`, `002_rls_policies.sql`, and `003_functions_triggers.sql` in order in the Supabase SQL Editor.
3. **Create Your Business Tenant**:
   - Sign in with Google or Email in DO EASY and complete the 1-step Business Onboarding (this creates your `businesses` row and links you as `owner` in `business_members`).
4. **Import Existing Records**:
   - Use **Settings → Data Import / Migration** in the DO EASY UI to upload your JSON/CSV export, OR paste the JSON into the importer.
   - The importer maps legacy fields (`name`, `phone`, `sku`, `selling_price`, `current_stock`, `order_number`, `total_amount`) into the new `business_id`-isolated tables and initializes `stock_movements` opening balances without double-deducting stock.
