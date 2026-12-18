/**
 * Konfigurasi Aplikasi Formulir Haji & Umroh
 * -----------------------------------------
 * Sesuaikan pengaturan di bawah ini dengan data travel dan URL Google Apps Script Anda.
 */
window.APP_CONFIG = {
  // Nama brand/travel yang tampil di header & dokumen
  BRAND_NAME: 'Dauroh Travel',
  BRAND_TAGLINE: 'Portal Pendaftaran & Tabungan Haji dan Umroh',

  // Nomor WhatsApp admin untuk tombol konfirmasi (format internasional tanpa + atau spasi, contoh: 6281234567890)
  WHATSAPP_ADMIN: '6281234567890',

  // URL Web App hasil deploy Google Apps Script (lihat PANDUAN_INTEGRASI.md)
  // Jika masih kosong (""), aplikasi berjalan dalam Mode Simulasi (tetap bisa diuji coba penuh tanpa mengirim ke Google Sheets)
  APPS_SCRIPT_URL: '',

  // Pemetaan nama tab/sheet di Google Sheets untuk masing-masing program
  SHEET_NAMES: {
    pendaftaran_umroh: 'Pendaftaran Umroh',
    pendaftaran_haji: 'Pendaftaran Haji Khusus',
    tabungan_umroh: 'Tabungan Umroh',
    tabungan_haji: 'Tabungan Haji Khusus',
  },

  // Daftar pilihan paket Umroh
  PAKET_UMROH: [
    'Meriah',
    'Promo',
    'Reguler',
    'Cermat',
    'Ceria',
    'Nyaman',
    'Jum’atain',
  ],
};
