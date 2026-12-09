# Cuirelite — Hostinger edition

Next.js storefront configured for MySQL on Hostinger. The database schema is intentionally empty on first installation.

See [HOSTINGER_DEPLOYMENT.md](./HOSTINGER_DEPLOYMENT.md) for database setup, environment variables, admin bootstrap, build and deployment steps. Import [database/hostinger-schema.sql](./database/hostinger-schema.sql) into a new MySQL database. No Supabase or Vercel account is required.

```bash
npm install
npm run typecheck
npm run build
npm run admin:create
npm start
```
