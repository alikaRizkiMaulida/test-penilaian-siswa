/* ============================================================
 * SPMB TPQ Ulul Albab — Vanilla ES6+ RBAC Application
 * Yayasan Adrikma Ulul Albab, Cileungsi - Bogor
 * ============================================================ */

(() => {
  'use strict';

  const STORAGE_KEYS = {
    theme: 'spmb_tpq_theme',
    session: 'spmb_tpq_session',
    students: 'spmb_tpq_students',
    settings: 'spmb_tpq_settings',
    examiners: 'spmb_tpq_examiners',
  };

  // Demo accounts (ganti dengan autentikasi backend API di lingkungan produksi)
  const DEMO_ACCOUNTS = [
    { username: 'admin', password: 'admin123', role: 'admin', name: 'Admin SPMB', badge: 'Admin Sistem' },
    { username: 'panitia', password: 'panitia123', role: 'panitia', name: 'Ustadz Ahmad Fauzi', badge: 'Panitia / Penguji' },
    { username: 'kepsek', password: 'kepsek123', role: 'kepsek', name: 'Ustadzah Hj. Siti Rahmawati', badge: 'Kepala Sekolah' },
  ];

  const DEFAULT_SETTINGS = {
    weights: { bacaan: 40, hafalan: 25, tajwid: 15, adab: 20 },
    thresholds: { tahfidz: 85, lanjutan: 70, pemula: 55 },
  };

  const DEFAULT_EXAMINERS = [
    { id: 'ex-1', name: 'Ustadz Ahmad Fauzi', unit: 'Bacaan & Tajwid' },
    { id: 'ex-2', name: 'Ustadzah Nur Aisyah', unit: 'Tahfidz & Doa' },
    { id: 'ex-3', name: 'Ustadz Muhammad Rizki', unit: 'Pra-Iqro & Adab' },
  ];

  const DEFAULT_STUDENTS = [
    {
      id: 'st-101',
      noPendaftaran: 'SPMB-2026-001',
      nama: 'Aisyah Humaira Zahra',
      usia: 8,
      jenisKelamin: 'Perempuan',
      namaWali: 'Bapak Ridwan Kamiluddin',
      noWa: '081288901234',
      penguji: 'Ustadzah Nur Aisyah',
      tanggal: '2026-12-18',
      scores: { bacaan: 92, hafalan: 88, tajwid: 86, adab: 94 },
      catatanPenguji: 'Bacaan Al-Qur’an sangat lancar, hafal 10 surat pendek juz 30 dengan makhraj yang jelas.',
      status: 'Disetujui',
      catatanKepsek: 'Disetujui masuk Kelas Al-Qur’an / Tahfidz gelombang 1.',
      updatedAt: '2026-12-18T10:30:00Z',
    },
    {
      id: 'st-102',
      noPendaftaran: 'SPMB-2026-002',
      nama: 'Muhammad Rayyan Pratama',
      usia: 7,
      jenisKelamin: 'Laki-laki',
      namaWali: 'Ibu Dewi Sartika',
      noWa: '081355447890',
      penguji: 'Ustadz Ahmad Fauzi',
      tanggal: '2026-12-19',
      scores: { bacaan: 76, hafalan: 74, tajwid: 70, adab: 82 },
      catatanPenguji: 'Lancar Iqro’ jilid 4, sikap tenang saat menyimak dan sopan kepada penguji.',
      status: 'Menunggu ACC Kepsek',
      catatanKepsek: '',
      updatedAt: '2026-12-19T09:15:00Z',
    },
    {
      id: 'st-103',
      noPendaftaran: 'SPMB-2026-003',
      nama: 'Naufal Arkan Saputra',
      usia: 6,
      jenisKelamin: 'Laki-laki',
      namaWali: 'Bapak Suryo Wibowo',
      noWa: '085711223344',
      penguji: 'Ustadz Muhammad Rizki',
      tanggal: '2026-12-19',
      scores: { bacaan: 58, hafalan: 62, tajwid: 50, adab: 68 },
      catatanPenguji: 'Masih perlu penguatan harakat kasrah dan dammah di jilid 2.',
      status: 'Perlu Revisi',
      catatanKepsek: 'Mohon verifikasi ulang aspek hafalan doa harian karena catatan kurang lengkap.',
      updatedAt: '2026-12-19T14:20:00Z',
    },
  ];

  const ASPECT_META = [
    { key: 'bacaan', label: "Bacaan Al-Qur'an / Iqro'" },
    { key: 'hafalan', label: 'Hafalan Surat Pendek & Doa' },
    { key: 'tajwid', label: 'Tajwid Dasar' },
    { key: 'adab', label: 'Adab, Sikap & Fokus' },
  ];

  const ROLE_TABS = {
    admin: [
      { id: 'dashboard', label: 'Ringkasan' },
      { id: 'input', label: 'Input Nilai' },
      { id: 'rekap', label: 'Rekap Nilai' },
      { id: 'settings', label: 'Pengaturan' },
    ],
    panitia: [
      { id: 'input', label: 'Input Nilai' },
      { id: 'rekap', label: 'Rekap Nilai' },
    ],
    kepsek: [
      { id: 'dashboard', label: 'Dashboard Eksekutif' },
      { id: 'rekap', label: 'Persetujuan Nilai' },
    ],
  };

  let state = {
    session: null,
    activeTab: 'dashboard',
    students: [],
    settings: clone(DEFAULT_SETTINGS),
    examiners: [],
    approvalTargetId: null,
    deleteTargetId: null,
  };

  /* -------------------- Utilities -------------------- */
  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function readStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : clone(fallback);
    } catch {
      return clone(fallback);
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      showToast('Gagal menyimpan ke localStorage browser.', 'error');
    }
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  function clampScore(val) {
    const n = Number(val);
    if (!Number.isFinite(n)) return 0;
    return Math.max(0, Math.min(100, Math.round(n)));
  }

  function calculateResult(scores, settings = state.settings) {
    const w = settings.weights;
    const t = settings.thresholds;
    const totalW = w.bacaan + w.hafalan + w.tajwid + w.adab || 100;
    const weighted =
      (scores.bacaan * w.bacaan +
        scores.hafalan * w.hafalan +
        scores.tajwid * w.tajwid +
        scores.adab * w.adab) /
      totalW;
    const finalScore = Math.round(weighted * 10) / 10;

    let grade = 'D';
    let recommendation = "Kelas Dasar / Pra-Iqro' (Jilid 1)";
    let classKey = 'dasar';

    if (finalScore >= t.tahfidz) {
      grade = 'A';
      recommendation = "Kelas Al-Qur'an / Tahfidz";
      classKey = 'tahfidz';
    } else if (finalScore >= t.lanjutan) {
      grade = 'B';
      recommendation = "Kelas Iqro' Lanjutan (Jilid 4–6)";
      classKey = 'lanjutan';
    } else if (finalScore >= t.pemula) {
      grade = 'C';
      recommendation = "Kelas Iqro' Pemula (Jilid 2–3)";
      classKey = 'pemula';
    }

    return { finalScore, grade, recommendation, classKey };
  }

  function normalizeWaNumber(phone) {
    const digits = String(phone || '').replace(/\D/g, '');
    if (digits.startsWith('0')) return '62' + digits.slice(1);
    if (digits.startsWith('62')) return digits;
    return digits ? '62' + digits : '';
  }

  function formatDateID(isoDate) {
    if (!isoDate) return '-';
    const d = new Date(isoDate + 'T00:00:00');
    if (Number.isNaN(d.getTime())) return isoDate;
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function statusBadgeClass(status) {
    if (status === 'Disetujui') return 'status-badge status-approved';
    if (status === 'Perlu Revisi') return 'status-badge status-revision';
    return 'status-badge status-pending';
  }

  function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.setAttribute('role', 'status');
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 3200);
  }

  /* -------------------- Theme -------------------- */
  function applyTheme(theme) {
    const next = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem(STORAGE_KEYS.theme, next);
    } catch {}
    refreshIcons();
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    applyTheme(current === 'dark' ? 'light' : 'dark');
  }

  /* -------------------- Auth / Session -------------------- */
  function initData() {
    const savedTheme = (() => {
      try { return localStorage.getItem(STORAGE_KEYS.theme) || 'light'; } catch { return 'light'; }
    })();
    applyTheme(savedTheme);

    state.settings = readStorage(STORAGE_KEYS.settings, DEFAULT_SETTINGS);
    state.examiners = readStorage(STORAGE_KEYS.examiners, DEFAULT_EXAMINERS);
    state.students = readStorage(STORAGE_KEYS.students, DEFAULT_STUDENTS);
    state.session = readStorage(STORAGE_KEYS.session, null);

    if (!localStorage.getItem(STORAGE_KEYS.students)) {
      writeStorage(STORAGE_KEYS.students, state.students);
    }
    if (!localStorage.getItem(STORAGE_KEYS.settings)) {
      writeStorage(STORAGE_KEYS.settings, state.settings);
    }
    if (!localStorage.getItem(STORAGE_KEYS.examiners)) {
      writeStorage(STORAGE_KEYS.examiners, state.examiners);
    }
  }

  function loginWithCredentials(username, password) {
    const user = DEMO_ACCOUNTS.find(
      (acc) => acc.username === username.trim().toLowerCase() && acc.password === password
    );
    if (!user) return false;
    state.session = {
      username: user.username,
      role: user.role,
      name: user.name,
      badge: user.badge,
      loggedInAt: new Date().toISOString(),
    };
    writeStorage(STORAGE_KEYS.session, state.session);
    state.activeTab = ROLE_TABS[user.role][0].id;
    renderApp();
    showToast(`Selamat datang, ${user.name}.`, 'success');
    return true;
  }

  function logout() {
    state.session = null;
    try { localStorage.removeItem(STORAGE_KEYS.session); } catch {}
    resetAssessmentForm();
    renderApp();
    showToast('Anda telah keluar dari sistem.', 'warning');
  }

  /* -------------------- Render Shell -------------------- */
  function renderApp() {
    const loginView = document.getElementById('login-view');
    const appView = document.getElementById('app-view');

    if (!state.session) {
      loginView.classList.remove('hidden');
      appView.classList.add('hidden');
      refreshIcons();
      return;
    }

    loginView.classList.add('hidden');
    appView.classList.remove('hidden');

    const role = state.session.role;
    const allowedTabs = ROLE_TABS[role].map((t) => t.id);
    if (!allowedTabs.includes(state.activeTab)) {
      state.activeTab = allowedTabs[0];
    }

    const roleBadge = document.getElementById('active-role-badge');
    roleBadge.className = `role-badge role-${role}`;
    roleBadge.textContent = state.session.badge;

    renderNav();
    renderPageHeader();
    switchVisibleTab();

    if (state.activeTab === 'dashboard') renderDashboard();
    if (state.activeTab === 'input') {
      renderExaminerOptions();
      renderAspectInputs();
      updateLivePreview();
    }
    if (state.activeTab === 'rekap') renderRekap();
    if (state.activeTab === 'settings' && role === 'admin') renderSettings();

    refreshIcons();
  }

  function renderNav() {
    const tabs = ROLE_TABS[state.session.role];
    const markup = tabs
      .map(
        (tab) =>
          `<button type="button" class="nav-link ${state.activeTab === tab.id ? 'active' : ''}" data-tab="${tab.id}">${escapeHtml(tab.label)}</button>`
      )
      .join('');
    document.getElementById('main-nav').innerHTML = markup;
    document.getElementById('mobile-nav').innerHTML = markup;

    document.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeTab = btn.getAttribute('data-tab');
        renderApp();
      });
    });
  }

  function renderPageHeader() {
    const titles = {
      dashboard: state.session.role === 'kepsek' ? 'Dashboard Eksekutif Kepala Sekolah' : 'Ringkasan Penilaian SPMB',
      input: 'Input Penilaian Santri Baru',
      rekap: state.session.role === 'kepsek' ? 'Daftar Persetujuan & Rekap Nilai' : 'Tabel Rekap Nilai Santri',
      settings: 'Pengaturan Sistem & Penguji',
    };
    document.getElementById('page-title').textContent = titles[state.activeTab] || 'SPMB TPQ Ulul Albab';

    const role = state.session.role;
    const actionsEl = document.getElementById('page-actions');
    const buttons = [];

    if (role === 'admin' || role === 'kepsek' || role === 'panitia') {
      buttons.push(
        `<button type="button" class="btn btn-outline btn-sm" id="action-print-report"><i data-lucide="printer"></i><span>${role === 'panitia' ? 'Cetak Sementara' : 'Cetak Laporan Resmi'}</span></button>`
      );
    }
    if (role === 'admin' || role === 'kepsek') {
      buttons.push(
        `<button type="button" class="btn btn-primary btn-sm" id="action-export-csv"><i data-lucide="download"></i><span>Export CSV</span></button>`
      );
    }
    if ((role === 'admin' || role === 'panitia') && state.activeTab !== 'input') {
      buttons.push(
        `<button type="button" class="btn btn-primary btn-sm" id="action-new-entry"><i data-lucide="plus"></i><span>Nilai Baru</span></button>`
      );
    }
    actionsEl.innerHTML = buttons.join('');

    const printBtn = document.getElementById('action-print-report');
    if (printBtn) printBtn.addEventListener('click', openPrintModal);

    const csvBtn = document.getElementById('action-export-csv');
    if (csvBtn) csvBtn.addEventListener('click', exportToCsv);

    const newBtn = document.getElementById('action-new-entry');
    if (newBtn) {
      newBtn.addEventListener('click', () => {
        resetAssessmentForm();
        state.activeTab = 'input';
        renderApp();
      });
    }
  }

  function switchVisibleTab() {
    ['dashboard', 'input', 'rekap', 'settings'].forEach((id) => {
      const el = document.getElementById(`tab-${id}`);
      if (el) el.classList.toggle('hidden', id !== state.activeTab);
    });
  }

  /* -------------------- Dashboard -------------------- */
  function renderDashboard() {
    const total = state.students.length;
    const computed = state.students.map((s) => ({ ...s, res: calculateResult(s.scores) }));
    const avg = total
      ? (computed.reduce((acc, s) => acc + s.res.finalScore, 0) / total).toFixed(1)
      : '0.0';
    const approved = computed.filter((s) => s.status === 'Disetujui').length;
    const pending = computed.filter((s) => s.status === 'Menunggu ACC Kepsek').length;
    const revision = computed.filter((s) => s.status === 'Perlu Revisi').length;

    document.getElementById('stats-grid').innerHTML = `
      <div class="stat-card">
        <span class="stat-label">Total Peserta Dinilai</span>
        <span class="stat-value tabular-nums">${total}</span>
        <span class="stat-sub">Gelombang Aktif 2026/2027</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">Rata-rata Skor Akhir</span>
        <span class="stat-value tabular-nums">${avg}</span>
        <span class="stat-sub">Skala pembobotan 0–100</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">Telah Disetujui (ACC)</span>
        <span class="stat-value tabular-nums">${approved}</span>
        <span class="stat-sub">${total ? Math.round((approved / total) * 100) : 0}% dari total peserta</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">Menunggu / Revisi</span>
        <span class="stat-value tabular-nums">${pending + revision}</span>
        <span class="stat-sub">${pending} menunggu · ${revision} revisi</span>
      </div>
    `;

    const groups = [
      { key: 'tahfidz', label: "Kelas Al-Qur'an / Tahfidz" },
      { key: 'lanjutan', label: "Kelas Iqro' Lanjutan (Jilid 4–6)" },
      { key: 'pemula', label: "Kelas Iqro' Pemula (Jilid 2–3)" },
      { key: 'dasar', label: "Kelas Dasar / Pra-Iqro' (Jilid 1)" },
    ];

    document.getElementById('class-distribution').innerHTML = groups
      .map((g) => {
        const count = computed.filter((s) => s.res.classKey === g.key).length;
        const pct = total ? Math.round((count / total) * 100) : 0;
        return `
          <div class="dist-row">
            <div class="dist-label-row">
              <span>${escapeHtml(g.label)}</span>
              <span class="tabular-nums text-muted"><strong>${count}</strong> santri (${pct}%)</span>
            </div>
            <div class="dist-track">
              <div class="dist-fill c-${g.key}" style="width: ${pct}%"></div>
            </div>
          </div>
        `;
      })
      .join('');

    document.getElementById('approval-summary').innerHTML = `
      <div class="approval-summary-row">
        <span class="status-badge status-approved">Disetujui</span>
        <strong class="tabular-nums">${approved} peserta</strong>
      </div>
      <div class="approval-summary-row">
        <span class="status-badge status-pending">Menunggu ACC Kepsek</span>
        <strong class="tabular-nums">${pending} peserta</strong>
      </div>
      <div class="approval-summary-row">
        <span class="status-badge status-revision">Perlu Revisi</span>
        <strong class="tabular-nums">${revision} peserta</strong>
      </div>
    `;

    const recent = [...computed].sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || '')).slice(0, 5);
    document.getElementById('recent-tbody').innerHTML = recent.length
      ? recent
          .map(
            (s) => `
          <tr>
            <td>
              <div class="cell-primary">${escapeHtml(s.nama)}</div>
              <div class="cell-sub">${escapeHtml(s.noPendaftaran)}</div>
            </td>
            <td>${escapeHtml(s.penguji)}</td>
            <td class="num"><strong>${s.res.finalScore}</strong></td>
            <td><span class="grade-tag">${s.res.grade}</span></td>
            <td>${escapeHtml(s.res.recommendation)}</td>
            <td><span class="${statusBadgeClass(s.status)}">${escapeHtml(s.status)}</span></td>
          </tr>
        `
          )
          .join('')
      : `<tr><td colspan="6" class="text-muted">Belum ada data penilaian.</td></tr>`;

    document.querySelectorAll('[data-goto-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeTab = btn.getAttribute('data-goto-tab');
        renderApp();
      });
    });
  }

  /* -------------------- Input Form -------------------- */
  let aspectContainerBuilt = false;

  function renderExaminerOptions() {
    const select = document.getElementById('f-penguji');
    const prev = select.value;
    select.innerHTML = state.examiners
      .map((ex) => `<option value="${escapeHtml(ex.name)}">${escapeHtml(ex.name)} — ${escapeHtml(ex.unit || 'Penguji')}</option>`)
      .join('');
    if (prev && state.examiners.some((e) => e.name === prev)) {
      select.value = prev;
    } else if (state.session.role === 'panitia' && state.examiners.some((e) => e.name === state.session.name)) {
      select.value = state.session.name;
    }
    const dateInput = document.getElementById('f-tanggal');
    if (!dateInput.value) dateInput.value = new Date().toISOString().slice(0, 10);
  }

  function renderAspectInputs() {
    const container = document.getElementById('aspect-inputs');
    const currentValues = {};
    ASPECT_META.forEach((a) => {
      const el = document.getElementById(`score-num-${a.key}`);
      currentValues[a.key] = el ? clampScore(el.value) : 75;
    });

    container.innerHTML = ASPECT_META.map((a) => {
      const weight = state.settings.weights[a.key];
      const val = currentValues[a.key];
      return `
        <div class="aspect-row">
          <div class="aspect-top">
            <label class="aspect-name" for="score-num-${a.key}">${escapeHtml(a.label)}</label>
            <span class="aspect-weight tabular-nums">Bobot ${weight}%</span>
          </div>
          <div class="aspect-controls">
            <input type="range" class="aspect-slider" id="score-range-${a.key}" min="0" max="100" value="${val}" data-aspect="${a.key}" aria-label="Slider ${escapeHtml(a.label)}" />
            <div class="stepper">
              <button type="button" data-step="-1" data-aspect="${a.key}" aria-label="Kurangi skor">−</button>
              <input type="number" id="score-num-${a.key}" min="0" max="100" value="${val}" data-aspect="${a.key}" />
              <button type="button" data-step="1" data-aspect="${a.key}" aria-label="Tambah skor">+</button>
            </div>
          </div>
        </div>
      `;
    }).join('');

    container.querySelectorAll('.aspect-slider').forEach((slider) => {
      slider.addEventListener('input', () => {
        const key = slider.getAttribute('data-aspect');
        document.getElementById(`score-num-${key}`).value = slider.value;
        updateLivePreview();
      });
    });

    container.querySelectorAll('input[type="number"]').forEach((numInput) => {
      numInput.addEventListener('input', () => {
        const key = numInput.getAttribute('data-aspect');
        const clamped = clampScore(numInput.value);
        document.getElementById(`score-range-${key}`).value = clamped;
        updateLivePreview();
      });
    });

    container.querySelectorAll('[data-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-aspect');
        const delta = Number(btn.getAttribute('data-step'));
        const numEl = document.getElementById(`score-num-${key}`);
        const next = clampScore(Number(numEl.value) + delta);
        numEl.value = next;
        document.getElementById(`score-range-${key}`).value = next;
        updateLivePreview();
      });
    });

    aspectContainerBuilt = true;
  }

  function getFormScores() {
    const scores = {};
    ASPECT_META.forEach((a) => {
      const el = document.getElementById(`score-num-${a.key}`);
      scores[a.key] = el ? clampScore(el.value) : 75;
    });
    return scores;
  }

  function updateLivePreview() {
    const scores = getFormScores();
    const res = calculateResult(scores);
    document.getElementById('preview-final').textContent = res.finalScore.toFixed(1);
    document.getElementById('preview-grade').textContent = `Grade ${res.grade}`;
    document.getElementById('preview-class').textContent = res.recommendation;

    const editId = document.getElementById('edit-id').value;
    document.getElementById('preview-status').textContent = editId
      ? 'Menunggu ACC Kepsek (diperbarui)'
      : 'Menunggu ACC Kepsek';

    document.getElementById('preview-breakdown').innerHTML = ASPECT_META.map((a) => {
      const w = state.settings.weights[a.key];
      const contrib = ((scores[a.key] * w) / 100).toFixed(1);
      return `<div class="breakdown-item"><span>${escapeHtml(a.label)} (${w}%)</span><strong>${contrib}</strong></div>`;
    }).join('');
  }

  function resetAssessmentForm() {
    document.getElementById('assessment-form').reset();
    document.getElementById('edit-id').value = '';
    document.getElementById('form-heading').textContent = 'Input Penilaian Santri Baru';
    document.getElementById('form-subheading').textContent = 'Isi identitas calon santri dan beri skor 0–100 pada setiap aspek.';
    document.getElementById('submit-assessment-btn').innerHTML = '<i data-lucide="save"></i><span>Simpan Penilaian</span>';
    document.getElementById('cancel-edit-btn').classList.add('hidden');
    document.getElementById('f-tanggal').value = new Date().toISOString().slice(0, 10);
    if (aspectContainerBuilt) {
      ASPECT_META.forEach((a) => {
        const num = document.getElementById(`score-num-${a.key}`);
        const range = document.getElementById(`score-range-${a.key}`);
        if (num) num.value = 75;
        if (range) range.value = 75;
      });
      updateLivePreview();
    }
    refreshIcons();
  }

  function startEditStudent(id) {
    const s = state.students.find((x) => x.id === id);
    if (!s) return;
    if (state.session.role === 'kepsek') {
      showToast('Kepala Sekolah tidak memiliki izin mengubah angka nilai.', 'error');
      return;
    }
    if (state.session.role === 'panitia' && s.status === 'Disetujui') {
      showToast('Data yang sudah disetujui Kepala Sekolah tidak dapat diubah Panitia.', 'warning');
      return;
    }

    state.activeTab = 'input';
    renderApp();

    document.getElementById('edit-id').value = s.id;
    document.getElementById('f-nama').value = s.nama;
    document.getElementById('f-usia').value = s.usia;
    document.getElementById('f-jk').value = s.jenisKelamin;
    document.getElementById('f-wali').value = s.namaWali;
    document.getElementById('f-wa').value = s.noWa;
    document.getElementById('f-penguji').value = s.penguji;
    document.getElementById('f-tanggal').value = s.tanggal;
    document.getElementById('f-catatan').value = s.catatanPenguji || '';

    ASPECT_META.forEach((a) => {
      document.getElementById(`score-num-${a.key}`).value = s.scores[a.key];
      document.getElementById(`score-range-${a.key}`).value = s.scores[a.key];
    });

    document.getElementById('form-heading').textContent = `Edit Penilaian — ${s.noPendaftaran}`;
    document.getElementById('form-subheading').textContent = `Memperbarui data ${s.nama}. Status akan dikirim ulang ke Kepala Sekolah.`;
    document.getElementById('submit-assessment-btn').innerHTML = '<i data-lucide="save"></i><span>Simpan Perubahan</span>';
    document.getElementById('cancel-edit-btn').classList.remove('hidden');
    updateLivePreview();
    refreshIcons();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleAssessmentSubmit(e) {
    e.preventDefault();
    const role = state.session.role;
    if (role !== 'admin' && role !== 'panitia') {
      showToast('Akses ditolak.', 'error');
      return;
    }

    const nama = document.getElementById('f-nama').value.trim();
    const usia = Number(document.getElementById('f-usia').value);
    const namaWali = document.getElementById('f-wali').value.trim();
    const noWa = document.getElementById('f-wa').value.trim();

    if (!nama || !usia || !namaWali || !noWa) {
      showToast('Mohon lengkapi seluruh kolom identitas bertanda bintang.', 'error');
      return;
    }

    const editId = document.getElementById('edit-id').value;
    const payload = {
      nama,
      usia,
      jenisKelamin: document.getElementById('f-jk').value,
      namaWali,
      noWa,
      penguji: document.getElementById('f-penguji').value,
      tanggal: document.getElementById('f-tanggal').value || new Date().toISOString().slice(0, 10),
      scores: getFormScores(),
      catatanPenguji: document.getElementById('f-catatan').value.trim(),
      updatedAt: new Date().toISOString(),
    };

    if (editId) {
      const idx = state.students.findIndex((s) => s.id === editId);
      if (idx !== -1) {
        state.students[idx] = {
          ...state.students[idx],
          ...payload,
          status: role === 'panitia' ? 'Menunggu ACC Kepsek' : state.students[idx].status,
        };
        showToast(`Data penilaian ${nama} berhasil diperbarui.`, 'success');
      }
    } else {
      const nextNum = state.students.length + 1;
      state.students.unshift({
        id: 'st-' + Date.now(),
        noPendaftaran: `SPMB-2026-${String(nextNum).padStart(3, '0')}`,
        ...payload,
        status: 'Menunggu ACC Kepsek',
        catatanKepsek: '',
      });
      showToast(`Nilai ${nama} disimpan dan menunggu ACC Kepala Sekolah.`, 'success');
    }

    writeStorage(STORAGE_KEYS.students, state.students);
    resetAssessmentForm();
    state.activeTab = 'rekap';
    renderApp();
  }

  /* -------------------- Rekap Table & Actions -------------------- */
  function getFilteredStudents() {
    const q = (document.getElementById('search-input')?.value || '').trim().toLowerCase();
    const cls = document.getElementById('filter-class')?.value || 'all';
    const st = document.getElementById('filter-status')?.value || 'all';

    return state.students
      .map((s) => ({ ...s, res: calculateResult(s.scores) }))
      .filter((s) => {
        if (cls !== 'all' && s.res.recommendation !== cls) return false;
        if (st !== 'all' && s.status !== st) return false;
        if (q) {
          const hay = `${s.nama} ${s.namaWali} ${s.noPendaftaran} ${s.penguji}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
  }

  function buildWhatsAppLink(student) {
    const wa = normalizeWaNumber(student.noWa);
    const res = student.res || calculateResult(student.scores);
    const statusText =
      student.status === 'Disetujui'
        ? 'RESMI / TELAH DISETUJUI KEPALA SEKOLAH'
        : `SEMENTARA (${student.status})`;

    const message = [
      `Assalamu'alaikum Warahmatullahi Wabarakatuh,`,
      `Yth. Bapak/Ibu *${student.namaWali}*`,
      ``,
      `Berikut kami sampaikan hasil tes masuk (SPMB) TPQ Ulul Albab:`,
      `• No. Pendaftaran: ${student.noPendaftaran}`,
      `• Nama Calon Santri: *${student.nama}*`,
      `• Status Hasil: *${statusText}*`,
      `• Nilai Akhir: *${res.finalScore}* (Grade ${res.grade})`,
      `• Rekomendasi Kelas: *${res.recommendation}*`,
      student.catatanKepsek ? `• Catatan Kepala Sekolah: ${student.catatanKepsek}` : null,
      ``,
      `Atas perhatian Bapak/Ibu, kami ucapkan terima kasih.`,
      `Wassalamu'alaikum Warahmatullahi Wabarakatuh.`,
      `_TPQ Ulul Albab — Yayasan Adrikma Ulul Albab, Cileungsi_`,
    ]
      .filter(Boolean)
      .join('\n');

    return `https://wa.me/${wa}?text=${encodeURIComponent(message)}`;
  }

  function buildActionButtons(s) {
    const role = state.session.role;
    const btns = [];

    if (role === 'kepsek') {
      btns.push(
        `<button type="button" class="act-btn act-approve" data-approve-id="${s.id}"><i data-lucide="check-circle-2"></i><span>Tinjau / ACC</span></button>`
      );
    }

    if (role === 'admin' || (role === 'panitia' && s.status !== 'Disetujui')) {
      btns.push(
        `<button type="button" class="act-btn" data-edit-id="${s.id}"><i data-lucide="pencil"></i><span>Edit</span></button>`
      );
    }

    btns.push(
      `<a class="act-btn act-wa" href="${buildWhatsAppLink(s)}" target="_blank" rel="noopener noreferrer" title="Kirim hasil via WhatsApp"><i data-lucide="message-circle"></i><span>WA</span></a>`
    );

    if (role === 'admin') {
      btns.push(
        `<button type="button" class="act-btn act-danger" data-delete-id="${s.id}"><i data-lucide="trash-2"></i><span>Hapus</span></button>`
      );
    }

    return btns.join('');
  }

  function renderRekap() {
    const rows = getFilteredStudents();
    const tbody = document.getElementById('rekap-tbody');
    const mobileList = document.getElementById('rekap-mobile-list');
    const emptyEl = document.getElementById('rekap-empty');

    if (!rows.length) {
      tbody.innerHTML = '';
      mobileList.innerHTML = '';
      emptyEl.classList.remove('hidden');
      refreshIcons();
      return;
    }

    emptyEl.classList.add('hidden');

    tbody.innerHTML = rows
      .map(
        (s) => `
        <tr>
          <td>
            <div class="cell-primary">${escapeHtml(s.nama)}</div>
            <div class="cell-sub">${escapeHtml(s.noPendaftaran)} · ${escapeHtml(s.usia)} thn · ${escapeHtml(s.namaWali)}</div>
          </td>
          <td>
            <div>${escapeHtml(s.penguji)}</div>
            <div class="cell-sub">${formatDateID(s.tanggal)}</div>
          </td>
          <td class="num">${s.scores.bacaan}</td>
          <td class="num">${s.scores.hafalan}</td>
          <td class="num">${s.scores.tajwid}</td>
          <td class="num">${s.scores.adab}</td>
          <td class="num"><strong>${s.res.finalScore}</strong></td>
          <td><span class="grade-tag">${s.res.grade}</span></td>
          <td>${escapeHtml(s.res.recommendation)}</td>
          <td>
            <span class="${statusBadgeClass(s.status)}">${escapeHtml(s.status)}</span>
            ${s.catatanKepsek ? `<div class="cell-note">Kepsek: ${escapeHtml(s.catatanKepsek)}</div>` : ''}
          </td>
          <td class="no-print"><div class="row-actions">${buildActionButtons(s)}</div></td>
        </tr>
      `
      )
      .join('');

    mobileList.innerHTML = rows
      .map(
        (s) => `
        <article class="mobile-record-card">
          <div class="mobile-card-head">
            <div>
              <div class="cell-primary">${escapeHtml(s.nama)}</div>
              <div class="cell-sub">${escapeHtml(s.noPendaftaran)} · ${escapeHtml(s.usia)} thn · Wali: ${escapeHtml(s.namaWali)}</div>
            </div>
            <span class="grade-tag">${s.res.finalScore} (${s.res.grade})</span>
          </div>
          <div class="mobile-score-grid">
            <div><span>Bacaan</span><strong>${s.scores.bacaan}</strong></div>
            <div><span>Hafalan</span><strong>${s.scores.hafalan}</strong></div>
            <div><span>Tajwid</span><strong>${s.scores.tajwid}</strong></div>
            <div><span>Adab</span><strong>${s.scores.adab}</strong></div>
          </div>
          <div>
            <div class="cell-primary text-sm">${escapeHtml(s.res.recommendation)}</div>
            <div class="cell-sub">Penguji: ${escapeHtml(s.penguji)} · ${formatDateID(s.tanggal)}</div>
          </div>
          <div style="display:flex; flex-direction:column; gap:0.35rem;">
            <div><span class="${statusBadgeClass(s.status)}">${escapeHtml(s.status)}</span></div>
            ${s.catatanKepsek ? `<div class="cell-note">Catatan Kepsek: ${escapeHtml(s.catatanKepsek)}</div>` : ''}
          </div>
          <div class="row-actions">${buildActionButtons(s)}</div>
        </article>
      `
      )
      .join('');

    document.querySelectorAll('[data-edit-id]').forEach((btn) => {
      btn.addEventListener('click', () => startEditStudent(btn.getAttribute('data-edit-id')));
    });
    document.querySelectorAll('[data-delete-id]').forEach((btn) => {
      btn.addEventListener('click', () => openDeleteModal(btn.getAttribute('data-delete-id')));
    });
    document.querySelectorAll('[data-approve-id]').forEach((btn) => {
      btn.addEventListener('click', () => openApprovalModal(btn.getAttribute('data-approve-id')));
    });

    refreshIcons();
  }

  /* -------------------- Modals: Approval, Delete, Print -------------------- */
  function openApprovalModal(id) {
    if (state.session.role !== 'kepsek') return;
    const s = state.students.find((x) => x.id === id);
    if (!s) return;
    const res = calculateResult(s.scores);
    state.approvalTargetId = id;

    document.getElementById('approval-student-name').textContent = `${s.nama} (${s.noPendaftaran})`;
    document.getElementById('approval-score-summary').innerHTML = `
      <div><strong>Nilai Akhir:</strong> <span class="tabular-nums">${res.finalScore}</span> (Grade ${res.grade})</div>
      <div><strong>Rekomendasi Kelas:</strong> ${escapeHtml(res.recommendation)}</div>
      <div><strong>Rincian:</strong> Bacaan ${s.scores.bacaan} · Hafalan ${s.scores.hafalan} · Tajwid ${s.scores.tajwid} · Adab ${s.scores.adab}</div>
      ${s.catatanPenguji ? `<div><strong>Catatan Penguji:</strong> ${escapeHtml(s.catatanPenguji)}</div>` : ''}
    `;
    document.getElementById('approval-note').value = s.catatanKepsek || '';
    document.getElementById('approval-modal').classList.remove('hidden');
  }

  function applyApprovalDecision(newStatus) {
    if (state.session.role !== 'kepsek' || !state.approvalTargetId) return;
    const note = document.getElementById('approval-note').value.trim();
    const idx = state.students.findIndex((s) => s.id === state.approvalTargetId);
    if (idx === -1) return;

    state.students[idx] = {
      ...state.students[idx],
      status: newStatus,
      catatanKepsek: note,
      updatedAt: new Date().toISOString(),
    };
    writeStorage(STORAGE_KEYS.students, state.students);
    closeModal('approval-modal');
    showToast(
      newStatus === 'Disetujui'
        ? `Hasil ${state.students[idx].nama} resmi disetujui (ACC).`
        : `Permintaan revisi dikirim untuk ${state.students[idx].nama}.`,
      newStatus === 'Disetujui' ? 'success' : 'warning'
    );
    renderApp();
  }

  function openDeleteModal(id) {
    if (state.session.role !== 'admin') return;
    const s = state.students.find((x) => x.id === id);
    if (!s) return;
    state.deleteTargetId = id;
    document.getElementById('delete-modal-message').textContent = `Anda yakin ingin menghapus data penilaian milik ${s.nama} (${s.noPendaftaran})? Tindakan ini tidak dapat dibatalkan.`;
    document.getElementById('delete-modal').classList.remove('hidden');
  }

  function confirmDelete() {
    if (state.session.role !== 'admin' || !state.deleteTargetId) return;
    const target = state.students.find((s) => s.id === state.deleteTargetId);
    state.students = state.students.filter((s) => s.id !== state.deleteTargetId);
    writeStorage(STORAGE_KEYS.students, state.students);
    state.deleteTargetId = null;
    closeModal('delete-modal');
    showToast(`Data ${target ? target.nama : ''} berhasil dihapus.`, 'success');
    renderApp();
  }

  function openPrintModal() {
    const computed = state.students.map((s) => ({ ...s, res: calculateResult(s.scores) }));
    const isOfficial = state.session.role !== 'panitia';
    const today = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

    document.getElementById('print-modal-title').textContent = isOfficial
      ? 'Laporan Resmi Hasil Seleksi SPMB'
      : 'Laporan Sementara Panitia (Draft)';

    document.getElementById('print-content').innerHTML = `
      <div class="report-header">
        <h3>${isOfficial ? 'LAPORAN RESMI HASIL SELEKSI SPMB' : 'LAPORAN SEMENTARA PENILAIAN SPMB (DRAFT)'}</h3>
        <p><strong>TPQ Ulul Albab</strong> — Yayasan Adrikma Ulul Albab, Cileungsi - Bogor</p>
        <p>Dicetak tanggal ${today} · Oleh: ${escapeHtml(state.session.name)} (${escapeHtml(state.session.badge)})</p>
      </div>
      <table class="report-table">
        <thead>
          <tr>
            <th>No</th>
            <th>No. Daftar</th>
            <th>Nama Santri</th>
            <th class="num">Bacaan</th>
            <th class="num">Hafalan</th>
            <th class="num">Tajwid</th>
            <th class="num">Adab</th>
            <th class="num">Akhir</th>
            <th>Grade</th>
            <th>Rekomendasi Kelas</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          ${computed
            .map(
              (s, i) => `
            <tr>
              <td>${i + 1}</td>
              <td>${escapeHtml(s.noPendaftaran)}</td>
              <td>${escapeHtml(s.nama)}</td>
              <td class="num">${s.scores.bacaan}</td>
              <td class="num">${s.scores.hafalan}</td>
              <td class="num">${s.scores.tajwid}</td>
              <td class="num">${s.scores.adab}</td>
              <td class="num"><strong>${s.res.finalScore}</strong></td>
              <td>${s.res.grade}</td>
              <td>${escapeHtml(s.res.recommendation)}</td>
              <td>${escapeHtml(s.status)}</td>
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>
      <div class="report-signatures">
        <div>
          <p>Mengetahui,</p>
          <p><strong>Kepala Sekolah TPQ Ulul Albab</strong></p>
          <div class="sig-space"></div>
          <p>Ustadzah Hj. Siti Rahmawati</p>
        </div>
        <div>
          <p>Cileungsi, ${today}</p>
          <p><strong>Ketua Panitia SPMB</strong></p>
          <div class="sig-space"></div>
          <p>Ustadz Ahmad Fauzi</p>
        </div>
      </div>
    `;
    document.getElementById('print-modal').classList.remove('hidden');
    refreshIcons();
  }

  function closeModal(id) {
    document.getElementById(id).classList.add('hidden');
  }

  /* -------------------- Settings (Admin Only) -------------------- */
  function renderSettings() {
    const w = state.settings.weights;
    const t = state.settings.thresholds;
    document.getElementById('w-bacaan').value = w.bacaan;
    document.getElementById('w-hafalan').value = w.hafalan;
    document.getElementById('w-tajwid').value = w.tajwid;
    document.getElementById('w-adab').value = w.adab;
    document.getElementById('t-tahfidz').value = t.tahfidz;
    document.getElementById('t-lanjutan').value = t.lanjutan;
    document.getElementById('t-pemula').value = t.pemula;
    updateWeightTotalIndicator();

    const list = document.getElementById('examiner-list');
    list.innerHTML = state.examiners
      .map(
        (ex) => `
        <li class="examiner-item">
          <div>
            <strong>${escapeHtml(ex.name)}</strong>
            <div class="cell-sub">${escapeHtml(ex.unit || 'Penguji SPMB')}</div>
          </div>
          <button type="button" class="act-btn act-danger" data-del-examiner="${ex.id}" ${state.examiners.length <= 1 ? 'disabled' : ''}>
            <i data-lucide="trash-2"></i><span>Hapus</span>
          </button>
        </li>
      `
      )
      .join('');

    list.querySelectorAll('[data-del-examiner]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.examiners.length <= 1) return;
        const id = btn.getAttribute('data-del-examiner');
        state.examiners = state.examiners.filter((e) => e.id !== id);
        writeStorage(STORAGE_KEYS.examiners, state.examiners);
        renderSettings();
        showToast('Penguji berhasil dihapus.', 'success');
      });
    });

    refreshIcons();
  }

  function updateWeightTotalIndicator() {
    const sum =
      Number(document.getElementById('w-bacaan').value || 0) +
      Number(document.getElementById('w-hafalan').value || 0) +
      Number(document.getElementById('w-tajwid').value || 0) +
      Number(document.getElementById('w-adab').value || 0);
    const el = document.getElementById('weight-total-indicator');
    el.textContent = `Total: ${sum}%`;
    el.style.color = sum === 100 ? 'var(--success)' : 'var(--danger)';
  }

  function handleSaveSettings(e) {
    e.preventDefault();
    if (state.session.role !== 'admin') return;

    const weights = {
      bacaan: Number(document.getElementById('w-bacaan').value),
      hafalan: Number(document.getElementById('w-hafalan').value),
      tajwid: Number(document.getElementById('w-tajwid').value),
      adab: Number(document.getElementById('w-adab').value),
    };
    const sum = weights.bacaan + weights.hafalan + weights.tajwid + weights.adab;
    if (sum !== 100) {
      showToast(`Total bobot harus tepat 100% (saat ini ${sum}%).`, 'error');
      return;
    }

    const thresholds = {
      tahfidz: Number(document.getElementById('t-tahfidz').value),
      lanjutan: Number(document.getElementById('t-lanjutan').value),
      pemula: Number(document.getElementById('t-pemula').value),
    };
    if (!(thresholds.tahfidz > thresholds.lanjutan && thresholds.lanjutan > thresholds.pemula && thresholds.pemula > 0)) {
      showToast('Batas skor kelas harus berurutan: Tahfidz > Lanjutan > Pemula > 0.', 'error');
      return;
    }

    state.settings = { weights, thresholds };
    writeStorage(STORAGE_KEYS.settings, state.settings);
    showToast('Bobot penilaian dan batas kelas berhasil disimpan.', 'success');
  }

  /* -------------------- CSV Export -------------------- */
  function exportToCsv() {
    if (state.session.role !== 'admin' && state.session.role !== 'kepsek') {
      showToast('Fitur Export CSV hanya tersedia untuk Admin & Kepala Sekolah.', 'error');
      return;
    }

    const header = [
      'No Pendaftaran',
      'Nama Santri',
      'Usia',
      'Jenis Kelamin',
      'Nama Wali',
      'No WhatsApp',
      'Penguji',
      'Tanggal Tes',
      'Bacaan',
      'Hafalan',
      'Tajwid',
      'Adab',
      'Nilai Akhir',
      'Grade',
      'Rekomendasi Kelas',
      'Status Persetujuan',
      'Catatan Penguji',
      'Catatan Kepsek',
    ];

    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

    const lines = state.students.map((s) => {
      const res = calculateResult(s.scores);
      return [
        s.noPendaftaran,
        s.nama,
        s.usia,
        s.jenisKelamin,
        s.namaWali,
        s.noWa,
        s.penguji,
        s.tanggal,
        s.scores.bacaan,
        s.scores.hafalan,
        s.scores.tajwid,
        s.scores.adab,
        res.finalScore,
        res.grade,
        res.recommendation,
        s.status,
        s.catatanPenguji || '',
        s.catatanKepsek || '',
      ]
        .map(escapeCsv)
        .join(',');
    });

    const csv = '\uFEFF' + [header.map(escapeCsv).join(','), ...lines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Rekap_SPMB_TPQ_Ulul_Albab_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('File CSV berhasil diunduh.', 'success');
  }

  /* -------------------- Events -------------------- */
  function bindEvents() {
    document.getElementById('login-theme-toggle').addEventListener('click', toggleTheme);
    document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
    document.getElementById('logout-btn').addEventListener('click', logout);

    document.getElementById('login-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const u = document.getElementById('login-username').value;
      const p = document.getElementById('login-password').value;
      const err = document.getElementById('login-error');
      if (loginWithCredentials(u, p)) {
        err.classList.add('hidden');
      } else {
        err.textContent = 'Username atau password tidak sesuai. Silakan coba lagi atau gunakan akun demo.';
        err.classList.remove('hidden');
      }
    });

    document.querySelectorAll('[data-demo-user]').forEach((btn) => {
      btn.addEventListener('click', () => {
        loginWithCredentials(btn.getAttribute('data-demo-user'), btn.getAttribute('data-demo-pass'));
      });
    });

    document.getElementById('assessment-form').addEventListener('submit', handleAssessmentSubmit);
    document.getElementById('reset-form-btn').addEventListener('click', resetAssessmentForm);
    document.getElementById('cancel-edit-btn').addEventListener('click', () => {
      resetAssessmentForm();
      state.activeTab = 'rekap';
      renderApp();
    });

    ['search-input', 'filter-class', 'filter-status'].forEach((id) => {
      document.getElementById(id).addEventListener('input', renderRekap);
      document.getElementById(id).addEventListener('change', renderRekap);
    });

    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.getAttribute('data-close-modal')));
    });

    document.getElementById('btn-approve').addEventListener('click', () => applyApprovalDecision('Disetujui'));
    document.getElementById('btn-request-revision').addEventListener('click', () => applyApprovalDecision('Perlu Revisi'));
    document.getElementById('confirm-delete-btn').addEventListener('click', confirmDelete);
    document.getElementById('trigger-print-btn').addEventListener('click', () => window.print());

    ['w-bacaan', 'w-hafalan', 'w-tajwid', 'w-adab'].forEach((id) => {
      document.getElementById(id).addEventListener('input', updateWeightTotalIndicator);
    });

    document.getElementById('settings-form').addEventListener('submit', handleSaveSettings);
    document.getElementById('reset-weights-btn').addEventListener('click', () => {
      state.settings = clone(DEFAULT_SETTINGS);
      writeStorage(STORAGE_KEYS.settings, state.settings);
      renderSettings();
      showToast('Bobot dan batas kelas dikembalikan ke default.', 'success');
    });

    document.getElementById('examiner-form').addEventListener('submit', (e) => {
      e.preventDefault();
      if (state.session.role !== 'admin') return;
      const name = document.getElementById('new-examiner-name').value.trim();
      const unit = document.getElementById('new-examiner-unit').value.trim() || 'Penguji SPMB';
      if (!name) return;
      state.examiners.push({ id: 'ex-' + Date.now(), name, unit });
      writeStorage(STORAGE_KEYS.examiners, state.examiners);
      e.target.reset();
      renderSettings();
      showToast(`${name} ditambahkan ke daftar penguji.`, 'success');
    });

    document.getElementById('reset-demo-btn').addEventListener('click', () => {
      if (state.session.role !== 'admin') return;
      state.students = clone(DEFAULT_STUDENTS);
      state.settings = clone(DEFAULT_SETTINGS);
      state.examiners = clone(DEFAULT_EXAMINERS);
      writeStorage(STORAGE_KEYS.students, state.students);
      writeStorage(STORAGE_KEYS.settings, state.settings);
      writeStorage(STORAGE_KEYS.examiners, state.examiners);
      renderSettings();
      showToast('Data demo berhasil dikembalikan ke kondisi awal.', 'success');
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initData();
    bindEvents();
    renderApp();
  });
})();
