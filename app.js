(() => {
  'use strict';

  const CONFIG = window.APP_CONFIG || {};
  const DRAFT_KEY = 'formulir_haji_umroh_draft_v1';

  const PROGRAMS = {
    pendaftaran_umroh: {
      label: 'Pendaftaran Umroh',
      code: 'UMR',
      sheetName: CONFIG.SHEET_NAMES?.pendaftaran_umroh || 'Pendaftaran Umroh',
      hasUmrohFields: true,
    },
    pendaftaran_haji: {
      label: 'Pendaftaran Haji Khusus',
      code: 'HJK',
      sheetName: CONFIG.SHEET_NAMES?.pendaftaran_haji || 'Pendaftaran Haji Khusus',
      hasUmrohFields: false,
    },
    tabungan_umroh: {
      label: 'Tabungan Umroh',
      code: 'TBU',
      sheetName: CONFIG.SHEET_NAMES?.tabungan_umroh || 'Tabungan Umroh',
      hasUmrohFields: false,
    },
    tabungan_haji: {
      label: 'Tabungan Haji Khusus',
      code: 'TBH',
      sheetName: CONFIG.SHEET_NAMES?.tabungan_haji || 'Tabungan Haji Khusus',
      hasUmrohFields: false,
    },
  };

  const TNC_DATA = {
    pendaftaran_umroh: [
      {
        title: '1. Pendaftaran',
        items: [
          'Mengisi formulir pendaftaran dengan data yang benar dan valid sesuai KTP/Paspor.',
          'Membayar uang muka (DP) pendaftaran sesuai ketentuan paket yang dipilih.',
          'Pelunasan biaya Umroh dilakukan paling lambat 30 hari sebelum tanggal keberangkatan.',
        ],
      },
      {
        title: '2. Dokumen yang Dibutuhkan',
        items: [
          'Paspor asli dengan masa berlaku minimal 8 bulan sebelum tanggal keberangkatan.',
          'Fotokopi KTP dan Kartu Keluarga (KK).',
          'Fotokopi Buku Nikah (bagi pasangan suami-istri) atau Akta Lahir (bagi anak).',
          'Pas foto berwarna latar belakang putih (ukuran 4x6, fokus wajah 80%).',
        ],
      },
      {
        title: '3. Fasilitas & Ketentuan Pembatalan',
        items: [
          'Fasilitas mencakup tiket pesawat PP, visa Umroh, akomodasi hotel sesuai paket & tipe kamar, makan 3x sehari, transportasi bus AC, serta pembimbing ibadah (Muthawif).',
          'Biaya belum termasuk pembuatan paspor, vaksinasi, kelebihan bagasi, serta pengeluaran pribadi.',
          'Pembatalan atau perubahan jadwal (reschedule) mengikuti kebijakan maskapai, hotel, dan penyelenggara.',
        ],
      },
      {
        title: '4. Informasi Pembayaran Resmi',
        bank: 'Pembayaran resmi hanya melalui rekening perusahaan atas nama penyelenggara (Bank Mandiri / Bank Syariah Indonesia - BSI). Nomor rekening resmi akan dikonfirmasikan oleh Admin setelah pendaftaran diterima.',
      },
    ],
    pendaftaran_haji: [
      {
        title: '1. Pendaftaran Haji Khusus',
        items: [
          'Mengisi formulir pendaftaran secara lengkap dan menyerahkan setoran awal pendaftaran porsi Haji Khusus sesuai ketentuan Kementerian Agama RI.',
          'Nomor porsi diterbitkan setelah proses verifikasi dokumen dan setoran awal selesai.',
        ],
      },
      {
        title: '2. Dokumen yang Dibutuhkan',
        items: [
          'Fotokopi KTP, Kartu Keluarga (KK), dan Akta Kelahiran / Buku Nikah / Ijazah.',
          'Paspor asli dengan masa berlaku minimal 8 bulan saat keberangkatan.',
          'Pas foto terbaru latar belakang putih dan surat keterangan sehat sesuai ketentuan.',
        ],
      },
      {
        title: '3. Biaya Pelunasan & Ketentuan Umum',
        items: [
          'Pelunasan biaya Haji Khusus dilakukan pada tahun keberangkatan sesuai jadwal resmi.',
          'Ketentuan pembatalan dan pengembalian dana mengikuti regulasi yang berlaku.',
        ],
      },
      {
        title: '4. Informasi Pembayaran Resmi',
        bank: 'Pembayaran hanya melalui rekening resmi perusahaan (Bank Mandiri / BSI). Hindari transfer ke rekening pribadi.',
      },
    ],
    tabungan_umroh: [
      {
        title: '1. Pendaftaran & Proses Tabungan',
        items: [
          'Calon jamaah mendaftar program Tabungan Umroh melalui formulir resmi ini.',
          'Setoran tabungan dilakukan melalui rekening Virtual Account Bank Syariah (Bank Muamalat / bank mitra resmi) yang diterbitkan setelah aktivasi.',
          'Setoran bersifat fleksibel sesuai kemampuan hingga mencukupi biaya paket Umroh yang dipilih.',
        ],
      },
      {
        title: '2. Dokumen & Ketentuan Umum',
        items: [
          'Menyiapkan fotokopi KTP dan Kartu Keluarga untuk pembukaan akun tabungan.',
          'Jamaah dapat memilih jadwal dan jenis paket Umroh setelah saldo tabungan memenuhi syarat keberangkatan.',
        ],
      },
    ],
    tabungan_haji: [
      {
        title: '1. Pendaftaran & Proses Tabungan Haji Khusus',
        items: [
          'Program Tabungan Haji Khusus membantu jamaah merencanakan setoran awal porsi hingga pelunasan secara bertahap.',
          'Setoran dilakukan melalui rekening Virtual Account Bank Syariah resmi atas nama jamaah.',
        ],
      },
      {
        title: '2. Dokumen & Ketentuan Umum',
        items: [
          'Menyiapkan fotokopi KTP dan Kartu Keluarga untuk registrasi peserta tabungan.',
          'Pendaftaran nomor porsi Haji Khusus dilakukan setelah saldo memenuhi ketentuan setoran awal.',
        ],
      },
    ],
  };

  // DOM References
  const form = document.getElementById('registration-form');
  const workspaceGrid = document.getElementById('workspace-grid');
  const progressNav = document.getElementById('progress-nav');
  const mobileStepCount = document.getElementById('mobile-step-count');
  const mobileStepName = document.getElementById('mobile-step-name');
  const mobileProgressFill = document.getElementById('mobile-progress-fill');
  const activeProgramBar = document.getElementById('active-program-bar');
  const activeProgramLabel = document.getElementById('active-program-label');
  const draftStatus = document.getElementById('draft-status');
  const demoBanner = document.getElementById('demo-banner');
  const umrohSection = document.getElementById('umroh-package-section');
  const wnaCountryField = document.getElementById('wna-country-field');
  const wnaCountryInput = document.getElementById('negara_wna');
  const ktpInput = document.getElementById('no_ktp');
  const ktpCounter = document.getElementById('ktp-counter');
  const jumlahJamaahInput = document.getElementById('jumlah_jamaah');
  const jamaahMinusBtn = document.getElementById('btn-jamaah-minus');
  const jamaahPlusBtn = document.getElementById('btn-jamaah-plus');
  const jamaahHint = document.getElementById('jamaah-hint');
  const tglBerangkatInput = document.getElementById('tgl_berangkat');
  const jenisPaketSelect = document.getElementById('jenis_paket');
  const reviewSummary = document.getElementById('review-summary');
  const tncHeading = document.getElementById('tnc-heading');
  const tncContent = document.getElementById('tnc-content');
  const consentLabelText = document.getElementById('consent-label-text');
  const submitAlert = document.getElementById('submit-alert');
  const btnSubmit = document.getElementById('btn-submit');
  const btnSubmitText = document.getElementById('btn-submit-text');
  const btnSubmitSpinner = document.getElementById('btn-submit-spinner');

  let currentStep = 1;
  let isSubmitting = false;

  // =========================================================================
  // Accessible Error Announcement (Modern Web Guidance pattern)
  // =========================================================================
  const announcer = document.createElement('div');
  announcer.setAttribute('aria-live', 'polite');
  announcer.classList.add('visually-hidden');
  document.body.append(announcer);

  let announceTimer;
  const flaggedFields = new WeakSet();
  const supportsUserInvalid = typeof CSS !== 'undefined' && CSS.supports && CSS.supports('selector(:user-invalid)');

  const linkError = (el, shown) => {
    const errorId = el.dataset?.error;
    if (!errorId) return;
    const ids = (el.getAttribute('aria-describedby') || '')
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
    else el.removeAttribute('aria-describedby');
  };

  const setFieldErrorVisual = (el, isInvalid) => {
    const fieldWrap = el.closest('.field');
    if (fieldWrap) fieldWrap.classList.toggle('has-error', isInvalid);
    if (!supportsUserInvalid) {
      el.classList.toggle('user-invalid-fallback', isInvalid);
      el.classList.toggle('user-valid-fallback', !isInvalid);
    }
    el.setAttribute('aria-invalid', isInvalid ? 'true' : 'false');
    linkError(el, isInvalid);
  };

  const announceFieldError = (el) => {
    const errorId = el.dataset?.error;
    if (!errorId) return;
    const errEl = document.getElementById(errorId);
    if (!errEl) return;
    clearTimeout(announceTimer);
    announcer.textContent = '';
    announceTimer = setTimeout(() => {
      announcer.textContent = errEl.textContent.trim();
    }, 350);
  };

  const syncControlAria = (el, announce = false) => {
    if (!el.matches?.('input, select, textarea')) return;
    if (el.type === 'radio') {
      const group = form.querySelectorAll(`input[type="radio"][name="${CSS.escape(el.name)}"]`);
      const anyChecked = [...group].some((r) => r.checked);
      const isRequired = [...group].some((r) => r.required);
      const isInvalid = isRequired && !anyChecked;
      const fieldWrap = el.closest('.field');
      if (fieldWrap) fieldWrap.classList.toggle('has-error', isInvalid);
      group.forEach((r) => r.setAttribute('aria-invalid', isInvalid ? 'true' : 'false'));
      if (isInvalid && announce) announceFieldError(el);
      return;
    }

    const isInvalid = !el.validity.valid;
    if (isInvalid) {
      setFieldErrorVisual(el, true);
      flaggedFields.add(el);
      if (announce) announceFieldError(el);
    } else if (flaggedFields.has(el) || el.getAttribute('aria-invalid') !== 'true') {
      setFieldErrorVisual(el, false);
      flaggedFields.delete(el);
    }
  };

  // =========================================================================
  // Initialization
  // =========================================================================
  const initBrandAndConfig = () => {
    const brandName = CONFIG.BRAND_NAME || 'Dauroh Travel';
    const brandTagline = CONFIG.BRAND_TAGLINE || 'Portal Pendaftaran & Tabungan Haji dan Umroh';
    const waNumber = (CONFIG.WHATSAPP_ADMIN || '').replace(/\D/g, '');

    document.title = `Pendaftaran Haji & Umroh — ${brandName}`;
    document.getElementById('brand-name').textContent = brandName;
    document.getElementById('brand-tagline').textContent = brandTagline;
    document.getElementById('footer-brand').textContent = brandName;
    document.getElementById('footer-year').textContent = String(new Date().getFullYear());
    consentLabelText.textContent = `Saya menyatakan bahwa data yang saya isikan adalah benar, dan saya telah membaca serta menyetujui seluruh Syarat & Ketentuan dari ${brandName}.`;

    const waHelpLink = document.getElementById('header-wa-link');
    if (waNumber) {
      const text = encodeURIComponent(`Assalamu'alaikum Admin ${brandName}, saya butuh bantuan terkait pendaftaran Haji/Umroh.`);
      waHelpLink.href = `https://wa.me/${waNumber}?text=${text}`;
    } else {
      waHelpLink.hidden = true;
    }

    // Show notice banner if Apps Script URL is not configured yet
    if (!CONFIG.APPS_SCRIPT_URL) {
      demoBanner.hidden = false;
    }

    // Populate Jenis Paket options
    const paketList = CONFIG.PAKET_UMROH || ['Meriah', 'Promo', 'Reguler', 'Cermat', 'Ceria', 'Nyaman', 'Jum’atain'];
    paketList.forEach((pkg) => {
      const opt = document.createElement('option');
      opt.value = pkg;
      opt.textContent = `Paket ${pkg}`;
      jenisPaketSelect.append(opt);
    });

    // Set date limits
    const todayIso = new Date().toISOString().split('T')[0];
    tglBerangkatInput.min = todayIso;
    document.getElementById('tanggal_lahir').max = todayIso;
  };

  const getSelectedProgramKey = () => {
    const checked = form.querySelector('input[name="program"]:checked');
    return checked ? checked.value : 'pendaftaran_umroh';
  };

  const getSelectedProgram = () => PROGRAMS[getSelectedProgramKey()] || PROGRAMS.pendaftaran_umroh;

  // =========================================================================
  // Conditional Field Logic
  // =========================================================================
  const updateProgramSpecificUI = () => {
    const prog = getSelectedProgram();
    activeProgramLabel.textContent = prog.label;

    // Show/hide Umroh-specific fields & toggle their required attribute
    const umrohInputs = umrohSection.querySelectorAll('input, select');
    umrohSection.hidden = !prog.hasUmrohFields;
    umrohInputs.forEach((el) => {
      el.required = prog.hasUmrohFields;
      el.disabled = !prog.hasUmrohFields;
      if (!prog.hasUmrohFields) {
        setFieldErrorVisual(el, false);
      }
    });

    document.getElementById('step3-desc').textContent = prog.hasUmrohFields
      ? 'Lengkapi riwayat ibadah, jumlah jamaah, rencana keberangkatan, serta pilihan paket dan kamar Umroh Anda.'
      : `Lengkapi riwayat ibadah dan jumlah jamaah untuk program ${prog.label}.`;
  };

  const updateWnaField = () => {
    const wnType = form.querySelector('input[name="kewarganegaraan_tipe"]:checked')?.value || 'WNI';
    const isWna = wnType === 'WNA';
    wnaCountryField.hidden = !isWna;
    wnaCountryInput.required = isWna;
    wnaCountryInput.disabled = !isWna;
    if (!isWna) {
      wnaCountryInput.value = '';
      setFieldErrorVisual(wnaCountryInput, false);
    }
  };

  const updateJumlahJamaahLogic = () => {
    const untuk = form.querySelector('input[name="pendaftaran_untuk"]:checked')?.value || '';
    const currentVal = parseInt(jumlahJamaahInput.value, 10) || 1;

    if (untuk === 'Sendiri') {
      jumlahJamaahInput.value = '1';
      jumlahJamaahInput.min = '1';
      jumlahJamaahInput.readOnly = true;
      jamaahMinusBtn.disabled = true;
      jamaahPlusBtn.disabled = true;
      jamaahHint.textContent = 'Otomatis 1 jamaah karena mendaftar untuk diri sendiri.';
      setFieldErrorVisual(jumlahJamaahInput, false);
    } else if (untuk === 'Sendiri & Anggota Keluarga') {
      jumlahJamaahInput.min = '2';
      jumlahJamaahInput.readOnly = false;
      if (currentVal < 2) jumlahJamaahInput.value = '2';
      jamaahMinusBtn.disabled = parseInt(jumlahJamaahInput.value, 10) <= 2;
      jamaahPlusBtn.disabled = parseInt(jumlahJamaahInput.value, 10) >= 50;
      jamaahHint.textContent = 'Minimal 2 jamaah (Anda + minimal 1 anggota keluarga).';
    } else {
      jumlahJamaahInput.min = '1';
      jumlahJamaahInput.readOnly = false;
      if (currentVal < 1) jumlahJamaahInput.value = '1';
      jamaahMinusBtn.disabled = parseInt(jumlahJamaahInput.value, 10) <= 1;
      jamaahPlusBtn.disabled = parseInt(jumlahJamaahInput.value, 10) >= 50;
      jamaahHint.textContent = 'Masukkan total jumlah jamaah yang didaftarkan.';
    }
  };

  const updateKtpCounter = () => {
    const digits = ktpInput.value.replace(/\D/g, '').slice(0, 16);
    if (ktpInput.value !== digits) ktpInput.value = digits;
    ktpCounter.textContent = `${digits.length}/16 digit`;
    ktpCounter.classList.toggle('is-valid', digits.length === 16);
  };

  // =========================================================================
  // Step Navigation & Validation
  // =========================================================================
  const validateStep = (stepNumber) => {
    const panel = document.getElementById(`step-${stepNumber}`);
    if (!panel) return true;

    let firstInvalid = null;
    const controls = panel.querySelectorAll('input:not([disabled]), select:not([disabled]), textarea:not([disabled])');
    const checkedRadioGroups = new Set();

    controls.forEach((el) => {
      if (el.type === 'radio') {
        if (checkedRadioGroups.has(el.name)) return;
        checkedRadioGroups.add(el.name);
        const group = panel.querySelectorAll(`input[type="radio"][name="${CSS.escape(el.name)}"]`);
        const isRequired = [...group].some((r) => r.required);
        const anyChecked = [...group].some((r) => r.checked);
        const invalid = isRequired && !anyChecked;
        const fieldWrap = el.closest('.field');
        if (fieldWrap) fieldWrap.classList.toggle('has-error', invalid);
        group.forEach((r) => r.setAttribute('aria-invalid', invalid ? 'true' : 'false'));
        if (invalid && !firstInvalid) firstInvalid = el;
        return;
      }

      const invalid = !el.validity.valid;
      setFieldErrorVisual(el, invalid);
      if (invalid) {
        flaggedFields.add(el);
        if (!firstInvalid) firstInvalid = el;
      }
    });

    if (firstInvalid) {
      firstInvalid.focus({ preventScroll: false });
      firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
      announceFieldError(firstInvalid);
      return false;
    }

    return true;
  };

  const goToStep = (targetStep, skipScroll = false) => {
    currentStep = targetStep;

    document.querySelectorAll('.step-panel').forEach((panel) => {
      const stepNum = Number(panel.dataset.step);
      panel.hidden = stepNum !== targetStep;
    });

    // Update progress tracker
    const isSuccess = targetStep === 5;
    progressNav.hidden = isSuccess;
    workspaceGrid.classList.toggle('is-single-col', isSuccess);
    activeProgramBar.hidden = targetStep === 1 || isSuccess;

    const stepNames = {
      1: 'Pilih Program',
      2: 'Data Diri',
      3: 'Rencana Ibadah',
      4: 'Review & Kirim',
    };
    if (!isSuccess && mobileStepCount && mobileStepName && mobileProgressFill) {
      mobileStepCount.textContent = `Langkah ${targetStep} dari 4`;
      mobileStepName.textContent = stepNames[targetStep] || '';
      mobileProgressFill.style.width = `${Math.min(100, targetStep * 25)}%`;
    }

    document.querySelectorAll('[data-step-indicator]').forEach((item) => {
      const idx = Number(item.dataset.stepIndicator);
      item.classList.toggle('is-active', idx === targetStep);
      item.classList.toggle('is-done', idx < targetStep);
      if (idx === targetStep) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    });

    if (targetStep === 4) {
      renderReviewSummary();
      renderTnc();
    }

    // Move focus to active step heading for screen readers & keyboard users
    const activePanel = document.getElementById(`step-${targetStep}`);
    const heading = activePanel?.querySelector('.step-title');
    if (heading) {
      heading.focus({ preventScroll: true });
    }
    if (!skipScroll) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // =========================================================================
  // Data Serialization & Safe DOM Review Rendering
  // =========================================================================
  const formatDateIndo = (isoDate) => {
    if (!isoDate) return '-';
    const parts = isoDate.split('-');
    if (parts.length !== 3) return isoDate;
    const months = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
    ];
    const mIdx = parseInt(parts[1], 10) - 1;
    return `${parseInt(parts[2], 10)} ${months[mIdx] || parts[1]} ${parts[0]}`;
  };

  const collectFormData = () => {
    const progKey = getSelectedProgramKey();
    const prog = getSelectedProgram();
    const wnType = form.querySelector('input[name="kewarganegaraan_tipe"]:checked')?.value || 'WNI';
    const kewarganegaraan = wnType === 'WNA' && wnaCountryInput.value.trim()
      ? `WNA (${wnaCountryInput.value.trim()})`
      : 'WNI';

    return {
      program_key: progKey,
      program_label: prog.label,
      sheet_name: prog.sheetName,
      nama_lengkap: document.getElementById('nama_lengkap').value.trim(),
      email: document.getElementById('email').value.trim(),
      no_ktp: ktpInput.value.trim(),
      tempat_lahir: document.getElementById('tempat_lahir').value.trim(),
      tanggal_lahir: document.getElementById('tanggal_lahir').value,
      no_hp: document.getElementById('no_hp').value.trim(),
      jenis_kelamin: form.querySelector('input[name="jenis_kelamin"]:checked')?.value || '',
      kewarganegaraan,
      pernah_haji_umroh: form.querySelector('input[name="pernah_haji_umroh"]:checked')?.value || '',
      alamat: document.getElementById('alamat').value.trim(),
      pendaftaran_untuk: form.querySelector('input[name="pendaftaran_untuk"]:checked')?.value || '',
      jumlah_jamaah: Number(jumlahJamaahInput.value) || 1,
      tgl_berangkat: prog.hasUmrohFields ? tglBerangkatInput.value : '',
      jenis_paket: prog.hasUmrohFields ? jenisPaketSelect.value : '',
      jenis_kamar: prog.hasUmrohFields ? (form.querySelector('input[name="jenis_kamar"]:checked')?.value || '') : '',
      catatan: document.getElementById('catatan').value.trim(),
      persetujuan_snk: document.getElementById('persetujuan_snk').checked ? 'Setuju' : 'Belum',
      website_url: document.getElementById('website_url').value,
    };
  };

  const createReviewSection = (title, editStep, rows) => {
    const card = document.createElement('div');
    card.className = 'review-card';

    const head = document.createElement('div');
    head.className = 'review-card-head';

    const h3 = document.createElement('h3');
    h3.textContent = title;

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'link-btn';
    editBtn.textContent = 'Ubah';
    editBtn.addEventListener('click', () => goToStep(editStep));

    head.append(h3, editBtn);

    const dl = document.createElement('dl');
    dl.className = 'review-list';

    rows.forEach(({ label, value, full }) => {
      const item = document.createElement('div');
      item.className = full ? 'review-item full' : 'review-item';

      const dt = document.createElement('dt');
      dt.textContent = label;

      const dd = document.createElement('dd');
      dd.textContent = value || '-';

      item.append(dt, dd);
      dl.append(item);
    });

    card.append(head, dl);
    return card;
  };

  const renderReviewSummary = () => {
    const data = collectFormData();
    const prog = getSelectedProgram();
    reviewSummary.replaceChildren();

    const section1 = createReviewSection('Program Dipilih', 1, [
      { label: 'Jenis Program', value: data.program_label, full: true },
    ]);

    const section2 = createReviewSection('Data Pribadi & Kontak', 2, [
      { label: 'Nama Lengkap', value: data.nama_lengkap },
      { label: 'Nomor KTP (NIK)', value: data.no_ktp },
      { label: 'Tempat, Tanggal Lahir', value: `${data.tempat_lahir}, ${formatDateIndo(data.tanggal_lahir)}` },
      { label: 'Jenis Kelamin', value: data.jenis_kelamin },
      { label: 'Kewarganegaraan', value: data.kewarganegaraan },
      { label: 'No. HP (WhatsApp)', value: data.no_hp },
      { label: 'Email', value: data.email },
      { label: 'Alamat Lengkap', value: data.alamat, full: true },
    ]);

    const planRows = [
      { label: 'Riwayat Haji / Umroh', value: data.pernah_haji_umroh },
      { label: 'Pendaftaran Untuk', value: data.pendaftaran_untuk },
      { label: 'Jumlah Jamaah', value: `${data.jumlah_jamaah} Orang` },
    ];

    if (prog.hasUmrohFields) {
      planRows.push(
        { label: 'Rencana Keberangkatan', value: formatDateIndo(data.tgl_berangkat) },
        { label: 'Jenis Paket', value: data.jenis_paket },
        { label: 'Jenis Kamar', value: data.jenis_kamar }
      );
    }

    if (data.catatan) {
      planRows.push({ label: 'Catatan Tambahan', value: data.catatan, full: true });
    }

    const section3 = createReviewSection('Detail Rencana Ibadah', 3, planRows);
    reviewSummary.append(section1, section2, section3);
  };

  const renderTnc = () => {
    const progKey = getSelectedProgramKey();
    const prog = getSelectedProgram();
    const sections = TNC_DATA[progKey] || TNC_DATA.pendaftaran_umroh;

    tncHeading.textContent = `Syarat & Ketentuan — ${prog.label}`;
    tncContent.replaceChildren();

    sections.forEach((sec) => {
      const h4 = document.createElement('h4');
      h4.textContent = sec.title;
      tncContent.append(h4);

      if (sec.items) {
        const ul = document.createElement('ul');
        sec.items.forEach((line) => {
          const li = document.createElement('li');
          li.textContent = line;
          ul.append(li);
        });
        tncContent.append(ul);
      }

      if (sec.bank) {
        const box = document.createElement('div');
        box.className = 'bank-box';
        box.textContent = sec.bank;
        tncContent.append(box);
      }
    });
  };

  // =========================================================================
  // LocalStorage Auto-Save Draft
  // =========================================================================
  const saveDraft = () => {
    try {
      const payload = {
        program: getSelectedProgramKey(),
        nama_lengkap: document.getElementById('nama_lengkap').value,
        no_ktp: ktpInput.value,
        tempat_lahir: document.getElementById('tempat_lahir').value,
        tanggal_lahir: document.getElementById('tanggal_lahir').value,
        jenis_kelamin: form.querySelector('input[name="jenis_kelamin"]:checked')?.value || '',
        kewarganegaraan_tipe: form.querySelector('input[name="kewarganegaraan_tipe"]:checked')?.value || 'WNI',
        negara_wna: wnaCountryInput.value,
        no_hp: document.getElementById('no_hp').value,
        email: document.getElementById('email').value,
        alamat: document.getElementById('alamat').value,
        pernah_haji_umroh: form.querySelector('input[name="pernah_haji_umroh"]:checked')?.value || '',
        pendaftaran_untuk: form.querySelector('input[name="pendaftaran_untuk"]:checked')?.value || '',
        jumlah_jamaah: jumlahJamaahInput.value,
        tgl_berangkat: tglBerangkatInput.value,
        jenis_paket: jenisPaketSelect.value,
        jenis_kamar: form.querySelector('input[name="jenis_kamar"]:checked')?.value || '',
        catatan: document.getElementById('catatan').value,
      };
      localStorage.setItem(DRAFT_KEY, JSON.stringify(payload));
      draftStatus.textContent = 'Draft tersimpan otomatis';
    } catch {
      // Ignore storage quota / private mode errors
    }
  };

  const restoreDraft = () => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (!d || typeof d !== 'object') return;

      const setVal = (id, val) => {
        const el = document.getElementById(id);
        if (el && typeof val === 'string') el.value = val;
      };
      const setRadio = (name, val) => {
        if (!val) return;
        const radio = form.querySelector(`input[type="radio"][name="${CSS.escape(name)}"][value="${CSS.escape(val)}"]`);
        if (radio) radio.checked = true;
      };

      setRadio('program', d.program);
      setVal('nama_lengkap', d.nama_lengkap);
      setVal('no_ktp', d.no_ktp);
      setVal('tempat_lahir', d.tempat_lahir);
      setVal('tanggal_lahir', d.tanggal_lahir);
      setRadio('jenis_kelamin', d.jenis_kelamin);
      setRadio('kewarganegaraan_tipe', d.kewarganegaraan_tipe);
      setVal('negara_wna', d.negara_wna);
      setVal('no_hp', d.no_hp);
      setVal('email', d.email);
      setVal('alamat', d.alamat);
      setRadio('pernah_haji_umroh', d.pernah_haji_umroh);
      setRadio('pendaftaran_untuk', d.pendaftaran_untuk);
      setVal('jumlah_jamaah', d.jumlah_jamaah);
      setVal('tgl_berangkat', d.tgl_berangkat);
      setVal('jenis_paket', d.jenis_paket);
      setRadio('jenis_kamar', d.jenis_kamar);
      setVal('catatan', d.catatan);
    } catch {
      // Ignore corrupted draft
    }
  };

  const clearDraft = () => {
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      // Ignore
    }
  };

  // =========================================================================
  // Submission to Google Apps Script (with Demo Fallback)
  // =========================================================================
  const generateLocalRegId = (code) => {
    const now = new Date();
    const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
    const rand = String(Math.floor(1000 + Math.random() * 9000));
    return `${code}-${ymd}-${rand}`;
  };

  const showSuccessScreen = (data, regId, isDemo) => {
    document.getElementById('success-reg-id').textContent = regId;
    document.getElementById('success-mode-badge').textContent = isDemo
      ? 'Mode Simulasi'
      : `Tersimpan di Sheet "${data.sheet_name}"`;

    const list = document.getElementById('success-summary-list');
    list.replaceChildren();

    const rows = [
      { label: 'Program', value: data.program_label },
      { label: 'Nama Jamaah', value: data.nama_lengkap },
      { label: 'No. HP (WhatsApp)', value: data.no_hp },
      { label: 'Jumlah Jamaah', value: `${data.jumlah_jamaah} Orang (${data.pendaftaran_untuk})` },
    ];

    if (data.jenis_paket) {
      rows.push(
        { label: 'Paket & Kamar', value: `${data.jenis_paket} — ${data.jenis_kamar}` },
        { label: 'Rencana Berangkat', value: formatDateIndo(data.tgl_berangkat) }
      );
    }

    rows.forEach(({ label, value }) => {
      const item = document.createElement('div');
      item.className = 'review-item';
      const dt = document.createElement('dt');
      dt.textContent = label;
      const dd = document.createElement('dd');
      dd.textContent = value;
      item.append(dt, dd);
      list.append(item);
    });

    // Build WhatsApp Confirmation URL
    const waAdmin = (CONFIG.WHATSAPP_ADMIN || '').replace(/\D/g, '');
    const waBtn = document.getElementById('btn-wa-confirm');
    if (waAdmin) {
      const lines = [
        `Assalamu'alaikum Admin ${CONFIG.BRAND_NAME || 'Dauroh Travel'},`,
        '',
        'Saya telah mengisi formulir pendaftaran dengan data berikut:',
        `*No. Registrasi:* ${regId}`,
        `*Program:* ${data.program_label}`,
        `*Nama:* ${data.nama_lengkap}`,
        `*Jumlah Jamaah:* ${data.jumlah_jamaah} Orang`,
      ];
      if (data.jenis_paket) {
        lines.push(`*Paket:* ${data.jenis_paket} (${data.jenis_kamar})`);
        lines.push(`*Rencana Berangkat:* ${formatDateIndo(data.tgl_berangkat)}`);
      }
      lines.push('', 'Mohon arahan untuk langkah selanjutnya. Terima kasih.');
      waBtn.href = `https://wa.me/${waAdmin}?text=${encodeURIComponent(lines.join('\n'))}`;
      waBtn.hidden = false;
    } else {
      waBtn.hidden = true;
    }

    clearDraft();
    goToStep(5);
  };

  const setLoadingState = (loading) => {
    isSubmitting = loading;
    btnSubmit.disabled = loading;
    btnSubmitSpinner.hidden = !loading;
    btnSubmitText.textContent = loading ? 'Mengirim Data...' : 'Kirim Pendaftaran';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    submitAlert.hidden = true;

    // Validate final step (consent checkbox)
    if (!validateStep(4)) return;

    const data = collectFormData();

    // Honeypot spam check
    if (data.website_url) {
      showSuccessScreen(data, generateLocalRegId(getSelectedProgram().code), true);
      return;
    }

    setLoadingState(true);

    const scriptUrl = (CONFIG.APPS_SCRIPT_URL || '').trim();
    const prog = getSelectedProgram();

    // Mode Simulasi if Apps Script URL is not set yet
    if (!scriptUrl) {
      await new Promise((r) => setTimeout(r, 700));
      setLoadingState(false);
      showSuccessScreen(data, generateLocalRegId(prog.code), true);
      return;
    }

    try {
      // Send as text/plain JSON to avoid CORS preflight issues with Google Apps Script Web Apps
      const response = await fetch(scriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(data),
      });

      const result = await response.json();
      if (!response.ok || result.status !== 'success') {
        throw new Error(result.message || 'Gagal menyimpan data ke spreadsheet.');
      }

      setLoadingState(false);
      showSuccessScreen(data, result.registrationId || generateLocalRegId(prog.code), false);
    } catch (err) {
      setLoadingState(false);
      submitAlert.textContent = `Terjadi kendala saat mengirim pendaftaran: ${err.message}. Silakan coba lagi atau hubungi Admin via WhatsApp.`;
      submitAlert.hidden = false;
      submitAlert.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  // =========================================================================
  // Event Listeners
  // =========================================================================
  const bindEvents = () => {
    // Next / Prev step buttons
    form.querySelectorAll('[data-next-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextStep = Number(btn.dataset.nextStep);
        if (validateStep(currentStep)) {
          saveDraft();
          goToStep(nextStep);
        }
      });
    });

    form.querySelectorAll('[data-prev-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const prevStep = Number(btn.dataset.prevStep);
        saveDraft();
        goToStep(prevStep);
      });
    });

    document.getElementById('btn-change-program').addEventListener('click', () => {
      saveDraft();
      goToStep(1);
    });

    // Program change
    form.querySelectorAll('input[name="program"]').forEach((radio) => {
      radio.addEventListener('change', () => {
        updateProgramSpecificUI();
        saveDraft();
      });
    });

    // Kewarganegaraan WNI / WNA toggle
    form.querySelectorAll('input[name="kewarganegaraan_tipe"]').forEach((radio) => {
      radio.addEventListener('change', () => {
        updateWnaField();
        saveDraft();
      });
    });

    // Pendaftaran Untuk -> Jumlah Jamaah smart logic
    form.querySelectorAll('input[name="pendaftaran_untuk"]').forEach((radio) => {
      radio.addEventListener('change', () => {
        updateJumlahJamaahLogic();
        syncControlAria(radio);
        saveDraft();
      });
    });

    // Stepper +/- for Jumlah Jamaah
    jamaahMinusBtn.addEventListener('click', () => {
      const min = parseInt(jumlahJamaahInput.min, 10) || 1;
      const val = parseInt(jumlahJamaahInput.value, 10) || min;
      if (val > min) {
        jumlahJamaahInput.value = String(val - 1);
        updateJumlahJamaahLogic();
        saveDraft();
      }
    });

    jamaahPlusBtn.addEventListener('click', () => {
      const max = parseInt(jumlahJamaahInput.max, 10) || 50;
      const val = parseInt(jumlahJamaahInput.value, 10) || 1;
      if (val < max) {
        jumlahJamaahInput.value = String(val + 1);
        updateJumlahJamaahLogic();
        saveDraft();
      }
    });

    jumlahJamaahInput.addEventListener('input', () => {
      updateJumlahJamaahLogic();
      saveDraft();
    });

    // KTP numeric filter + counter
    ktpInput.addEventListener('input', () => {
      updateKtpCounter();
      saveDraft();
    });

    // Blur / Input / Change ARIA & draft sync
    form.addEventListener('blur', (e) => {
      if (e.target.matches?.('input, select, textarea')) {
        syncControlAria(e.target, true);
        saveDraft();
      }
    }, true);

    form.addEventListener('input', (e) => {
      if (e.target.matches?.('input, select, textarea')) {
        if (e.target.getAttribute('aria-invalid') === 'true') {
          syncControlAria(e.target, false);
        }
        saveDraft();
      }
    });

    form.addEventListener('change', (e) => {
      if (e.target.matches?.('input[type="radio"], input[type="checkbox"], select, input[type="date"]')) {
        syncControlAria(e.target, false);
        saveDraft();
      }
    });

    // Submit
    form.addEventListener('submit', handleSubmit);

    // Success screen actions
    document.getElementById('btn-print').addEventListener('click', () => window.print());
    document.getElementById('btn-new-registration').addEventListener('click', () => {
      form.reset();
      clearDraft();
      draftStatus.textContent = '';
      form.querySelectorAll('input, select, textarea').forEach((el) => {
        setFieldErrorVisual(el, false);
      });
      updateProgramSpecificUI();
      updateWnaField();
      updateJumlahJamaahLogic();
      updateKtpCounter();
      goToStep(1);
    });
  };

  // Boot
  initBrandAndConfig();
  restoreDraft();
  updateProgramSpecificUI();
  updateWnaField();
  updateJumlahJamaahLogic();
  updateKtpCounter();
  form.querySelectorAll('input, select, textarea').forEach((el) => {
    if (!el.hasAttribute('aria-invalid')) el.setAttribute('aria-invalid', 'false');
  });
  bindEvents();
  goToStep(1, true);
})();
