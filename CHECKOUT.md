# Store checkout and private files

## Deployment

- Use the same PostgreSQL project for DATABASE_URL and NEXT_PUBLIC_SUPABASE_URL. The server requires a Prisma-compatible connection supporting interactive transactions. For older databases missing checkout columns, review and apply [the additive migration](scripts/checkout-columns.sql). Do not rerun the full schema on an existing database.
- Set PRIVATE_MEDIA_SECRET to a stable, random server-only secret of at least 32 characters before the first upload. If omitted, the application derives its file key from NEXTAUTH_SECRET. Back up the actual secret used. Changing it without re-encrypting existing files makes those files unreadable.
- New receipts and prescriptions are encrypted before being written to R2. Legacy objects, public URLs, public/uploads files, CDN caches and previous Telegram messages are outside this migration. Review existing objects and restrict direct public access before deployment. Keep any unrelated public catalog assets available.
- Serve the stored /api/media paths from the storefront origin. Staff need a valid storefront session with ADMIN, ORDER_MANAGER (receipts) or PHARMACIST (prescriptions). A separate admin deployment must use that origin and an authenticated staff session to view attachments. Guest orders use inactive, isolated accounts. Review old guest associations separately.
- Configure TELEGRAM_CHAT_ID explicitly if alerts are wanted. Only order or prescription references are sent. Payment verification and cancellation/restocking are staff operations.
- Prices below 10,000 follow the existing catalog convention of thousands of toman. Review catalog units before importing new products.

## Local checks

Run `npm run lint`, `npm test`, `npm run build` and then `npm run test:browser` with Chrome installed. The browser checks use a local Supabase fixture. Unit tests simulate transaction responses. Test actual transaction rollback, R2 retrieval and staff access in staging before production.
