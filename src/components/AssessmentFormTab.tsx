import { FormEvent, useEffect, useState } from 'react';
import { Minus, Plus, RotateCcw, Save, X } from 'lucide-react';
import { ASPECT_META, calculateResult, clampScore } from '../lib/spmb';
import { AspectKey, Examiner, GradingSettings, ScoreMap, StudentAssessment } from '../types';

interface AssessmentFormTabProps {
  examiners: Examiner[];
  settings: GradingSettings;
  defaultExaminerName: string;
  editingStudent: StudentAssessment | null;
  onSave: (
    data: Omit<StudentAssessment, 'id' | 'noPendaftaran' | 'status' | 'catatanKepsek' | 'updatedAt'>,
    editingId: string | null
  ) => void;
  onCancelEdit: () => void;
}

const INITIAL_SCORES: ScoreMap = { bacaan: 75, hafalan: 75, tajwid: 75, adab: 75 };

export function AssessmentFormTab({
  examiners,
  settings,
  defaultExaminerName,
  editingStudent,
  onSave,
  onCancelEdit,
}: AssessmentFormTabProps) {
  const [nama, setNama] = useState('');
  const [usia, setUsia] = useState('7');
  const [jenisKelamin, setJenisKelamin] = useState<'Laki-laki' | 'Perempuan'>('Laki-laki');
  const [namaWali, setNamaWali] = useState('');
  const [noWa, setNoWa] = useState('');
  const [penguji, setPenguji] = useState(
    examiners.some((e) => e.name === defaultExaminerName)
      ? defaultExaminerName
      : examiners[0]?.name || ''
  );
  const [tanggal, setTanggal] = useState(new Date().toISOString().slice(0, 10));
  const [scores, setScores] = useState<ScoreMap>(INITIAL_SCORES);
  const [catatanPenguji, setCatatanPenguji] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (editingStudent) {
      setNama(editingStudent.nama);
      setUsia(String(editingStudent.usia));
      setJenisKelamin(editingStudent.jenisKelamin);
      setNamaWali(editingStudent.namaWali);
      setNoWa(editingStudent.noWa);
      setPenguji(editingStudent.penguji);
      setTanggal(editingStudent.tanggal);
      setScores({ ...editingStudent.scores });
      setCatatanPenguji(editingStudent.catatanPenguji || '');
      setFormError('');
    }
  }, [editingStudent]);

  useEffect(() => {
    if (!editingStudent && !examiners.some((e) => e.name === penguji)) {
      setPenguji(examiners[0]?.name || '');
    }
  }, [examiners, penguji, editingStudent]);

  const preview = calculateResult(scores, settings);

  const updateAspect = (key: AspectKey, val: number | string) => {
    setScores((prev) => ({ ...prev, [key]: clampScore(val) }));
  };

  const resetForm = () => {
    setNama('');
    setUsia('7');
    setJenisKelamin('Laki-laki');
    setNamaWali('');
    setNoWa('');
    setPenguji(
      examiners.some((e) => e.name === defaultExaminerName)
        ? defaultExaminerName
        : examiners[0]?.name || ''
    );
    setTanggal(new Date().toISOString().slice(0, 10));
    setScores(INITIAL_SCORES);
    setCatatanPenguji('');
    setFormError('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const usiaNum = Number(usia);
    if (!nama.trim() || !namaWali.trim() || !noWa.trim() || !Number.isFinite(usiaNum) || usiaNum < 3) {
      setFormError('Mohon lengkapi nama santri, usia valid (min. 3 tahun), nama wali, dan nomor WhatsApp.');
      return;
    }
    setFormError('');
    onSave(
      {
        nama: nama.trim(),
        usia: usiaNum,
        jenisKelamin,
        namaWali: namaWali.trim(),
        noWa: noWa.trim(),
        penguji: penguji || examiners[0]?.name || 'Panitia SPMB',
        tanggal: tanggal || new Date().toISOString().slice(0, 10),
        scores,
        catatanPenguji: catatanPenguji.trim(),
      },
      editingStudent?.id || null
    );
    resetForm();
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      <form
        onSubmit={handleSubmit}
        className="xl:col-span-8 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#1E293B] p-5 sm:p-6 space-y-6"
        noValidate
      >
        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-700/80">
          <div>
            <h2 className="text-lg font-bold text-[#1E293B] dark:text-[#F1F5F9]">
              {editingStudent
                ? `Edit Penilaian · ${editingStudent.noPendaftaran}`
                : 'Formulir Penilaian Santri Baru'}
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm text-[#64748B] dark:text-[#94A3B8]">
              {editingStudent
                ? `Memperbarui skor ${editingStudent.nama}. Perubahan akan ditinjau kembali oleh Kepala Sekolah.`
                : 'Gunakan slider atau tombol − / + agar cepat dioperasikan saat menyimak santri.'}
            </p>
          </div>
          {editingStudent && (
            <button
              type="button"
              onClick={() => {
                resetForm();
                onCancelEdit();
              }}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-600 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Batal Edit</span>
            </button>
          )}
        </div>

        {/* Identity Section */}
        <fieldset className="space-y-4">
          <legend className="text-sm font-bold text-[#1E293B] dark:text-[#F1F5F9] pb-2 border-b border-slate-100 dark:border-slate-700/60 w-full">
            Identitas Calon Santri
          </legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="f-nama"
                className="block text-xs font-semibold text-[#1E293B] dark:text-slate-200 mb-1.5"
              >
                Nama Lengkap Santri <span className="text-red-600">*</span>
              </label>
              <input
                id="f-nama"
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Contoh: Muhammad Rayyan Pratama"
                className="w-full h-11 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900/60 px-3.5 text-sm text-[#1E293B] dark:text-[#F1F5F9] focus:border-[#2F5D7C] dark:focus:border-[#5D93B8] focus:outline-none"
                required
              />
            </div>

            <div>
              <label
                htmlFor="f-usia"
                className="block text-xs font-semibold text-[#1E293B] dark:text-slate-200 mb-1.5"
              >
                Usia (Tahun) <span className="text-red-600">*</span>
              </label>
              <input
                id="f-usia"
                type="number"
                min={3}
                max={18}
                value={usia}
                onChange={(e) => setUsia(e.target.value)}
                className="w-full h-11 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900/60 px-3.5 text-sm font-mono-num text-[#1E293B] dark:text-[#F1F5F9] focus:border-[#2F5D7C] dark:focus:border-[#5D93B8] focus:outline-none"
                required
              />
            </div>

            <div>
              <label
                htmlFor="f-jk"
                className="block text-xs font-semibold text-[#1E293B] dark:text-slate-200 mb-1.5"
              >
                Jenis Kelamin
              </label>
              <select
                id="f-jk"
                value={jenisKelamin}
                onChange={(e) => setJenisKelamin(e.target.value as 'Laki-laki' | 'Perempuan')}
                className="w-full h-11 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900/60 px-3 text-sm text-[#1E293B] dark:text-[#F1F5F9] focus:border-[#2F5D7C] dark:focus:border-[#5D93B8] focus:outline-none"
              >
                <option value="Laki-laki">Laki-laki</option>
                <option value="Perempuan">Perempuan</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="f-wali"
                className="block text-xs font-semibold text-[#1E293B] dark:text-slate-200 mb-1.5"
              >
                Nama Orang Tua / Wali <span className="text-red-600">*</span>
              </label>
              <input
                id="f-wali"
                type="text"
                value={namaWali}
                onChange={(e) => setNamaWali(e.target.value)}
                placeholder="Contoh: Bapak Hendra Gunawan"
                className="w-full h-11 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900/60 px-3.5 text-sm text-[#1E293B] dark:text-[#F1F5F9] focus:border-[#2F5D7C] dark:focus:border-[#5D93B8] focus:outline-none"
                required
              />
            </div>

            <div>
              <label
                htmlFor="f-wa"
                className="block text-xs font-semibold text-[#1E293B] dark:text-slate-200 mb-1.5"
              >
                No. WhatsApp Wali <span className="text-red-600">*</span>
              </label>
              <input
                id="f-wa"
                type="tel"
                value={noWa}
                onChange={(e) => setNoWa(e.target.value)}
                placeholder="081234567890"
                className="w-full h-11 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900/60 px-3.5 text-sm font-mono-num text-[#1E293B] dark:text-[#F1F5F9] focus:border-[#2F5D7C] dark:focus:border-[#5D93B8] focus:outline-none"
                required
              />
            </div>

            <div>
              <label
                htmlFor="f-penguji"
                className="block text-xs font-semibold text-[#1E293B] dark:text-slate-200 mb-1.5"
              >
                Panitia / Penguji <span className="text-red-600">*</span>
              </label>
              <select
                id="f-penguji"
                value={penguji}
                onChange={(e) => setPenguji(e.target.value)}
                className="w-full h-11 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900/60 px-3 text-sm text-[#1E293B] dark:text-[#F1F5F9] focus:border-[#2F5D7C] dark:focus:border-[#5D93B8] focus:outline-none"
              >
                {examiners.map((ex) => (
                  <option key={ex.id} value={ex.name}>
                    {ex.name} — {ex.unit}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="f-tanggal"
                className="block text-xs font-semibold text-[#1E293B] dark:text-slate-200 mb-1.5"
              >
                Tanggal Tes <span className="text-red-600">*</span>
              </label>
              <input
                id="f-tanggal"
                type="date"
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                className="w-full h-11 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900/60 px-3.5 text-sm font-mono-num text-[#1E293B] dark:text-[#F1F5F9] focus:border-[#2F5D7C] dark:focus:border-[#5D93B8] focus:outline-none"
              />
            </div>
          </div>
        </fieldset>

        {/* Scoring Sliders & Steppers */}
        <fieldset className="space-y-4">
          <legend className="text-sm font-bold text-[#1E293B] dark:text-[#F1F5F9] pb-2 border-b border-slate-100 dark:border-slate-700/60 w-full">
            Rubrik Penilaian (Skala 0–100)
          </legend>
          <div className="divide-y divide-slate-200 dark:divide-slate-700/70">
            {ASPECT_META.map((aspect) => {
              const weight = settings.weights[aspect.key];
              const value = scores[aspect.key];
              return (
                <div key={aspect.key} className="py-4 first:pt-1 last:pb-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2.5">
                    <div>
                      <label
                        htmlFor={`num-${aspect.key}`}
                        className="text-sm font-semibold text-[#1E293B] dark:text-[#F1F5F9]"
                      >
                        {aspect.label}
                      </label>
                      <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                        {aspect.hint}
                      </p>
                    </div>
                    <span className="font-mono-num text-xs font-semibold text-[#2F5D7C] dark:text-[#8BBAD9]">
                      Bobot {weight}%
                    </span>
                  </div>

                  <div className="flex items-center gap-3 sm:gap-4">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={value}
                      onChange={(e) => updateAspect(aspect.key, e.target.value)}
                      className="spmb-slider flex-1"
                      aria-label={`Slider skor ${aspect.label}`}
                    />
                    <div className="inline-flex items-center rounded-lg border border-slate-300 dark:border-slate-600 overflow-hidden shrink-0">
                      <button
                        type="button"
                        onClick={() => updateAspect(aspect.key, value - 1)}
                        className="h-10 w-10 sm:h-11 sm:w-11 grid place-items-center bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-[#2F5D7C]/10 hover:text-[#2F5D7C] dark:hover:bg-[#5D93B8]/20 transition-colors cursor-pointer"
                        aria-label={`Kurangi skor ${aspect.label}`}
                      >
                        <Minus className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <input
                        id={`num-${aspect.key}`}
                        type="number"
                        min={0}
                        max={100}
                        value={value}
                        onChange={(e) => updateAspect(aspect.key, e.target.value)}
                        className="h-10 w-14 sm:h-11 sm:w-16 text-center bg-white dark:bg-slate-900/80 font-mono-num text-sm font-bold text-[#1E293B] dark:text-[#F1F5F9] focus:outline-none border-x border-slate-200 dark:border-slate-700"
                      />
                      <button
                        type="button"
                        onClick={() => updateAspect(aspect.key, value + 1)}
                        className="h-10 w-10 sm:h-11 sm:w-11 grid place-items-center bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-[#2F5D7C]/10 hover:text-[#2F5D7C] dark:hover:bg-[#5D93B8]/20 transition-colors cursor-pointer"
                        aria-label={`Tambah skor ${aspect.label}`}
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </fieldset>

        {/* Notes */}
        <div>
          <label
            htmlFor="f-catatan"
            className="block text-xs font-semibold text-[#1E293B] dark:text-slate-200 mb-1.5"
          >
            Catatan Penguji (Opsional)
          </label>
          <textarea
            id="f-catatan"
            rows={3}
            value={catatanPenguji}
            onChange={(e) => setCatatanPenguji(e.target.value)}
            placeholder="Contoh: Bacaan cukup tenang, perlu latihan pemanjangan mad thabi'i."
            className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900/60 p-3 text-sm text-[#1E293B] dark:text-[#F1F5F9] focus:border-[#2F5D7C] dark:focus:border-[#5D93B8] focus:outline-none"
          />
        </div>

        {formError && (
          <p
            role="alert"
            className="text-xs font-medium text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/70 rounded-lg px-3.5 py-2.5"
          >
            {formError}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-700/80">
          <button
            type="button"
            onClick={resetForm}
            className="inline-flex items-center gap-2 h-11 px-4 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm font-semibold text-[#1E293B] dark:text-[#F1F5F9] hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset Form</span>
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-[#2F5D7C] hover:bg-[#1E3A52] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{editingStudent ? 'Simpan Perubahan' : 'Simpan Penilaian'}</span>
          </button>
        </div>
      </form>

      {/* Sticky Live Calculation Preview */}
      <aside className="xl:col-span-4 xl:sticky xl:top-20 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#1E293B] p-5 sm:p-6">
        <h3 className="text-base font-bold text-[#1E293B] dark:text-[#F1F5F9]">
          Pratinjau Hasil Otomatis
        </h3>
        <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
          Terhitung langsung sesuai bobot penilaian yang aktif.
        </p>

        <div className="mt-5 rounded-xl bg-slate-50 dark:bg-slate-800/70 py-6 px-4 text-center">
          <span className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8]">
            Nilai Akhir Terbobot
          </span>
          <div className="mt-1 font-mono-num text-5xl font-bold tracking-tight text-[#2F5D7C] dark:text-[#8BBAD9]">
            {preview.finalScore.toFixed(1)}
          </div>
          <p className="mt-1.5 text-sm font-bold text-[#1E293B] dark:text-[#F1F5F9]">
            Grade {preview.grade}
          </p>
        </div>

        <dl className="mt-5 divide-y divide-slate-200 dark:divide-slate-700/80 text-sm">
          <div className="py-3">
            <dt className="text-xs text-[#64748B] dark:text-[#94A3B8]">
              Rekomendasi Penempatan Kelas
            </dt>
            <dd className="mt-0.5 font-semibold text-[#1E293B] dark:text-[#F1F5F9]">
              {preview.recommendation}
            </dd>
          </div>
          <div className="py-3">
            <dt className="text-xs text-[#64748B] dark:text-[#94A3B8]">
              Status Pengiriman
            </dt>
            <dd className="mt-0.5 font-semibold text-[#B45309] dark:text-[#F5C79B]">
              Menunggu ACC Kepsek
            </dd>
          </div>
        </dl>

        <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700/80 space-y-2">
          <p className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8]">
            Kontribusi Per Aspek
          </p>
          {ASPECT_META.map((a) => {
            const w = settings.weights[a.key];
            const contrib = ((scores[a.key] * w) / 100).toFixed(1);
            return (
              <div
                key={a.key}
                className="flex items-center justify-between text-xs text-[#475569] dark:text-slate-300"
              >
                <span>
                  {a.shortLabel} ({w}%)
                </span>
                <span className="font-mono-num font-semibold text-[#1E293B] dark:text-[#F1F5F9]">
                  +{contrib}
                </span>
              </div>
            );
          })}
        </div>
      </aside>
    </div>
  );
}
