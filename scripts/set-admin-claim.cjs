/**
 * Grants the `admin: true` custom claim that firestore.rules requires to read
 * the /leads collection — i.e. to see RFQ submissions at /admin/rfqs.
 *
 *   allow read: if request.auth != null && request.auth.token.admin == true;
 *
 * Custom claims cannot be set from the Firebase console. They require the
 * Admin SDK, which is why this script exists.
 *
 * Uses the modular entry points. firebase-admin v13+ dropped the old
 * namespaced `admin.auth()` surface from the package root.
 *
 * ── Prerequisites ────────────────────────────────────────────────────────────
 *   1. npm i -D firebase-admin
 *   2. Firebase Console → Project Settings → Service accounts →
 *      "Generate new private key". Save the JSON OUTSIDE this repo.
 *
 * ── Run ──────────────────────────────────────────────────────────────────────
 *   PowerShell:
 *     $env:GOOGLE_APPLICATION_CREDENTIALS = "C:\keys\trilogy-admin.json"
 *     node scripts/set-admin-claim.cjs you@example.com
 *
 *   Git Bash / macOS / Linux:
 *     GOOGLE_APPLICATION_CREDENTIALS=/abs/path/key.json \
 *       node scripts/set-admin-claim.cjs you@example.com
 *
 * ── After running ────────────────────────────────────────────────────────────
 *   Sign out and back in on the site. A custom claim is only embedded when a
 *   fresh ID token is minted; an existing session keeps the old token for up
 *   to an hour and will still be denied.
 *
 * Pass --revoke to remove the claim again.
 */

const { initializeApp, applicationDefault } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');

const PROJECT_ID = 'onyx-park-464719-g2';

const args = process.argv.slice(2);
const revoke = args.includes('--revoke');
const email = args.find((a) => !a.startsWith('--'));

if (!email) {
  console.error('Usage: node scripts/set-admin-claim.cjs <email> [--revoke]');
  process.exit(1);
}

if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  console.error(
    'GOOGLE_APPLICATION_CREDENTIALS is not set.\n' +
      'Point it at the service account JSON downloaded from\n' +
      'Firebase Console -> Project Settings -> Service accounts.'
  );
  process.exit(1);
}

initializeApp({ credential: applicationDefault(), projectId: PROJECT_ID });

const auth = getAuth();

(async () => {
  const user = await auth.getUserByEmail(email);
  const existing = user.customClaims || {};

  if (revoke) {
    const rest = { ...existing };
    delete rest.admin;
    await auth.setCustomUserClaims(user.uid, rest);
    console.log(`Revoked admin from ${email} (uid ${user.uid})`);
    console.log('Claims now:', JSON.stringify(rest));
    return;
  }

  if (existing.admin === true) {
    console.log(`${email} (uid ${user.uid}) already has admin:true — nothing to do.`);
    return;
  }

  // setCustomUserClaims REPLACES the whole claims object, so carry the rest over.
  await auth.setCustomUserClaims(user.uid, { ...existing, admin: true });

  const after = (await auth.getUser(user.uid)).customClaims;
  console.log(`Granted admin to ${email} (uid ${user.uid})`);
  console.log('Claims now:', JSON.stringify(after));
  console.log('\nSign out and back in on the site — the claim only lands in a freshly minted ID token.');
})().catch((e) => {
  console.error('Failed:', e.message);
  if (e.code === 'auth/user-not-found') {
    console.error(
      `\nNo Firebase Auth user exists for ${email}.\n` +
        'Create one first: Firebase Console -> Authentication -> Users -> Add user.'
    );
  }
  process.exit(1);
});
