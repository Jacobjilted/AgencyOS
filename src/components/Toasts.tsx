import React from 'react';
import { useAgency } from '../context/AgencyContext';
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react';

export const Toasts: React.FC = () => {
  const { toasts, removeToast } = useAgency();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-md w-full pointer-events-none">
      {toasts.map((toast) => {
        const icons = {
          success: <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />,
          warning: <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />,
          error: <XCircle className="w-4 h-4 text-rose-400 shrink-0" />,
          info: <Info className="w-4 h-4 text-[#FAF8F5] shrink-0" />,
        };

        const borders = {
          success: 'border-emerald-700/60 bg-[#141413] text-[#FAF8F5]',
          warning: 'border-amber-700/60 bg-[#141413] text-[#FAF8F5]',
          error: 'border-rose-700/60 bg-[#141413] text-[#FAF8F5]',
          info: 'border-[#3D3A36] bg-[#141413] text-[#FAF8F5]',
        };

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start justify-between gap-3 p-3.5 rounded-lg border shadow-xl backdrop-blur-md transition-all text-xs ${borders[toast.type]}`}
          >
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5">{icons[toast.type]}</span>
              <p className="leading-relaxed font-medium">{toast.message}</p>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-[#A8A29E] hover:text-[#FAF8F5] transition-colors p-0.5 shrink-0"
              aria-label="Dismiss"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
