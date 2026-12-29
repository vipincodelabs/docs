## In short

- The server gives permission, and the browser sends the file straight to S3.
- One option, `clientUploads: true`, does this in the dashboard.
- The bucket stays private and needs a CORS rule.

## Why not send files through your server?

Without S3, a photo goes from the browser to your server and then to a disk. That has two problems. Many hosts erase the disk on each deployment. And some hosts limit the request size: on Vercel the limit is 4.5 MB.

With a **presigned URL**, your server only gives permission. The browser then sends the file directly to S3.

```text
1. Browser → your server:  "May I upload mug.png, 2 MB, image/png?"
2. Server checks the user's access rules
3. Server → browser:       a URL that is valid for 10 minutes, for this one file
4. Browser → S3:           PUT the file to that URL
5. Browser → your server:  "Done. Create the Media document, here is my receipt."
```

The URL contains a signature made with your secret key. The key itself never leaves the server.

## Set up the bucket

1. In AWS, create a bucket. Keep **Block all public access** switched on.
2. Create an IAM user with only this policy, and create an access key for it:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:GetObject", "s3:DeleteObject"],
      "Resource": "arn:aws:s3:::YOUR-BUCKET/*"
    }
  ]
}
```

3. Under Permissions → CORS, allow your website to upload. The browser refuses the upload without it.

```json
[
  {
    "AllowedOrigins": ["http://localhost:3000", "https://your-shop.com"],
    "AllowedMethods": ["PUT"],
    "AllowedHeaders": ["content-type", "if-none-match"],
    "MaxAgeSeconds": 3600
  }
]
```

The `if-none-match` header is needed by current Payload versions. It tells S3 to refuse the upload if a file with that name already exists, so nothing is overwritten. Older tutorials do not mention it.

## Turn it on in Payload

```ts src/payload.config.ts (inside plugins)
s3Storage({
  enabled: Boolean(process.env.S3_BUCKET),
  bucket: process.env.S3_BUCKET ?? '',
  collections: { media: { prefix: 'media' } },
  clientUploads: true, // this one line turns on presigned uploads
  config: {
    region: process.env.S3_REGION,
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY_ID ?? '',
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? '',
    },
  },
}),
```

Fill in the `S3_` values in `.env`, run `npx payload generate:importmap`, and restart. The Admin Panel now uploads directly to S3. You do not need to write any upload code for staff.

> Run `generate:importmap` while `S3_BUCKET` is set. The upload helper is added to the map only when the plugin is enabled.

## The same three steps in your own page

The Admin Panel does this for you. If you want an upload form on your own site, this function shows every step:

<!-- include: examples/shop/src/lib/uploadImage.ts -->

The **signed receipt** in step 3 is important. It proves that the server approved this exact file. Without it, someone could register a file they never had permission to upload.

## What is checked, and where

| Check | Who does it |
| --- | --- |
| Is the user allowed to create or update Media? | Payload, before signing |
| Is the file type in `mimeTypes`? | Payload, before signing |
| Is the file small enough? | Payload before signing, and S3 because the size is part of the signature |
| Does the name already exist? | S3, because of `if-none-match` |

The example tests all of this against a local S3-compatible server: staff can upload, customers and visitors never receive a URL, and an SVG or an 11 MB file is refused.

## Practise without AWS

MinIO speaks the same language as S3 and runs in Docker:

```powershell
docker run --name shop-s3 -p 9000:9000 -p 9001:9001 -e MINIO_ROOT_USER=minio -e MINIO_ROOT_PASSWORD=minio-secret -d minio/minio server /data --console-address ":9001"
```

Create a bucket in its console at port 9001 and set `S3_ENDPOINT=http://localhost:9000`. Cloudflare R2 works the same way, with region `auto` and its own endpoint.

## Build it

1. Create the bucket, the IAM user and the CORS rule.
2. Fill in `.env`, generate the import map and upload a photo in the Admin Panel.
3. In the Network tab, find the three requests. Confirm that the `PUT` goes to S3.
4. Call `/api/storage-s3-generate-signed-url` as a customer.

## Check your work

The large request goes to `amazonaws.com`, not to your server. The customer receives 403 and no URL.

## If you get stuck

| Error | Usual cause |
| --- | --- |
| CORS error in the console | The bucket rule lacks your address or a header |
| 403 from S3 | Wrong key or region, or the IAM policy misses `PutObject` |
| 412 from S3 | A file with this key already exists |
| Upload goes to your server | Import map is old, or `clientUploads` is missing |
| "Verified client upload reference is required" | Step 3 did not send `clientUploadContext` |
