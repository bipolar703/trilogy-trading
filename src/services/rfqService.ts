import type { LeadRecord } from './leadsService'

export type RFQStatus = 'new' | 'quoted' | 'in_progress' | 'closed'

export interface RFQRecord extends LeadRecord {
  id: string
  status: RFQStatus
  status_updated_at?: unknown
}

/**
 * Subscribe to all leads in real-time, ordered by saved_at desc.
 * Returns an unsubscribe function — call it on component unmount.
 */
export async function subscribeToLeads(
  callback: (leads: RFQRecord[]) => void
): Promise<() => void> {
  const [{ collection, onSnapshot, orderBy, query, limit }, { db }] = await Promise.all([
    import('firebase/firestore'),
    import('@/lib/firebase'),
  ])

  // Bounded read: the leads collection grows monotonically, so cap the realtime
  // window at the 100 most-recent leads. Prevents the admin page from downloading
  // (and re-rendering) the entire collection on every snapshot as volume scales.
  const q = query(collection(db, 'leads'), orderBy('saved_at', 'desc'), limit(100))

  const unsub = onSnapshot(q, (snap) => {
    const leads: RFQRecord[] = snap.docs.map((doc) => ({
      ...(doc.data() as LeadRecord),
      id: doc.id,
      status: (doc.data().status as RFQStatus) ?? 'new',
      status_updated_at: doc.data().status_updated_at ?? null,
    }))
    callback(leads)
  })

  return unsub
}

/**
 * Update the status of a lead document.
 */
export async function updateLeadStatus(id: string, status: RFQStatus): Promise<void> {
  const [{ doc, updateDoc, serverTimestamp }, { db }] = await Promise.all([
    import('firebase/firestore'),
    import('@/lib/firebase'),
  ])

  await updateDoc(doc(db, 'leads', id), {
    status,
    status_updated_at: serverTimestamp(),
  })
}
