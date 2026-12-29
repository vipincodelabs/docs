## In short

- `upload` turns a collection into a file store.
- Payload makes smaller copies of each image, so pages load faster.
- Limit the file types and the size. Leave out SVG.

## Turn a collection into a file store

Add `upload` to a collection and each document gets a file, with fields such as `filename`, `mimeType`, `filesize`, `width`, `height` and `url`.

<!-- include: examples/shop/src/collections/Media.ts -->

The `requires` helper comes from chapter 24. Until then, use `({ req }) => Boolean(req.user)`.

## What each option does

- **`mimeTypes`** limits which files are accepted. We leave out SVG on purpose: an SVG file can contain a script.
- **`imageSizes`** makes resized copies when a file is uploaded. `card` is for product lists. `og` is the 1200 × 630 size that social networks expect.
- **`adminThumbnail`** chooses the copy shown in the Admin Panel.
- **`alt`** is a normal field. Making it required means every image has a description for screen readers.

Use an image from another collection with an `upload` field:

```ts src/collections/Products.ts (inside fields)
{ name: 'images', type: 'upload', relationTo: 'media', hasMany: true }
```

## Showing the image

```tsx Page component: show the small copy
const first = product.images?.[0]
const image = typeof first === 'object' ? first : null // an object when depth is 1 or more
{image?.url && <img src={image.sizes?.card?.url ?? image.url} alt={image.alt} />}
```

A size can be missing, because Payload does not enlarge small images by default. Always fall back to the original.

## Limits

Payload 3.97 allows 20 MB per file and 50 MB per multipart request by default. Our config lowers the file limit:

```ts src/payload.config.ts
upload: { limits: { fileSize: 10 * 1024 * 1024 } }, // 10 MB
```

Your hosting may have a smaller limit. Vercel stops requests above 4.5 MB before they reach Payload. Chapter 29 solves this by sending files straight to S3.

## Files follow the access rules too

Files are served from `/api/media/file/<name>`, and Payload checks the collection's `read` rule first. That makes private files possible: chapter 30 uses this for invoices.

> By default files go to a folder on your computer. Many hosts erase that folder on each deployment. Local storage is for development only.

## Build it

1. Add the Media options above and upload a photo of at least 1400 pixels.
2. Look at the `sizes` in `/api/media`.
3. Try to upload a `.txt` file and a `.svg` file.
4. Add `images` to Products and show the card size on your page.

## Check your work

The two wrong files are refused. The photo has `card` and `og` copies. The page loads the small copy, not the original.

## If you get stuck

| You see | What to do |
| --- | --- |
| No image sizes are created | Check that `sharp` is installed and passed to `buildConfig` |
| The image URL is `undefined` | Raise `depth` to 1 |
| Next.js `<Image>` refuses the address | Check `images.localPatterns` in `next.config.ts` |
