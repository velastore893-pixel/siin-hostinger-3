# Cuirelite — نسخة Hostinger

مشروع متجر مبني بـ Next.js، React، Drizzle ORM وMySQL. تم تجهيز قاعدة البيانات لتكون مستقلة عن Supabase وVercel، مع بداية فارغة دون بيانات تجريبية.

## الملفات المهمة

- `database/hostinger-schema.sql` — إنشاء 14 جدول MySQL فارغاً.
- `.env.example` — متغيرات الاتصال بقاعدة البيانات وسر الجلسات.
- `scripts/create-admin.mjs` — إنشاء حساب المدير الأول بكلمة مرور مشفرة.
- `HOSTINGER_DEPLOYMENT.md` — خطوات الإعداد والنشر.

## أوامر المشروع

```bash
npm install
npm run typecheck
npm run build
npm run admin:create
npm start
```

لا يوجد حساب مدير افتراضي ولا بيانات متجر تجريبية. أنشئ الجداول من ملف SQL ثم أنشئ حسابك بنفسك.
