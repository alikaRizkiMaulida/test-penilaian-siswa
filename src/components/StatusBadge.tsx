import { AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { ApprovalStatus, UserRole } from '../types';

export function StatusBadge({ status }: { status: ApprovalStatus }) {
  if (status === 'Disetujui') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 whitespace-nowrap">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Disetujui</span>
      </span>
    );
  }
  if (status === 'Perlu Revisi') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-red-200 dark:border-red-800/70 bg-red-50 dark:bg-red-950/40 px-2 py-0.5 text-xs font-semibold text-red-700 dark:text-red-300 whitespace-nowrap">
        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Perlu Revisi</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-200 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 text-xs font-semibold text-amber-800 dark:text-amber-300 whitespace-nowrap">
      <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>Menunggu ACC Kepsek</span>
    </span>
  );
}

export function RoleBadge({ role, label }: { role: UserRole; label: string }) {
  const styles: Record<UserRole, string> = {
    admin:
      'border-[#2F5D7C]/25 dark:border-[#5D93B8]/35 bg-[#2F5D7C]/10 dark:bg-[#5D93B8]/15 text-[#1E3A52] dark:text-[#A6CEE8]',
    panitia:
      'border-[#E89B5B]/40 dark:border-[#E89B5B]/35 bg-[#E89B5B]/15 text-[#9A5218] dark:text-[#F5C79B]',
    kepsek:
      'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300',
  };

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-semibold whitespace-nowrap shrink-0 ${styles[role]}`}
    >
      {label}
    </span>
  );
}
