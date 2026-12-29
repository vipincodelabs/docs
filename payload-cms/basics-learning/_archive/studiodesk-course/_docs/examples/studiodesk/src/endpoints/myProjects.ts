import type { Endpoint } from 'payload'
import { actor } from '../access/policy'

export const myProjects: Endpoint = {
  path: '/my-projects',
  method: 'get',
  handler: async req => {
    if (!(await actor(req))) return Response.json({ error: 'Sign in required.' }, { status: 401 })
    const result = await req.payload.find({
      collection: 'projects',
      req, user: req.user, overrideAccess: false,
      depth: 0, limit: 20, sort: '-updatedAt',
    })
    return Response.json(result, { headers: { 'Cache-Control': 'private, no-store' } })
  },
}
