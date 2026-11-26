import React from 'react';
import { Clock, LogIn, LogOut } from 'lucide-react';
import { useCafe } from '../../context/CafeContext';
import { DashboardLayout } from '../../components/shared/DashboardLayout';

export const AttendancePage: React.FC = () => {
  const { attendanceRecords, checkInStaff, checkOutStaff, updateAttendanceStatus } = useCafe();

  return (
    <DashboardLayout role="manager">
      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-6xl mx-auto">
        <div>
          <h1 className="font-headline-md text-2xl font-bold text-primary flex items-center gap-2">
            <Clock className="w-6 h-6 text-violet-700" />
            Kehadiran &amp; Jadwal Shift Staf
          </h1>
          <p className="text-xs text-on-surface-variant mt-0.5">
            Pantau absensi check-in / check-out harian dan kelola status kehadiran tim operasional.
          </p>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant/40 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[700px]">
              <thead className="bg-surface-container-low border-b border-outline-variant/30 text-[10px] uppercase text-outline">
                <tr>
                  <th className="px-4 py-3">Staf</th>
                  <th className="px-4 py-3">Shift Terjadwal</th>
                  <th className="px-4 py-3">Check-In</th>
                  <th className="px-4 py-3">Check-Out</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/20">
                {attendanceRecords.map((rec) => (
                  <tr key={rec.id} className="hover:bg-surface-container-low/50">
                    <td className="px-4 py-3">
                      <p className="font-bold text-primary">{rec.staffName}</p>
                      <p className="text-[10px] text-outline uppercase">{rec.staffId} • {rec.role}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-primary">{rec.shift}</span>
                      <span className="block text-[10px] text-on-surface-variant">{rec.scheduledTime}</span>
                    </td>
                    <td className="px-4 py-3 font-mono">{rec.checkInTime || '—'}</td>
                    <td className="px-4 py-3 font-mono">{rec.checkOutTime || '—'}</td>
                    <td className="px-4 py-3">
                      <select
                        value={rec.status}
                        onChange={(e) => updateAttendanceStatus(rec.id, e.target.value as any)}
                        className="px-2.5 py-1 rounded-lg bg-surface-container-low border border-outline-variant/40 font-bold text-[11px]"
                      >
                        <option value="hadir">Hadir</option>
                        <option value="terlambat">Terlambat</option>
                        <option value="izin">Izin</option>
                        <option value="belum_hadir">Belum Hadir</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1.5">
                        {!rec.checkInTime && (
                          <button
                            onClick={() => checkInStaff(rec.staffId)}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white font-bold inline-flex items-center gap-1"
                          >
                            <LogIn className="w-3.5 h-3.5" /> Check-In
                          </button>
                        )}
                        {rec.checkInTime && !rec.checkOutTime && (
                          <button
                            onClick={() => checkOutStaff(rec.staffId)}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-700 text-white font-bold inline-flex items-center gap-1"
                          >
                            <LogOut className="w-3.5 h-3.5" /> Check-Out
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AttendancePage;
