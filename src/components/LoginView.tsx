import { FormEvent, useState } from 'react';
import { BookOpen, Eye, EyeOff, Moon, Sun } from 'lucide-react';
import { DEMO_ACCOUNTS } from '../lib/spmb';

interface LoginViewProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onLogin: (username: string, password: string) => boolean;
}

export function LoginView({ theme, onToggleTheme, onLogin }: LoginViewProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [imgFailed, setImgFailed] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const ok = onLogin(username, password);
    if (!ok) {
      setError('Username atau password tidak sesuai. Silakan periksa kembali atau pilih akun demo.');
    } else {
      setError('');
    }
  };

  return (
    <section
      className="min-h-screen grid place-items-center bg-[#F8FAFC] dark:bg-[#0F172A] p-4 sm:p-6 transition-colors"
      aria-label="Halaman Masuk SPMB TPQ Ulul Albab"
    >
      <div className="w-full max-w-[1000px] grid grid-cols-1 lg:grid-cols-12 items-stretch bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700/80 rounded-2xl overflow-hidden shadow-xl shadow-slate-900/5 dark:shadow-black/30">
        {/* Left Architectural Visual Panel */}
        <div className="relative lg:col-span-6 min-h-[260px] lg:min-h-[600px] flex flex-col justify-between p-8 text-white bg-[#1E3A52] overflow-hidden">
          {!imgFailed && (
            <img
              src="/src/assets/images/tpq_login_sanctuary_1797826398485.jpg"
              alt="Ruang belajar Al-Qur'an TPQ Ulul Albab"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
          )}
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#132636]/92 via-[#1E3A52]/70 to-[#1E3A52]/55"
            aria-hidden="true"
          />

          <div className="relative z-10 flex items-center gap-3">
            <div className="h-11 w-11 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 grid place-items-center shrink-0">
              <BookOpen className="h-5 w-5 text-white" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-200 tracking-wide">
                Yayasan Adrikma Ulul Albab
              </p>
              <h1 className="text-lg font-bold tracking-tight text-white">
                TPQ Ulul Albab
              </h1>
            </div>
          </div>

          <div className="relative z-10 max-w-md pt-12 lg:pt-0">
            <h2 className="text-2xl sm:text-3xl font-bold leading-tight tracking-tight text-white [text-wrap:balance]">
              Sistem Penilaian Tes Masuk Siswa Baru
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-200/95">
              Pencatatan rubrik seleksi lapangan, penempatan kelas otomatis, dan persetujuan Kepala Sekolah dalam satu alur kerja yang tertib.
            </p>
            <div className="mt-6 flex items-center gap-2 text-xs font-medium text-[#F5C79B]">
              <span>Cileungsi, Bogor</span>
              <span aria-hidden="true">·</span>
              <span>Tahun Ajaran 2026/2027</span>
            </div>
          </div>
        </div>

        {/* Right Login Form Panel */}
        <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between gap-7">
          <div>
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#1E293B] dark:text-[#F1F5F9] tracking-tight">
                  Masuk ke Dashboard
                </h2>
                <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
                  Gunakan akun sesuai peran Anda untuk melanjutkan.
                </p>
              </div>
              <button
                type="button"
                onClick={onToggleTheme}
                className="h-10 w-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 grid place-items-center hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-[#2F5D7C]"
                aria-label="Ganti tema terang atau gelap"
                title={theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
              >
                {theme === 'dark' ? (
                  <Sun className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Moon className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="login-username"
                  className="block text-sm font-semibold text-[#1E293B] dark:text-[#F1F5F9] mb-1.5"
                >
                  Username
                </label>
                <input
                  id="login-username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Contoh: admin, panitia, atau kepsek"
                  className="w-full h-11 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900/70 px-3.5 text-sm text-[#1E293B] dark:text-[#F1F5F9] placeholder:text-slate-400 focus:border-[#2F5D7C] dark:focus:border-[#5D93B8] focus:outline-none transition-colors"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-sm font-semibold text-[#1E293B] dark:text-[#F1F5F9] mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan password"
                    className="w-full h-11 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900/70 pl-3.5 pr-11 text-sm text-[#1E293B] dark:text-[#F1F5F9] placeholder:text-slate-400 focus:border-[#2F5D7C] dark:focus:border-[#5D93B8] focus:outline-none transition-colors"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 grid place-items-center text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100"
                    aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <p
                  role="alert"
                  className="text-xs font-medium text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/70 rounded-lg px-3 py-2.5"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full h-11 rounded-lg bg-[#2F5D7C] hover:bg-[#1E3A52] text-white text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F5D7C]"
              >
                Masuk ke Sistem
              </button>
            </form>
          </div>

          <div className="pt-5 border-t border-slate-200 dark:border-slate-700/80">
            <p className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8] mb-3">
              Akses Demo Cepat (klik untuk langsung masuk)
            </p>
            <div className="space-y-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.username}
                  type="button"
                  onClick={() => onLogin(acc.username, acc.password)}
                  className="w-full flex items-center justify-between gap-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 px-3.5 py-2.5 text-left hover:border-[#2F5D7C] dark:hover:border-[#5D93B8] hover:bg-[#2F5D7C]/5 dark:hover:bg-[#5D93B8]/10 transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <span className="block text-sm font-semibold text-[#1E293B] dark:text-[#F1F5F9]">
                      {acc.badge}
                    </span>
                    <span className="block text-xs text-[#64748B] dark:text-[#94A3B8] truncate">
                      {acc.description}
                    </span>
                  </div>
                  <span className="font-mono-num text-[11px] font-medium text-[#2F5D7C] dark:text-[#8BBAD9] whitespace-nowrap shrink-0">
                    {acc.username} / {acc.password}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
