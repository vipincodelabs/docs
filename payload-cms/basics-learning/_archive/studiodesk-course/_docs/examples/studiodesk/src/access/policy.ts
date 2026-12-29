import type { Access, FieldAccess, PayloadRequest } from 'payload'

type ID = string | number
export type AccountRole = 'manager' | 'editor' | 'viewer'
export const relationID = (value: unknown): ID | undefined => {
  if (typeof value === 'string' || typeof value === 'number') return value
  if (value && typeof value === 'object' && 'id' in value) {
    return relationID(value.id)
  }
  return undefined
}

// Only a Payload-authenticated identity can enter this lookup.
// A fresh DB read makes role removal apply to the next request.
export async function actor(req: PayloadRequest) {
  if (!req.user || req.user.collection !== 'users') return null
  const result = await req.payload.find({
    collection: 'users',
    where: { id: { equals: req.user.id } },
    limit: 1,
    depth: 0,
    req,
    overrideAccess: true, // Internal identity lookup; never return this result directly.
  })
  const user = result.docs[0]
  return user?.active ? user : null
}

export async function isAdmin(req: PayloadRequest): Promise<boolean> {
  return (await actor(req))?.role === 'admin'
}
export const adminOnly: Access = ({ req }) => isAdmin(req)
export const adminField: FieldAccess = ({ req }) => isAdmin(req)

export const adminOrSelf: Access = async ({ req }) => {
  const user = await actor(req)
  if (!user) return false
  if (user.role === 'admin') return true
  return { id: { equals: user.id } }
}

export async function accountIDs(req: PayloadRequest, roles: AccountRole[]) {
  const user = await actor(req)
  if (!user) return []
  const result = await req.payload.find({
    collection: 'memberships',
    where: {
      and: [
        { user: { equals: user.id } },
        { active: { equals: true } },
        { role: { in: roles } },
      ],
    },
    pagination: false,
    depth: 0,
    req,
    overrideAccess: true, // Narrow policy lookup avoids recursive membership access checks.
  })
  return [...new Set(result.docs.map(m => relationID(m.account)).filter((id): id is ID => id !== undefined))]
}

// For read/update/delete: return a database filter, not a UI-only check.
export const accountScope = (roles: AccountRole[]): Access => async ({ req }) => {
  if (await isAdmin(req)) return true
  const ids = await accountIDs(req, roles)
  return ids.length ? { account: { in: ids } } : false
}

// Create checks the submitted account; there is no existing document to filter.
export const createInAccount = (roles: AccountRole[]): Access => async ({ req, data }) => {
  if (!(await actor(req))) return false
  const id = relationID(data?.account)
  if (id === undefined) return false
  if (await isAdmin(req)) return true
  return (await accountIDs(req, roles)).some(allowed => String(allowed) === String(id))
}
