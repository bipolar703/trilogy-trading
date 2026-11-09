# Production Deploy Checklist

Run these steps **in order** before going live.

---

## Step 1 — Rotate the three leaked API keys

The keys in `.env.local` were visible in git history and must be regenerated.

| Key | Where to rotate |
|-----|----------------|
| `VITE_GEMINI_API_KEY` | https://console.cloud.google.com → APIs & Services → Credentials → delete + create new |
| `VITE_ALPHA_VANTAGE_KEY` | https://www.alphavantage.co/support/#api-key → request new key |
| `VITE_FRED_API_KEY` | https://fred.stlouisfed.org/docs/api/api_key.html → request new key |

After rotation, update `.env.local` with the new values.

---

## Step 2 — Store server-side secrets in Firebase Secret Manager

These keys must live in Secret Manager so Cloud Functions can use them
without ever shipping to the client bundle.

```bash
firebase functions:secrets:set GEMINI_API_KEY
# paste the NEW key from Step 1 when prompted

firebase functions:secrets:set ALPHA_VANTAGE_KEY
# paste the NEW key from Step 1 when prompted

firebase functions:secrets:set FRED_API_KEY
# paste the NEW key from Step 1 when prompted
```

Verify they were stored:
```bash
firebase functions:secrets:access GEMINI_API_KEY
```

---

## Step 3 — Register reCAPTCHA v3 and enable App Check

1. Go to **Firebase Console** → your project → **App Check**
2. Click **Get started** → select your Web app
3. Choose **reCAPTCHA v3** provider
4. Go to https://www.google.com/recaptcha/admin → register your domain `trilogytradingllc.com`
5. Copy the **Site Key** (starts with `6L...`)
6. Add to `.env.local`:
   ```
   VITE_RECAPTCHA_SITE_KEY=6L...your_key_here
   ```
7. In Firebase Console → App Check → **Enforce** for Firestore and Cloud Functions

---

## Step 4 — Build and verify

```bash
npm run build
```

Check the output — confirm no TypeScript errors, bundle sizes look correct.

---

## Step 5 — Deploy

```bash
firebase deploy
```

This deploys both **Hosting** (the built `dist/`) and **Cloud Functions** together.

If you only want to deploy one:
```bash
firebase deploy --only hosting
firebase deploy --only functions
```

---

## Step 6 — Post-deploy verification

1. Open https://trilogytradingllc.com — confirm the site loads
2. Open https://trilogytradingllc.com/products — confirm all 6 product cards appear
3. Click **Trade Desk** button — confirm chat panel opens and the rule-based trade desk replies
4. Submit a contact form — confirm the lead appears in `/admin/rfqs` and a Telegram alert arrives
5. Open DevTools → Network — confirm all images are `.webp` and returning `200`
6. Run a Lighthouse audit — LCP should be under 2.5 s

---

## Environment variables reference

| Variable | Used in | Required in prod |
|----------|---------|-----------------|
| `VITE_FIREBASE_*` | Firebase SDK init | Yes |
| `VITE_RECAPTCHA_SITE_KEY` | App Check | **Yes — all Cloud Functions return 401 without it** |
| `VITE_GEMINI_API_KEY` | Local dev only | No (Cloud Function handles prod) |
| `VITE_ALPHA_VANTAGE_KEY` | Local dev only | No (Cloud Function handles prod) |
| `VITE_FRED_API_KEY` | Local dev only | No (Cloud Function handles prod) |
| `TELEGRAM_BOT_TOKEN` / `TELEGRAM_CHAT_ID` (GitHub secrets) | `public/api/lead-alert.php` new-lead alerts | Yes |
