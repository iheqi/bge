import { computed } from 'vue'
import { accountData, currentAccount, useAccountState } from './demoAccounts'

// Deloitte's rule caps the credentials at three and keeps the client from removing the last one;
// both numbers live here so the page, the setup flow and the action guards agree.
export const MAX_PASSKEYS = 3
// The signed-in account's list. Pages that manage passkeys read this reactive copy; the login gate
// reads the account being signed in by id, before the session switches, so it uses passkeysOf().
export const passkeys = useAccountState('passkeys', currentAccount.value.security.passkeys)
export const passkeyCount = computed(() => passkeys.value.length)
export const hasPasskey = computed(() => passkeys.value.length > 0)
export const canAddPasskey = computed(() => passkeys.value.length < MAX_PASSKEYS)
export const canRemovePasskey = computed(() => passkeys.value.length > 1)

const now = () => new Date().toLocaleString('sv-SE').slice(0, 19)

// The same storage key demoAccounts uses for per-account records, read for an explicit account so
// login can look at the account it is about to enter rather than the one still in the session.
export function passkeysOf(accountId) {
  try {
    const saved = JSON.parse(localStorage.getItem(`bge-demo:${accountId}:passkeys`) || 'null')
    if (Array.isArray(saved)) return saved
  } catch {
    /* Storage can be disabled by the browser. */
  }
  return accountData(accountId)?.security?.passkeys ?? []
}

// The device flow is decided by this: a key marked for this device means the platform prompt can
// check it here; otherwise the key lives elsewhere and the QR code takes over. Keys created in the
// demo are made on this device, so a missing flag counts as this device's.
export const passkeyOnThisDevice = (list) =>
  list.find((passkey) => passkey.thisDevice !== false) ?? null

export function addPasskey(name) {
  // The ceiling is enforced here as well as in the UI: nothing can push the list past three.
  if (passkeys.value.length >= MAX_PASSKEYS) return null
  const passkey = {
    id: `pk-${currentAccount.value.id}-${Date.now()}`,
    name,
    createdAt: now(),
    lastUsed: now(),
  }
  passkeys.value = [...passkeys.value, passkey]
  return passkey
}

export function removePasskey(id) {
  // The last passkey stays: removing it is only possible after an administrator resets the set.
  if (passkeys.value.length <= 1) return false
  passkeys.value = passkeys.value.filter((passkey) => passkey.id !== id)
  return true
}

// 面核现场直接为指定账号绑定：写入该账号自己的存储，绕过当前登录账号。当面完成即生效，
// 因此不再经过 OTP 与 MIS 审核。
export function addPasskeyFor(accountId, name) {
  const list = passkeysOf(accountId)
  if (list.length >= MAX_PASSKEYS) return null
  const passkey = {
    id: `pk-${accountId}-${Date.now()}`,
    name,
    createdAt: now(),
    lastUsed: now(),
    thisDevice: true,
  }
  try {
    localStorage.setItem(`bge-demo:${accountId}:passkeys`, JSON.stringify([...list, passkey]))
  } catch {
    /* Storage can be disabled by the browser. */
  }
  return passkey
}

export function renamePasskey(id, name) {
  passkeys.value = passkeys.value.map((passkey) =>
    passkey.id === id ? { ...passkey, name } : passkey,
  )
}

// Demo-only reset: wipes every passkey the account has bound, including the last one, so a
// walkthrough can go back to the unbound state without clearing the whole browser storage.
export function clearPasskeys() {
  passkeys.value = []
}

export function touchPasskey(id) {
  passkeys.value = passkeys.value.map((passkey) =>
    passkey.id === id ? { ...passkey, lastUsed: now() } : passkey,
  )
}
