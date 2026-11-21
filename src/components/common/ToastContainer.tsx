import React from 'react';
import { useCafe } from '../../context/CafeContext';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useCafe();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((toast) => {
        let borderClass = 'border-primary/20 bg-surface-container-lowest text-on-surface';
        let icon = 'info';
        let iconColor = 'text-primary';

        if (toast.type === 'success') {
          borderClass = 'border-secondary/30 bg-surface-container-lowest text-on-surface';
          icon = 'check_circle';
          iconColor = 'text-secondary';
        } else if (toast.type === 'warning') {
          borderClass = 'border-tertiary/30 bg-surface-container-lowest text-on-surface';
          icon = 'warning';
          iconColor = 'text-tertiary';
        } else if (toast.type === 'error') {
          borderClass = 'border-error/30 bg-surface-container-lowest text-on-surface';
          icon = 'error';
          iconColor = 'text-error';
        }

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto rounded-2xl p-4 shadow-[0_10px_30px_rgba(65,35,17,0.12)] border ${borderClass} flex items-start gap-3 transition-all duration-300 animate-slide-up`}
          >
            <span className={`material-symbols-outlined text-[24px] shrink-0 mt-0.5 ${iconColor}`}>
              {icon}
            </span>
            <div className="flex-1 min-w-0">
              <h4 className="font-label-lg text-label-lg font-bold text-primary truncate">
                {toast.title}
              </h4>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5 leading-relaxed">
                {toast.message}
              </p>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-outline hover:text-primary transition-colors p-1"
              aria-label="Tutup"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </div>
        );
      })}
    </div>
  );
};
