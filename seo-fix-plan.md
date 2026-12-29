# Rencana Perbaikan SEO Menyeluruh (`mingpromo.com`)

Status: **Selesai Diimplementasikan (Fase 1, 3, 4, 5 — Fase 2 Skipped, Fase 6 Operasional CMS)**  
Tanggal Audit: **2026-12-29**

Dokumen ini merangkum seluruh temuan audit SEO (kode + HTML live `https://mingpromo.com`) beserta rencana perbaikannya secara bertahap.

---

## Ringkasan Temuan & Prioritas

| # | Prioritas | Masalah | Dampak Utama |
|---|---|---|---|
| 1 | **CRITICAL** | 8 halaman hero memakai CSS `background-image`, bukan tag `<img>` | Google mengabaikan foto hero produk (mis. Kuningan City & Kemang) dan mengambil foto artikel terkait (`JPO Wisma Budi 2` / `DSC00646.jpg.jpg`) sebagai thumbnail SERP; LCP tidak optimal |
| 2 | **SKIPPED** | ~~Duplikasi 100% konten artikel blog antara `/blog/[slug]` & `/id/blog/[slug]`~~ *(Dibiarkan sesuai arahan tim SEO)* | Tidak diubah |
| 3 | **HIGH** | JSON-LD pada rute `/id/...` selalu memakai bahasa & URL Inggris + metadata Case Study abaikan `locale === "id"` | Ketidaksesuaian konten halaman `/id` dengan Schema (`Service`, `BreadcrumbList`, `FAQPage`) dan `<title>`/`<meta description>` Case Study |
| 4 | **HIGH** | `/solutions` dan rute legacy case study mengembalikan soft-redirect / HTTP `200` kosong, bukan `301` | Risiko *Soft 404* dan tidak meneruskan link equity |
| 5 | **MEDIUM** | Data CMS / placeholder bocor ke halaman live (`Kenali Produk Baru 14`, OG generik, 4 `seoTitleId` default, typo slug `beuty-of-ciputra-world`) | Teks placeholder terindeks Google & CTR SERP kurang optimal |
| 6 | **LOW–MEDIUM** | Halaman detail produk mengirim seluruh array `page.products` ke payload RSC | Ukuran HTML membengkak dan teks produk lain ikut terbaca di payload halaman |

---

## Fase 1 — [CRITICAL] Ubah 8 Hero `background-image` Menjadi `<Image fill priority />`

### Tujuan
Agar setiap halaman memiliki tag `<img>` hero asli yang terbaca oleh Googlebot untuk **thumbnail SERP** dan mempercepat **LCP** (`priority` / `fetchPriority="high"`), dengan tampilan visual **100% identik** (overlay gelap & posisi teks tetap sama).

### Daftar Komponen yang Diubah
1. `components/public/solutions/MovementProductDetailView.tsx` (baris ~99) — Hero Detail Produk (`/solutions/[slug]/[productSlug]`)
2. `components/public/solutions/SolutionPageView.tsx` (baris ~171) — Hero Kategori Solution (`/solutions/[slug]`)
3. `components/public/solutions/SolutionOverviewView.tsx` (baris ~185) — Hero Our Solution (`/our-solution`)
4. `components/public/solutions/CaseStudyDetailView.tsx` (baris ~69) — Hero Case Study (`/case-study/[slug]`)
5. `components/public/AboutPageView.tsx` (baris ~88) — Hero About Us (`/about`)
6. `components/public/ContactUsView.tsx` (baris ~141) — Hero Contact Us (`/contact`)
7. `components/public/InsightOverviewView.tsx` (baris ~94) — Hero Insight Overview (`/insight`)
8. `components/public/OurClientView.tsx` (baris ~182) — Hero Our Client (`/our-client`)

### Detail Teknis
- Hapus `style={{ backgroundImage: ... }}` pada container hero.
- Tambahkan `<Image src={heroImage} alt={heroAlt} fill priority sizes="100vw" className="object-cover" />` di lapisan paling belakang (`z-index: 0`, `pointer-events-none`), pastikan overlay (`::before` / gradient) berada di atas gambar dan konten hero berada di `z-index` paling atas.
- Gunakan `alt` yang deskriptif sesuai `locale` (mis. `Sewa LED Banner Kuningan City Jakarta` / nama produk + lokasi).
- Pastikan CSS terkait di `styles/pages/*.css` tetap mempertahankan `position: relative; overflow: hidden` dan gradient overlay tanpa menggeser layout.

---

## Fase 2 — [SKIPPED] Duplikasi Blog (`/blog/[slug]` vs `/id/blog/[slug]`)

> **Status: Dibiarkan / Tidak Diubah** — Sesuai arahan tim SEO, struktur `/blog/[slug]`, `/id/blog/[slug]`, dan `post-sitemap.xml` dibiarkan apa adanya.

---

## Fase 3 — [HIGH] Sinkronkan JSON-LD & Metadata dengan Locale (`/id` vs `en`)

### Daftar Perubahan
1. **`app/(public)/solutions/[slug]/[productSlug]/page.tsx`**:
   - Ambil `locale = await getRequestLocale()`.
   - Gunakan `localizeHref(..., locale)` untuk semua URL di `buildServiceSchema` dan `buildBreadcrumbSchema`.
   - Gunakan teks sesuai locale (`seoTitleId` / `nameId`, `seoDescriptionId`, `questionId` / `answerId` di `buildFaqSchema`).
   - Tambahkan `primaryImageOfPage` / pastikan `image` absolut & valid.
2. **`app/(public)/solutions/[slug]/page.tsx`**:
   - Ambil `locale = await getRequestLocale()`.
   - Gunakan teks & URL sesuai locale pada `Service`, `BreadcrumbList`, dan `FAQPage`.
3. **`app/(public)/case-study/[slug]/page.tsx`**:
   - Perbaiki `generateMetadata()` agar membaca `seoTitleId` / `titleId` / `seoDescriptionId` / `descriptionId` saat `locale === "id"` (saat ini selalu `En`).
   - Sinkronkan URL & headline/description di `buildArticleSchema` dan `buildBreadcrumbSchema` dengan `locale`.
4. **`app/(public)/page.tsx`, `about/page.tsx`, `our-client/page.tsx`, `our-solution/page.tsx`, `contact/page.tsx`, `blog/page.tsx`, `case-study/page.tsx`, `insight/page.tsx`**:
   - Audit singkat seluruh `JsonLd` agar URL & `BreadcrumbList` mengikuti `locale` aktif (`/id/...` saat Bahasa Indonesia).

---

## Fase 4 — [HIGH] Jadikan `/solutions` & Legacy Case Study HTTP `301` di Middleware

### Daftar Perubahan
1. **`middleware.ts`**:
   - `/solutions` dan `/solutions/` → **`301`** ke `/our-solution`
   - `/id/solutions` dan `/id/solutions/` → **`301`** ke `/id/our-solution`
   - `/solutions/:slug/:productSlug/:caseStudySlug` → **`301`** ke `/case-study/:caseStudySlug`
   - `/id/solutions/:slug/:productSlug/:caseStudySlug` → **`301`** ke `/id/case-study/:caseStudySlug`
2. **`app/(public)/solutions/page.tsx`** & **`app/(public)/solutions/[slug]/[productSlug]/[caseStudySlug]/page.tsx`**:
   - Ubah fallback `redirect(...)` menjadi `permanentRedirect(...)` agar konsisten jika suatu saat terakses langsung.

---

## Fase 5 — [LOW–MEDIUM] Trim Payload RSC Halaman Detail Produk

### Daftar Perubahan
- Di `app/(public)/solutions/[slug]/[productSlug]/page.tsx`:
  - Saat mengirim `serializedPage` ke `SolutionPageView`, hanya kirim data penuh untuk **produk yang sedang dibuka** (`productSlug`), sementara produk lain di kategori yang sama cukup disederhanakan menjadi daftar ringkas (hanya `id`, `slug`, `nameEn`, `nameId` jika dibutuhkan untuk switcher/navigasi).
  - Mencegah teks/deskripsi/placeholder produk lain ikut masuk ke HTML halaman detail produk yang sedang di-crawl Google.

---

## Fase 6 — [MEDIUM] Pembersihan Data Konten di CMS (Non-Kode / Operasional Tim Konten)

Dapat dikerjakan langsung dari dashboard `https://mingpromo.com/dashboard` tanpa deploy ulang:

1. **Hapus Placeholder Showcase di Produk Kemang**:
   - Buka `/dashboard/solutions` → **The Roadside** → **Kemang** → ubah *Showcase Title* (`Meet New Product 14` / `Kenali Produk Baru 14`) dan upload/pilih gambar showcase asli Kemang (jangan fallback `/assets/media/eco-the-roadside.webp`).
   - Cek cepat produk lain di **The Roadside** untuk memastikan tidak ada field placeholder tersisa.
2. **Lengkapi `seoTitleId` & `seoDescriptionId` pada 4 Produk**:
   - `ecotron-23-paskal` (`The Inside`)
   - `tj-denpasar` (`The Roadside`)
   - `jpo-wisma-budi-2` (`The Roadside`)
   - `custom-activation` (`The Experience`)
3. **Ganti Gambar OG Generik**:
   - Update hero/image pada `mobile-transformer` dan `custom-activation` agar tidak memakai `/assets/media/eco-the-experience.webp` / `/assets/media/eco-the-roadside.webp` yang sama.
4. **Opsional — Perbaiki Typo Slug `beuty-of-ciputra-world`**:
   - Jika ingin diubah menjadi `beauty-of-ciputra-world`, **wajib** buat rule `301` di `/dashboard/redirects`:
     - `/solutions/the-roadside/beuty-of-ciputra-world` → `/solutions/the-roadside/beauty-of-ciputra-world` (`301`)

---

## Checklist Verifikasi Pasca-Implementasi & Deploy

1. **Build & Type Check**:
   - Lokal: `npx tsc --noEmit`
   - VPS: `git pull` → `rm -rf .next && npx next build --webpack` (atau `npx next build`) → `PORT=3005 pm2 restart mingpromo-web --update-env`
2. **Cek HTML & Header Live**:
   - `curl -I https://mingpromo.com/solutions` → memastikan **`HTTP/2 301`** ke `/our-solution`.
   - Cek tag `<img>` pada `/id/solutions/the-roadside/the-first-led-banner-kuningan-city` & `/id/solutions/the-roadside/kemang` → memastikan gambar hero (`kuncit.jpg` & `sdc8948-enhanced-4k.webp`) muncul sebagai **`<img>` pertama di konten utama** (bukan hanya `background-image`).
   - Cek JSON-LD pada rute `/id/...` di [Google Rich Results Test](https://search.google.com/test/rich-results) → memastikan semua URL & teks berbahasa Indonesia dan bebas error.
3. **Google Search Console (GSC)**:
   - Re-submit `https://mingpromo.com/sitemap.xml`.
   - Jalankan **URL Inspection → Request Indexing** pada halaman produk utama yang thumbnail-nya sempat salah (Kuningan City, Kemang, dan produk The Roadside lainnya).
   - Pantau laporan **Pages** (khususnya *"Duplicate, Google chose different canonical"* dan *"Soft 404"*) dalam 1–2 minggu setelah deploy.
