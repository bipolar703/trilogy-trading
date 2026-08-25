import { describe, it, expect } from 'vitest'
import { createRequire } from 'node:module'

// scripts/shipmentPrivacy.cjs is CommonJS and dependency-free by design, so it
// loads here without booting firebase-admin.
const require_ = createRequire(import.meta.url)
const { split, needsRedaction, exposedFields, PRIVATE_FIELDS } =
  require_('../../scripts/shipmentPrivacy.cjs')

/** Mirrors the shape of a seeded shipment; every value is synthetic. */
const shipment = {
  ref: 'TT-0000-000',
  product: 'Urea 46% Granular',
  quantity: '25,000 MT',
  origin: 'Origin Port, Country',
  destination: 'Dest Port, Country',
  vessel: 'MV Example',
  bl: 'BL-TT-00000000',
  incoterm: 'CFR',
  status: 'In Transit',
  eta: '2026-06-04',
  transportMode: 'sea',
  lat: 32.01,
  lng: 35.0,
  stages: [
    { label: 'Order Confirmed', date: '2026-05-01', done: true, detail: 'LC issued by Example Bank.' },
    { label: 'Delivered', date: '2026-06-04', done: false, detail: '' },
  ],
}

describe('shipment privacy split', () => {
  it('strips every sensitive field from the public document', () => {
    const { publicDoc } = split(shipment)
    for (const field of PRIVATE_FIELDS) {
      expect(publicDoc, `${field} must not survive on the public doc`).not.toHaveProperty(field)
    }
  })

  it('never leaks stage detail prose into the public document', () => {
    const { publicDoc } = split(shipment)
    for (const stage of publicDoc.stages) {
      expect(stage).not.toHaveProperty('detail')
    }
    // The bank name must not appear anywhere in the serialized public doc.
    expect(JSON.stringify(publicDoc)).not.toContain('Example Bank')
  })

  it('keeps the fields the Track page still renders', () => {
    const { publicDoc } = split(shipment)
    for (const field of ['ref', 'product', 'origin', 'destination', 'incoterm', 'status', 'eta', 'transportMode']) {
      expect(publicDoc, `${field} is rendered and must stay public`).toHaveProperty(field)
    }
    // Timeline structure survives so the progress bar still works.
    expect(publicDoc.stages).toHaveLength(2)
    expect(publicDoc.stages[0]).toMatchObject({ label: 'Order Confirmed', date: '2026-05-01', done: true })
  })

  it('preserves every sensitive value in the private document', () => {
    const { privateDoc } = split(shipment)
    expect(privateDoc.quantity).toBe('25,000 MT')
    expect(privateDoc.vessel).toBe('MV Example')
    expect(privateDoc.bl).toBe('BL-TT-00000000')
    expect(privateDoc.stageDetails).toEqual(['LC issued by Example Bank.', ''])
  })

  it('does not mutate the input record', () => {
    const before = JSON.stringify(shipment)
    split(shipment)
    expect(JSON.stringify(shipment)).toBe(before)
  })

  it('is idempotent — re-splitting an already-public doc changes nothing', () => {
    const { publicDoc } = split(shipment)
    const { publicDoc: twice } = split(publicDoc)
    expect(twice).toEqual(publicDoc)
  })

  it('detects unmigrated documents and names what is exposed', () => {
    expect(needsRedaction(shipment)).toBe(true)
    expect(exposedFields(shipment)).toEqual(['quantity', 'vessel', 'bl', 'stages[].detail'])
  })

  it('reports an already-migrated document as clean', () => {
    const { publicDoc } = split(shipment)
    expect(needsRedaction(publicDoc)).toBe(false)
    expect(exposedFields(publicDoc)).toEqual([])
  })

  it('tolerates a record with no stages array', () => {
    const { publicDoc, privateDoc } = split({ ref: 'TT-0000-001', product: 'X' })
    expect(publicDoc).toEqual({ ref: 'TT-0000-001', product: 'X' })
    expect(privateDoc).toEqual({})
  })
})
