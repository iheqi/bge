import { ref } from 'vue'

// Demo session: signing in only flips a flag and remembers which demo account
// was used, so the header and the account pages can switch between the signed
// out and signed in layouts without a backend.
const sessionKey = 'bge-session'
const accountKey = 'bge-account'
let savedSession
let savedAccount
try {
  savedSession = localStorage.getItem(sessionKey)
  savedAccount = JSON.parse(localStorage.getItem(accountKey) || 'null')
} catch {
  /* Storage can be disabled by the browser. */
}
export const loggedIn = ref(savedSession === 'in')
// The verified demo accounts are listed in the map below; any other account signs in but stays
// unverified, which is what the KYC gate is for.
export const accountId = ref(savedAccount?.id ?? null)
export const kycVerified = ref(savedAccount?.kyc === true)
export const kycPending = ref(savedAccount?.kycPending === true)
export const kycType = ref(savedAccount?.type ?? null)

export function signIn(id) {
  // 100005 is a verified retail client who has not bound a passkey yet, so it signs in as 个人.
  const types = {
    '100002': 'person',
    '100003': 'corporation',
    '100004': 'institution',
    '100005': 'person',
    '100006': 'person',
    '100007': 'person',
    '100008': 'person',
    '100009': 'person',
    '100010': 'person',
  }
  const type = types[id] ?? null
  const pending = !type && id === '100012'
  const profile = { id, kyc: Boolean(type), kycPending: pending, type }
  loggedIn.value = true
  accountId.value = profile.id
  kycVerified.value = profile.kyc
  kycPending.value = profile.kycPending
  kycType.value = profile.type
  try {
    localStorage.setItem(sessionKey, 'in')
    localStorage.setItem(accountKey, JSON.stringify(profile))
  } catch {}
}
export function signOut() {
  loggedIn.value = false
  accountId.value = null
  kycVerified.value = false
  kycPending.value = false
  kycType.value = null
  try {
    localStorage.removeItem(sessionKey)
    localStorage.removeItem(accountKey)
  } catch {}
}
