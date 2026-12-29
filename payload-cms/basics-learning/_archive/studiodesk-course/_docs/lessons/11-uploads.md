## Begin with public marketing images

This optional Media collection stores images that anyone is allowed to view. Keep confidential project attachments out of this collection.

```ts
// src/collections/Media.ts — optional extension after chapter 19
import type { CollectionConfig } from 'payload'
import { adminOnly } from '../access/policy'

export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    read: () => true,
    create: adminOnly,
    update: adminOnly,
    delete: adminOnly,
  },
  upload: {
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    imageSizes: [{ name: 'card', width: 640, height: 400 }],
    adminThumbnail: 'card',
  },
  fields: [{ name: 'alt', type: 'text', required: true }],
}
```

Register Media and ensure the scaffold's image processing configuration is intact. Add an `upload` field with `relationTo: 'media'` to public articles if they need an image.

## Private files need a separate design

For project attachments, store the owning account, check membership, and use private object storage. Test the actual file URL while signed out. Protecting the upload document does not prove that a public bucket or CDN will protect the bytes.

Set upload limits appropriate for your host and proxy. Validate file type on the server. A browser accept attribute is only a convenience. For untrusted documents, consider scanning and quarantine before making a file downloadable.

## Build it

1. Upload a JPEG with useful alt text and inspect its generated card image.
2. Reject an unsupported file type.
3. Write a separate private-attachment flow: authorize, issue a short-lived download URL, then download.
4. Test the public marketing URL and a private test URL in a signed-out browser.

## Check your work

Public marketing images remain available as intended. Private files cannot be retrieved through a public bucket URL, a guessed file route, or a long-lived leaked URL.

## If you get stuck

Files disappearing after a deployment usually indicate temporary local storage. Production uploads need durable storage. Image size generation depends on the image processing setup and file format, so inspect the server log as well as the browser.
