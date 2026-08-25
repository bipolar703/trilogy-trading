/**
 * Which shipment fields may be published, and how to split a record into its
 * public and private halves.
 *
 * Pure — no firebase-admin, no I/O, no side effects on require. Both
 * seedShipments.cjs (writes new records) and redactShipments.cjs (migrates
 * existing ones) import this, so "sensitive" has exactly one definition and the
 * migration cannot drift from the seeder. Kept dependency-free so it is
 * directly unit-testable (src/test/shipmentPrivacy.test.ts).
 */

// Shipment documents are world-readable by tracking ref (firestore.rules:
// `allow get: if true`) and refs are sequential — TT-2026-001, -002, … — so
// anything left on the parent document is effectively published. These move to
// `shipments/{ref}/private/detail`, which no client rule grants read access to.
const PRIVATE_FIELDS = ['quantity', 'vessel', 'bl']

/**
 * Split one shipment record into { publicDoc, privateDoc }.
 * Does not mutate the input.
 */
function split(shipment) {
  const publicDoc = { ...shipment }
  const privateDoc = {}

  for (const key of PRIVATE_FIELDS) {
    if (shipment[key] !== undefined) {
      privateDoc[key] = shipment[key]
      delete publicDoc[key]
    }
  }

  // Stage `detail` is free text naming counterparty banks and LC terms
  // ("Contract signed; LC issued by <bank>"). The timeline itself stays public —
  // label, date and done drive the visible progress bar — but the prose moves.
  if (Array.isArray(shipment.stages)) {
    publicDoc.stages = shipment.stages.map(({ detail, ...rest }) => rest)
    privateDoc.stageDetails = shipment.stages.map(s => (s && s.detail !== undefined ? s.detail : null))
  }

  return { publicDoc, privateDoc }
}

/** True if this document still carries anything that must not be public. */
function needsRedaction(data) {
  if (PRIVATE_FIELDS.some(f => data[f] !== undefined)) return true
  return Array.isArray(data.stages) && data.stages.some(s => s && s.detail !== undefined)
}

/** Names the fields currently exposed on a document, for migration reporting. */
function exposedFields(data) {
  const exposed = PRIVATE_FIELDS.filter(f => data[f] !== undefined)
  if (Array.isArray(data.stages) && data.stages.some(s => s && s.detail !== undefined)) {
    exposed.push('stages[].detail')
  }
  return exposed
}

module.exports = { PRIVATE_FIELDS, split, needsRedaction, exposedFields }
