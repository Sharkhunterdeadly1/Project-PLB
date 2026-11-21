import React from 'react';
import { useNavigate } from 'react-router-dom';
import { VoidAuditLog } from '../../types';

interface VoidSuccessNotificationProps {
  voidLog: VoidAuditLog;
  onClose: () => void;
}

export const VoidSuccessNotification: React.FC<VoidSuccessNotificationProps> = ({ voidLog, onClose }) => {
  const navigate = useNavigate();

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-inverse-surface/50 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="relative w-full max-w-lg my-auto bg-surface-container-lowest rounded-3xl shadow-[0_20px_50px_rgba(65,35,17,0.2)] overflow-hidden flex flex-col border border-outline-variant/30 text-center p-6 sm:p-8 animate-scale-up">
        {/* Success Icon */}
        <div className="w-16 h-16 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center mx-auto mb-4 shadow-md">
          <span className="material-symbols-outlined text-[36px]">check_circle</span>
        </div>

        <span className="inline-block px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed text-[11px] font-bold uppercase tracking-wider mx-auto mb-2">
          Audit Void Disetujui
        </span>

        <h3 className="font-headline-md text-primary font-bold">
          Pembatalan Nota Berhasil!
        </h3>
        <p className="font-body-sm text-on-surface-variant max-w-sm mx-auto mt-1 leading-relaxed">
          Nota pesanan <strong className="text-primary font-mono">{voidLog.originalOrderNumber}</strong> telah resmi dibatalkan dan tercatat dalam buku log audit keamanan kasir.
        </p>

        {/* Void Details Summary Card */}
        <div className="w-full bg-surface-container-low rounded-2xl p-4 my-5 border border-outline-variant/30 text-left flex flex-col gap-2.5 text-body-sm">
          <div className="flex justify-between items-center pb-2 border-b border-surface-container-high">
            <span className="text-on-surface-variant text-[12px]">Nomor Log Audit:</span>
            <span className="font-bold font-mono text-primary">{voidLog.voidNumber}</span>
          </div>
          <div className="flex justify-between items-center pb-2 border-b border-surface-container-high">
            <span className="text-on-surface-variant text-[12px]">Total Dana Di-Void:</span>
            <span className="font-currency-display font-bold text-error text-[16px]">
              Rp{voidLog.voidAmount.toLocaleString('id-ID')}
            </span>
          </div>
          <div className="flex justify-between items-center pb-2 border-b border-surface-container-high">
            <span className="text-on-surface-variant text-[12px]">Supervisor Otorisator:</span>
            <span className="font-semibold text-primary">{voidLog.authorizerName}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-on-surface-variant text-[12px]">Alasan Void:</span>
            <span className="font-semibold text-secondary truncate max-w-[200px]">
              {voidLog.reasonCategory}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2.5 w-full">
          <button
            type="button"
            onClick={() => {
              onClose();
              navigate('/admin/audit-void');
            }}
            className="w-full py-3 rounded-full bg-primary hover:bg-primary-container text-on-primary font-label-md font-bold transition-all shadow-md flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]">verified_user</span>
            <span>Lihat di Buku Log Audit</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handlePrint}
              className="py-2.5 px-4 rounded-full bg-surface-container hover:bg-surface-container-high text-primary font-label-md font-semibold transition-colors flex items-center justify-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[18px]">print</span>
              <span>Cetak Bukti</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="py-2.5 px-4 rounded-full bg-surface-container hover:bg-surface-container-high text-primary font-label-md font-semibold transition-colors"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
