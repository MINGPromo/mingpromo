# Panduan Update Server VPS (`staging.mingpromo.com`)

Direktori aplikasi di VPS: **`/var/www/mingpromo-web`**  
Port aplikasi: **`3005`** | PM2 process: **`mingpromo-web`** | Database: PostgreSQL **`mingpromo_web`**

---

## 1. Update Standar *(Tanpa perubahan DB / package)*
Jalankan di SSH VPS setelah `git push` dari lokal:

```bash
cd /var/www/mingpromo-web
git pull
npx next build
PORT=3005 pm2 restart mingpromo-web --update-env
```

---

## 2. Update Lengkap *(Jika ada package baru atau migrasi DB baru)*
```bash
cd /var/www/mingpromo-web
git pull
npm install
npm run migrate:up
npx prisma generate
npx next build
PORT=3005 pm2 restart mingpromo-web --update-env
```

> **Catatan:** Jangan jalankan `npm run build` tanpa `PORT=3005`, karena `scripts/next-runtime.mjs` mengecek port `3000` yang dipakai aplikasi lain di VPS. Selalu pakai **`npx next build`**.

---

## 3. Backup & Rollback Database

### Backup sebelum migrasi penting:
```bash
pg_dump -U mingpromo_web_usr -h localhost -d mingpromo_web > /var/www/mingpromo-web/prisma/backup-$(date +%Y%m%d-%H%M).sql
```

### Rollback migrasi DB terakhir (`node-pg-migrate`):
```bash
cd /var/www/mingpromo-web
npm run migrate:down
npx prisma generate
```

---

## 4. Cek Status, Log & Verifikasi

```bash
pm2 status
pm2 logs mingpromo-web --lines 50
curl -I http://127.0.0.1:3005
curl -I https://staging.mingpromo.com
```
