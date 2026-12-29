# Payload Fieldnotes

Open [index.html](index.html) to start. The course has 42 chapters: Payload fundamentals, then an online shop built step by step, with role and permission based access, S3 presigned uploads, Stripe, dashboard branding, SEO and deployment.

Checked on 29 December 2026 against the documentation in the Payload repository at version 3.97.0.

## Files

- `index.html`: course homepage (generated).
- `_docs/chapters/*.html`: chapter pages (generated).
- `_docs/lessons/*.md`: the text you edit.
- `_docs/course.json`: chapter order, titles and official links.
- `_docs/examples/shop/`: the complete shop source and tests. See its README.
- `_docs/assets/`: styles and page behaviour.
- `tools/`: the generator and the checker.
- `_archive/studiodesk-course/`: the previous edition, unchanged. It covers several accounts in one app and invitations.

## Rebuild and check

```powershell
node tools/build-course.cjs
node tools/validate-course.cjs
```

Code in the chapters is copied from `_docs/examples/shop` during the build, so rebuild after changing it.
