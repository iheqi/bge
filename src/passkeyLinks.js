// 面核临时链接: the operations side issues a link (valid for 5 hours, revocable) after the
// face-to-face review. The client opens it, verifies with OTP, binds a passkey, and the binding
// only takes effect once operations approves it in the backend. The demo keeps links and pending
// bindings in localStorage so any account can be walked through without a backend.
import { passkeysOf } from './passkeys'

const LINKS_KEY = 'bge-passkey-links'
const PENDING_KEY = 'bge-passkey-pending'
export const LINK_TTL_MS = 5 * 60 * 60 * 1000

function read(key, fallback) {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || 'null')
    if (saved !== null) return saved
  } catch {
    /* Storage can be disabled by the browser. */
  }
  return fallback
}
function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* Keep the session usable without persistent storage. */
  }
}

export const readLinks = () => read(LINKS_KEY, [])
export const readPending = () => read(PENDING_KEY, {})
const saveLinks = (links) => write(LINKS_KEY, links)
const savePending = (pending) => write(PENDING_KEY, pending)

export function linkStatus(link) {
  if (link.status === 'active' && Date.now() > link.expiresAt) return 'expired'
  return link.status
}

export function findLink(token) {
  return readLinks().find((link) => link.token === token) ?? null
}

export function linksFor(accountId) {
  return readLinks().filter((link) => link.accountId === accountId)
}

export function activeLinkFor(accountId) {
  return (
    linksFor(accountId).find((link) => link.status === 'active' && Date.now() <= link.expiresAt) ??
    null
  )
}

// A reset link clears the account's existing passkeys first, since the client lost them.
export function createLink(accountId, type) {
  const links = readLinks().map((link) =>
    link.accountId === accountId && link.status === 'active'
      ? { ...link, status: 'invalidated' }
      : link,
  )
  if (type === 'reset') {
    try {
      localStorage.setItem(`bge-demo:${accountId}:passkeys`, '[]')
    } catch {
      /* Storage can be disabled by the browser. */
    }
  }
  const link = {
    token: `pk-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    accountId,
    type,
    status: 'active',
    createdAt: Date.now(),
    expiresAt: Date.now() + LINK_TTL_MS,
  }
  links.unshift(link)
  saveLinks(links)
  return link
}

export function invalidateLink(token) {
  saveLinks(
    readLinks().map((link) => (link.token === token ? { ...link, status: 'invalidated' } : link)),
  )
}

// Called from the temporary link page once the OTP step passes: the link cannot be reused and
// the binding waits for operations approval.
export function submitPendingBinding(link, name) {
  const pending = readPending()
  pending[link.accountId] = {
    linkToken: link.token,
    name,
    createdAt: new Date().toLocaleString('sv-SE').slice(0, 19),
    status: 'pending',
  }
  savePending(pending)
  saveLinks(
    readLinks().map((item) => (item.token === link.token ? { ...item, status: 'used' } : item)),
  )
}

export function pendingFor(accountId) {
  return readPending()[accountId] ?? null
}

export function approvePending(accountId) {
  const pending = readPending()
  const item = pending[accountId]
  if (!item) return
  const stamp = new Date().toLocaleString('sv-SE').slice(0, 19)
  const passkey = {
    id: `pk-${accountId}-${Date.now()}`,
    name: item.name,
    createdAt: stamp,
    lastUsed: stamp,
    thisDevice: true,
  }
  try {
    localStorage.setItem(
      `bge-demo:${accountId}:passkeys`,
      JSON.stringify([...passkeysOf(accountId), passkey]),
    )
  } catch {
    /* Storage can be disabled by the browser. */
  }
  delete pending[accountId]
  savePending(pending)
  saveLinks(
    readLinks().map((link) =>
      link.token === item.linkToken ? { ...link, status: 'approved' } : link,
    ),
  )
}

export function rejectPending(accountId) {
  const pending = readPending()
  const item = pending[accountId]
  delete pending[accountId]
  savePending(pending)
  if (!item) return
  saveLinks(
    readLinks().map((link) =>
      link.token === item.linkToken ? { ...link, status: 'rejected' } : link,
    ),
  )
}

// A damaged-passkey account counts as recovered once its temporary binding has been approved.
export const recovered = (accountId) =>
  readLinks().some((link) => link.accountId === accountId && link.status === 'approved')
