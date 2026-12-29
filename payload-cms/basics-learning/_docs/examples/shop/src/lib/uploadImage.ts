// Runs in the browser. Sends an image straight to S3 with a presigned URL,
// then creates the matching Media document in Payload.
export async function uploadImage(file: File, alt: string) {
  // 1. Ask our server for permission. Payload checks the collection's access rules here.
  const signed = await fetch('/api/storage-s3-generate-signed-url', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      collectionSlug: 'media',
      filename: file.name,
      filesize: file.size,
      mimeType: file.type,
    }),
  })
  if (!signed.ok) throw new Error('You are not allowed to upload this file.')
  const { url, headers, filename, clientUploadContext } = await signed.json()

  // 2. Send the bytes to S3. They never pass through our server.
  const upload = await fetch(url, { method: 'PUT', headers, body: file })
  if (!upload.ok) throw new Error(`S3 refused the file (${upload.status}).`)

  // 3. Tell Payload the file is there. The signed receipt proves step 1 happened.
  const form = new FormData()
  form.set('_payload', JSON.stringify({ alt }))
  form.set(
    'file',
    JSON.stringify({
      clientUploadContext,
      collectionSlug: 'media',
      filename,
      mimeType: file.type,
      size: file.size,
    }),
  )
  const created = await fetch('/api/media', { method: 'POST', credentials: 'include', body: form })
  if (!created.ok) throw new Error('The file was uploaded, but could not be saved.')
  return (await created.json()).doc
}
