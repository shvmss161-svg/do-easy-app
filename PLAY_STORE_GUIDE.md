# DO EASY — Google Play Store & Apple App Store Build Guide

## Prerequisites
- **Node.js 18+**
- **Android Studio** (for Play Store `.aab` build)
- **Xcode on macOS** (for iOS App Store build)
- Live Supabase project configured in `.env.local`

## Step 1: Install & Initialize Native Platforms
```bash
npm install
npm run build
npx cap add android
# Optional for iOS (macOS only):
# npx cap add ios
```

## Step 2: Build & Open in Android Studio
```bash
npm run cap:android
```
In Android Studio:
1. Wait for Gradle sync to finish.
2. Go to **Build → Generate Signed Bundle / APK**.
3. Choose **Android App Bundle (.aab)** (required by Google Play Store).
4. Create/select your upload keystore (keep this `.jks` file and password safe!).
5. Select **release** build variant and generate `app-release.aab`.

## Step 3: Google Play Console Checklist
- **Developer Account**: Register at Google Play Console ($25 one-time fee).
- **Store Listing Assets**:
  - App Icon: `512 × 512 px` PNG
  - Feature Graphic: `1024 × 500 px` PNG
  - Phone Screenshots: at least 2–4 screenshots (Dashboard, Quick POS, Tamil UI, GST Invoice)
- **Privacy Policy**: Host a simple Privacy Policy URL describing Supabase Auth, business data storage, and microphone permission (for Voice Assistant).
- **Data Safety & Permissions**: Declare `RECORD_AUDIO` only if voice input is enabled in Android WebView.
