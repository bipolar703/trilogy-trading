/**
 * One-shot seed script — run once to populate the Firestore `shipments` collection.
 *
 * Prerequisites:
 *   1. firebase login  (or set GOOGLE_APPLICATION_CREDENTIALS=/path/to/serviceAccount.json)
 *   2. node scripts/seedShipments.js
 *
 * Document ID == the tracking ref (what users type on the Track page). Refs are
 * sequential and the collection is world-readable by ref, so the parent document
 * must carry nothing commercially sensitive — see PRIVATE_FIELDS below.
 */

// functions/ was removed when Cloud Functions were retired (billing off), so the
// old '../functions/node_modules/firebase-admin' path no longer resolves.
// firebase-admin is not a project dependency — install it before running:
//   pnpm add -D firebase-admin
let admin
try {
  admin = require('firebase-admin')
} catch {
  console.error('firebase-admin is not installed. Run: pnpm add -D firebase-admin')
  process.exit(1)
}

const { split, PRIVATE_FIELDS } = require('./shipmentPrivacy.cjs')

admin.initializeApp({ projectId: 'onyx-park-464719-g2' })
const db = admin.firestore()

const SHIPMENTS = [
  {
    ref: 'TT-2026-001',
    product: 'Urea 46% Granular',
    quantity: '25,000 MT',
    origin: 'Yuzhny, Ukraine',
    destination: 'Aqaba, Jordan',
    vessel: 'MV Anemos',
    bl: 'BL-TT-20260101',
    incoterm: 'CFR',
    status: 'In Transit',
    eta: '2026-06-04',
    transportMode: 'sea',
    lat: 32.01,
    lng: 35.00,
    stages: [
      { label: 'Order Confirmed', date: '2026-05-01', done: true,  detail: 'Contract signed; LC issued by Arab Bank.' },
      { label: 'Loaded at Origin', date: '2026-05-08', done: true,  detail: 'Full cargo loaded, B/L issued.' },
      { label: 'In Transit',       date: '2026-05-10', done: true,  detail: 'Vessel MV Anemos departed Yuzhny.' },
      { label: 'Customs Clearance', date: '2026-06-02', done: false, detail: 'Estimated arrival Aqaba port.' },
      { label: 'Delivered',        date: '2026-06-04', done: false, detail: 'Final delivery to buyer warehouse.' },
    ],
  },
  {
    ref: 'TT-2026-002',
    product: 'Steel Rebar (B500B)',
    quantity: '5,000 MT',
    origin: 'Mersin, Turkey',
    destination: 'Alexandria, Egypt',
    vessel: 'MV Taurus Star',
    bl: 'BL-TT-20260215',
    incoterm: 'CIF',
    status: 'At Origin Port',
    eta: '2026-06-10',
    transportMode: 'sea',
    lat: 31.20,
    lng: 29.92,
    stages: [
      { label: 'Order Confirmed',  date: '2026-05-10', done: true,  detail: 'PO accepted; pre-shipment inspection booked.' },
      { label: 'Loaded at Origin', date: '2026-05-18', done: false, detail: 'Loading scheduled at Mersin terminal.' },
      { label: 'In Transit',       date: '',           done: false, detail: '' },
      { label: 'Customs Clearance', date: '',          done: false, detail: '' },
      { label: 'Delivered',        date: '2026-06-10', done: false, detail: '' },
    ],
  },
  {
    ref: 'TT-2026-003',
    product: 'HDPE GP (MFI 0.3)',
    quantity: '1,200 MT',
    origin: 'Jubail, Saudi Arabia',
    destination: 'Beirut, Lebanon',
    vessel: 'MV Cedar Phoenix',
    bl: 'BL-TT-20260305',
    incoterm: 'FOB',
    status: 'Delivered',
    eta: '2026-05-12',
    transportMode: 'sea',
    lat: 33.89,
    lng: 35.50,
    stages: [
      { label: 'Order Confirmed',  date: '2026-04-20', done: true, detail: 'T/T payment received.' },
      { label: 'Loaded at Origin', date: '2026-04-28', done: true, detail: 'B/L issued at Jubail.' },
      { label: 'In Transit',       date: '2026-04-30', done: true, detail: 'ETA Beirut May 10.' },
      { label: 'Customs Clearance', date: '2026-05-11', done: true, detail: 'Cleared Lebanese customs.' },
      { label: 'Delivered',        date: '2026-05-12', done: true, detail: 'Delivered to buyer warehouse, Dekwaneh.' },
    ],
  },
]

async function seed() {
  const batch = db.batch()
  for (const shipment of SHIPMENTS) {
    const { publicDoc, privateDoc } = split(shipment)
    const ref = db.collection('shipments').doc(shipment.ref)
    batch.set(ref, publicDoc)
    batch.set(ref.collection('private').doc('detail'), privateDoc)
  }
  await batch.commit()
  console.log(`Seeded ${SHIPMENTS.length} shipments: ${SHIPMENTS.map(s => s.ref).join(', ')}`)
  console.log(`Private fields (${PRIVATE_FIELDS.join(', ')}, stageDetails) -> shipments/<ref>/private/detail`)
}

if (require.main === module) {
  seed().catch(err => { console.error(err); process.exit(1) })
}
