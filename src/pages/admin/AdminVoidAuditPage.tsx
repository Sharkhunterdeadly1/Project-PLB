import React, { useState, useMemo } from 'react';
import { useCafe } from '../../context/CafeContext';
import { useAuth } from '../../context/AuthContext';
import { VoidAuditLog } from '../../types';
import { VoidDetailModal } from '../../components/admin/VoidDetailModal';
import { VoidFilterModal } from '../../components/admin/VoidFilterModal';
import { VoidExportModal } from '../../components/admin/VoidExportModal';
import { VoidExportProgressModal } from '../../components/admin/VoidExportProgressModal';
import { VoidExportDownloadModal } from '../../components/admin/VoidExportDownloadModal';

export const AdminVoidAuditPage: React.FC = () => {
  const { voidLogs, systemAuditLogs } = useCafe();
  const { hasPermission } = useAuth();

  const [auditTab, setAuditTab] = useState<'void' | 'system'>('void');
  const canViewAllSystemAudit = hasPermission('audit:view_all');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVoidLog, setSelectedVoidLog] = useState<VoidAuditLog | null>(null);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isProgressModalOpen, setIsProgressModalOpen] = useState(false);
  const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState<'xlsx' | 'pdf' | 'csv'>('xlsx');

  // Filter criteria
  const [activeFilters, setActiveFilters] = useState<{
    startDate?: string;
    endDate?: string;
    cashier?: string;
    authorizer?: string;
    reasons?: string[];
  }>({
    startDate: '2024-10-01',
    endDate: '2024-10-24',
    cashier: 'all',
    authorizer: 'all',
  });

  const filteredLogs = useMemo(() => {
    return voidLogs.filter((log) => {
      const matchSearch =
        log.originalOrderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.voidNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.cashierName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.reasonCategory.toLowerCase().includes(searchQuery.toLowerCase());

      const matchCashier =
        activeFilters.cashier === 'all' || !activeFilters.cashier || log.cashierName.includes(activeFilters.cashier);

      const matchAuthorizer =
        activeFilters.authorizer === 'all' || !activeFilters.authorizer || log.authorizerName.includes(activeFilters.authorizer);

      const matchReasons =
        !activeFilters.reasons || activeFilters.reasons.length === 0 || activeFilters.reasons.includes(log.reasonCategory);

      return matchSearch && matchCashier && matchAuthorizer && matchReasons;
    });
  }, [voidLogs, searchQuery, activeFilters]);

  const totalVoidAmount = filteredLogs.reduce((sum, item) => sum + item.voidAmount, 0);

  const handleStartExport = (config: { format: 'xlsx' | 'pdf' | 'csv'; includeNotes: boolean }) => {
    setExportFormat(config.format);
    setIsExportModalOpen(false);
    setIsProgressModalOpen(true);
  };

  const handleProgressFinish = () => {
    setIsProgressModalOpen(false);
    setIsDownloadModalOpen(true);
  };

  return (
    <div className="flex flex-col w-full pb-16 gap-6">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-secondary">
            <span className="material-symbols-outlined text-[18px]">verified_user</span>
            <span className="font-label-sm text-label-sm uppercase tracking-wider font-bold">
              Buku Besar Investigasi &amp; Kontrol Internal
            </span>
          </div>
          <h1 className="font-headline-lg text-primary tracking-tight text-[28px] sm:text-[34px]">
            Log Audit Pembatalan Nota (Void Order)
          </h1>
          <p className="font-body-md text-on-surface-variant text-[13px]">
            Rekam jejak setiap pembatalan transaksi kasir, nama pengotorisasi, kode PIN verifikasi, dan audit rekonsiliasi kasir.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {canViewAllSystemAudit && (
            <div className="bg-surface-container-low p-1 rounded-full flex text-xs border border-outline-variant/30">
              <button
                onClick={() => setAuditTab('void')}
                className={`px-3.5 py-2 rounded-full font-bold transition-all ${
                  auditTab === 'void' ? 'bg-primary text-on-primary shadow-sm' : 'text-on-surface-variant'
                }`}
              >
                Void &amp; Refund ({voidLogs.length})
              </button>
              <button
                onClick={() => setAuditTab('system')}
                className={`px-3.5 py-2 rounded-full font-bold transition-all ${
                  auditTab === 'system' ? 'bg-primary text-on-primary shadow-sm' : 'text-on-surface-variant'
                }`}
              >
                Log Aktivitas Sistem ({systemAuditLogs.length})
              </button>
            </div>
          )}

          <button
            onClick={() => setIsFilterModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-surface-container-lowest text-primary font-label-md font-semibold border border-outline-variant/30 hover:bg-surface-container transition-all shadow-sm"
          >
            <span className="material-symbols-outlined text-[18px]">filter_list</span>
            <span>Filter Kustom</span>
          </button>

          <button
            onClick={() => setIsExportModalOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-on-primary font-label-md font-bold hover:bg-primary-container transition-all shadow-md active:scale-95"
          >
            <span className="material-symbols-outlined text-[18px]">cloud_download</span>
            <span>Ekspor Log Audit</span>
          </button>
        </div>
      </div>

      {/* Filter Chips Bar */}
      <div className="p-3.5 rounded-2xl bg-surface-container-lowest border border-outline-variant/20 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-[12px]">
          <span className="text-outline font-semibold">Filter Aktif:</span>
          <span className="px-3 py-1 rounded-full bg-surface-container text-primary font-medium">
            Periode: 24 Okt 2024
          </span>
          <span className="px-3 py-1 rounded-full bg-surface-container text-primary font-medium">
            Kasir: {activeFilters.cashier === 'all' ? 'Semua Kasir' : activeFilters.cashier}
          </span>
          <span className="px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-semibold">
            Status: Tervalidasi Supervisor
          </span>
        </div>

        <div className="relative w-full sm:w-64">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[16px] text-outline">
            search
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nota, kasir, alasan..."
            className="w-full pl-8 pr-3 py-1.5 bg-surface-container-low rounded-xl font-body-sm text-[12px] text-on-surface border border-outline-variant/30 focus:outline-none focus:bg-white"
          />
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div className="p-4 sm:p-5 rounded-2xl bg-secondary-container/30 border border-secondary-container/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-secondary text-white flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[24px]">policy</span>
          </div>
          <div>
            <p className="font-label-md font-bold text-primary">
              Ditemukan <span className="text-secondary">{filteredLogs.length} Transaksi Void</span>
            </p>
            <p className="font-body-sm text-[12px] text-on-surface-variant">
              Total nominal yang dibatalkan: <strong className="text-error font-currency-display">Rp{totalVoidAmount.toLocaleString('id-ID')}</strong> (1.4% dari total transaksi)
            </p>
          </div>
        </div>

        <span className="px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed font-bold text-[11px]">
          Immutable Audit Log • Tidak Dapat Dihapus
        </span>
      </div>

      {auditTab === 'system' && canViewAllSystemAudit ? (
        <div className="bg-surface-container-lowest rounded-3xl p-5 sm:p-6 shadow-sm border border-outline-variant/20 overflow-x-auto no-scrollbar">
          <table className="w-full text-left text-body-sm min-w-[760px]">
            <thead>
              <tr className="border-b border-surface-container-high text-outline text-[11px] font-bold uppercase tracking-wider">
                <th className="pb-3 pl-2">Waktu</th>
                <th className="pb-3">Aktor &amp; Role</th>
                <th className="pb-3">Aksi &amp; Modul</th>
                <th className="pb-3">Target</th>
                <th className="pb-3 pr-2">Rincian Aktivitas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-high/60">
              {systemAuditLogs.map((entry) => (
                <tr key={entry.id} className="hover:bg-surface-container-low transition-colors">
                  <td className="py-3 pl-2 text-[11px] font-mono text-outline whitespace-nowrap">{entry.timestamp}</td>
                  <td className="py-3">
                    <p className="font-bold text-primary text-xs">{entry.actorName}</p>
                    <span className="text-[10px] uppercase font-semibold text-secondary">{entry.actorRole}</span>
                  </td>
                  <td className="py-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        entry.severity === 'critical'
                          ? 'bg-red-100 text-red-800'
                          : entry.severity === 'warning'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-surface-container text-primary'
                      }`}
                    >
                      {entry.action}
                    </span>
                    <span className="block text-[10px] text-outline mt-0.5">{entry.module}</span>
                  </td>
                  <td className="py-3 text-xs font-semibold text-primary">{entry.target}</td>
                  <td className="py-3 pr-2 text-xs text-on-surface-variant">{entry.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
      /* Audit Log Master Table */
      <div className="bg-surface-container-lowest rounded-3xl p-5 sm:p-6 shadow-sm border border-outline-variant/20 overflow-x-auto no-scrollbar">
        <table className="w-full text-left text-body-sm min-w-[800px]">
          <thead>
            <tr className="border-b border-surface-container-high text-outline text-[11px] font-bold uppercase tracking-wider">
              <th className="pb-3 pl-2">No. Nota &amp; Log ID</th>
              <th className="pb-3">Waktu Kejadian</th>
              <th className="pb-3">Nominal Dibatalkan</th>
              <th className="pb-3">Kategori Alasan Void</th>
              <th className="pb-3">Kasir &amp; Supervisor (PIN)</th>
              <th className="pb-3">Investigasi</th>
              <th className="pb-3 pr-2 text-right">Rincian</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-container-high/60">
            {filteredLogs.map((log) => (
              <tr key={log.id} className="hover:bg-surface-container-low transition-colors">
                <td className="py-3.5 pl-2">
                  <span className="font-mono font-bold text-primary block text-[13px]">
                    {log.originalOrderNumber}
                  </span>
                  <span className="font-mono text-[11px] text-outline">{log.voidNumber}</span>
                </td>
                <td className="py-3.5 text-[12px] text-outline">
                  {log.voidTimestamp}
                </td>
                <td className="py-3.5">
                  <span className="font-currency-display font-bold text-error line-through text-[14px]">
                    Rp{log.voidAmount.toLocaleString('id-ID')}
                  </span>
                </td>
                <td className="py-3.5">
                  <span className="font-label-sm font-bold text-primary block">
                    {log.reasonCategory}
                  </span>
                  <span className="text-[11px] text-outline line-clamp-1 max-w-xs">
                    {log.detailedReason}
                  </span>
                </td>
                <td className="py-3.5">
                  <p className="font-semibold text-primary text-[12px]">{log.cashierName}</p>
                  <span className="text-[11px] text-secondary font-mono">
                    Otorisator: {log.authorizerName} (PIN #{log.authorizerPin})
                  </span>
                </td>
                <td className="py-3.5">
                  <span className="px-2.5 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed text-[10px] font-bold uppercase">
                    {log.investigationStatus}
                  </span>
                </td>
                <td className="py-3.5 pr-2 text-right">
                  <button
                    onClick={() => setSelectedVoidLog(log)}
                    className="px-3 py-1.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-primary font-label-sm text-[11px] font-bold transition-colors inline-flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-[16px]">visibility</span>
                    <span>Detail Riwayat</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      )}

      {/* Modals in Audit Flow */}
      {selectedVoidLog && (
        <VoidDetailModal
          voidLog={selectedVoidLog}
          onClose={() => setSelectedVoidLog(null)}
        />
      )}

      {isFilterModalOpen && (
        <VoidFilterModal
          currentFilters={activeFilters}
          onClose={() => setIsFilterModalOpen(false)}
          onApply={(filters) => setActiveFilters(filters)}
        />
      )}

      {isExportModalOpen && (
        <VoidExportModal
          onClose={() => setIsExportModalOpen(false)}
          onStartExport={handleStartExport}
        />
      )}

      {isProgressModalOpen && (
        <VoidExportProgressModal
          format={exportFormat}
          onFinish={handleProgressFinish}
          onCancel={() => setIsProgressModalOpen(false)}
        />
      )}

      {isDownloadModalOpen && (
        <VoidExportDownloadModal
          format={exportFormat}
          onClose={() => setIsDownloadModalOpen(false)}
        />
      )}
    </div>
  );
};
