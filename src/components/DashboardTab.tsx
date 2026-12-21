import { ArrowRight } from 'lucide-react';
import { CLASS_OPTIONS, calculateResult } from '../lib/spmb';
import { GradingSettings, StudentAssessment, TabId } from '../types';
import { StatusBadge } from './StatusBadge';

interface DashboardTabProps {
  students: StudentAssessment[];
  settings: GradingSettings;
  onNavigateTab: (tab: TabId) => void;
}

export function DashboardTab({ students, settings, onNavigateTab }: DashboardTabProps) {
  const computed = students.map((s) => ({
    ...s,
    res: calculateResult(s.scores, settings),
  }));

  const total = computed.length;
  const average = total
    ? (computed.reduce((sum, item) => sum + item.res.finalScore, 0) / total).toFixed(1)
    : '0.0';
  const approvedCount = computed.filter((s) => s.status === 'Disetujui').length;
  const pendingCount = computed.filter((s) => s.status === 'Menunggu ACC Kepsek').length;
  const revisionCount = computed.filter((s) => s.status === 'Perlu Revisi').length;
  const approvedPct = total ? Math.round((approvedCount / total) * 100) : 0;

  const recent = [...computed]
    .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#1E293B] p-4 sm:p-5">
          <p className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
            Total Peserta Dinilai
          </p>
          <p className="mt-2 font-mono-num text-2xl sm:text-3xl font-bold text-[#1E293B] dark:text-[#F1F5F9]">
            {total}
          </p>
          <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
            Gelombang 2026/2027
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#1E293B] p-4 sm:p-5">
          <p className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
            Rata-rata Skor Akhir
          </p>
          <p className="mt-2 font-mono-num text-2xl sm:text-3xl font-bold text-[#2F5D7C] dark:text-[#8BBAD9]">
            {average}
          </p>
          <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8]">
            Skala terbobot 0–100
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#1E293B] p-4 sm:p-5">
          <p className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
            Telah Disetujui (ACC)
          </p>
          <p className="mt-2 font-mono-num text-2xl sm:text-3xl font-bold text-emerald-700 dark:text-emerald-400">
            {approvedCount}
          </p>
          <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8] tabular-nums">
            {approvedPct}% dari total peserta
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#1E293B] p-4 sm:p-5">
          <p className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
            Menunggu / Revisi
          </p>
          <p className="mt-2 font-mono-num text-2xl sm:text-3xl font-bold text-[#B45309] dark:text-[#F5C79B]">
            {pendingCount + revisionCount}
          </p>
          <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8] tabular-nums">
            {pendingCount} menunggu · {revisionCount} revisi
          </p>
        </div>
      </div>

      {/* Distribution & Status Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#1E293B] p-5 sm:p-6">
          <h2 className="text-base font-bold text-[#1E293B] dark:text-[#F1F5F9]">
            Distribusi Rekomendasi Kelas
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
            Berdasarkan bobot aktif: Bacaan {settings.weights.bacaan}% · Hafalan{' '}
            {settings.weights.hafalan}% · Tajwid {settings.weights.tajwid}% · Adab{' '}
            {settings.weights.adab}%
          </p>

          <div className="mt-6 space-y-4">
            {CLASS_OPTIONS.map((cls) => {
              const count = computed.filter((s) => s.res.classKey === cls.key).length;
              const pct = total ? Math.round((count / total) * 100) : 0;
              return (
                <div key={cls.key}>
                  <div className="flex items-baseline justify-between gap-3 text-sm mb-1.5">
                    <span className="font-medium text-[#1E293B] dark:text-[#F1F5F9]">
                      {cls.label}
                    </span>
                    <span className="font-mono-num text-xs text-[#64748B] dark:text-[#94A3B8] whitespace-nowrap">
                      <strong className="text-[#1E293B] dark:text-[#F1F5F9]">{count}</strong>{' '}
                      santri ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${cls.barClass}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#1E293B] p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-[#1E293B] dark:text-[#F1F5F9]">
              Ringkasan Alur Persetujuan
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
              Status verifikasi hasil tes oleh Kepala Sekolah.
            </p>

            <div className="mt-5 divide-y divide-slate-200 dark:divide-slate-700/80">
              <div className="flex items-center justify-between py-3.5">
                <StatusBadge status="Disetujui" />
                <span className="font-mono-num text-sm font-semibold text-[#1E293B] dark:text-[#F1F5F9]">
                  {approvedCount} peserta
                </span>
              </div>
              <div className="flex items-center justify-between py-3.5">
                <StatusBadge status="Menunggu ACC Kepsek" />
                <span className="font-mono-num text-sm font-semibold text-[#1E293B] dark:text-[#F1F5F9]">
                  {pendingCount} peserta
                </span>
              </div>
              <div className="flex items-center justify-between py-3.5">
                <StatusBadge status="Perlu Revisi" />
                <span className="font-mono-num text-sm font-semibold text-[#1E293B] dark:text-[#F1F5F9]">
                  {revisionCount} peserta
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('rekap')}
            className="mt-5 inline-flex items-center justify-center gap-2 w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-sm font-semibold text-[#2F5D7C] dark:text-[#8BBAD9] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <span>Buka Tabel Rekap Nilai</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Recent Assessments */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#1E293B] overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-700/80 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-[#1E293B] dark:text-[#F1F5F9]">
              Peserta Terbaru
            </h2>
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
              Menampilkan hingga 5 catatan penilaian terakhir.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('rekap')}
            className="text-xs font-semibold text-[#2F5D7C] dark:text-[#8BBAD9] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            Lihat Semua
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/60 text-xs font-semibold text-[#64748B] dark:text-[#94A3B8] border-b border-slate-200 dark:border-slate-700/80">
                <th className="px-5 py-3">Calon Santri</th>
                <th className="px-4 py-3 hidden sm:table-cell">Penguji</th>
                <th className="px-4 py-3 text-right">Skor</th>
                <th className="px-4 py-3">Grade</th>
                <th className="px-4 py-3 hidden md:table-cell">Rekomendasi Kelas</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700/70">
              {recent.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-8 text-center text-sm text-[#64748B] dark:text-[#94A3B8]"
                  >
                    Belum ada data penilaian santri.
                  </td>
                </tr>
              ) : (
                recent.map((s) => (
                  <tr
                    key={s.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="px-5 py-3">
                      <div className="font-semibold text-[#1E293B] dark:text-[#F1F5F9]">
                        {s.nama}
                      </div>
                      <div className="text-xs text-[#64748B] dark:text-[#94A3B8] font-mono-num">
                        {s.noPendaftaran}
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell text-[#475569] dark:text-slate-300">
                      {s.penguji}
                    </td>
                    <td className="px-4 py-3 text-right font-mono-num font-bold text-[#1E293B] dark:text-[#F1F5F9]">
                      {s.res.finalScore.toFixed(1)}
                    </td>
                    <td className="px-4 py-3 font-mono-num font-bold text-[#2F5D7C] dark:text-[#8BBAD9]">
                      {s.res.grade}
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell text-[#475569] dark:text-slate-300">
                      {s.res.recommendation}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={s.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
