/**
 * Konfigurasi Aplikasi Formulir Haji & Umroh
 * -----------------------------------------
 * Sesuaikan pengaturan di bawah ini dengan data travel dan URL Google Apps Script Anda.
 */
window.APP_CONFIG = {
  // Nama brand/travel yang tampil di header & dokumen
  BRAND_NAME: 'Dauroh Travel',
  BRAND_TAGLINE: 'Portal Pendaftaran & Tabungan Haji dan Umroh',

  // URL Web App hasil deploy Google Apps Script (lihat PANDUAN_INTEGRASI.md)
  // Jika masih kosong (""), aplikasi berjalan dalam Mode Simulasi (tetap bisa diuji coba penuh tanpa mengirim ke Google Sheets)
  APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbymGUsTCBHEY2aIQ_YI04esUsIMagByWM8ymNU8OZ8fEptrUyhaRG7MivM6EEpnksPvYA/exec',

  // Pemetaan nama tab/sheet di Google Sheets untuk masing-masing program
  SHEET_NAMES: {
    pendaftaran_umroh: 'Data Pendaftar Umroh',
    pendaftaran_haji: 'Data Pendaftar Haji Khusus',
    tabungan_umroh: 'Data Tabungan Umroh',
    tabungan_haji: 'Data Tabungan Haji Khusus',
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
