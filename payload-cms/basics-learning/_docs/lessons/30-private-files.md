## In short

- Payload checks the `read` rule for the file too, not only for the document.
- A signed link works for a short time, for whoever holds it.
- Never turn off Payload's access control for private files.

## Photos are public, invoices are not

A product photo may be seen by everyone. An invoice has a name and an address, so only that customer and your support staff may open it.

<!-- include: examples/shop/src/collections/Invoices.ts -->

The `read` rule is the same helper that protects orders. Payload applies it to the document **and to the file itself**.

## Two ways to deliver a private file

**Through your server (default).** The browser asks Payload, Payload checks the rule, reads the file from S3 and passes it on. Simple, but your server does the work.

**With a presigned download.** Payload checks the rule and then answers with a redirect to a short-lived S3 URL. S3 does the work.

```ts src/payload.config.ts (inside s3Storage)
collections: {
  media: { prefix: 'media' },
  invoices: { prefix: 'invoices', signedDownloads: { expiresIn: 60 } }, // seconds
},
```

```text
GET /api/invoices/file/inv-1.pdf
  ├─ not allowed → error, no URL is created
  └─ allowed     → 302 redirect to https://bucket.s3...?X-Amz-Expires=60&X-Amz-Signature=...
```

> A presigned URL is like a cinema ticket. Whoever holds it gets in until it expires. Keep the time short, and do not write these URLs to logs.

## The mistake that undoes everything

`disablePayloadAccessControl: true` makes file URLs point straight at the bucket. It is good for public photos behind a CDN, because it is faster. On a private collection it removes your access rule. Never use it for invoices, and never make their bucket or prefix public.

| Files | Bucket | Setting |
| --- | --- | --- |
| Product photos, small shop | Private | Default: served through Payload |
| Product photos, busy shop | Public or behind a CDN | `disablePayloadAccessControl` with `generateFileURL` |
| Invoices | Always private | `signedDownloads` |

## Files from strangers

If customers may upload files, be more careful. Keep a short list of `mimeTypes`, limit the size, require a verified email, and scan files for malware before staff open them. Payload checks file types, but it has no virus scanner.

## Build it

1. Add Invoices and register it in the S3 plugin.
2. As the owner, upload a real PDF for one customer.
3. Open the file as that customer, as another customer, and signed out.
4. Copy the redirect address, wait more than a minute, and open it again.

## Check your work

Only the right customer gets the file. The copied address stops working after a minute.

## If you get stuck

| You see | What to do |
| --- | --- |
| "The following field is invalid: file" | The PDF is damaged or not a real PDF. Payload looks inside the file |
| A stranger can open an invoice | Check `disablePayloadAccessControl` and the public access settings of the bucket |
| The copied link stopped working | That is correct. It expires after a minute |
