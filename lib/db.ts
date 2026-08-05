import { FieldValue, Timestamp } from 'firebase-admin/firestore'
import {
  firebaseAuth,
  firestore,
  realtimeDatabase,
} from './firebase-admin'
import {
  comparePassword,
  hashPassword,
  sanitizeString,
} from './security'

export interface DbAdmin {
  id: string
  name: string
  email: string
  password_hash: string
  role: 'superadmin' | 'admin' | 'moderator' | 'dispatcher'
  avatar_initials: string
  profile_image?: string | null
}

export interface WorkspaceSettings {
  org_name: string
  support_email: string
  timezone: string
  currency: string
  notifications_enabled: boolean
  api_key: string
}

const adminCollection = firestore.collection('admin_profiles')
const settingsRef = firestore.collection('workspace_settings').doc('default')

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

function timestampToIso(value: unknown): string | null {
  if (value instanceof Timestamp) return value.toDate().toISOString()
  if (value instanceof Date) return value.toISOString()
  if (typeof value === 'string') return value
  return null
}

function documentData(
  document: FirebaseFirestore.QueryDocumentSnapshot | FirebaseFirestore.DocumentSnapshot,
) {
  const data = document.data() || {}
  return {
    id: document.id,
    ...data,
    createdAt: timestampToIso(data.createdAt),
    updatedAt: timestampToIso(data.updatedAt),
    requestedAt: timestampToIso(data.requestedAt),
  }
}

async function getAdminByEmail(email: string): Promise<DbAdmin | null> {
  const snapshot = await adminCollection
    .where('email', '==', email.toLowerCase())
    .limit(1)
    .get()
  if (snapshot.empty) return null
  const document = snapshot.docs[0]
  return { id: document.id, ...document.data() } as DbAdmin
}

export async function authenticateAdmin(
  email: string,
  passwordInput: string,
): Promise<DbAdmin | null> {
  const cleanEmail = sanitizeString(email).toLowerCase()
  const bootstrapEmail = process.env.ADMIN_EMAIL?.toLowerCase()
  const bootstrapPassword = process.env.ADMIN_PASSWORD

  if (
    process.env.NODE_ENV !== 'production' &&
    bootstrapEmail &&
    bootstrapPassword &&
    cleanEmail === bootstrapEmail &&
    passwordInput === bootstrapPassword
  ) {
    const name = process.env.ADMIN_NAME || cleanEmail.split('@')[0]
    return {
      id: process.env.ADMIN_UID || 'primary',
      name,
      email: cleanEmail,
      password_hash: '',
      role: 'superadmin',
      avatar_initials: initials(name),
      profile_image: null,
    }
  }

  try {
    const storedAdmin = await getAdminByEmail(cleanEmail)
    if (storedAdmin) {
      return (await comparePassword(passwordInput, storedAdmin.password_hash))
        ? storedAdmin
        : null
    }
  } catch {
    // Bootstrap credentials can still create a session while local Google
    // credentials are being configured. Data APIs remain fail-closed.
  }

  if (
    !bootstrapEmail ||
    !bootstrapPassword ||
    cleanEmail !== bootstrapEmail ||
    passwordInput !== bootstrapPassword
  ) {
    return null
  }

  const uid = process.env.ADMIN_UID || 'primary'
  const name = process.env.ADMIN_NAME || cleanEmail.split('@')[0]
  const admin: DbAdmin = {
    id: uid,
    name,
    email: cleanEmail,
    password_hash: await hashPassword(bootstrapPassword),
    role: 'superadmin',
    avatar_initials: initials(name),
    profile_image: null,
  }
  try {
    await adminCollection.doc(uid).set({
      ...admin,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    })
  } catch {
    // The first successful authenticated Firebase request persists this profile.
  }
  return admin
}

export async function getAdminProfile(id?: string) {
  const document = id
    ? await adminCollection.doc(id).get()
    : (await adminCollection.limit(1).get()).docs[0]
  if (!document?.exists) return null
  const { password_hash: _passwordHash, ...profile } = {
    id: document.id,
    ...document.data(),
  } as DbAdmin
  return profile
}

export async function updateAdminProfile(
  id: string,
  data: { name?: string; email?: string; newPassword?: string },
) {
  const update: Record<string, unknown> = {
    updatedAt: FieldValue.serverTimestamp(),
  }
  if (data.name) {
    update.name = sanitizeString(data.name)
    update.avatar_initials = initials(String(update.name))
  }
  if (data.email) update.email = sanitizeString(data.email).toLowerCase()
  if (data.newPassword) {
    if (data.newPassword.length < 8) {
      throw new Error('Password must be at least 8 characters.')
    }
    update.password_hash = await hashPassword(data.newPassword)
  }
  await adminCollection.doc(id).update(update)
  return getAdminProfile(id)
}

export async function getWorkspaceSettings() {
  const document = await settingsRef.get()
  return document.exists ? (document.data() as WorkspaceSettings) : null
}

export async function updateWorkspaceSettings(
  settings: Partial<WorkspaceSettings>,
) {
  const update: Record<string, unknown> = {
    updatedAt: FieldValue.serverTimestamp(),
  }
  for (const key of ['org_name', 'support_email', 'timezone', 'currency'] as const) {
    if (settings[key]) update[key] = sanitizeString(settings[key]!)
  }
  if (typeof settings.notifications_enabled === 'boolean') {
    update.notifications_enabled = settings.notifications_enabled
  }
  await settingsRef.set(update, { merge: true })
  return getWorkspaceSettings()
}

export async function getStations() {
  const snapshot = await realtimeDatabase.ref('stations').get()
  if (!snapshot.exists()) return []
  const value = snapshot.val()
  return Object.entries(value as Record<string, Record<string, unknown>>).map(
    ([id, station]) => ({ id, ...station }),
  )
}

export async function addStation(station: Record<string, unknown>) {
  const ref = realtimeDatabase.ref('stations').push()
  const record = {
    id: ref.key,
    name: sanitizeString(String(station.name || '')),
    brand: sanitizeString(String(station.brand || '')),
    address: sanitizeString(String(station.address || '')),
    latitude: Number(station.latitude),
    longitude: Number(station.longitude),
    prices: station.prices || {},
    services: station.services || [],
    apiSource: 'admin',
    isGovernmentVerified: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  await ref.set(record)
  return record
}

export async function syncExternalStations(provider: string) {
  const stations = await getStations()
  return {
    success: true,
    provider,
    syncedCount: stations.length,
    total: stations.length,
    message: 'Dashboard refreshed from Firebase Realtime Database.',
  }
}

export async function getDashboardStats() {
  const [users, submissions, rewards, redemptions, sos, stations] =
    await Promise.all([
      firestore.collection('users').count().get(),
      firestore.collection('price_submissions').count().get(),
      firestore.collection('rewards').where('active', '==', true).count().get(),
      firestore.collection('redemptions').count().get(),
      firestore.collection('sos_alerts').where('isActive', '==', true).count().get(),
      realtimeDatabase.ref('stations').get(),
    ])

  const stationValue = stations.exists() ? stations.val() : {}
  return {
    activeStations: Object.keys(stationValue || {}).length,
    verifiedUsers: users.data().count,
    priceReports: submissions.data().count,
    activeRewards: rewards.data().count,
    redemptionsTotal: redemptions.data().count,
    activeSosCount: sos.data().count,
  }
}

export async function getSubmissions() {
  const snapshot = await firestore
    .collection('price_submissions')
    .orderBy('createdAt', 'desc')
    .limit(100)
    .get()
  const users = new Map<string, Record<string, unknown>>()
  const stationSnapshot = await realtimeDatabase.ref('stations').get()
  const stations = (stationSnapshot.val() || {}) as Record<string, Record<string, unknown>>

  return Promise.all(
    snapshot.docs.map(async (document) => {
      const data = document.data()
      const userId = String(data.userId || '')
      if (userId && !users.has(userId)) {
        const user = await firestore.collection('users').doc(userId).get()
        users.set(userId, (user.data() || {}) as Record<string, unknown>)
      }
      const user = users.get(userId) || {}
      const station = stations[String(data.stationId || '')] || {}
      return {
        ...documentData(document),
        user_name: user.name || user.displayName || user.email || userId,
        user_initials: initials(String(user.name || user.displayName || user.email || 'U')),
        station_name: station.name || data.stationId,
        fuel_type: data.fuelType,
        trust_score: user.trustScore ?? 100,
        distance: data.distanceMeters != null ? `${data.distanceMeters} m` : null,
      }
    }),
  )
}

export async function updateSubmissionStatus(
  id: string,
  status: 'verified' | 'rejected',
  reviewerId: string,
) {
  const ref = firestore.collection('price_submissions').doc(id)
  await ref.update({
    status,
    reviewerId,
    updatedAt: FieldValue.serverTimestamp(),
  })
  return documentData(await ref.get())
}

export async function getSosIncidents() {
  const snapshot = await firestore
    .collection('sos_alerts')
    .orderBy('timestamp', 'desc')
    .limit(100)
    .get()
  return snapshot.docs.map((document) => documentData(document))
}

export async function updateSosStatus(id: string, status: string) {
  const ref = firestore.collection('sos_alerts').doc(id)
  const isActive = !['resolved', 'cancelled'].includes(status.toLowerCase())
  await ref.update({
    status,
    isActive,
    updatedAt: FieldValue.serverTimestamp(),
  })
  return documentData(await ref.get())
}

export async function getRiskUsers() {
  const snapshot = await firestore
    .collection('users')
    .where('trustScore', '<', 50)
    .limit(100)
    .get()
  return snapshot.docs.map((document) => documentData(document))
}

export async function updateUserStatus(id: string, status: string) {
  const ref = firestore.collection('users').doc(id)
  await ref.update({ status, updatedAt: FieldValue.serverTimestamp() })
  return documentData(await ref.get())
}

export async function getRedemptions() {
  const snapshot = await firestore
    .collection('redemptions')
    .orderBy('createdAt', 'desc')
    .limit(100)
    .get()
  return snapshot.docs.map((document) => documentData(document))
}

export async function fulfillRedemption(id: string) {
  const ref = firestore.collection('redemptions').doc(id)
  await ref.update({
    status: 'completed',
    fulfilledAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  })
  return documentData(await ref.get())
}

export async function getFirebaseUserCount() {
  const result = await firebaseAuth.listUsers(1)
  return result.users.length
}
