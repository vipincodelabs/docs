## In short

- Slow work, such as email, belongs in a queue.
- Adding a job does not run it. Something must run the queue.
- By default, every signed-in user may start the runner. Close that.

## Do slow work later

After payment, the customer should get an email. If the webhook sends it and the mail service is slow, Stripe waits and may try again. Put the email in a **queue** instead. The webhook finishes quickly, and a worker sends the email afterwards.

```ts src/jobs/sendOrderEmail.ts
import type { TaskConfig } from 'payload'

export const sendOrderEmail: TaskConfig<'sendOrderEmail'> = {
  slug: 'sendOrderEmail',
  retries: 3,
  inputSchema: [{ name: 'orderId', type: 'number', required: true }],
  handler: async ({ input, req }) => {
    const order = await req.payload.findByID({
      collection: 'orders',
      id: input.orderId,
      depth: 1,
      overrideAccess: true,
      req,
    })
    if (typeof order.customer !== 'object') throw new Error('Customer not found')
    await req.payload.sendEmail({
      to: order.customer.email,
      subject: `Order ${order.id} is paid`,
      text: `Thank you! We are packing order ${order.id}.`,
    })
    return { output: {} }
  },
}
```

Register it, then run `npx payload generate:types` so that TypeScript knows the task's name:

```ts src/payload.config.ts
jobs: {
  tasks: [sendOrderEmail],
  autoRun: [{ cron: '* * * * *', limit: 10 }], // look for work every minute
  access: { run: ({ req }) => isAdmin(req) },
},
```

> Set `jobs.access.run` yourself. The default allows **any signed-in user** to start the runner at `/api/payload-jobs/run`. In a shop, that includes every customer.

## Add a job in the right place

In `fulfilOrder`, just before the transaction is committed:

```ts src/lib/fulfilOrder.ts (before the commit)
await payload.jobs.queue({ task: 'sendOrderEmail', input: { orderId: order.id }, req })
```

Because `req` is passed, the job is saved together with the order. If the transaction fails, there is no job and no false "thank you" email.

## Something must run the queue

Adding a job does not run it. Choose one way:

| Your hosting | How to run jobs |
| --- | --- |
| A server that is always on | `autoRun` in the config, or `npx payload jobs:run --cron "* * * * *"` as a second process |
| Serverless, such as Vercel | A scheduled request to `/api/payload-jobs/run` with a `CRON_SECRET` |

`autoRun` does not work on serverless hosting, because no process stays alive.

## At least once, not exactly once

A worker can crash after the email is sent but before the job is marked as done. Then the email is sent twice. For a thank-you message that is acceptable. For a refund it is not: use an idempotency key there, as you did with Stripe.

This chapter is an exercise. The task compiles against 3.97.0, but it is not part of the example shop.

## Build it

1. Add the task and the queue call.
2. Pay for an order and watch the email in your terminal.
3. Throw an error in the handler, and see in the Admin Panel or database that it is tried again.
4. As a customer, open `/api/payload-jobs/run`.

## Check your work

The webhook answers quickly even if the email fails. The customer cannot start the runner.

## If you get stuck

| You see | What to do |
| --- | --- |
| Jobs stay in the list | Nothing runs them. Check `autoRun` or your scheduled request |
| TypeScript refuses the task name | Run `npx payload generate:types` |
| The email is only in the terminal | The email adapter from chapter 26 is missing |
