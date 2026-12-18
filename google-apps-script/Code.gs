/**
 * Google Apps Script — Integrasi Formulir Haji & Umroh ke Google Sheets
 * ----------------------------------------------------------------------
 * Cara pasang:
 * 1. Buka file Google Spreadsheet yang sudah ada.
 * 2. Klik menu: Ekstensi (Extensions) > Apps Script.
 * 3. Hapus isi default, lalu tempel seluruh kode ini dan simpan (Ctrl+S / Cmd+S).
 * 4. Klik "Terapkan" (Deploy) > "Deployment baru" (New deployment).
 * 5. Pilih jenis: "Aplikasi web" (Web app).
 *    - Jalankan sebagai (Execute as): Saya (Me)
 *    - Yang memiliki akses (Who has access): Siapa saja (Anyone)
 * 6. Klik "Terapkan" (Deploy), salin URL Web App yang muncul, lalu tempel ke file config.js (APPS_SCRIPT_URL).
 */

// Alamat email yang menerima pemberitahuan setiap ada pendaftaran baru.
// Pisahkan dengan koma jika lebih dari satu, contoh: 'a@gmail.com,b@gmail.com'
var NOTIFY_EMAIL = 'traveldauroh@gmail.com';

var SHEET_CONFIG = {
  pendaftaran_umroh: {
    sheetName: 'Data Pendaftar Umroh',
    prefix: 'UMR',
    headers: [
      'Timestamp',
      'No. Registrasi',
      'Nama Lengkap',
      'Email',
      'Nomor KTP',
      'Tempat Lahir',
      'Tanggal Lahir',
      'No. HP (WhatsApp)',
      'Jenis Kelamin',
      'Kewarganegaraan',
      'Sudah Pernah Haji/Umroh',
      'Alamat Lengkap',
      'Pendaftaran Untuk',
      'Jumlah Jamaah',
      'Rencana Tanggal Keberangkatan',
      'Jenis Paket',
      'Jenis Kamar',
      'Catatan Tambahan',
      'Persetujuan S&K',
    ],
  },
  pendaftaran_haji: {
    sheetName: 'Data Pendaftar Haji Khusus',
    prefix: 'HJK',
    headers: [
      'Timestamp',
      'No. Registrasi',
      'Nama Lengkap',
      'Email',
      'Nomor KTP',
      'Tempat Lahir',
      'Tanggal Lahir',
      'No. HP (WhatsApp)',
      'Jenis Kelamin',
      'Kewarganegaraan',
      'Sudah Pernah Haji/Umroh',
      'Alamat Lengkap',
      'Pendaftaran Untuk',
      'Jumlah Jamaah',
      'Catatan Tambahan',
      'Persetujuan S&K',
    ],
  },
  tabungan_umroh: {
    sheetName: 'Data Tabungan Umroh',
    prefix: 'TBU',
    headers: [
      'Timestamp',
      'No. Registrasi',
      'Nama Lengkap',
      'Email',
      'Nomor KTP',
      'Tempat Lahir',
      'Tanggal Lahir',
      'No. HP (WhatsApp)',
      'Jenis Kelamin',
      'Kewarganegaraan',
      'Sudah Pernah Haji/Umroh',
      'Alamat Lengkap',
      'Pendaftaran Untuk',
      'Jumlah Jamaah',
      'Catatan Tambahan',
      'Persetujuan S&K',
    ],
  },
  tabungan_haji: {
    sheetName: 'Data Tabungan Haji Khusus',
    prefix: 'TBH',
    headers: [
      'Timestamp',
      'No. Registrasi',
      'Nama Lengkap',
      'Email',
      'Nomor KTP',
      'Tempat Lahir',
      'Tanggal Lahir',
      'No. HP (WhatsApp)',
      'Jenis Kelamin',
      'Kewarganegaraan',
      'Sudah Pernah Haji/Umroh',
      'Alamat Lengkap',
      'Pendaftaran Untuk',
      'Jumlah Jamaah',
      'Catatan Tambahan',
      'Persetujuan S&K',
    ],
  },
};

/**
 * Endpoint GET untuk cek apakah Web App sudah aktif.
 */
function doGet() {
  return jsonResponse_({
    status: 'ok',
    message: 'API Formulir Haji & Umroh aktif dan siap menerima data.',
    timestamp: new Date().toISOString(),
  });
}

/**
 * Endpoint POST untuk menerima kiriman formulir dari web app.
 */
function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);

    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse_({ status: 'error', message: 'Payload kosong.' });
    }

    var data = JSON.parse(e.postData.contents);

    // Honeypot check
    if (data.website_url) {
      return jsonResponse_({ status: 'success', registrationId: 'OK' });
    }

    var progKey = data.program_key || 'pendaftaran_umroh';
    var cfg = SHEET_CONFIG[progKey] || SHEET_CONFIG.pendaftaran_umroh;
    var targetSheetName = data.sheet_name || cfg.sheetName;

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(targetSheetName);

    // Jika tab/sheet belum ada, buat otomatis dengan header rapi
    if (!sheet) {
      sheet = ss.insertSheet(targetSheetName);
    }

    // Jika sheet masih kosong, pasang baris header Emerald & Gold
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(cfg.headers);
      var headerRange = sheet.getRange(1, 1, 1, cfg.headers.length);
      headerRange.setBackground('#064e3b');
      headerRange.setFontColor('#ffffff');
      headerRange.setFontWeight('bold');
      sheet.setFrozenRows(1);
    }

    var now = new Date();
    var tz = Session.getScriptTimeZone() || 'Asia/Jakarta';
    var formattedTimestamp = Utilities.formatDate(now, tz, 'yyyy-MM-dd HH:mm:ss');
    var regId = generateRegistrationId_(cfg.prefix, now, tz, sheet.getLastRow());

    // Nilai terstruktur untuk pencocokan kolom otomatis
    var fieldMap = {
      timestamp: formattedTimestamp,
      no_registrasi: regId,
      nama_lengkap: sanitizeCell_(data.nama_lengkap),
      email: sanitizeCell_(data.email),
      no_ktp: "'" + String(data.no_ktp || '').replace(/\D/g, ''), // tanda petik agar 16 digit tidak jadi 3.27E+15
      tempat_lahir: sanitizeCell_(data.tempat_lahir),
      tanggal_lahir: sanitizeCell_(data.tanggal_lahir),
      no_hp: "'" + String(data.no_hp || '').trim(), // tanda petik agar angka 0 di depan tidak hilang
      jenis_kelamin: sanitizeCell_(data.jenis_kelamin),
      kewarganegaraan: sanitizeCell_(data.kewarganegaraan),
      pernah_haji_umroh: sanitizeCell_(data.pernah_haji_umroh),
      alamat: sanitizeCell_(data.alamat),
      pendaftaran_untuk: sanitizeCell_(data.pendaftaran_untuk),
      jumlah_jamaah: Number(data.jumlah_jamaah) || 1,
      tgl_berangkat: sanitizeCell_(data.tgl_berangkat),
      jenis_paket: sanitizeCell_(data.jenis_paket),
      jenis_kamar: sanitizeCell_(data.jenis_kamar),
      catatan: sanitizeCell_(data.catatan),
      persetujuan_snk: sanitizeCell_(data.persetujuan_snk || 'Setuju'),
    };

    // Baca header yang sudah ada di baris 1 agar otomatis cocok dengan spreadsheet existing
    var existingHeaders = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    var rowValues = buildRowFromHeaders_(existingHeaders, fieldMap);

    sheet.appendRow(rowValues);

    // Kirim email pemberitahuan. Jika gagal (mis. kuota harian habis), data tetap tersimpan di sheet.
    try {
      sendNotificationEmail_(data, regId, formattedTimestamp, targetSheetName);
    } catch (mailErr) {
      console.error('Gagal kirim email notifikasi: ' + (mailErr && mailErr.message ? mailErr.message : mailErr));
    }

    return jsonResponse_({
      status: 'success',
      registrationId: regId,
      sheetName: targetSheetName,
      timestamp: formattedTimestamp,
    });
  } catch (err) {
    return jsonResponse_({
      status: 'error',
      message: err && err.message ? err.message : 'Terjadi kesalahan pada server spreadsheet.',
    });
  } finally {
    lock.releaseLock();
  }
}

/**
 * Mencocokkan nama kolom baris 1 spreadsheet yang sudah ada dengan data formulir.
 * Mendukung variasi penamaan kolom (mis. "No KTP" / "NIK", "No HP" / "WhatsApp", "Alamat" / "Alamat Lengkap").
 */
function buildRowFromHeaders_(headers, map) {
  return headers.map(function (rawHeader) {
    var h = String(rawHeader || '').toLowerCase().trim();

    if (h.indexOf('timestamp') !== -1 || h.indexOf('waktu') !== -1 || h.indexOf('tgl daftar') !== -1 || h === 'tanggal') {
      return map.timestamp;
    }
    if (h.indexOf('registrasi') !== -1 || h.indexOf('kode') !== -1 || h === 'id') {
      return map.no_registrasi;
    }
    if (h.indexOf('nama') !== -1) {
      return map.nama_lengkap;
    }
    if (h.indexOf('email') !== -1) {
      return map.email;
    }
    if (h.indexOf('ktp') !== -1 || h.indexOf('nik') !== -1) {
      return map.no_ktp;
    }
    if (h.indexOf('tempat lahir') !== -1) {
      return map.tempat_lahir;
    }
    if (h.indexOf('tanggal lahir') !== -1 || h.indexOf('tgl lahir') !== -1) {
      return map.tanggal_lahir;
    }
    if (h.indexOf('hp') !== -1 || h.indexOf('whatsapp') !== -1 || h.indexOf('telepon') !== -1 || h.indexOf('wa') !== -1) {
      return map.no_hp;
    }
    if (h.indexOf('kelamin') !== -1 || h.indexOf('gender') !== -1) {
      return map.jenis_kelamin;
    }
    if (h.indexOf('warga') !== -1 || h.indexOf('wni') !== -1) {
      return map.kewarganegaraan;
    }
    if (h.indexOf('pernah') !== -1 || h.indexOf('riwayat') !== -1) {
      return map.pernah_haji_umroh;
    }
    if (h.indexOf('alamat') !== -1) {
      return map.alamat;
    }
    if (h.indexOf('untuk') !== -1) {
      return map.pendaftaran_untuk;
    }
    if (h.indexOf('jumlah') !== -1 || h.indexOf('jamaah') !== -1) {
      return map.jumlah_jamaah;
    }
    if (h.indexOf('berangkat') !== -1 || h.indexOf('keberangkatan') !== -1) {
      return map.tgl_berangkat;
    }
    if (h.indexOf('paket') !== -1) {
      return map.jenis_paket;
    }
    if (h.indexOf('kamar') !== -1) {
      return map.jenis_kamar;
    }
    if (h.indexOf('catatan') !== -1 || h.indexOf('keterangan') !== -1) {
      return map.catatan;
    }
    if (h.indexOf('setuju') !== -1 || h.indexOf('s&k') !== -1 || h.indexOf('snk') !== -1 || h.indexOf('syarat') !== -1) {
      return map.persetujuan_snk;
    }

    return '';
  });
}

/**
 * Mengirim email berisi data pendaftaran lengkap ke NOTIFY_EMAIL.
 */
function sendNotificationEmail_(data, regId, timestamp, sheetName) {
  if (!NOTIFY_EMAIL) return;

  var v = function (val) {
    return String(val === undefined || val === null ? '' : val).trim();
  };
  var programLabel = v(data.program_label) || sheetName;

  var rows = [
    ['Program', programLabel],
    ['No. Registrasi', regId],
    ['Waktu Daftar', timestamp],
    ['Nama Lengkap', v(data.nama_lengkap)],
    ['Email', v(data.email)],
    ['Nomor KTP', v(data.no_ktp)],
    ['Tempat Lahir', v(data.tempat_lahir)],
    ['Tanggal Lahir', v(data.tanggal_lahir)],
    ['No. HP (WhatsApp)', v(data.no_hp)],
    ['Jenis Kelamin', v(data.jenis_kelamin)],
    ['Kewarganegaraan', v(data.kewarganegaraan)],
    ['Sudah Pernah Haji/Umroh', v(data.pernah_haji_umroh)],
    ['Alamat Lengkap', v(data.alamat)],
    ['Pendaftaran Untuk', v(data.pendaftaran_untuk)],
    ['Jumlah Jamaah', v(data.jumlah_jamaah)],
  ];
  if (v(data.jenis_paket)) {
    rows.push(['Rencana Tanggal Keberangkatan', v(data.tgl_berangkat)]);
    rows.push(['Jenis Paket', v(data.jenis_paket)]);
    rows.push(['Jenis Kamar', v(data.jenis_kamar)]);
  }
  rows.push(['Catatan Tambahan', v(data.catatan) || '-']);
  rows.push(['Persetujuan S&K', v(data.persetujuan_snk) || 'Setuju']);
  rows.push(['Tersimpan di Sheet', sheetName]);

  var htmlRows = rows.map(function (r) {
    return '<tr>' +
      '<td style="padding:8px 12px;border:1px solid #e5e7eb;background:#f9fafb;font-weight:600;white-space:nowrap;vertical-align:top;">' + escapeHtml_(r[0]) + '</td>' +
      '<td style="padding:8px 12px;border:1px solid #e5e7eb;">' + escapeHtml_(r[1]).replace(/\n/g, '<br>') + '</td>' +
      '</tr>';
  }).join('');

  var htmlBody =
    '<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#111827;">' +
    '<h2 style="margin:0 0 4px;color:#064e3b;">Pendaftaran Baru: ' + escapeHtml_(programLabel) + '</h2>' +
    '<p style="margin:0 0 16px;color:#4b5563;">Ada jamaah baru yang mengisi formulir di formulir.daurohtravel.id.</p>' +
    '<table style="border-collapse:collapse;width:100%;max-width:640px;">' + htmlRows + '</table>' +
    '</div>';

  var textBody = rows.map(function (r) { return r[0] + ': ' + r[1]; }).join('\n');

  var options = {
    to: NOTIFY_EMAIL,
    subject: '[Pendaftaran Baru] ' + programLabel + ' - ' + (v(data.nama_lengkap) || 'Tanpa Nama') + ' (' + regId + ')',
    body: textBody,
    htmlBody: htmlBody,
    name: 'Formulir Dauroh Travel',
  };
  var applicantEmail = v(data.email);
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(applicantEmail)) {
    options.replyTo = applicantEmail;
  }

  MailApp.sendEmail(options);
}

/**
 * Jalankan fungsi ini sekali dari editor Apps Script (pilih "testKirimEmail" lalu klik Jalankan)
 * untuk memberi izin kirim email dan mengecek email pemberitahuan. Tidak menulis apa pun ke sheet.
 */
function testKirimEmail() {
  sendNotificationEmail_({
    program_label: 'Pendaftaran Umroh (TES)',
    nama_lengkap: 'Contoh Jamaah',
    email: '',
    no_ktp: '3273000000000000',
    tempat_lahir: 'Bandung',
    tanggal_lahir: '1990-01-01',
    no_hp: '081234567890',
    jenis_kelamin: 'Laki-laki',
    kewarganegaraan: 'WNI',
    pernah_haji_umroh: 'Belum',
    alamat: 'Jl. Contoh No. 1, Bandung',
    pendaftaran_untuk: 'Diri Sendiri',
    jumlah_jamaah: 1,
    tgl_berangkat: '2027-03-01',
    jenis_paket: 'Reguler',
    jenis_kamar: 'Quad',
    catatan: 'Ini email tes.',
    persetujuan_snk: 'Setuju',
  }, 'TES-00000000-0000', Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd HH:mm:ss'), 'Data Pendaftar Umroh');
}

function escapeHtml_(str) {
  return String(str === undefined || str === null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function generateRegistrationId_(prefix, dateObj, tz, lastRow) {
  var ymd = Utilities.formatDate(dateObj, tz, 'yyyyMMdd');
  var seq = String(lastRow).padStart(4, '0');
  return prefix + '-' + ymd + '-' + seq;
}

/**
 * Mencegah formula injection di Google Sheets (=, +, -, @ di awal teks).
 */
function sanitizeCell_(val) {
  var str = String(val === undefined || val === null ? '' : val).trim();
  if (/^[=+\-@]/.test(str)) {
    return "'" + str;
  }
  return str;
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
