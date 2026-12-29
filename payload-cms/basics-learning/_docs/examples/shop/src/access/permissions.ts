import type { Access, FieldAccess, PayloadRequest } from 'payload'

// Every permission the shop understands. Code checks THESE strings, never role names.
export const PERMISSIONS = [
  'products:write',
  'products:publish',
  'media:write',
  'orders:read',
  'orders:update',
  'inventory:write',
  'customers:read',
  'settings:write',
] as const

export type Permission = (typeof PERMISSIONS)[number]

type Actor = { id: number | string; type: 'admin' | 'customer' | 'staff'; permissions: Set<string> }

// One lookup per request. A WeakMap entry disappears together with its request.
// (Do not use req.context for this: Payload replaces that object during nested calls.)
const actors = new WeakMap<PayloadRequest, Promise<Actor | null>>()

// Loads the current user from the database, not from the login token.
// Fresh data means a demotion works on the very next request, even with an old cookie.
export function getActor(req: PayloadRequest): Promise<Actor | null> {
  // IDs are only unique inside one collection, so ignore any other login collection.
  if (!req.user || req.user.collection !== 'users') return Promise.resolve(null)
  let actor = actors.get(req)
  if (!actor) {
    actor = loadActor(req)
    actors.set(req, actor)
  }
  return actor
}

async function loadActor(req: PayloadRequest): Promise<Actor | null> {
  const user = await req.payload.findByID({
    collection: 'users',
    id: req.user!.id,
    depth: 1, // populate staffRoles so we can read their permissions
    disableErrors: true,
    overrideAccess: true, // internal lookup; the result never leaves this file
    req,
  })
  if (!user || !user.active) return null

  const permissions = new Set<string>()
  if (user.type === 'staff') {
    for (const role of user.staffRoles ?? []) {
      if (typeof role === 'object') role.permissions?.forEach((p) => permissions.add(p))
    }
  }
  return { id: user.id, type: user.type, permissions }
}

export async function can(req: PayloadRequest, permission: Permission): Promise<boolean> {
  const actor = await getActor(req)
  if (!actor) return false
  return actor.type === 'admin' || actor.permissions.has(permission)
}

export async function isAdmin(req: PayloadRequest): Promise<boolean> {
  return (await getActor(req))?.type === 'admin'
}

// Ready-made access functions for collection and field configs.
export const requires =
  (permission: Permission): Access =>
  ({ req }) =>
    can(req, permission)

export const adminOnly: Access = ({ req }) => isAdmin(req)
export const adminOnlyField: FieldAccess = ({ req }) => isAdmin(req)
export const anyone: Access = () => true
export const nobody: Access = () => false

// Staff with the permission see everything; a customer sees only documents they own.
export const requiresOrOwner =
  (permission: Permission, ownerField: string): Access =>
  async ({ req }) => {
    if (await can(req, permission)) return true
    const actor = await getActor(req)
    return actor ? { [ownerField]: { equals: actor.id } } : false
  }
