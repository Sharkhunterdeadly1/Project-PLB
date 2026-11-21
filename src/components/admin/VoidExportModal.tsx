import React, { useState } from 'react';

interface VoidExportModalProps {
  onClose: () => void;
  onStartExport: (config: { format: 'xlsx' | 'pdf' | 'csv'; includeNotes: boolean }) => void;
}

export const VoidExportModal: React.FC<VoidExportModalProps> = ({ onClose, onStartExport }) => {
  const [format, setFormat] = useState<'xlsx' | 'pdf' | 'csv'>('xlsx');
  const [includeNotes, setIncludeNotes] = useState<boolean>(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onStartExport({ format, includeNotes });
  };

  return (
    <div className="fixed inset-0 z-50 bg-inverse-surface/50 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="relative w-full max-w-lg my-auto bg-surface-container-lowest rounded-3xl shadow-[0_20px_50px_rgba(65,35,17,0.2)] overflow-hidden flex flex-col border border-outline-variant/30 animate-scale-up">
        {/* Header */}
        <div className="p-5 sm:p-6 bg-surface-container-low flex items-center justify-between border-b border-surface-container-high">
          <div>
            <span className="font-label-sm text-[11px] text-secondary font-bold uppercase tracking-wider">
              Ekspor Dokumen Resmi
            </span>
            <h3 className="font-headline-sm text-primary font-bold mt-0.5">
              Ekspor Buku Log Audit Void
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-surface-container hover:bg-surface-container-high text-on-surface-variant flex items-center justify-center transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 flex flex-col gap-5">
          <p className="font-body-sm text-on-surface-variant text-[13px] leading-relaxed">
            Unduh rekapitulasi data pembatalan pesanan kasir, catatan otorisasi manajer, serta jejak audit digital untuk pelaporan akuntansi dan rekonsiliasi kasir harian.
          </p>

          {/* Format Picker */}
          <div className="flex flex-col gap-2">
            <label className="font-label-sm font-bold text-primary">Pilih Format Berkas</label>
            <div className="space-y-2">
              {[
                { id: 'xlsx', title: 'Microsoft Excel (.xlsx)', desc: 'Tabel lengkap dengan formula & kalkulasi otomatis', icon: 'table_view' },
                { id: 'pdf', title: 'Dokumen Resmi PDF (.pdf)', desc: 'Format cetak resmi untuk arsip audit dan tanda tangan', icon: 'picture_as_pdf' },
                { id: 'csv', title: 'Comma Separated Values (.csv)', desc: 'Format data mentah untuk integrasi database POS', icon: 'data_object' },
              ].map((f) => (
                <label
                  key={f.id}
                  className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                    format === f.id
                      ? 'border-primary bg-primary/5 shadow-sm font-semibold'
                      : 'border-outline-variant/30 bg-surface-container-low hover:bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="export-format"
                      checked={format === f.id}
                      onChange={() => setFormat(f.id as any)}
                      className="w-4 h-4 text-primary focus:ring-secondary"
                    />
                    <span className="material-symbols-outlined text-[20px] text-primary">{f.icon}</span>
                    <div>
                      <p className="font-label-sm text-on-surface">{f.title}</p>
                      <p className="font-body-sm text-[11px] text-outline">{f.desc}</p>
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Options */}
          <div className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/30">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={includeNotes}
                onChange={(e) => setIncludeNotes(e.target.checked)}
                className="w-4 h-4 rounded text-primary focus:ring-secondary"
              />
              <span className="font-label-sm text-[12px] text-primary font-medium">
                Sertakan catatan rinci investigasi supervisor &amp; stempel digital
              </span>
            </label>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-surface-container-high">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full bg-surface-container hover:bg-surface-container-high text-primary font-label-md font-semibold transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full bg-primary hover:bg-primary-container text-on-primary font-label-md font-bold transition-all shadow-md flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">cloud_download</span>
              <span>Mulai Ekspor Berkas</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
