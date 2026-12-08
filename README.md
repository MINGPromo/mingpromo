# MING Promotion CMS

## Menjalankan website di jaringan lokal

Setelah mengubah kode, hentikan server dengan **Ctrl+C**, lalu jalankan berurutan:

```sh
npm run build
npm run start
```

Di PowerShell yang memblokir `npm.ps1`, gunakan `npm.cmd run build` dan `npm.cmd run start`.

Production berjalan di port **3000**. Buka `http://localhost:3000` dari komputer server atau `http://<IP-LAN-server>:3000` dari perangkat lain dalam jaringan yang sama. Terminal menampilkan URL localhost dan IP LAN yang bisa dibuka. Next/Node memakai binding default ke semua interface, termasuk IPv4 dan IPv6 jika tersedia. Alamat wildcard seperti `::` dan `0.0.0.0` adalah alamat bind server; gunakan localhost atau IP LAN di browser. Port dapat diganti dengan `npm run start -- --port 3100`.

Jangan menjalankan build saat server masih aktif. Build mengganti isi `.next`, sementara proses lama dapat tetap mengirim HTML dengan nama CSS/JavaScript dari build sebelumnya. Akibatnya halaman di perangkat lain bisa tampil tanpa styling.

## Development

```sh
npm run dev
```

Development memakai port **3001**. Buka `http://localhost:3001` atau `http://<IP-LAN-server>:3001`. Hentikan development sebelum menjalankan build atau production dalam workspace yang sama.

## Pengaman runtime

Script npm memakai `scripts/next-runtime.mjs` untuk:

- Mengizinkan satu perintah dev, build, atau start aktif per workspace.
- Memeriksa listener IPv4 dan IPv6 sebelum startup atau build.
- Menolak build yang dapat menimpa aset server aktif.
- Memulihkan pengunci milik proses yang sudah berhenti.

Pengunci disimpan di direktori temporary sistem, terpisah dari `.next`. Script tidak menghentikan proses lain secara otomatis. Gunakan script npm di atas agar pengaman berlaku; menjalankan Next langsung akan melewatinya.

Jika port masih dipakai proses lama, identifikasi PID terlebih dahulu:

```powershell
netstat -ano -p tcp | Select-String ':3000\s'
Get-Process -Id <PID>
```

Hentikan server project tersebut melalui terminal asalnya dengan Ctrl+C, lalu build dan start ulang. Setelah server baru siap, lakukan hard refresh atau buka incognito pada perangkat yang masih menampilkan halaman lama.

## Verifikasi

```sh
npm run test:runtime
npm run build
```

Konfigurasi output standalone tetap tersedia untuk deployment. Alur lokal menggunakan `next start` dari root project agar lokasi database dan upload mengikuti konfigurasi project yang ada.
