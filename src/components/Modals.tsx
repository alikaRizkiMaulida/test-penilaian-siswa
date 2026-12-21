import { useEffect, useState } from 'react';
import { Printer, X } from 'lucide-react';
import { calculateResult } from '../lib/spmb';
import {
  ApprovalStatus,
  GradingSettings,
  StudentAssessment,
  UserSession,
} from '../types';

/* --------------- Approval Modal (Kepsek) --------------- */
interface ApprovalModalProps {
  student: StudentAssessment | null;
  settings: GradingSettings;
  onClose: () => void;
  onDecide: (id: string, status: ApprovalStatus, note: string) => void;
}

export function ApprovalModal({
  student,
  settings,
  onClose,
  onDecide,
}: ApprovalModalProps) {
  const [note, setNote] = useState('');

  useEffect(() => {
    setNote(student?.catatanKepsek || '');
  }, [student]);

  if (!student) return null;
  const res = calculateResult(student.scores, settings);

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="approval-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B] overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-200 dark:border-slate-700/80">
          <div>
            <h2 id="approval-title" className="text-base font-bold text-[#1E293B] dark:text-[#F1F5F9]">
              Tinjauan Kepala Sekolah
            </h2>
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
              {student.nama} · <span className="font-mono-num">{student.noPendaftaran}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="h-9 w-9 rounded-lg grid place-items-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-4 text-sm space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[#64748B] dark:text-[#94A3B8]">Nilai Akhir</span>
              <strong className="font-mono-num text-base text-[#2F5D7C] dark:text-[#8BBAD9]">
                {res.finalScore.toFixed(1)} (Grade {res.grade})
              </strong>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-[#64748B] dark:text-[#94A3B8]">Rekomendasi Kelas</span>
              <strong className="text-right text-[#1E293B] dark:text-[#F1F5F9]">
                {res.recommendation}
              </strong>
            </div>
            <p className="pt-2 mt-1 border-t border-slate-200 dark:border-slate-700/80 text-xs text-[#475569] dark:text-slate-300 font-mono-num">
              Bacaan {student.scores.bacaan} · Hafalan {student.scores.hafalan} · Tajwid{' '}
              {student.scores.tajwid} · Adab {student.scores.adab}
            </p>
            {student.catatanPenguji && (
              <p className="text-xs text-[#475569] dark:text-slate-300 pt-1">
                <strong>Catatan Penguji:</strong> {student.catatanPenguji}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="kepsek-note"
              className="block text-xs font-semibold text-[#1E293B] dark:text-slate-200 mb-1.5"
            >
              Catatan Kepala Sekolah
            </label>
            <textarea
              id="kepsek-note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Tuliskan catatan persetujuan atau poin revisi yang perlu diperbaiki Panitia..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900/70 p-3 text-sm focus:border-[#2F5D7C] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 px-5 py-3.5 border-t border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-800/40">
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-4 rounded-lg border border-slate-300 dark:border-slate-600 text-xs font-semibold text-[#1E293B] dark:text-[#F1F5F9] hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => onDecide(student.id, 'Perlu Revisi', note.trim())}
            className="h-10 px-4 rounded-lg bg-red-700 hover:bg-red-800 text-white text-xs font-semibold cursor-pointer"
          >
            Minta Revisi
          </button>
          <button
            type="button"
            onClick={() => onDecide(student.id, 'Disetujui', note.trim())}
            className="h-10 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer"
          >
            Setujui (ACC)
          </button>
        </div>
      </div>
    </div>
  );
}

/* --------------- Delete Confirm Modal (Admin) --------------- */
interface DeleteModalProps {
  student: StudentAssessment | null;
  onClose: () => void;
  onConfirm: (id: string) => void;
}

export function DeleteModal({ student, onClose, onConfirm }: DeleteModalProps) {
  if (!student) return null;

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B] overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-700/80">
          <h2 id="delete-title" className="text-base font-bold text-[#1E293B] dark:text-[#F1F5F9]">
            Hapus Data Penilaian?
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="h-9 w-9 rounded-lg grid place-items-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="p-5 text-sm text-[#475569] dark:text-slate-300">
          Anda yakin ingin menghapus data penilaian milik <strong>{student.nama}</strong> (
          <span className="font-mono-num">{student.noPendaftaran}</span>)? Tindakan ini tidak dapat
          dibatalkan.
        </p>

        <div className="flex justify-end gap-2 px-5 py-3.5 border-t border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-800/40">
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-4 rounded-lg border border-slate-300 dark:border-slate-600 text-xs font-semibold text-[#1E293B] dark:text-[#F1F5F9] cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => onConfirm(student.id)}
            className="h-10 px-4 rounded-lg bg-red-700 hover:bg-red-800 text-white text-xs font-semibold cursor-pointer"
          >
            Ya, Hapus
          </button>
        </div>
      </div>
    </div>
  );
}

/* --------------- Official Print Report Modal --------------- */
interface PrintModalProps {
  open: boolean;
  session: UserSession;
  students: StudentAssessment[];
  settings: GradingSettings;
  onClose: () => void;
}

export function PrintModal({
  open,
  session,
  students,
  settings,
  onClose,
}: PrintModalProps) {
  if (!open) return null;

  const isOfficial = session.role !== 'panitia';
  const today = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4 print-only-root"
      role="dialog"
      aria-modal="true"
      aria-labelledby="print-title"
    >
      <div className="w-full max-w-4xl max-h-[92vh] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E293B] overflow-hidden shadow-2xl print-only-root">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 dark:border-slate-700/80 no-print">
          <h2 id="print-title" className="text-base font-bold text-[#1E293B] dark:text-[#F1F5F9]">
            {isOfficial ? 'Laporan Resmi Hasil Seleksi' : 'Laporan Sementara Panitia (Draft)'}
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#2F5D7C] hover:bg-[#1E3A52] text-white text-xs font-semibold cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Cetak / Simpan PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup"
              className="h-9 w-9 rounded-lg grid place-items-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto bg-white text-slate-900 print-only-root">
          <div className="text-center pb-4 border-b-2 border-[#1E3A52] mb-5">
            <h3 className="text-lg font-bold tracking-tight text-[#1E3A52]">
              {isOfficial
                ? 'LAPORAN RESMI HASIL SELEKSI SPMB'
                : 'LAPORAN SEMENTARA PENILAIAN SPMB (DRAFT)'}
            </h3>
            <p className="text-xs font-semibold text-slate-700 mt-0.5">
              TPQ Ulul Albab — Yayasan Adrikma Ulul Albab, Cileungsi - Bogor
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              Dicetak pada {today} · Oleh: {session.name} ({session.badge})
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs print-table">
              <thead>
                <tr className="bg-slate-100 text-slate-800">
                  <th className="border border-slate-300 px-2 py-2 text-left">No</th>
                  <th className="border border-slate-300 px-2 py-2 text-left">No. Daftar</th>
                  <th className="border border-slate-300 px-2 py-2 text-left">Nama Santri</th>
                  <th className="border border-slate-300 px-2 py-2 text-right">Bacaan</th>
                  <th className="border border-slate-300 px-2 py-2 text-right">Hafalan</th>
                  <th className="border border-slate-300 px-2 py-2 text-right">Tajwid</th>
                  <th className="border border-slate-300 px-2 py-2 text-right">Adab</th>
                  <th className="border border-slate-300 px-2 py-2 text-right">Akhir</th>
                  <th className="border border-slate-300 px-2 py-2 text-center">Grade</th>
                  <th className="border border-slate-300 px-2 py-2 text-left">Rekomendasi</th>
                  <th className="border border-slate-300 px-2 py-2 text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s, idx) => {
                  const res = calculateResult(s.scores, settings);
                  return (
                    <tr key={s.id}>
                      <td className="border border-slate-300 px-2 py-1.5">{idx + 1}</td>
                      <td className="border border-slate-300 px-2 py-1.5 font-mono-num">
                        {s.noPendaftaran}
                      </td>
                      <td className="border border-slate-300 px-2 py-1.5 font-medium">{s.nama}</td>
                      <td className="border border-slate-300 px-2 py-1.5 text-right font-mono-num">
                        {s.scores.bacaan}
                      </td>
                      <td className="border border-slate-300 px-2 py-1.5 text-right font-mono-num">
                        {s.scores.hafalan}
                      </td>
                      <td className="border border-slate-300 px-2 py-1.5 text-right font-mono-num">
                        {s.scores.tajwid}
                      </td>
                      <td className="border border-slate-300 px-2 py-1.5 text-right font-mono-num">
                        {s.scores.adab}
                      </td>
                      <td className="border border-slate-300 px-2 py-1.5 text-right font-mono-num font-bold">
                        {res.finalScore.toFixed(1)}
                      </td>
                      <td className="border border-slate-300 px-2 py-1.5 text-center font-bold">
                        {res.grade}
                      </td>
                      <td className="border border-slate-300 px-2 py-1.5">{res.recommendation}</td>
                      <td className="border border-slate-300 px-2 py-1.5">{s.status}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-2 gap-8 mt-10 text-center text-xs text-slate-800">
            <div>
              <p>Mengetahui,</p>
              <p className="font-semibold">Kepala Sekolah TPQ Ulul Albab</p>
              <div className="h-14" />
              <p className="font-semibold underline">Ustadzah Hj. Siti Rahmawati</p>
            </div>
            <div>
              <p>Cileungsi, {today}</p>
              <p className="font-semibold">Ketua Panitia SPMB</p>
              <div className="h-14" />
              <p className="font-semibold underline">Ustadz Ahmad Fauzi</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
