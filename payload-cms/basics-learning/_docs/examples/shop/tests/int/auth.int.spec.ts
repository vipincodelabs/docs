import type { Payload } from 'payload'
import { beforeAll, describe, expect, it } from 'vitest'

import { type Api, makeUser, password, startShop } from './helpers'

let payload: Payload
let api: Api
const role = (name: string, permissions: any[]) =>
  payload.create({
    collection: 'roles',
    data: { name: `${name}-${Date.now()}-${Math.random()}`, permissions },
  })
const product = (title: string, _status: 'draft' | 'published') =>
  payload.create({
    collection: 'products',
    data: { title: `${title} ${Math.random()}`, slug: '', price: 1500, _status },
  })

beforeAll(async () => {
  ;({ payload, api } = await startShop('shop_auth'))
})

describe('customers', () => {
  it('sign up as plain customers even when they ask for admin', async () => {
    const email = `${Math.random()}@example.com`
    const res = await api('POST', '/users', {
      body: { name: 'Mallory', email, password, type: 'admin', active: true },
    })
    expect(res.status).toBe(201)
    const saved = await payload.findByID({ collection: 'users', id: res.json.doc.id })
    expect(saved.type).toBe('customer')
    expect(saved.active).toBe(true)
  })

  it('cannot promote themselves, but can change their name', async () => {
    const me = await makeUser(payload)
    await api('PATCH', `/users/${me.user.id}`, {
      token: me.token,
      body: { name: 'New', type: 'admin' },
    })
    const saved = await payload.findByID({ collection: 'users', id: me.user.id })
    expect(saved).toMatchObject({ type: 'customer', name: 'New' })
  })

  it('cannot read or edit other people, roles or stock', async () => {
    const [me, other] = await Promise.all([makeUser(payload), makeUser(payload)])
    expect((await api('GET', `/users/${other.user.id}`, { token: me.token })).status).toBe(404)
    await api('PATCH', `/users/${other.user.id}`, { token: me.token, body: { name: 'Hacked' } })
    expect((await payload.findByID({ collection: 'users', id: other.user.id })).name).toBe('Test')
    expect((await api('GET', '/roles', { token: me.token })).status).toBe(403)
    expect((await api('GET', '/inventory', { token: me.token })).status).toBe(403)
  })

  it('cannot open the admin panel; staff can', async () => {
    const [me, staff] = await Promise.all([makeUser(payload), makeUser(payload, { type: 'staff' })])
    expect((await api('GET', '/access', { token: me.token })).json?.canAccessAdmin ?? false).toBe(
      false,
    )
    expect((await api('GET', '/access', { token: staff.token })).json.canAccessAdmin).toBe(true)
  })
})

describe('permissions', () => {
  it('a writer can save drafts but cannot publish', async () => {
    const writer = await role('writer', ['products:write'])
    const staff = await makeUser(payload, { type: 'staff', staffRoles: [writer.id] })
    const make = (title: string, _status: string) =>
      api('POST', '/products', {
        token: staff.token,
        body: { title: `${title} ${Math.random()}`, slug: '', price: 1500, _status },
      })
    const draft = await make('Draft', 'draft')
    expect(draft.status).toBe(201)
    expect((await make('Live', 'published')).status).toBe(403)

    // Try every other road to "published".
    const id = draft.json.doc.id
    const body = { _status: 'published' }
    await api('PATCH', `/products/${id}`, { token: staff.token, body })
    await api('PATCH', `/products?where[id][equals]=${id}`, { token: staff.token, body })
    const copy = await api('POST', `/products/${id}/duplicate`, {
      token: staff.token,
      body: { ...body, slug: '' },
    })
    expect((await payload.findByID({ collection: 'products', id }))._status).toBe('draft')
    if (copy.json.doc) expect(copy.json.doc._status).toBe('draft')

    // A version saved while the product was live must not bring it back online.
    await payload.update({ collection: 'products', id, data: { _status: 'published' } })
    await payload.update({ collection: 'products', id, data: { _status: 'draft' } })
    const { docs } = await payload.findVersions({
      collection: 'products',
      where: { parent: { equals: id } },
      limit: 0,
    })
    const live = docs.find((entry) => entry.version._status === 'published')!
    await api('POST', `/products/versions/${live.id}`, { token: staff.token })
    expect((await payload.findByID({ collection: 'products', id }))._status).toBe('draft')
  })

  it('removing a role works on the next request with the same token', async () => {
    const support = await role('support', ['orders:read'])
    const staff = await makeUser(payload, { type: 'staff', staffRoles: [support.id] })
    const customer = await makeUser(payload)
    const p = await product('Seen', 'published')
    const order = await payload.create({
      collection: 'orders',
      data: {
        customer: customer.user.id as number,
        items: [{ product: p.id, title: 'x', unitPrice: 1500, quantity: 1 }],
        total: 1500,
        currency: 'usd',
        status: 'pending',
      },
    })
    expect((await api('GET', `/orders/${order.id}`, { token: staff.token })).status).toBe(200)
    await payload.update({ collection: 'users', id: staff.user.id, data: { staffRoles: [] } })
    expect((await api('GET', `/orders/${order.id}`, { token: staff.token })).status).toBe(404)
  })

  it('staff cannot edit roles or give themselves one', async () => {
    const all = await role('almost-everything', [
      'products:write',
      'orders:read',
      'customers:read',
      'settings:write',
    ])
    const staff = await makeUser(payload, { type: 'staff', staffRoles: [] })
    expect(
      (await api('PATCH', `/roles/${all.id}`, { token: staff.token, body: { name: 'mine' } }))
        .status,
    ).toBe(403)
    await api('PATCH', `/users/${staff.user.id}`, {
      token: staff.token,
      body: { staffRoles: [all.id] },
    })
    expect(
      (await payload.findByID({ collection: 'users', id: staff.user.id, depth: 0 })).staffRoles,
    ).toEqual([])
  })

  it('visitors only see published products', async () => {
    const [hidden, shown] = [await product('Hidden', 'draft'), await product('Shown', 'published')]
    expect((await api('GET', `/products/${hidden.id}`)).status).toBe(404)
    expect((await api('GET', `/products/${hidden.id}?draft=true`)).status).toBe(404)
    expect((await api('GET', `/products/${shown.id}`)).status).toBe(200)
  })

  it('the Local API ignores access rules unless told otherwise', async () => {
    const hidden = await product('Secret', 'draft')
    const where = { id: { equals: hidden.id } }
    expect((await payload.find({ collection: 'products', where })).totalDocs).toBe(1)
    expect(
      (await payload.find({ collection: 'products', where, overrideAccess: false })).totalDocs,
    ).toBe(0)
  })
})

describe('sessions', () => {
  it('disabling a user blocks both the open session and new logins', async () => {
    const me = await makeUser(payload, { type: 'admin' })
    expect((await api('GET', '/roles', { token: me.token })).status).toBe(200)
    await payload.update({ collection: 'users', id: me.user.id, data: { active: false } })
    expect((await api('GET', '/roles', { token: me.token })).status).toBe(403)
    expect(
      (await api('POST', '/users/login', { body: { email: me.email, password } })).status,
    ).toBe(403)
  })

  it('logout ends one session, and allSessions=true ends all of them', async () => {
    const me = await makeUser(payload)
    const login = async () =>
      (await payload.login({ collection: 'users', data: { email: me.email, password } })).token!
    const alive = async (token: string) =>
      Boolean((await api('GET', '/users/me', { token })).json.user)
    const [laptop, phone] = [me.token, await login()]
    await api('POST', '/users/logout', { token: laptop })
    expect([await alive(laptop), await alive(phone)]).toEqual([false, true])
    await api('POST', '/users/logout?allSessions=true', { token: phone })
    const tablet = await login()
    expect([await alive(phone), await alive(tablet)]).toEqual([false, true])
  })

  it('changing the password ends the other sessions', async () => {
    const me = await makeUser(payload)
    const other = (
      await payload.login({ collection: 'users', data: { email: me.email, password } })
    ).token!
    await api('PATCH', `/users/${me.user.id}`, {
      token: me.token,
      body: { password: 'a-brand-new-password' },
    })
    expect((await api('GET', '/users/me', { token: other })).json.user).toBeNull()
    expect((await api('GET', '/users/me', { token: me.token })).json.user).not.toBeNull()
  })
})
