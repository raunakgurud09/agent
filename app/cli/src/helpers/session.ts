import { getSession } from '../store.js'

export function requireAuth() {
  const session = getSession()
  if (!session) {
    throw new Error('Not logged in. Run: auth login <username> <password>')
  }

  return session
}
