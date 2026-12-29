## Keep slow work outside the user's request

Sending an invitation email or generating a report can take longer than saving a record. Queue that work and let a worker process it. A queue entry is not proof that a worker is running; schedule or run the worker through your host's supported mechanism.

For StudioDesk, use this sequence:

```text
Authorized invitation request
  → database stores invitation + pending delivery intent
  → transaction commits
  → dispatcher queues delivery
  → worker sends email
  → worker records success or retry state
```

This is an outbox-style design. It helps prevent a database rollback from leaving a usable email for a record that was never committed. It also gives you a place to retry when email delivery fails. The baseline does not yet implement this extension.

## Design work so retry is safe

Suppose the provider accepted an email but the worker crashed before recording success. The worker may retry. Use a stable delivery identifier, provider idempotency support when available, and an explicit policy for duplicate notifications. Do not describe a normal queue as guaranteeing exactly-once execution.

Job input should contain server-selected record IDs and an explicit account context. If a job acts for a user, decide whether current user permission must be rechecked at execution time. A job performing trusted system work needs a documented scope rather than unrestricted caller data.

## Email setup

Payload uses email adapters. Configure the adapter in the server config, keep provider credentials private, set an appropriate sender, and verify the sender domain with the provider. Test password reset and verification messages as well as your custom invitation.

Use absolute links built from a trusted app origin. Avoid including unnecessary personal information in subject lines. Track delivery failures without logging passwords, full reset URLs, or invitation tokens.

## Webhooks are requests from another system

A webhook is not trustworthy just because it reaches a hard-to-guess endpoint. Verify the provider's signature using the raw payload required by its documentation, validate the timestamp, reject replay when possible, and store a stable event ID to handle duplicates.

```text
Webhook arrives
  → verify signature and expected source
  → check replay window and event ID
  → validate event shape
  → derive allowed account/resource from server-owned mapping
  → enqueue narrow work
  → acknowledge according to provider's retry contract
```

Do not trust an arbitrary `accountID`, `userID`, or `role` in a webhook body to authorize a privileged Local API write.

## Build it

Implement one invitation delivery task after chapter 22. Stop the worker, create an invitation, restart the worker, and observe delivery. Simulate a provider failure and a duplicate webhook event.

## Check your work

A temporary provider outage does not lose the invitation. Retries do not create duplicate memberships. An unauthenticated caller cannot run arbitrary queued tasks or trigger privileged webhook behavior.

## If you get stuck

If jobs remain pending, check whether the worker is actually executing. If they repeatedly fail, inspect the recorded safe error metadata and provider response. If a task needs browser-only state, move that state into explicit, validated server-side inputs.
