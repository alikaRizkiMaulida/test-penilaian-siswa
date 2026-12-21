import { useCallback, useEffect, useState } from 'react';
import { BookOpen, Download, LogOut, Moon, Plus, Printer, Sun } from 'lucide-react';
import { AssessmentFormTab } from './components/AssessmentFormTab';
import { DashboardTab } from './components/DashboardTab';
import { LoginView } from './components/LoginView';
import { ApprovalModal, DeleteModal, PrintModal } from './components/Modals';
import { RekapTab } from './components/RekapTab';
import { SettingsTab } from './components/SettingsTab';
import { RoleBadge } from './components/StatusBadge';
import {
  DEFAULT_EXAMINERS,
  DEFAULT_SETTINGS,
  DEFAULT_STUDENTS,
  DEMO_ACCOUNTS,
  ROLE_TABS,
  STORAGE_KEYS,
  exportStudentsToCsv,
  readStorage,
  writeStorage,
} from './lib/spmb';
import {
  ApprovalStatus,
  Examiner,
  GradingSettings,
  StudentAssessment,
  TabId,
  ToastItem,
  UserSession,
} from './types';

function getInitialTheme(): 'light' | 'dark' {
  try {
    return localStorage.getItem(STORAGE_KEYS.theme) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme);
  const [session, setSession] = useState<UserSession | null>(() =>
    readStorage<UserSession | null>(STORAGE_KEYS.session, null)
  );
  const [students, setStudents] = useState<StudentAssessment[]>(() =>
    readStorage<StudentAssessment[]>(STORAGE_KEYS.students, DEFAULT_STUDENTS)
  );
  const [settings, setSettings] = useState<GradingSettings>(() =>
    readStorage<GradingSettings>(STORAGE_KEYS.settings, DEFAULT_SETTINGS)
  );
  const [examiners, setExaminers] = useState<Examiner[]>(() =>
    readStorage<Examiner[]>(STORAGE_KEYS.examiners, DEFAULT_EXAMINERS)
  );
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [editingStudent, setEditingStudent] = useState<StudentAssessment | null>(null);
  const [reviewStudent, setReviewStudent] = useState<StudentAssessment | null>(null);
  const [deleteStudent, setDeleteStudent] = useState<StudentAssessment | null>(null);
  const [printOpen, setPrintOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback((message: string, type: ToastItem['type'] = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  // Sync theme to document root & localStorage
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Persist core records
  useEffect(() => {
    writeStorage(STORAGE_KEYS.students, students);
  }, [students]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.settings, settings);
  }, [settings]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.examiners, examiners);
  }, [examiners]);

  // Keep active tab within role permissions
  useEffect(() => {
    if (!session) return;
    const allowed = ROLE_TABS[session.role].map((t) => t.id);
    if (!allowed.includes(activeTab)) {
      setActiveTab(allowed[0]);
    }
  }, [session, activeTab]);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  const handleLogin = (username: string, password: string): boolean => {
    const match = DEMO_ACCOUNTS.find(
      (a) => a.username === username.trim().toLowerCase() && a.password === password
    );
    if (!match) return false;
    const nextSession: UserSession = {
      username: match.username,
      role: match.role,
      name: match.name,
      badge: match.badge,
      loggedInAt: new Date().toISOString(),
    };
    setSession(nextSession);
    writeStorage(STORAGE_KEYS.session, nextSession);
    setActiveTab(ROLE_TABS[match.role][0].id);
    setEditingStudent(null);
    pushToast(`Selamat datang, ${match.name}.`, 'success');
    return true;
  };

  const handleLogout = () => {
    setSession(null);
    setEditingStudent(null);
    try {
      localStorage.removeItem(STORAGE_KEYS.session);
    } catch {
      // ignore
    }
    pushToast('Anda telah keluar dari sistem.', 'warning');
  };

  const handleSaveAssessment = (
    data: Omit<StudentAssessment, 'id' | 'noPendaftaran' | 'status' | 'catatanKepsek' | 'updatedAt'>,
    editingId: string | null
  ) => {
    if (!session || (session.role !== 'admin' && session.role !== 'panitia')) {
      pushToast('Akses ditolak.', 'error');
      return;
    }

    if (editingId) {
      setStudents((prev) =>
        prev.map((s) =>
          s.id === editingId
            ? {
                ...s,
                ...data,
                status: session.role === 'panitia' ? 'Menunggu ACC Kepsek' : s.status,
                updatedAt: new Date().toISOString(),
              }
            : s
        )
      );
      pushToast(`Data penilaian ${data.nama} berhasil diperbarui.`, 'success');
    } else {
      const nextNum = students.length + 1;
      const newRecord: StudentAssessment = {
        id: `st-${Date.now()}`,
        noPendaftaran: `SPMB-2026-${String(nextNum).padStart(3, '0')}`,
        ...data,
        status: 'Menunggu ACC Kepsek',
        catatanKepsek: '',
        updatedAt: new Date().toISOString(),
      };
      setStudents((prev) => [newRecord, ...prev]);
      pushToast(`Nilai ${data.nama} disimpan dan menunggu ACC Kepala Sekolah.`, 'success');
    }
    setEditingStudent(null);
    setActiveTab('rekap');
  };

  const handleEditRequest = (student: StudentAssessment) => {
    if (!session) return;
    if (session.role === 'kepsek') {
      pushToast('Kepala Sekolah hanya memiliki akses baca pada angka nilai.', 'error');
      return;
    }
    if (session.role === 'panitia' && student.status === 'Disetujui') {
      pushToast('Data yang telah disetujui Kepsek tidak dapat diubah Panitia.', 'warning');
      return;
    }
    setEditingStudent(student);
    setActiveTab('input');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteConfirm = (id: string) => {
    if (!session || session.role !== 'admin') return;
    const target = students.find((s) => s.id === id);
    setStudents((prev) => prev.filter((s) => s.id !== id));
    setDeleteStudent(null);
    pushToast(`Data ${target ? target.nama : ''} berhasil dihapus.`, 'success');
  };

  const handleApprovalDecision = (id: string, status: ApprovalStatus, note: string) => {
    if (!session || session.role !== 'kepsek') return;
    const target = students.find((s) => s.id === id);
    setStudents((prev) =>
      prev.map((s) =>
        s.id === id
          ? {
              ...s,
              status,
              catatanKepsek: note,
              updatedAt: new Date().toISOString(),
            }
          : s
      )
    );
    setReviewStudent(null);
    pushToast(
      status === 'Disetujui'
        ? `Hasil ${target?.nama || ''} resmi disetujui (ACC).`
        : `Permintaan revisi dikirim untuk ${target?.nama || ''}.`,
      status === 'Disetujui' ? 'success' : 'warning'
    );
  };

  const handleExportCsv = () => {
    if (!session || (session.role !== 'admin' && session.role !== 'kepsek')) {
      pushToast('Export CSV hanya tersedia untuk Admin & Kepala Sekolah.', 'error');
      return;
    }
    exportStudentsToCsv(students, settings);
    pushToast('File CSV rekap nilai berhasil diunduh.', 'success');
  };

  const handleSaveSettings = (next: GradingSettings) => {
    if (!session || session.role !== 'admin') return;
    setSettings(next);
    pushToast('Bobot penilaian dan batas penempatan kelas berhasil disimpan.', 'success');
  };

  const handleAddExaminer = (name: string, unit: string) => {
    if (!session || session.role !== 'admin') return;
    setExaminers((prev) => [...prev, { id: `ex-${Date.now()}`, name, unit }]);
    pushToast(`${name} ditambahkan ke daftar penguji.`, 'success');
  };

  const handleDeleteExaminer = (id: string) => {
    if (!session || session.role !== 'admin' || examiners.length <= 1) return;
    setExaminers((prev) => prev.filter((e) => e.id !== id));
    pushToast('Penguji berhasil dihapus dari daftar.', 'success');
  };

  const handleResetDemo = () => {
    if (!session || session.role !== 'admin') return;
    setStudents(DEFAULT_STUDENTS);
    setSettings(DEFAULT_SETTINGS);
    setExaminers(DEFAULT_EXAMINERS);
    pushToast('Data demo berhasil dikembalikan ke kondisi awal.', 'success');
  };

  if (!session) {
    return (
      <>
        <LoginView theme={theme} onToggleTheme={toggleTheme} onLogin={handleLogin} />
        <ToastStack toasts={toasts} />
      </>
    );
  }

  const tabs = ROLE_TABS[session.role];
  const pageTitles: Record<TabId, string> = {
    dashboard:
      session.role === 'kepsek'
        ? 'Dashboard Eksekutif Kepala Sekolah'
        : 'Ringkasan Penilaian SPMB',
    input: 'Input Penilaian Santri Baru',
    rekap:
      session.role === 'kepsek'
        ? 'Daftar Persetujuan & Rekap Nilai'
        : 'Tabel Rekap Nilai Santri',
    settings: 'Pengaturan Sistem & Penguji',
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0F172A] text-[#1E293B] dark:text-[#F1F5F9] transition-colors">
      {/* Top Navbar (Clean 3-Zone Contract) */}
      <header className="sticky top-0 z-30 bg-white dark:bg-[#1E293B] border-b border-slate-200 dark:border-slate-700/80 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Brand Zone */}
          <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <div className="h-8 w-8 rounded-lg bg-[#2F5D7C] text-white grid place-items-center shrink-0">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
            </div>
            <span className="text-base font-bold tracking-tight text-[#1E293B] dark:text-[#F1F5F9]">
              TPQ Ulul Albab
            </span>
          </div>

          {/* Primary Nav Links (Desktop) */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Menu Utama">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#2F5D7C]/10 dark:bg-[#5D93B8]/20 text-[#2F5D7C] dark:text-[#A6CEE8]'
                      : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#1E293B] dark:hover:text-[#F1F5F9] hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:block">
              <RoleBadge role={session.role} label={session.badge} />
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Ganti tema terang atau gelap"
              title={theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
              className="h-9 w-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 grid place-items-center hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer shrink-0"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-semibold text-[#1E293B] dark:text-[#F1F5F9] hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-7 pb-16 no-print">
        {/* Mobile Role + Tab Strip */}
        <div className="md:hidden mb-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <RoleBadge role={session.role} label={session.badge} />
            <span className="text-xs text-[#64748B] dark:text-[#94A3B8] truncate">
              {session.name}
            </span>
          </div>
          <nav className="flex gap-1.5 overflow-x-auto pb-1" aria-label="Menu Mobile">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`h-10 px-3.5 rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'border-[#2F5D7C] dark:border-[#5D93B8] bg-[#2F5D7C]/10 dark:bg-[#5D93B8]/20 text-[#2F5D7C] dark:text-[#A6CEE8]'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B] text-[#64748B] dark:text-[#94A3B8]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Page Heading */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
              Yayasan Adrikma Ulul Albab · Cileungsi - Bogor
            </p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#1E293B] dark:text-[#F1F5F9]">
              {pageTitles[activeTab]}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPrintOpen(true)}
              className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#1E293B] text-xs font-semibold text-[#1E293B] dark:text-[#F1F5F9] hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>{session.role === 'panitia' ? 'Cetak Sementara' : 'Cetak Laporan Resmi'}</span>
            </button>

            {(session.role === 'admin' || session.role === 'kepsek') && (
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-lg bg-[#2F5D7C] hover:bg-[#1E3A52] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Export CSV</span>
              </button>
            )}

            {(session.role === 'admin' || session.role === 'panitia') && activeTab !== 'input' && (
              <button
                type="button"
                onClick={() => {
                  setEditingStudent(null);
                  setActiveTab('input');
                }}
                className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-lg bg-[#E89B5B] hover:bg-[#d88948] text-slate-950 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Nilai Baru</span>
              </button>
            )}
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'dashboard' && (
          <DashboardTab
            students={students}
            settings={settings}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'input' &&
          (session.role === 'admin' || session.role === 'panitia') && (
            <AssessmentFormTab
              examiners={examiners}
              settings={settings}
              defaultExaminerName={session.name}
              editingStudent={editingStudent}
              onSave={handleSaveAssessment}
              onCancelEdit={() => {
                setEditingStudent(null);
                setActiveTab('rekap');
              }}
            />
          )}

        {activeTab === 'rekap' && (
          <RekapTab
            role={session.role}
            students={students}
            settings={settings}
            onEdit={handleEditRequest}
            onDelete={setDeleteStudent}
            onReview={setReviewStudent}
          />
        )}

        {activeTab === 'settings' && session.role === 'admin' && (
          <SettingsTab
            settings={settings}
            examiners={examiners}
            onSaveSettings={handleSaveSettings}
            onAddExaminer={handleAddExaminer}
            onDeleteExaminer={handleDeleteExaminer}
            onResetDemoData={handleResetDemo}
          />
        )}
      </main>

      {/* Modals */}
      <ApprovalModal
        student={reviewStudent}
        settings={settings}
        onClose={() => setReviewStudent(null)}
        onDecide={handleApprovalDecision}
      />
      <DeleteModal
        student={deleteStudent}
        onClose={() => setDeleteStudent(null)}
        onConfirm={handleDeleteConfirm}
      />
      <PrintModal
        open={printOpen}
        session={session}
        students={students}
        settings={settings}
        onClose={() => setPrintOpen(false)}
      />

      <ToastStack toasts={toasts} />
    </div>
  );
}

function ToastStack({ toasts }: { toasts: ToastItem[] }) {
  if (!toasts.length) return null;
  return (
    <div
      className="fixed bottom-4 right-4 z-60 flex flex-col gap-2 max-w-sm no-print"
      aria-live="polite"
      aria-atomic="true"
    >
      {toasts.map((t) => {
        const tone =
          t.type === 'error'
            ? 'border-red-200 dark:border-red-800/70 bg-red-50 dark:bg-red-950/90 text-red-800 dark:text-red-200'
            : t.type === 'warning'
              ? 'border-amber-200 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/90 text-amber-900 dark:text-amber-200'
              : 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50 dark:bg-emerald-950/90 text-emerald-800 dark:text-emerald-200';
        return (
          <div
            key={t.id}
            role="status"
            className={`rounded-xl border px-4 py-3 text-xs sm:text-sm font-medium shadow-lg ${tone}`}
          >
            {t.message}
          </div>
        );
      })}
    </div>
  );
}
