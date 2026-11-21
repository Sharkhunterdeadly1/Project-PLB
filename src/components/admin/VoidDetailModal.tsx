import React from 'react';
import { VoidAuditLog } from '../../types';

interface VoidDetailModalProps {
  voidLog: VoidAuditLog;
  onClose: () => void;
}

export const VoidDetailModal: React.FC<VoidDetailModalProps> = ({ voidLog, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 bg-inverse-surface/50 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="relative w-full max-w-2xl my-auto bg-surface-container-lowest rounded-3xl shadow-[0_20px_50px_rgba(65,35,17,0.2)] overflow-hidden flex flex-col border border-outline-variant/30 animate-scale-up">
        {/* Modal Header */}
        <div className="p-6 bg-surface-container-low flex flex-col gap-2 border-b border-surface-container-high">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-[11px] text-secondary uppercase font-bold tracking-wider">
              Buku Besar Investigasi Void
            </span>
            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-surface-container hover:bg-surface-container-high text-on-surface-variant flex items-center justify-center transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mt-1">
            <div>
              <h3 className="font-headline-md text-primary font-bold">
                Rincian Void: {voidLog.originalOrderNumber}
              </h3>
              <p className="font-body-sm text-[12px] text-outline">
                Kode Audit: <strong className="font-mono text-primary">{voidLog.voidNumber}</strong> • {voidLog.voidTimestamp}
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed text-[11px] font-bold self-start sm:self-auto">
              ✓ {voidLog.investigationStatus.toUpperCase()}
            </span>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 flex flex-col gap-6 max-h-[75vh] overflow-y-auto no-scrollbar">
          {/* Key Facts Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/30">
              <span className="text-[11px] text-outline font-medium">Nominal Void</span>
              <p className="font-currency-display font-bold text-error text-[15px] mt-0.5">
                Rp{voidLog.voidAmount.toLocaleString('id-ID')}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/30">
              <span className="text-[11px] text-outline font-medium">Kasir Pengaju</span>
              <p className="font-label-sm font-bold text-primary truncate mt-0.5">
                {voidLog.cashierName}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/30">
              <span className="text-[11px] text-outline font-medium">Otorisator</span>
              <p className="font-label-sm font-bold text-primary truncate mt-0.5">
                {voidLog.authorizerName}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/30">
              <span className="text-[11px] text-outline font-medium">Kategori Alasan</span>
              <p className="font-label-sm font-bold text-secondary truncate mt-0.5">
                {voidLog.reasonCategory}
              </p>
            </div>
          </div>

          {/* Voided Items List */}
          <div className="flex flex-col gap-2.5">
            <h4 className="font-label-md font-bold text-primary flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[18px] text-secondary">inventory_2</span>
              Daftar Menu yang Dibatalkan
            </h4>
            <div className="border border-outline-variant/30 rounded-2xl overflow-hidden divide-y divide-surface-container-high">
              {voidLog.items.map((item, idx) => (
                <div key={idx} className="p-3 flex items-center justify-between gap-3 bg-surface-container-lowest">
                  <div>
                    <p className="font-label-sm font-bold text-primary">{item.quantity}x {item.name}</p>
                    {item.notes && (
                      <p className="font-body-sm text-[11px] text-outline italic">Catatan: {item.notes}</p>
                    )}
                  </div>
                  <span className="font-currency-display font-semibold text-primary text-[14px]">
                    Rp{item.price.toLocaleString('id-ID')}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Explanation Notes */}
          <div className="p-4 rounded-2xl bg-secondary-container/20 border border-secondary-container/50 flex flex-col gap-1">
            <span className="text-[11px] font-bold text-secondary uppercase tracking-wider">
              Penjelasan Supervisor &amp; Detail Investigasi
            </span>
            <p className="font-body-sm text-[13px] text-on-surface leading-relaxed">
              "{voidLog.detailedReason}"
            </p>
          </div>

          {/* Audit Trail Timeline */}
          <div className="flex flex-col gap-3">
            <h4 className="font-label-md font-bold text-primary flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[18px] text-primary">history</span>
              Kronologi &amp; Jejak Digital (Audit Trail)
            </h4>
            <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-surface-container-high">
              {voidLog.auditTrail.map((trail, idx) => (
                <div key={idx} className="relative flex items-start gap-3">
                  <div className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-secondary border-2 border-white"></div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-secondary">{trail.time}</span>
                      <span className="font-label-sm text-[12px] font-semibold text-primary">{trail.action}</span>
                    </div>
                    <p className="font-body-sm text-[11px] text-outline mt-0.5">
                      Pelaku: {trail.actor}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-5 bg-surface-container-low border-t border-surface-container-high flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2 rounded-full bg-surface-container hover:bg-surface-container-high text-primary font-label-md font-semibold transition-colors flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[18px]">print</span>
            <span>Cetak Berkas Audit</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 rounded-full bg-primary text-on-primary font-label-md font-bold hover:bg-primary-container transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
