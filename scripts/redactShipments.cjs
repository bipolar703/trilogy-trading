/**
 * One-shot migration — strip commercially sensitive fields off existing
 * `shipments` documents and move them into `shipments/{ref}/private/detail`.
 *
 * WHY: shipment docs are world-readable by tracking ref (firestore.rules:
 * `allow get: if true`) and refs are sequential (TT-2026-001, -002, …), so the
 * collection is enumerable. Until this runs, every existing document still
 * serves its bill of lading number, contracted tonnage, vessel name, and the
 * free-text stage details to anyone who counts upward.
 *
 * Changing Track.tsx to stop RENDERING those fields does not fix that — the
 * data still crosses the wire and is visible in the network tab. Only removing
 * it from the document does.
 *
 * Usage:
 *   node scripts/redactShipments.cjs            # dry run — reports, writes nothing
 *   node scripts/redactShipments.cjs --apply    # performs the migration
 *
 * Prerequisites:
 *   firebase login   (or GOOGLE_APPLICATION_CREDENTIALS=/path/to/serviceAccount.json)
 *
 * Safe to re-run: already-migrated documents have no sensitive fields left on
 * the parent, so they are reported as "clean" and skipped.
 */

let admin
try {
  admin = require('firebase-admin')
} catch {
  console.error('firebase-admin is not installed. Run: pnpm add -D firebase-admin')
  process.exit(1)
}

const { split, PRIVATE_FIELDS, needsRedaction, exposedFields } = require('./shipmentPrivacy.cjs')

admin.initializeApp({ projectId: 'onyx-park-464719-g2' })
const db = admin.firestore()

const APPLY = process.argv.includes('--apply')

async function migrate() {
  const snap = await db.collection('shipments').get()

  if (snap.empty) {
    console.log('shipments collection is empty — nothing to migrate.')
    return
  }

  console.log(`${snap.size} shipment document(s) found.\n`)

  const pending = []
  for (const doc of snap.docs) {
    const data = doc.data()
    if (needsRedaction(data)) {
      pending.push({ doc, data })
      console.log(`  ${doc.id}  EXPOSED: ${exposedFields(data).join(', ')}`)
    } else {
      console.log(`  ${doc.id}  clean`)
    }
  }

  if (pending.length === 0) {
    console.log('\nAll documents already redacted. Nothing to do.')
    return
  }

  if (!APPLY) {
    console.log(
      `\nDRY RUN — no writes performed. ${pending.length} document(s) would be migrated.` +
      '\nRe-run with --apply to perform the migration.'
    )
    return
  }

  const batch = db.batch()
  for (const { doc, data } of pending) {
    const { publicDoc, privateDoc } = split(data)

    // Explicitly delete the sensitive keys from the parent. set() with the
    // stripped publicDoc already drops them, but FieldValue.delete() states the
    // intent and survives a future switch to merge semantics.
    const removals = {}
    for (const f of PRIVATE_FIELDS) {
      if (data[f] !== undefined) removals[f] = admin.firestore.FieldValue.delete()
    }

    batch.set(doc.ref, publicDoc)
    if (Object.keys(removals).length) batch.update(doc.ref, removals)
    batch.set(doc.ref.collection('private').doc('detail'), privateDoc, { merge: true })
  }

  await batch.commit()
  console.log(`\nMigrated ${pending.length} document(s).`)
  console.log('Verify with a re-run (should report all clean), then confirm /track still renders.')
}

migrate().catch(err => { console.error(err); process.exit(1) })
