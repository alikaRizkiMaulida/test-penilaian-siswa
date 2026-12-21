export type UserRole = 'admin' | 'panitia' | 'kepsek';

export type TabId = 'dashboard' | 'input' | 'rekap' | 'settings';

export type ApprovalStatus = 'Disetujui' | 'Menunggu ACC Kepsek' | 'Perlu Revisi';

export type AspectKey = 'bacaan' | 'hafalan' | 'tajwid' | 'adab';

export type ClassKey = 'tahfidz' | 'lanjutan' | 'pemula' | 'dasar';

export interface DemoAccount {
  username: string;
  password: string;
  role: UserRole;
  name: string;
  badge: string;
  description: string;
}

export interface UserSession {
  username: string;
  role: UserRole;
  name: string;
  badge: string;
  loggedInAt: string;
}

export interface ScoreMap {
  bacaan: number;
  hafalan: number;
  tajwid: number;
  adab: number;
}

export interface ClassThresholds {
  tahfidz: number;
  lanjutan: number;
  pemula: number;
}

export interface GradingSettings {
  weights: ScoreMap;
  thresholds: ClassThresholds;
}

export interface Examiner {
  id: string;
  name: string;
  unit: string;
}

export interface StudentAssessment {
  id: string;
  noPendaftaran: string;
  nama: string;
  usia: number;
  jenisKelamin: 'Laki-laki' | 'Perempuan';
  namaWali: string;
  noWa: string;
  penguji: string;
  tanggal: string;
  scores: ScoreMap;
  catatanPenguji: string;
  status: ApprovalStatus;
  catatanKepsek: string;
  updatedAt: string;
}

export interface CalculationResult {
  finalScore: number;
  grade: 'A' | 'B' | 'C' | 'D';
  recommendation: string;
  classKey: ClassKey;
}

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'warning' | 'error';
}
