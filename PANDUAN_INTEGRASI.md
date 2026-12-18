# Panduan Integrasi Google Sheets & Deployment

Aplikasi formulir ini dirancang agar dapat langsung terhubung ke **file Google Spreadsheet yang sudah Anda miliki** tanpa perlu menyewa server backend tambahan.

---

## Langkah 1: Pastikan Nama Tab/Sheet di Google Spreadsheet

Buka file Google Spreadsheet Anda yang sudah ada. Secara default, aplikasi akan mengirim data ke 4 tab/sheet berikut:
1. `Pendaftaran Umroh`
2. `Pendaftaran Haji Khusus`
3. `Tabungan Umroh`
4. `Tabungan Haji Khusus`

> **Tips:**
> - Jika nama tab di spreadsheet Anda berbeda (misalnya `Umroh` atau `Haji`), Anda cukup menyesuaikan namanya di file `config.js` pada bagian `SHEET_NAMES`.
> - Jika di spreadsheet Anda sudah ada baris judul (Baris 1), script akan **otomatis mencocokkan nama kolom** (misal: `Nama Lengkap`, `No KTP` / `NIK`, `No HP` / `WhatsApp`, `Alamat`, `Jenis Paket`, dll.).
> - Jika tab belum ada atau masih kosong, script akan **otomatis membuatkan tab beserta header** berwarna Emerald & Gold.

---

## Langkah 2: Pasang Google Apps Script di Spreadsheet Anda

1. Di dalam file Google Spreadsheet Anda, klik menu **Ekstensi (Extensions) → Apps Script**.
2. Hapus seluruh isi default di editor `Code.gs`.
3. Buka file `google-apps-script/Code.gs` dari folder proyek ini, salin seluruh isinya, lalu tempel ke editor Apps Script.
4. Klik ikon **Simpan** (`Ctrl + S` / `Cmd + S`), beri nama proyek misalnya `API Formulir Haji Umroh`.
5. Klik tombol **Terapkan (Deploy)** di kanan atas → pilih **Deployment baru (New deployment)**.
6. Klik ikon roda gigi di samping *Pilih jenis* → pilih **Aplikasi web (Web app)**.
7. Atur pengaturannya:
   - **Deskripsi:** `Formulir Haji & Umroh v1`
   - **Jalankan sebagai (Execute as):** `Saya (Me)`
   - **Yang memiliki akses (Who has access):** `Siapa saja (Anyone)`
8. Klik **Terapkan (Deploy)**.
9. Jika muncul permintaan izin akses Google:
   - Klik **Izinkan akses (Authorize access)** → pilih akun Google Anda.
   - Jika muncul peringatan *"Google hasn't verified this app"*, klik **Lanjutan (Advanced)** → klik **Buka ... (tidak aman / unsafe)** → klik **Izinkan (Allow)**.
10. **Salin URL Aplikasi Web** yang muncul (formatnya: `https://script.google.com/macros/s/AKfycb.../exec`).

---

## Langkah 3: Hubungkan URL ke Aplikasi Web (`config.js`)

Buka file `config.js` dan sesuaikan 3 hal berikut:

```js
window.APP_CONFIG = {
  BRAND_NAME: 'Dauroh Travel', // Ganti dengan nama travel Anda
  BRAND_TAGLINE: 'Portal Pendaftaran & Tabungan Haji dan Umroh',
  WHATSAPP_ADMIN: '6281234567890', // Nomor WA admin (format 628xxx)
  APPS_SCRIPT_URL: 'https://script.google.com/macros/s/TEMPEL_URL_ANDA_DISINI/exec',
  ...
};
```

Setelah `APPS_SCRIPT_URL` diisi, banner **Mode Simulasi** akan otomatis hilang dan setiap klik **Kirim Pendaftaran** akan langsung masuk ke Google Sheets Anda.

---

## Langkah 4: Upload / Publikasikan Website

Karena aplikasi ini murni HTML, CSS, dan JavaScript modern (tanpa proses build rumit), Anda bisa mempublikasikannya dengan sangat mudah ke salah satu layanan berikut:
- **Netlify Drop:** Cukup drag-and-drop folder `formulir-haji-umroh` ke [app.netlify.com/drop](https://app.netlify.com/drop).
- **Vercel / Cloudflare Pages / GitHub Pages:** Upload folder proyek ini.
- **cPanel / Hosting WordPress Anda:** Upload seluruh file (`index.html`, `styles.css`, `app.js`, `config.js`) ke subfolder hosting, misalnya `public_html/p/formulir/`.
