# Rencana Implementasi: Image Editor saat Upload Foto (CMS)

Status: **Selesai Diimplementasikan**

Rencana fitur editor foto langsung di CMS (ala Facebook / TikTok) sehingga admin dapat mengedit gambar sebelum tersimpan ke server.

---

## 1. Pendekatan Teknis (Client-Side HTML5 Canvas)

Seluruh proses editing (crop, zoom, rotate, flip, filter, dan kompresi) dilakukan **di browser** sebelum file dikirim ke `uploadImage()` di `app/actions/upload.ts`:

- **Instan & interaktif**: Live preview tanpa delay / tidak membebani VPS.
- **Otomatis WebP & hemat ukuran**: Hasil export browser berupa `WebP` (max width `1920px`), sekaligus menjadi solusi atas keterbatasan CPU VPS (`x86-64-v1`) yang tidak mendukung prebuilt binary `sharp`.
- **Bypass otomatis untuk `SVG` & `GIF`**: File vektor dan GIF animasi langsung di-upload apa adanya agar tidak rusak.

---

## 2. Fitur di Dalam Modal Editor (`image-editor-modal.tsx`)

1. **Crop & Rasio (Aspect Ratio)**:
   - `Free`, `1:1` (Square), `16:9` (Hero/Banner), `4:3` (Card), `3:2`, `9:16` (Vertical).
2. **Zoom & Posisi (Pan)**:
   - Drag foto langsung di dalam frame + slider zoom `1x`–`3x`.
3. **Rotate & Flip**:
   - Putar 90° kiri / kanan, Flip Horizontal & Vertical.
4. **Filter & Adjustment (ala FB/TikTok)**:
   - Preset cepat: `Original`, `Vivid`, `Warm`, `Cool`, `B&W`, `Fade`.
   - Slider manual: `Brightness`, `Contrast`, `Saturation`, tombol `Reset`.
5. **Pengaturan Upload**:
   - Input **Nama File (SEO)** opsional (`customName`).
   - Pilihan kualitas export WebP (default `85%`) + info dimensi (`px`) & estimasi ukuran (`KB`).
   - Tombol **Upload Asli (Lewati Editor)** dan **Simpan & Upload**.

---

## 3. Integrasi ke Semua Tempat Upload (7 File)

Berdasarkan pengecekan codebase, terdapat **7 komponen** di dashboard yang memanggil `uploadImage`:

1. `components/dashboard/media-manager.tsx` (`/dashboard/media`)
2. `components/dashboard/media-picker-modal.tsx` (dipakai lintas CMS: Blog, Case Studies, Footer, dll.)
3. `components/dashboard/landing-editor.tsx`
4. `components/dashboard/about-manager.tsx`
5. `components/dashboard/solution-overview-editor.tsx`
6. `components/dashboard/solution-page-manager.tsx`
7. `components/dashboard/mockup-preset-manager.tsx`

Untuk menghindari duplikasi kode, buat **1 komponen reusable** (`components/dashboard/image-editor-modal.tsx` + `lib/image-editor.ts`) dan **1 Provider/Hook** (`useImageEditor()`) di `app/dashboard/layout.tsx`, sehingga ke-7 file cukup memanggil `const editedFile = await editImage(file)` sebelum memanggil `uploadImage()`.

---

## 4. Library yang Direkomendasikan

- **Opsi A (Direkomendasikan): `react-easy-crop` + HTML5 Canvas**
  - Library ringan, stabil untuk drag/pinch/zoom/crop di desktop & mobile; filter/rotate/flip/export WebP ditangani fungsi Canvas buatan sendiri di `lib/image-editor.ts`.
- **Opsi B: Zero dependency (pure Canvas)**
  - Tanpa package baru, tetapi lebih kompleks untuk gesture drag/zoom dan batas crop.

---

## 5. Tahapan Pengerjaan

1. Install `react-easy-crop` dan buat `lib/image-editor.ts` (render canvas → Blob WebP).
2. Buat `components/dashboard/image-editor-modal.tsx` dan `components/dashboard/image-editor-provider.tsx` (dipasang di `app/dashboard/layout.tsx`).
3. Integrasikan ke 7 komponen upload di dashboard (mulai dari `media-manager` & `media-picker-modal`, lalu 5 editor lainnya).
4. Verifikasi dengan `npx tsc --noEmit` dan uji alur edit foto (JPG/PNG/WebP → ter-crop & terkompresi WebP, SVG/GIF → bypass).
