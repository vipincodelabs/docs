## In short

- Payload runs inside your Next.js app and builds the database, Admin Panel, APIs and login from one description.
- You write the public website and the rules of your business.
- Collections hold many documents. A global holds exactly one.

## Start with a real shop

Imagine you sell mugs online. You need a place to write product pages, a way for customers to sign in, a way to take money, and a private screen where your staff handle orders. You could rent a hosted shop. In this course you build one yourself, and you own every part of it.

You should know basic JavaScript: objects, arrays, functions, promises and imports. A little React helps from chapter 17. TypeScript adds descriptions of the values your code expects, and you can pick that up as you go.

## What Payload gives you

Payload is a backend framework that runs **inside a Next.js app**. You describe your data in TypeScript files. From that one description Payload builds:

- database tables or collections
- an Admin Panel where staff edit content
- REST and GraphQL APIs, plus a Local API for server code
- login, sessions, password reset and access control
- file uploads, drafts, version history and background jobs

You still write the public website and your own business rules. That is the point: Payload does the repeated work and leaves the decisions to you.

```text
Customer's browser ──► Next.js pages ──► Local API ─┐
Customer's browser ──► /api/... (REST) ─────────────┼─► access rules ─► hooks ─► database
Staff's browser ─────► /admin ──────────────────────┘
```

Notice that there is one app and one server. The website, the API and the Admin Panel are deployed together.

## Five words you will use every day

| Word | Meaning | In our shop |
| --- | --- | --- |
| Collection | Many documents of the same shape | Products, Orders, Users |
| Document | One record | The "Blue Mug" product |
| Global | One single settings document | Site Settings with the logo |
| Field | One value inside a document | `price`, `title` |
| Config | The TypeScript file that joins it all | `payload.config.ts` |

## How this course is ordered

1. **Fundamentals (chapters 1–14).** Each idea on its own, with small shop examples.
2. **Build the shop (15–18).** Catalog, storefront, cart and orders.
3. **Auth mastery (19–28).** Login, sessions, role-based and permission-based access.
4. **Shop features (29–35).** S3 presigned uploads, Stripe, dashboard branding, SEO.
5. **Production (36–42).** Jobs, migrations, deployment, tests and a capstone.

The complete shop code is in `_docs/examples/shop`. It was compiled, tested and run against Payload 3.97.0, so you can always compare your version with one that works.

## Build it

1. Write the name of your own shop and three products with prices.
2. List three kinds of people who use it: owner, staff member, customer.
3. For each person, write two things they may do and one thing they must never do.

## Check your work

You can explain the difference between a collection and a global. You can say which parts Payload builds and which parts you write.

## If you get stuck

| You see | What to do |
| --- | --- |
| There are too many new words | Learn only the five words in the table. The rest comes with practice |
| You wonder which features you need | None yet. The next goal is only a running app |
