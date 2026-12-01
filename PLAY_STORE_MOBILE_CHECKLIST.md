# DO EASY — Phone-Only Play Store Launch Checklist (No Laptop Needed)

## What is already inside this ZIP for you:
- `public/icon-512.png` & `public/icon-192.png` (Play Store & PWA App Icons)
- `public/privacy-policy.html` (Required Privacy Policy page for Play Console)
- `.github/workflows/build-android-aab.yml` (Cloud builder that generates your `.aab` without a laptop)

## 4 Steps Using Only Your Mobile Phone:
1. **Create Supabase Project (`supabase.com`)**:
   - Run the 3 SQL files in `supabase/migrations/` inside SQL Editor.
   - Copy your `Project URL` and `anon public key`.
2. **Upload Code to GitHub (`github.com`) & Host on Vercel (`vercel.com`)**:
   - Create a free repository on GitHub and upload the files from this zip.
   - Connect that GitHub repo to Vercel and add `VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY` in Vercel Environment Variables.
   - Your Privacy Policy URL will be `https://your-vercel-app.vercel.app/privacy-policy.html`.
3. **Download `.aab` from GitHub Cloud Build**:
   - Open the **Actions** tab in your GitHub repository → run **Build Android AAB for Play Store**.
   - Once green, download `do-easy-playstore-aab` (contains `.aab`) directly to your phone.
4. **Publish on Google Play Console (`play.google.com/console`)**:
   - Register ($25 one-time fee), click **Create App**, upload `public/icon-512.png`, paste your Privacy Policy URL, and upload the `.aab` file under **Production → Create new release**.
