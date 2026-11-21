import React, { useState, useEffect } from 'react';

interface VoidExportProgressModalProps {
  format: string;
  onFinish: () => void;
  onCancel: () => void;
}

export const VoidExportProgressModal: React.FC<VoidExportProgressModalProps> = ({ format, onFinish, onCancel }) => {
  const [progress, setProgress] = useState(15);
  const [statusText, setStatusText] = useState('Mengompilasi data transaksi void...');

  useEffect(() => {
    const timer1 = setTimeout(() => {
      setProgress(48);
      setStatusText('Memverifikasi stempel digital & otorisasi PIN supervisor...');
    }, 700);

    const timer2 = setTimeout(() => {
      setProgress(85);
      setStatusText(`Menyusun format berkas ${format.toUpperCase()} & kalkulasi saldo...`);
    }, 1400);

    const timer3 = setTimeout(() => {
      setProgress(100);
      setStatusText('Berkas audit berhasil disusun sempurna!');
    }, 2000);

    const timer4 = setTimeout(() => {
      onFinish();
    }, 2400);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      clearTimeout(timer4);
    };
  }, [format, onFinish]);

  return (
    <div className="fixed inset-0 z-50 bg-inverse-surface/50 backdrop-blur-md flex items-center justify-center p-4">
      <div className="relative w-full max-w-md my-auto bg-surface-container-lowest rounded-3xl shadow-[0_20px_50px_rgba(65,35,17,0.2)] overflow-hidden flex flex-col border border-outline-variant/30 text-center p-6 sm:p-8 animate-scale-up">
        {/* Animated Icon */}
        <div className="w-16 h-16 rounded-2xl bg-secondary-container text-on-secondary-container flex items-center justify-center mx-auto mb-4 shadow-sm animate-pulse">
          <span className="material-symbols-outlined text-[36px]">hourglass_top</span>
        </div>

        <span className="inline-block px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed text-[11px] font-bold uppercase tracking-wider mx-auto mb-2">
          Memproses Dokumen Audit
        </span>

        <h3 className="font-headline-sm text-primary font-bold">
          Mempersiapkan Berkas Ekspor...
        </h3>
        <p className="font-body-sm text-on-surface-variant text-[13px] mt-1">
          {statusText}
        </p>

        {/* Progress Bar Container */}
        <div className="w-full bg-surface-container-high rounded-full h-3 my-5 overflow-hidden">
          <div
            className="bg-secondary h-full rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex justify-between items-center text-[12px] text-outline font-mono px-1">
          <span>Format: .{format}</span>
          <span className="font-bold text-primary">{progress}%</span>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="mt-4 px-4 py-2 rounded-full text-outline hover:text-error text-[12px] font-semibold transition-colors mx-auto"
        >
          Batalkan Ekspor
        </button>
      </div>
    </div>
  );
};
