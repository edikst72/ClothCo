import React from 'react';
import { Check, Info, AlertCircle, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export const Toast: React.FC = () => {
  const { toast, dismissToast } = useStore();
  if (!toast) return null;

  const Icon = toast.tone === 'error' ? AlertCircle : toast.tone === 'info' ? Info : Check;
  const toneClass =
    toast.tone === 'error'
      ? 'bg-[#7F1D1D] text-white'
      : toast.tone === 'info'
        ? 'bg-[#2A2A28] text-white'
        : 'bg-[#111110] text-white';

  return (
    <div
      className="fixed bottom-5 right-5 z-[90] max-w-sm animate-slide-up"
      role="status"
      aria-live="polite"
    >
      <div className={`flex items-center gap-3 px-4 py-3 shadow-lg border border-white/10 ${toneClass}`}>
        <Icon className="w-4 h-4 shrink-0" />
        <p className="text-xs font-medium leading-snug">{toast.message}</p>
        <button
          onClick={dismissToast}
          aria-label="Tutup notifikasi"
          className="ml-2 p-1 opacity-70 hover:opacity-100 transition-opacity shrink-0 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
