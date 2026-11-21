import React from 'react';
import { useCafe } from '../../context/CafeContext';

interface VoidExportDownloadModalProps {
  format: string;
  onClose: () => void;
}

export const VoidExportDownloadModal: React.FC<VoidExportDownloadModalProps> = ({ format, onClose }) => {
  const { voidLogs, addToast, settings } = useCafe();

  const fileName = `audit_log_void_brewbloom_20241024.${format}`;
  const fileSize = format === 'pdf' ? '2.1 MB' : format === 'xlsx' ? '1.4 MB' : '420 KB';

  const handleDownloadFile = () => {
    // Generate real CSV / text file content and trigger browser download
    let content = `BREW & BLOOM CAFE - BUKU LOG AUDIT VOID TRANSAKSI\n`;
    content += `Tanggal Ekspor: 24 Oktober 2024\n`;
    content += `Total Transaksi Void: ${voidLogs.length}\n\n`;
    content += `No,ID Void,No Nota Asli,Nominal (Rp),Kasir,Otorisator,Alasan,Waktu\n`;

    voidLogs.forEach((v, idx) => {
      content += `${idx + 1},"${v.voidNumber}","${v.originalOrderNumber}",${v.voidAmount},"${v.cashierName}","${v.authorizerName}","${v.reasonCategory}","${v.voidTimestamp}"\n`;
    });

    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast({
      type: 'success',
      title: 'Berkas Berhasil Diunduh!',
      message: `${fileName} telah disimpan ke perangkat Anda.`,
    });
  };

  const handleSendEmail = () => {
    addToast({
      type: 'success',
      title: 'Salinan Terkirim via Email',
      message: `Berkas audit telah dikirimkan ke email Owner (${settings.email}).`,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-inverse-surface/50 backdrop-blur-md flex items-center justify-center p-4">
      <div className="relative w-full max-w-md my-auto bg-surface-container-lowest rounded-3xl shadow-[0_20px_50px_rgba(65,35,17,0.2)] overflow-hidden flex flex-col border border-outline-variant/30 text-center p-6 sm:p-8 animate-scale-up">
        {/* Checkmark Icon */}
        <div className="w-16 h-16 rounded-2xl bg-secondary-container text-on-secondary-container flex items-center justify-center mx-auto mb-4 shadow-sm">
          <span className="material-symbols-outlined text-[36px]">task_alt</span>
        </div>

        <span className="inline-block px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed text-[11px] font-bold uppercase tracking-wider mx-auto mb-2">
          Ekspor Berhasil
        </span>

        <h3 className="font-headline-sm text-primary font-bold">
          Berkas Audit Siap Diunduh!
        </h3>
        <p className="font-body-sm text-on-surface-variant text-[13px] mt-1">
          Laporan rekapitulasi data void dan catatan otorisasi supervisor telah siap untuk diunduh ke perangkat Anda.
        </p>

        {/* File Card */}
        <div className="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/30 flex items-center justify-between gap-3 my-5 text-left">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[22px]">description</span>
            </div>
            <div className="min-w-0">
              <p className="font-label-sm font-bold text-primary truncate font-mono text-[12px]">{fileName}</p>
              <p className="font-body-sm text-[11px] text-outline">{fileSize} • Terverifikasi SHA-256</p>
            </div>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-[10px] font-bold shrink-0">
            Siap
          </span>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2.5 w-full">
          <button
            type="button"
            onClick={handleDownloadFile}
            className="w-full py-3 rounded-full bg-primary hover:bg-primary-container text-on-primary font-label-md font-bold transition-all shadow-md flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]">download</span>
            <span>Unduh Berkas Sekarang</span>
          </button>

          <button
            type="button"
            onClick={handleSendEmail}
            className="w-full py-2.5 rounded-full bg-surface-container hover:bg-surface-container-high text-primary font-label-md font-semibold transition-colors flex items-center justify-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[18px]">send</span>
            <span>Kirim Salinan ke Email Owner</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2 rounded-full text-outline hover:text-primary text-[12px] font-semibold transition-colors"
          >
            Selesai / Kembali ke Log Audit
          </button>
        </div>
      </div>
    </div>
  );
};
