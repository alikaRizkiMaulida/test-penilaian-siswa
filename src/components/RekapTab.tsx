import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Inbox,
  MessageCircle,
  Pencil,
  Search,
  Trash2,
} from 'lucide-react';
import {
  CLASS_OPTIONS,
  buildWhatsAppLink,
  calculateResult,
  formatDateID,
} from '../lib/spmb';
import { GradingSettings, StudentAssessment, UserRole } from '../types';
import { StatusBadge } from './StatusBadge';

interface RekapTabProps {
  role: UserRole;
  students: StudentAssessment[];
  settings: GradingSettings;
  onEdit: (student: StudentAssessment) => void;
  onDelete: (student: StudentAssessment) => void;
  onReview: (student: StudentAssessment) => void;
}

export function RekapTab({
  role,
  students,
  settings,
  onEdit,
  onDelete,
  onReview,
}: RekapTabProps) {
  const [query, setQuery] = useState('');
  const [classFilter, setClassFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students
      .map((s) => ({ ...s, res: calculateResult(s.scores, settings) }))
      .filter((s) => {
        if (classFilter !== 'all' && s.res.recommendation !== classFilter) return false;
        if (statusFilter !== 'all' && s.status !== statusFilter) return false;
        if (q) {
          const hay = `${s.nama} ${s.namaWali} ${s.noPendaftaran} ${s.penguji}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
  }, [students, settings, query, classFilter, statusFilter]);

  const renderActions = (s: StudentAssessment) => {
    const canEdit = role === 'admin' || (role === 'panitia' && s.status !== 'Disetujui');
    const waHref = buildWhatsAppLink(s, settings);

    return (
      <div className="flex flex-wrap items-center gap-1.5">
        {role === 'kepsek' && (
          <button
            type="button"
            onClick={() => onReview(s)}
            className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 text-xs font-semibold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 whitespace-nowrap cursor-pointer"
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Tinjau / ACC</span>
          </button>
        )}

        {canEdit && (
          <button
            type="button"
            onClick={() => onEdit(s)}
            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#2F5D7C] hover:text-[#2F5D7C] dark:hover:border-[#5D93B8] dark:hover:text-[#8BBAD9] whitespace-nowrap cursor-pointer"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Edit</span>
          </button>
        )}

        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          title={
            s.status === 'Disetujui'
              ? 'Kirim hasil resmi via WhatsApp'
              : 'Kirim pemberitahuan sementara via WhatsApp'
          }
          className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md border border-emerald-200 dark:border-emerald-800/80 bg-emerald-50/70 dark:bg-emerald-950/30 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 whitespace-nowrap"
        >
          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>WA</span>
        </a>

        {role === 'admin' && (
          <button
            type="button"
            onClick={() => onDelete(s)}
            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md border border-red-200 dark:border-red-800/70 bg-red-50 dark:bg-red-950/40 text-xs font-semibold text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/50 whitespace-nowrap cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Hapus</span>
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#1E293B] overflow-hidden">
      {/* Search & Filters */}
      <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-700/80 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama santri, wali, no. daftar, atau penguji..."
            aria-label="Cari peserta"
            className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900/70 pl-9 pr-3 text-sm text-[#1E293B] dark:text-[#F1F5F9] focus:border-[#2F5D7C] dark:focus:border-[#5D93B8] focus:outline-none"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            aria-label="Filter Rekomendasi Kelas"
            className="h-10 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900/70 px-3 text-sm text-[#1E293B] dark:text-[#F1F5F9] focus:border-[#2F5D7C] focus:outline-none"
          >
            <option value="all">Semua Kelas</option>
            {CLASS_OPTIONS.map((cls) => (
              <option key={cls.key} value={cls.label}>
                {cls.label}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter Status Persetujuan"
            className="h-10 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900/70 px-3 text-sm text-[#1E293B] dark:text-[#F1F5F9] focus:border-[#2F5D7C] focus:outline-none"
          >
            <option value="all">Semua Status</option>
            <option value="Disetujui">Disetujui</option>
            <option value="Menunggu ACC Kepsek">Menunggu ACC Kepsek</option>
            <option value="Perlu Revisi">Perlu Revisi</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-14 px-4 text-center flex flex-col items-center gap-2 text-[#64748B] dark:text-[#94A3B8]">
          <Inbox className="h-8 w-8" aria-hidden="true" />
          <h3 className="text-sm font-semibold text-[#1E293B] dark:text-[#F1F5F9]">
            Tidak ada data penilaian yang sesuai
          </h3>
          <p className="text-xs">Ubah kata kunci pencarian atau filter status/kelas.</p>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 text-xs font-semibold text-[#64748B] dark:text-[#94A3B8] border-b border-slate-200 dark:border-slate-700/80">
                  <th className="px-4 py-3">Calon Santri</th>
                  <th className="px-3 py-3">Penguji &amp; Tanggal</th>
                  <th className="px-2.5 py-3 text-right">Bacaan</th>
                  <th className="px-2.5 py-3 text-right">Hafalan</th>
                  <th className="px-2.5 py-3 text-right">Tajwid</th>
                  <th className="px-2.5 py-3 text-right">Adab</th>
                  <th className="px-3 py-3 text-right">Akhir</th>
                  <th className="px-2.5 py-3">Grade</th>
                  <th className="px-3 py-3">Rekomendasi Kelas</th>
                  <th className="px-3 py-3">Status &amp; Catatan</th>
                  <th className="px-4 py-3 no-print">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700/70">
                {filtered.map((s) => (
                  <tr
                    key={s.id}
                    className="align-top hover:bg-slate-50/75 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[#1E293B] dark:text-[#F1F5F9]">
                        {s.nama}
                      </div>
                      <div className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-0.5">
                        <span className="font-mono-num">{s.noPendaftaran}</span> · {s.usia} thn ·{' '}
                        {s.namaWali}
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <div className="text-xs font-medium text-[#1E293B] dark:text-slate-200">
                        {s.penguji}
                      </div>
                      <div className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-0.5">
                        {formatDateID(s.tanggal)}
                      </div>
                    </td>
                    <td className="px-2.5 py-3 text-right font-mono-num text-xs">
                      {s.scores.bacaan}
                    </td>
                    <td className="px-2.5 py-3 text-right font-mono-num text-xs">
                      {s.scores.hafalan}
                    </td>
                    <td className="px-2.5 py-3 text-right font-mono-num text-xs">
                      {s.scores.tajwid}
                    </td>
                    <td className="px-2.5 py-3 text-right font-mono-num text-xs">
                      {s.scores.adab}
                    </td>
                    <td className="px-3 py-3 text-right font-mono-num font-bold text-[#1E293B] dark:text-[#F1F5F9]">
                      {s.res.finalScore.toFixed(1)}
                    </td>
                    <td className="px-2.5 py-3 font-mono-num font-bold text-[#2F5D7C] dark:text-[#8BBAD9]">
                      {s.res.grade}
                    </td>
                    <td className="px-3 py-3 text-xs text-[#334155] dark:text-slate-300 max-w-[175px]">
                      {s.res.recommendation}
                    </td>
                    <td className="px-3 py-3 max-w-[210px]">
                      <StatusBadge status={s.status} />
                      {s.catatanKepsek && (
                        <p className="mt-1.5 text-[11px] leading-snug text-[#64748B] dark:text-[#94A3B8]">
                          Kepsek: {s.catatanKepsek}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 no-print">{renderActions(s)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="lg:hidden divide-y divide-slate-200 dark:divide-slate-700/80">
            {filtered.map((s) => (
              <article key={s.id} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-[#1E293B] dark:text-[#F1F5F9]">
                      {s.nama}
                    </h3>
                    <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-0.5">
                      <span className="font-mono-num">{s.noPendaftaran}</span> · {s.usia} thn · Wali:{' '}
                      {s.namaWali}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="block font-mono-num text-lg font-bold text-[#2F5D7C] dark:text-[#8BBAD9] leading-tight">
                      {s.res.finalScore.toFixed(1)}
                    </span>
                    <span className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8]">
                      Grade {s.res.grade}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2 py-2.5 border-y border-slate-100 dark:border-slate-700/70 text-center">
                  <div>
                    <span className="block text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                      Bacaan
                    </span>
                    <strong className="font-mono-num text-sm">{s.scores.bacaan}</strong>
                  </div>
                  <div>
                    <span className="block text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                      Hafalan
                    </span>
                    <strong className="font-mono-num text-sm">{s.scores.hafalan}</strong>
                  </div>
                  <div>
                    <span className="block text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                      Tajwid
                    </span>
                    <strong className="font-mono-num text-sm">{s.scores.tajwid}</strong>
                  </div>
                  <div>
                    <span className="block text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                      Adab
                    </span>
                    <strong className="font-mono-num text-sm">{s.scores.adab}</strong>
                  </div>
                </div>

                <div className="text-xs space-y-1">
                  <p className="font-semibold text-[#1E293B] dark:text-[#F1F5F9]">
                    {s.res.recommendation}
                  </p>
                  <p className="text-[#64748B] dark:text-[#94A3B8]">
                    Penguji: {s.penguji} · {formatDateID(s.tanggal)}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <StatusBadge status={s.status} />
                  {s.catatanKepsek && (
                    <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                      Catatan Kepsek: {s.catatanKepsek}
                    </p>
                  )}
                </div>

                <div className="pt-1 no-print">{renderActions(s)}</div>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
