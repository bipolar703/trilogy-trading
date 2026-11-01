import type { LeadRecord } from './leadsService'
import type { QueryDocumentSnapshot, DocumentData } from 'firebase/firestore'

export type RFQStatus = 'new' | 'quoted' | 'in_progress' | 'closed'

export interface RFQRecord extends LeadRecord {
  id: string
  status: RFQStatus
  status_updated_at?: unknown
}

export type LeadCursor = QueryDocumentSnapshot<DocumentData>

function toRFQRecord(doc: { id: string; data: () => DocumentData }): RFQRecord {
  const data = doc.data()
  return {
    ...(data as LeadRecord),
    id: doc.id,
    status: (data.status as RFQStatus) ?? 'new',
    status_updated_at: data.status_updated_at ?? null,
  }
}

/**
 * Subscribe to the newest leads in real-time, ordered by saved_at desc.
 * Returns an unsubscribe function — call it on component unmount.
 *
 * The callback also receives the last raw doc snapshot of this page (or null
 * if empty) so the caller can hand it to loadMoreLeads() as a pagination cursor.
 */
export async function subscribeToLeads(
  callback: (leads: RFQRecord[], lastDoc: LeadCursor | null) => void
): Promise<() => void> {
  // Full SDK (not Lite) — onSnapshot needs the realtime listener machinery.
  // This admin page is the only place the full SDK loads.
  const [{ getFirestore, collection, onSnapshot, orderBy, query, limit }, { app }] = await Promise.all([
    import('firebase/firestore'),
    import('@/lib/firebase'),
  ])
  const db = getFirestore(app)

  // Bounded read: the leads collection grows monotonically, so cap the realtime
  // window at the 100 most-recent leads. Prevents the admin page from downloading
  // (and re-rendering) the entire collection on every snapshot as volume scales.
  // Older leads are reached via loadMoreLeads(), a one-time (non-realtime) page.
  const q = query(collection(db, 'leads'), orderBy('saved_at', 'desc'), limit(100))

  const unsub = onSnapshot(q, (snap) => {
    const leads: RFQRecord[] = snap.docs.map(toRFQRecord)
    const lastDoc = (snap.docs[snap.docs.length - 1] as LeadCursor | undefined) ?? null
    callback(leads, lastDoc)
  })

  return unsub
}

/**
 * Fetch the next page of leads after the given cursor, one time (not realtime).
 * Only the live page (subscribeToLeads) needs to reflect writes as they happen;
 * older pages are read once and kept static.
 */
export async function loadMoreLeads(
  afterDoc: LeadCursor,
  pageSize = 100
): Promise<{ leads: RFQRecord[]; lastDoc: LeadCursor | null; hasMore: boolean }> {
  const [{ getFirestore, collection, getDocs, orderBy, query, limit, startAfter }, { app }] = await Promise.all([
    import('firebase/firestore'),
    import('@/lib/firebase'),
  ])
  const db = getFirestore(app)

  const q = query(
    collection(db, 'leads'),
    orderBy('saved_at', 'desc'),
    startAfter(afterDoc),
    limit(pageSize)
  )
  const snap = await getDocs(q)

  const leads: RFQRecord[] = snap.docs.map(toRFQRecord)
  const lastDoc = (snap.docs[snap.docs.length - 1] as LeadCursor | undefined) ?? null

  return { leads, lastDoc, hasMore: snap.docs.length === pageSize }
}

/**
 * Update the status of a lead document.
 */
export async function updateLeadStatus(id: string, status: RFQStatus): Promise<void> {
  const [{ getFirestore, doc, updateDoc, serverTimestamp }, { app }] = await Promise.all([
    import('firebase/firestore'),
    import('@/lib/firebase'),
  ])

  await updateDoc(doc(getFirestore(app), 'leads', id), {
    status,
    status_updated_at: serverTimestamp(),
  })
}
