# Just Today — Google Play Console Release Kit

Complete store listing copy, compliance notes, visual asset inventory, and step-by-step Bubblewrap TWA (`.aab`) build & verification commands for **Just Today** (`com.aaptor.justtoday`).

---

## 1. Store Listing Copy

### App Name (≤30 chars)
```text
Just Today
```
*(10 / 30 characters)*

### Short Description (≤80 chars)
```text
One balanced full-body workout for today. Pick time, gear & intensity—go.
```
*(73 / 80 characters)*

### Full Description (≤4,000 chars)
```text
ONE PLAN. TODAY ONLY.

Just Today strips away 12-week spreadsheets, bloated routines, and decision fatigue. Pick your intensity, available time, training space, and gear — get one sharp, balanced, full-body workout built purely for right now, then clear every move off the board.

HOW IT WORKS
1. Pick your difficulty: Easy, Medium, or Hard.
2. Pick your time window: 20, 40, 60, or 90 minutes.
3. Pick your spot & gear: Home, Gym, or Outdoor presets with customizable equipment (bodyweight, dumbbells, kettlebells, bands, pull-up bar, barbells, cables, and more).
4. Hit START TODAY and knock out each exercise tile on your daily workout deck.

BUILT ON REAL TRAINING PRINCIPLES
• Balanced full-body coverage: Every generated session pairs push, pull, legs, hinge, and core movements so nothing gets neglected.
• Smart exercise order: Heavy compound moves come first while you're fresh; accessories and core finishers come last to keep form crisp.
• No stale repeats: Tracks your recent sessions locally so tomorrow's workout automatically rotates in fresh movements.
• Quick Run & Resume: Jump right back into an unfinished session today, or launch a one-tap Quick Run using your saved setup.

EARN POINTS & UNLOCK MASCOT GEAR
• Complete workouts to earn points scaled to your session duration and intensity.
• Spend points in the Mascot Shop to customize your angry octagon coach with new colorways, headgear, eyewear, and outfits — 100% earned through training, zero paywalls.

FAST, DARK & DISTRACTION-FREE
• High-contrast dark obsidian interface built for dimly lit gyms and early mornings.
• Crisp optional synthesized sound cues and haptic feedback.
• Works offline after first load so spotty gym Wi-Fi never breaks your set.
• No subscriptions, no ads, and zero clutter.

Consistency beats perfection. Clear today's board — worry about tomorrow, tomorrow.
```

### What's New — Release Notes (v1.0.0, ≤500 chars)
```text
First release of Just Today!
• Instant full-body workout generator tailored to your difficulty, duration (20–90 min), location, and equipment.
• One-tap Quick Run and automatic same-day Resume.
• Tactile dark-mode workout deck with crisp audio and haptic cues.
• Earn workout points to unlock colors and gear in the Mascot Shop.
• Offline-ready PWA packaged for Android.
```
*(370 / 500 characters)*

### App Category & Tags
- **App or game:** App
- **Category:** Health & Fitness
- **Tags:** Fitness, Workout, Home workouts, Bodyweight, Strength training

---

## 2. Store Visual Assets Inventory

Regenerate all icons and Play Store graphics at any time from the repo root:
```bash
python3 android-play/scripts/generate-assets.py
```

| Asset | File Path | Specs | Play Console Slot |
| :--- | :--- | :--- | :--- |
| Play Store App Icon | `android-play/store-assets/play-icon-512.png` | `512×512` RGB PNG (no alpha) | Main store listing → App icon |
| Feature Graphic | `android-play/store-assets/feature-graphic-1024x500.png` | `1024×500` RGB PNG (no alpha) | Main store listing → Feature graphic |
| PWA Icon (192) | `public/icons/icon-192.png` | `192×192` RGBA PNG | Web manifest / Android shortcuts |
| PWA Icon (512) | `public/icons/icon-512.png` | `512×512` RGBA PNG | TWA launcher / splash icon |
| Maskable Adaptive Icon | `public/icons/icon-512-maskable.png` | `512×512` RGB PNG (64% safe circle) | Android Adaptive Icon foreground |

> **Screenshots checklist before publishing:** Capture at least 2–4 vertical phone screenshots (`1080×1920` or `1080×2400`, 9:16) covering: (1) Start screen, (2) Setup Wizard, (3) Active Workout Deck, and (4) Mascot Shop / Completion screen.

---

## 3. Data Safety & Privacy Policy Summary

### Google Play Data Safety Questionnaire (Default Local-Only Mode)
By default, **Just Today** stores workout preferences, daily progress, recent exercise IDs, earned points, and unlocked mascot cosmetics **exclusively on-device** using browser `localStorage` and `sessionStorage`:

- **Does your app collect or share any of the required user data types?** → **No** *(for local-only builds without cloud sign-in)*
- **Is all of the user data collected by your app encrypted in transit?** → N/A (no personal data transmitted; app assets load over HTTPS)
- **Third-party ad SDKs / analytics trackers:** None.
- **Google Fonts note:** The web app loads `Space Grotesk` and `JetBrains Mono` from Google Fonts over HTTPS (standard web font request; no user account data).

> **Important if optional Cloud Sync / Accounts (e.g. Supabase Auth) is enabled before publishing:**
> Update the Data Safety form to declare:
> - **Personal info → Email address** (Collected, optional, App functionality & Account management, encrypted in transit, not shared with third parties).
> - **Health and fitness → Fitness info** (Workout history/points synced across devices, optional, App functionality, encrypted in transit, not shared).
> - Provide an **in-app account deletion** flow and web deletion request URL as required by Google Play's Account Deletion policy.

### Privacy Policy Summary (Host at e.g. `https://aaptor.github.io/Just-Today/privacy.html`)
- **Just Today** is a privacy-first workout generator.
- Workout preferences, active daily plans, recent exercise rotation history, points, and mascot customizations are stored locally on your device.
- We do not sell personal data, show third-party ads, or run behavioral tracking SDKs.
- If you voluntarily sign in to optional cloud sync (where enabled), only your account identifier and workout progress are stored to sync across your devices, and you may delete your data at any time.
- Contact email for privacy requests: `<REPLACE_WITH_DEVELOPER_SUPPORT_EMAIL>`.

---

## 4. Content Rating & Store Compliance Notes

- **Target Audience:** Ages 13+ / General Fitness (do **not** mark "Designed for Children under 13" unless targeting kids specifically, to avoid Families Policy compliance overhead).
- **Expected IARC Rating:** **Everyone** (ESRB) / **PEGI 3** / **USK 0**.
  - Violence / Gore: None
  - Sexual Content / Nudity: None
  - Profanity / Crude Humor: None (playful British gym-coach quips only, completely clean)
  - User-Generated Content / Chat: None
  - In-App Purchases / Ads: None (Mascot Shop uses free workout-earned points only)
  - Location / Camera / Microphone Permissions: None
- **Health & Fitness Disclaimer:** Just Today provides general bodyweight/gym exercise suggestions for healthy adults and is not medical advice. No medical claims or diagnostic features.

---

## 5. Build Signed `.aab` & Publish with Bubblewrap (TWA)

### Prerequisites
- Node.js 18+
- Java JDK 17 (Bubblewrap can auto-download JDK & Android SDK Command Line Tools on first run)
- Live HTTPS deployment at `https://aaptor.github.io/Just-Today/` with `public/manifest.webmanifest` and `public/icons/*.png` published.

### Step 1 — Generate Android TWA Project & Signed App Bundle (`.aab`)
Run from inside `android-play/` so `twa-manifest.json` is picked up automatically:

```bash
cd android-play

# 1. Verify or create the Android signing keystore (if you don't have ./android.keystore yet)
keytool -genkeypair \
  -v \
  -keystore android.keystore \
  -alias android \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000

# 2. Generate/refresh the Gradle Android project from twa-manifest.json
npx @bubblewrap/cli update

# 3. Build the signed Google Play App Bundle (.aab) and test APK
npx @bubblewrap/cli build
```

> **Tip:** Never commit `android.keystore` or keystore passwords to Git. Keep an encrypted backup of `android.keystore` in a password manager.

Bubblewrap outputs:
- `android-play/app-release-bundle.aab` → Upload this file to Google Play Console.
- `android-play/app-release-signed.apk` → Sideload onto an Android test device (`adb install app-release-signed.apk`) for pre-release QA.

### Step 2 — Upload to Google Play Console (Internal Testing First)
1. Open [Google Play Console](https://play.google.com/console) → **Create app** (`Just Today`, Free, App).
2. Opt into **Play App Signing** (required for `.aab` releases).
3. Go to **Testing → Internal testing → Create new release** and upload `android-play/app-release-bundle.aab`.
4. Fill out **Main store listing** using Section 1 copy and Section 2 graphics (`play-icon-512.png`, `feature-graphic-1024x500.png`, plus phone screenshots).
5. Complete **App content** (Privacy policy, Data safety, Content rating, Target audience, Ads declaration = No).

### Step 3 — Verify Digital Asset Links (`assetlinks.json`) to Hide the Browser Bar
Once Google Play generates your App Signing key:

1. In Google Play Console, go to **Setup → App signing** (or **Test and release → Setup → App integrity → Play App Signing**).
2. Copy the **SHA-256 certificate fingerprint** under **App signing key certificate** (format: `AA:BB:CC:...`, 32 hex byte pairs).
3. Replace `REPLACE_WITH_PLAY_CONSOLE_SHA256_FINGERPRINT` in `public/.well-known/assetlinks.json` (and optionally also add your local upload key SHA-256 while testing `app-release-signed.apk` locally).
4. **CRITICAL GitHub Pages Host Rule:** Android Trusted Web Activity verifies Digital Asset Links at the **origin root**:
   ```text
   https://aaptor.github.io/.well-known/assetlinks.json
   ```
   In addition to keeping `public/.well-known/assetlinks.json` in this repository (deployed to `https://aaptor.github.io/Just-Today/.well-known/assetlinks.json`), copy the exact same `assetlinks.json` to your user-site repository (`aaptor/aaptor.github.io`) at `.well-known/assetlinks.json` (and include a `.nojekyll` file in the root of that repo so GitHub Pages serves dotfiles starting with `.`).
5. Confirm live verification after deploying:
   ```bash
   curl -i https://aaptor.github.io/.well-known/assetlinks.json
   ```
   Verify `HTTP/2 200`, `Content-Type: application/json`, and valid JSON with `com.aaptor.justtoday`, or test via Google's Statement List Generator & Tester (`https://developers.google.com/digital-asset-links/tools/generator`).

### Optional Alternative — Native Wrapper via Capacitor
If you ever prefer a bundled offline WebView APK/AAB instead of a Bubblewrap TWA (for example, to avoid hosting an origin-root `assetlinks.json` or to add native plugins):

```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npm run build
npx cap add android
npx cap sync android
npx cap open android
```
The root `capacitor.config.ts` is already preconfigured for `com.aaptor.justtoday`, `webDir: 'dist'`, and `#0B0D12` dark status bar & splash styling.
