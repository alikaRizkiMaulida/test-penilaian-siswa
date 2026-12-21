import {
  AspectKey,
  CalculationResult,
  DemoAccount,
  Examiner,
  GradingSettings,
  ScoreMap,
  StudentAssessment,
  TabId,
  UserRole,
} from '../types';

export const STORAGE_KEYS = {
  theme: 'spmb_tpq_theme',
  session: 'spmb_tpq_session',
  students: 'spmb_tpq_students',
  settings: 'spmb_tpq_settings',
  examiners: 'spmb_tpq_examiners',
} as const;

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    username: 'admin',
    password: 'admin123',
    role: 'admin',
    name: 'Admin SPMB',
    badge: 'Admin Sistem',
    description: 'Kontrol penuh, bobot nilai & kelola penguji',
  },
  {
    username: 'panitia',
    password: 'panitia123',
    role: 'panitia',
    name: 'Ustadz Ahmad Fauzi',
    badge: 'Panitia / Penguji',
    description: 'Input & perbarui nilai lapangan',
  },
  {
    username: 'kepsek',
    password: 'kepsek123',
    role: 'kepsek',
    name: 'Ustadzah Hj. Siti Rahmawati',
    badge: 'Kepala Sekolah',
    description: 'Monitoring eksekutif, ACC & cetak resmi',
  },
];

export const DEFAULT_SETTINGS: GradingSettings = {
  weights: { bacaan: 40, hafalan: 25, tajwid: 15, adab: 20 },
  thresholds: { tahfidz: 85, lanjutan: 70, pemula: 55 },
};

export const DEFAULT_EXAMINERS: Examiner[] = [
  { id: 'ex-1', name: 'Ustadz Ahmad Fauzi', unit: 'Bacaan & Tajwid' },
  { id: 'ex-2', name: 'Ustadzah Nur Aisyah', unit: 'Tahfidz & Doa' },
  { id: 'ex-3', name: 'Ustadz Muhammad Rizki', unit: 'Pra-Iqro & Adab' },
];

export const DEFAULT_STUDENTS: StudentAssessment[] = [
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
    catatanPenguji:
      'Bacaan Al-Qur’an sangat lancar, hafal 10 surat pendek juz 30 dengan makhraj yang jelas.',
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
    catatanPenguji:
      'Lancar Iqro’ jilid 4, sikap tenang saat menyimak dan sopan kepada penguji.',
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
    catatanKepsek:
      'Mohon verifikasi ulang aspek hafalan doa harian karena catatan kurang lengkap.',
    updatedAt: '2026-12-19T14:20:00Z',
  },
];

export const ASPECT_META: { key: AspectKey; label: string; shortLabel: string; hint: string }[] = [
  {
    key: 'bacaan',
    label: "Bacaan Al-Qur'an / Iqro'",
    shortLabel: 'Bacaan',
    hint: 'Kelancaran, ketepatan huruf, dan harakat',
  },
  {
    key: 'hafalan',
    label: 'Hafalan Surat Pendek & Doa',
    shortLabel: 'Hafalan',
    hint: 'Penguasaan juz 30 dasar dan doa harian',
  },
  {
    key: 'tajwid',
    label: 'Tajwid Dasar',
    shortLabel: 'Tajwid',
    hint: 'Makhraj huruf, mad, dan dengung sederhana',
  },
  {
    key: 'adab',
    label: 'Adab, Sikap & Fokus',
    shortLabel: 'Adab',
    hint: 'Kesopanan, kesiapan duduk, dan daya simak',
  },
];

export const CLASS_OPTIONS = [
  { key: 'tahfidz' as const, label: "Kelas Al-Qur'an / Tahfidz", barClass: 'bg-[#2F5D7C] dark:bg-[#5D93B8]' },
  { key: 'lanjutan' as const, label: "Kelas Iqro' Lanjutan (Jilid 4–6)", barClass: 'bg-[#3E7B9E] dark:bg-[#70A6CA]' },
  { key: 'pemula' as const, label: "Kelas Iqro' Pemula (Jilid 2–3)", barClass: 'bg-[#E89B5B]' },
  { key: 'dasar' as const, label: "Kelas Dasar / Pra-Iqro' (Jilid 1)", barClass: 'bg-slate-400 dark:bg-slate-500' },
];

export const ROLE_TABS: Record<UserRole, { id: TabId; label: string }[]> = {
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
    { id: 'dashboard', label: 'Ringkasan Eksekutif' },
    { id: 'rekap', label: 'Persetujuan Nilai' },
  ],
};

export function clampScore(val: number | string): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(100, Math.round(n)));
}

export function calculateResult(
  scores: ScoreMap,
  settings: GradingSettings
): CalculationResult {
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

  if (finalScore >= t.tahfidz) {
    return {
      finalScore,
      grade: 'A',
      recommendation: "Kelas Al-Qur'an / Tahfidz",
      classKey: 'tahfidz',
    };
  }
  if (finalScore >= t.lanjutan) {
    return {
      finalScore,
      grade: 'B',
      recommendation: "Kelas Iqro' Lanjutan (Jilid 4–6)",
      classKey: 'lanjutan',
    };
  }
  if (finalScore >= t.pemula) {
    return {
      finalScore,
      grade: 'C',
      recommendation: "Kelas Iqro' Pemula (Jilid 2–3)",
      classKey: 'pemula',
    };
  }
  return {
    finalScore,
    grade: 'D',
    recommendation: "Kelas Dasar / Pra-Iqro' (Jilid 1)",
    classKey: 'dasar',
  };
}

export function normalizeWaNumber(phone: string): string {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.startsWith('0')) return '62' + digits.slice(1);
  if (digits.startsWith('62')) return digits;
  return digits ? '62' + digits : '';
}

export function buildWhatsAppLink(
  student: StudentAssessment,
  settings: GradingSettings
): string {
  const wa = normalizeWaNumber(student.noWa);
  const res = calculateResult(student.scores, settings);
  const statusText =
    student.status === 'Disetujui'
      ? 'RESMI / TELAH DISETUJUI KEPALA SEKOLAH'
      : `SEMENTARA (${student.status})`;

  const lines = [
    "Assalamu'alaikum Warahmatullahi Wabarakatuh,",
    `Yth. Bapak/Ibu *${student.namaWali}*`,
    '',
    'Berikut kami sampaikan hasil tes masuk (SPMB) TPQ Ulul Albab:',
    `• No. Pendaftaran: ${student.noPendaftaran}`,
    `• Nama Calon Santri: *${student.nama}*`,
    `• Status Hasil: *${statusText}*`,
    `• Nilai Akhir: *${res.finalScore.toFixed(1)}* (Grade ${res.grade})`,
    `• Rekomendasi Kelas: *${res.recommendation}*`,
    student.catatanKepsek ? `• Catatan Kepala Sekolah: ${student.catatanKepsek}` : null,
    '',
    'Atas perhatian Bapak/Ibu, kami ucapkan terima kasih.',
    "Wassalamu'alaikum Warahmatullahi Wabarakatuh.",
    '_TPQ Ulul Albab — Yayasan Adrikma Ulul Albab, Cileungsi_',
  ].filter((l): l is string => l !== null);

  return `https://wa.me/${wa}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function formatDateID(isoDate: string): string {
  if (!isoDate) return '-';
  const d = new Date(isoDate + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function exportStudentsToCsv(
  students: StudentAssessment[],
  settings: GradingSettings
): void {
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

  const escapeCsv = (val: string | number) =>
    `"${String(val ?? '').replace(/"/g, '""')}"`;

  const rows = students.map((s) => {
    const res = calculateResult(s.scores, settings);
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
      res.finalScore.toFixed(1),
      res.grade,
      res.recommendation,
      s.status,
      s.catatanPenguji || '',
      s.catatanKepsek || '',
    ]
      .map(escapeCsv)
      .join(',');
  });

  const csv = '\uFEFF' + [header.map(escapeCsv).join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Rekap_SPMB_TPQ_Ulul_Albab_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}
