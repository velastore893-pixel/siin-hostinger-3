# Hostinger conversion — QA status

## Completed source changes

- Replaced every `.returning()` occurrence in application source with MySQL insert-id lookup or update followed by a SELECT.
- Added `database/hostinger-schema.sql` with the 14 tables declared by `src/db/schema.ts`; it creates structure only and leaves all business tables empty.
- Aligned `uploaded_files.data` to MySQL `LONGTEXT` in both Drizzle schema and SQL.
- Removed the demo seed module so a fresh store is not populated with sample products/orders.
- Added the `admin:create` command; it creates an administrator with a bcrypt-hashed password.
- Updated Drizzle configuration and Hostinger deployment instructions.
- Source scan: no `.returning()` calls remain in `src`; no Supabase/PostgreSQL/Vercel runtime references remain in `src`, `package.json`, `.env.example` or the active Drizzle config.
- TypeScript/TSX syntax transpilation check: 85 files parsed, 0 syntax diagnostics.

## Tests not completed in this environment

- `npm install --ignore-scripts --no-audit --no-fund --prefer-offline` timed out twice. Therefore dependencies were not installed here.
- `npm run typecheck` and `npm run build` could not be executed.
- Login, uploads and order creation require the actual Hostinger MySQL credentials, a writable Hostinger filesystem and a running Node.js app. They have not been integration-tested here.

## Required checks after deployment setup

1. Run `npm install`, `npm run typecheck`, and `npm run build` in Hostinger's Node.js app terminal.
2. Import `database/hostinger-schema.sql` into a new empty MySQL database.
3. Set all variables from `.env.example` in Hostinger's environment settings.
4. Run `npm run admin:create`, then test admin login/logout.
5. Test image upload and video upload, then verify the files remain accessible after app restart.
6. Add a test product, submit a test order, and verify stock decrement, customer creation/update, coupon usage, and order status updates.

Do not switch the production domain until these checks pass.
