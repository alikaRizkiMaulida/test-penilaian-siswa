import { FormEvent, useEffect, useState } from 'react';
import { Download, ExternalLink, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { DEFAULT_SETTINGS } from '../lib/spmb';
import { Examiner, GradingSettings } from '../types';

interface SettingsTabProps {
  settings: GradingSettings;
  examiners: Examiner[];
  onSaveSettings: (next: GradingSettings) => void;
  onAddExaminer: (name: string, unit: string) => void;
  onDeleteExaminer: (id: string) => void;
  onResetDemoData: () => void;
}

export function SettingsTab({
  settings,
  examiners,
  onSaveSettings,
  onAddExaminer,
  onDeleteExaminer,
  onResetDemoData,
}: SettingsTabProps) {
  const [weights, setWeights] = useState(settings.weights);
  const [thresholds, setThresholds] = useState(settings.thresholds);
  const [newName, setNewName] = useState('');
  const [newUnit, setNewUnit] = useState('');
  const [settingsError, setSettingsError] = useState('');

  useEffect(() => {
    setWeights(settings.weights);
    setThresholds(settings.thresholds);
  }, [settings]);

  const totalWeight =
    Number(weights.bacaan || 0) +
    Number(weights.hafalan || 0) +
    Number(weights.tajwid || 0) +
    Number(weights.adab || 0);

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (totalWeight !== 100) {
      setSettingsError(`Total bobot penilaian harus tepat 100% (saat ini ${totalWeight}%).`);
      return;
    }
    if (
      !(
        thresholds.tahfidz > thresholds.lanjutan &&
        thresholds.lanjutan > thresholds.pemula &&
        thresholds.pemula > 0
      )
    ) {
      setSettingsError('Batas skor kelas harus berurutan: Tahfidz > Lanjutan > Pemula > 0.');
      return;
    }
    setSettingsError('');
    onSaveSettings({ weights, thresholds });
  };

  const handleAddExaminer = (e: FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddExaminer(newName.trim(), newUnit.trim() || 'Penguji SPMB');
    setNewName('');
    setNewUnit('');
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Weights & Thresholds */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#1E293B] p-5 sm:p-6 space-y-6"
          noValidate
        >
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-700/80">
            <div>
              <h2 className="text-base font-bold text-[#1E293B] dark:text-[#F1F5F9]">
                Bobot Penilaian &amp; Batas Kelas
              </h2>
              <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
                Perubahan otomatis menghitung ulang seluruh nilai akhir santri.
              </p>
            </div>
            <span
              className={`font-mono-num text-xs font-bold ${
                totalWeight === 100
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-red-700 dark:text-red-400'
              }`}
            >
              Total: {totalWeight}%
            </span>
          </div>

          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold text-[#1E293B] dark:text-[#F1F5F9]">
              Bobot Aspek Penilaian (%)
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#64748B] dark:text-[#94A3B8] mb-1">
                  Bacaan Al-Qur&apos;an / Iqro&apos;
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={weights.bacaan}
                  onChange={(e) => setWeights({ ...weights, bacaan: Number(e.target.value) })}
                  className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900/70 px-3 font-mono-num text-sm focus:border-[#2F5D7C] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#64748B] dark:text-[#94A3B8] mb-1">
                  Hafalan Surat Pendek &amp; Doa
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={weights.hafalan}
                  onChange={(e) => setWeights({ ...weights, hafalan: Number(e.target.value) })}
                  className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900/70 px-3 font-mono-num text-sm focus:border-[#2F5D7C] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#64748B] dark:text-[#94A3B8] mb-1">
                  Tajwid Dasar
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={weights.tajwid}
                  onChange={(e) => setWeights({ ...weights, tajwid: Number(e.target.value) })}
                  className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900/70 px-3 font-mono-num text-sm focus:border-[#2F5D7C] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#64748B] dark:text-[#94A3B8] mb-1">
                  Adab, Sikap &amp; Fokus
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={weights.adab}
                  onChange={(e) => setWeights({ ...weights, adab: Number(e.target.value) })}
                  className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900/70 px-3 font-mono-num text-sm focus:border-[#2F5D7C] focus:outline-none"
                />
              </div>
            </div>
          </fieldset>

          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold text-[#1E293B] dark:text-[#F1F5F9]">
              Batas Minimum Penempatan Kelas
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#64748B] dark:text-[#94A3B8] mb-1">
                  Al-Qur&apos;an / Tahfidz
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={thresholds.tahfidz}
                  onChange={(e) =>
                    setThresholds({ ...thresholds, tahfidz: Number(e.target.value) })
                  }
                  className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900/70 px-3 font-mono-num text-sm focus:border-[#2F5D7C] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#64748B] dark:text-[#94A3B8] mb-1">
                  Iqro&apos; Lanjutan (4–6)
                </label>
                <input
                  type="number"
                  min={1}
                  max={99}
                  value={thresholds.lanjutan}
                  onChange={(e) =>
                    setThresholds({ ...thresholds, lanjutan: Number(e.target.value) })
                  }
                  className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900/70 px-3 font-mono-num text-sm focus:border-[#2F5D7C] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#64748B] dark:text-[#94A3B8] mb-1">
                  Iqro&apos; Pemula (2–3)
                </label>
                <input
                  type="number"
                  min={1}
                  max={98}
                  value={thresholds.pemula}
                  onChange={(e) =>
                    setThresholds({ ...thresholds, pemula: Number(e.target.value) })
                  }
                  className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900/70 px-3 font-mono-num text-sm focus:border-[#2F5D7C] focus:outline-none"
                />
              </div>
            </div>
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
              Skor di bawah batas Iqro&apos; Pemula otomatis masuk Kelas Dasar / Pra-Iqro&apos; (Jilid 1).
            </p>
          </fieldset>

          {settingsError && (
            <p
              role="alert"
              className="text-xs font-medium text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/70 rounded-lg px-3.5 py-2.5"
            >
              {settingsError}
            </p>
          )}

          <div className="flex flex-wrap justify-end gap-2.5 pt-4 border-t border-slate-200 dark:border-slate-700/80">
            <button
              type="button"
              onClick={() => {
                setWeights(DEFAULT_SETTINGS.weights);
                setThresholds(DEFAULT_SETTINGS.thresholds);
                setSettingsError('');
                onSaveSettings(DEFAULT_SETTINGS);
              }}
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-lg border border-slate-300 dark:border-slate-600 text-sm font-semibold text-[#1E293B] dark:text-[#F1F5F9] hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Default</span>
            </button>
            <button
              type="submit"
              className="h-10 px-5 rounded-lg bg-[#2F5D7C] hover:bg-[#1E3A52] text-white text-sm font-semibold cursor-pointer"
            >
              Simpan Pengaturan
            </button>
          </div>
        </form>

        {/* Examiners Management */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#1E293B] p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-base font-bold text-[#1E293B] dark:text-[#F1F5F9]">
              Daftar Akun Panitia / Penguji
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
              Tersedia langsung pada pilihan penguji di formulir penilaian.
            </p>
          </div>

          <form onSubmit={handleAddExaminer} className="space-y-2.5">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Nama ustadz / ustadzah penguji"
              required
              className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900/70 px-3 text-sm focus:border-[#2F5D7C] focus:outline-none"
            />
            <div className="flex gap-2">
              <input
                type="text"
                value={newUnit}
                onChange={(e) => setNewUnit(e.target.value)}
                placeholder="Bidang uji (opsional)"
                className="flex-1 h-10 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900/70 px-3 text-sm focus:border-[#2F5D7C] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 h-10 px-4 rounded-lg bg-[#2F5D7C] hover:bg-[#1E3A52] text-white text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Tambah</span>
              </button>
            </div>
          </form>

          <ul className="divide-y divide-slate-200 dark:divide-slate-700/80">
            {examiners.map((ex) => (
              <li key={ex.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#1E293B] dark:text-[#F1F5F9] truncate">
                    {ex.name}
                  </p>
                  <p className="text-xs text-[#64748B] dark:text-[#94A3B8] truncate">
                    {ex.unit}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={examiners.length <= 1}
                  onClick={() => onDeleteExaminer(ex.id)}
                  className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md border border-red-200 dark:border-red-800/70 text-xs font-semibold text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shrink-0"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Hapus</span>
                </button>
              </li>
            ))}
          </ul>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-700/80 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-[#1E293B] dark:text-[#F1F5F9]">
                Reset Data Demo
              </p>
              <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                Kembalikan 3 data awal, bobot default &amp; penguji.
              </p>
            </div>
            <button
              type="button"
              onClick={onResetDemoData}
              className="h-9 px-3.5 rounded-lg border border-red-200 dark:border-red-800/70 text-xs font-semibold text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
            >
              Reset Data
            </button>
          </div>
        </div>
      </div>

      {/* Standalone 3-File Package */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#1E293B] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-[#1E293B] dark:text-[#F1F5F9]">
            Paket Mandiri (HTML5, CSS3 &amp; Vanilla JS)
          </h3>
          <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
            Versi mandiri 3 file terpisah siap diunduh atau dibuka langsung tanpa build tool.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href="/penilaian.html"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-slate-300 dark:border-slate-600 text-xs font-semibold text-[#1E293B] dark:text-[#F1F5F9] hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Buka Versi Mandiri</span>
          </a>
          <a
            href="/penilaian.html"
            download="penilaian.html"
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#2F5D7C]/30 bg-[#2F5D7C]/10 text-xs font-semibold text-[#1E3A52] dark:text-[#A6CEE8] hover:bg-[#2F5D7C]/15"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>penilaian.html</span>
          </a>
          <a
            href="/penilaian.css"
            download="penilaian.css"
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#2F5D7C]/30 bg-[#2F5D7C]/10 text-xs font-semibold text-[#1E3A52] dark:text-[#A6CEE8] hover:bg-[#2F5D7C]/15"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>penilaian.css</span>
          </a>
          <a
            href="/penilaian.js"
            download="penilaian.js"
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#2F5D7C]/30 bg-[#2F5D7C]/10 text-xs font-semibold text-[#1E3A52] dark:text-[#A6CEE8] hover:bg-[#2F5D7C]/15"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>penilaian.js</span>
          </a>
        </div>
      </div>
    </div>
  );
}
