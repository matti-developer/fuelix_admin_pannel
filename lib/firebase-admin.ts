import {
  applicationDefault,
  cert,
  getApps,
  initializeApp,
} from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getDatabase } from 'firebase-admin/database'
import { getFirestore } from 'firebase-admin/firestore'

const projectId = process.env.FIREBASE_PROJECT_ID || 'mypertrolspy'
const databaseURL =
  process.env.FIREBASE_DATABASE_URL ||
  `https://${projectId}-default-rtdb.firebaseio.com`

function credential() {
  const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_JSON
  if (!serviceAccount) return applicationDefault()

  const parsed = JSON.parse(serviceAccount)
  return cert({
    projectId: parsed.project_id,
    clientEmail: parsed.client_email,
    privateKey: String(parsed.private_key).replace(/\\n/g, '\n'),
  })
}

const app =
  getApps()[0] ||
  initializeApp({
    credential: credential(),
    projectId,
    databaseURL,
  })

export const firebaseAuth = getAuth(app)
export const firestore = getFirestore(app)
export const realtimeDatabase = getDatabase(app)
