import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import type { ToastItem } from '../../store/useAppStore';

export const ToastStack: React.FC<{
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}> = ({ toasts, onDismiss }) => (
  <div className="fixed bottom-24 left-4 right-4 sm:right-auto sm:bottom-6 sm:left-6 z-[90] flex flex-col gap-2 pointer-events-none">
    <AnimatePresence>
      {toasts.map((t) => (
        <motion.div
          key={t.id}
          initial={{ opacity: 0, y: 16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.96 }}
          transition={{ duration: 0.2 }}
          className={`pointer-events-auto flex items-center gap-3 rounded-2xl px-4 py-3 shadow-lg border text-sm font-medium max-w-sm ${
            t.tone === 'error'
              ? 'bg-[#530600] text-white border-[#530600]'
              : t.tone === 'info'
                ? 'bg-[#E0EBF1] text-[#0F2749] border-[#0F2749]/15'
                : 'bg-[#0F2749] text-white border-[#0F2749]'
          }`}
        >
          {t.tone === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0" />
          ) : t.tone === 'info' ? (
            <Info className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-[#E0EBF1]" />
          )}
          <span className="flex-1 leading-snug">{t.message}</span>
          <button
            type="button"
            onClick={() => onDismiss(t.id)}
            className="opacity-70 hover:opacity-100 p-0.5 cursor-pointer"
            aria-label="إغلاق التنبيه"
          >
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      ))}
    </AnimatePresence>
  </div>
);

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  size?: 'md' | 'lg' | 'xl';
  children: React.ReactNode;
}> = ({ open, onClose, title, subtitle, size = 'lg', children }) => {
  const maxW =
    size === 'md' ? 'max-w-lg' : size === 'xl' ? 'max-w-4xl' : 'max-w-2xl';
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-0 sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#0F2749]/40 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className={`relative z-10 w-full ${maxW} max-h-[92vh] flex flex-col bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-[#0F2749]/10 overflow-hidden`}
          >
            <div className="flex items-start justify-between gap-4 px-5 sm:px-6 py-4 border-b border-[#0F2749]/8 bg-[#FAF9F6]">
              <div>
                <h3 className="text-lg font-bold text-[#0F2749]">{title}</h3>
                {subtitle && <p className="text-xs text-[#0F2749]/65 mt-0.5">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-full flex items-center justify-center bg-white border border-[#0F2749]/10 text-[#0F2749]/70 hover:text-[#0F2749] hover:bg-[#E0EBF1]/50 transition cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-y-auto px-5 sm:px-6 py-5 flex-1">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export const ToggleSwitch: React.FC<{
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: string;
  description?: string;
}> = ({ checked, onChange, label, description }) => (
  <button
    type="button"
    onClick={() => onChange(!checked)}
    className="flex items-center justify-between gap-4 w-full text-right cursor-pointer group"
  >
    {(label || description) && (
      <div className="flex-1">
        {label && <div className="text-sm font-semibold text-[#0F2749]">{label}</div>}
        {description && <div className="text-xs text-[#0F2749]/60 mt-0.5">{description}</div>}
      </div>
    )}
    <div
      className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
        checked ? 'bg-[#0F2749] justify-end' : 'bg-[#0F2749]/20 justify-start'
      }`}
    >
      <motion.span
        layout
        transition={{ type: 'spring', stiffness: 500, damping: 32 }}
        className="w-5 h-5 rounded-full bg-white shadow-sm block"
      />
    </div>
  </button>
);

export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center text-center py-14 px-6 bg-white rounded-3xl border border-[#0F2749]/8">
    <div className="w-14 h-14 rounded-2xl bg-[#E0EBF1]/60 text-[#0F2749] flex items-center justify-center mb-4">
      {icon}
    </div>
    <h3 className="text-base font-bold text-[#0F2749]">{title}</h3>
    {description && <p className="text-sm text-[#0F2749]/60 mt-1.5 max-w-sm">{description}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const inputCls =
  'w-full rounded-xl border border-[#0F2749]/15 bg-white px-3.5 py-2.5 text-sm text-[#0F2749] placeholder:text-[#0F2749]/40 focus:outline-none focus:ring-2 focus:ring-[#0F2749]/20 focus:border-[#0F2749] transition';

export const labelCls = 'block text-xs font-semibold text-[#0F2749]/80 mb-1.5';

export const btnPrimaryCls =
  'inline-flex items-center justify-center gap-2 rounded-full bg-[#0F2749] text-white px-5 py-2.5 text-sm font-semibold hover:bg-[#1C3B67] active:scale-[0.98] transition cursor-pointer disabled:opacity-50 disabled:pointer-events-none';

export const btnSecondaryCls =
  'inline-flex items-center justify-center gap-2 rounded-full bg-[#E0EBF1]/70 text-[#0F2749] px-4 py-2 text-sm font-semibold hover:bg-[#E0EBF1] active:scale-[0.98] transition cursor-pointer disabled:opacity-50';

export const btnGhostCls =
  'inline-flex items-center justify-center gap-2 rounded-full border border-[#0F2749]/15 bg-white text-[#0F2749] px-4 py-2 text-sm font-semibold hover:bg-[#F2EEE2]/60 active:scale-[0.98] transition cursor-pointer';
