import { CalendarPlus, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { GuidanceSession, TimeConfig } from '../types/guidance';
import {
  createId,
  formatHariTanggal,
  formatTimeRange,
  generateBatchDates,
  recalculateSessions,
  type BatchIntervalPattern,
} from '../utils/timeUtils';

interface BatchScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  timeConfig: TimeConfig;
  existingCount: number;
  onApply: (sessions: GuidanceSession[], replaceExisting: boolean) => void;
}

export function BatchScheduleModal({
  isOpen,
  onClose,
  timeConfig,
  existingCount,
  onApply,
}: BatchScheduleModalProps) {
  const [startDate, setStartDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [count, setCount] = useState(6);
  const [pattern, setPattern] = useState<BatchIntervalPattern>('weekly');
  const [customIntervalDays, setCustomIntervalDays] = useState(3);
  const [skipWeekends, setSkipWeekends] = useState(true);
  const [startTime, setStartTime] = useState(timeConfig.defaultStartTime);
  const [durationMinutes, setDurationMinutes] = useState(
    timeConfig.defaultDurationMinutes
  );
  const [breakMinutes, setBreakMinutes] = useState(timeConfig.breakMinutes);
  const [materiTemplate, setMateriTemplate] = useState(
    'Pertemuan Bimbingan ke-{n} — Pembahasan dan evaluasi progres'
  );
  const [replaceExisting, setReplaceExisting] = useState(false);

  const previewSessions = useMemo(() => {
    const dates = generateBatchDates(
      startDate,
      count,
      pattern,
      customIntervalDays,
      skipWeekends
    );

    const raw: GuidanceSession[] = dates.map((date, idx) => {
      const seqNum = replaceExisting ? idx + 1 : existingCount + idx + 1;
      const materi = materiTemplate.trim()
        ? materiTemplate.replace(/\{n\}/g, String(seqNum))
        : `Pertemuan Bimbingan ke-${seqNum}`;

      return {
        id: createId(),
        date,
        materi,
        startTime,
        durationMinutes,
        useDefaultDuration: durationMinutes === timeConfig.defaultDurationMinutes,
        customStartTime: false,
      };
    });

    const tempConfig: TimeConfig = {
      ...timeConfig,
      defaultStartTime: startTime,
      defaultDurationMinutes: durationMinutes,
      breakMinutes,
      mode: pattern === 'same-day' ? 'chain-per-date' : timeConfig.mode,
    };

    return recalculateSessions(raw, tempConfig, { resetCustomStartTimes: true });
  }, [
    startDate,
    count,
    pattern,
    customIntervalDays,
    skipWeekends,
    startTime,
    durationMinutes,
    breakMinutes,
    materiTemplate,
    replaceExisting,
    existingCount,
    timeConfig,
  ]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onApply(previewSessions, replaceExisting);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="batch-modal-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <CalendarPlus className="h-5 w-5 text-blue-700" />
            <h2
              id="batch-modal-title"
              className="text-base font-semibold text-slate-900"
            >
              Generate Jadwal Bimbingan Otomatis
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Tanggal Mulai
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Jumlah Sesi yang Dibuat
              </label>
              <input
                type="number"
                min={1}
                max={40}
                value={count}
                onChange={(e) => setCount(Math.max(1, Math.min(40, Number(e.target.value) || 1)))}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Pola Tanggal Sesi
              </label>
              <select
                value={pattern}
                onChange={(e) => setPattern(e.target.value as BatchIntervalPattern)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
              >
                <option value="weekly">Mingguan (Setiap 7 hari)</option>
                <option value="same-day">Hari yang Sama (Berurutan otomatis)</option>
                <option value="daily">Harian (Setiap hari)</option>
                <option value="custom-days">Interval Kustom (Setiap N hari)</option>
              </select>
            </div>

            {pattern === 'custom-days' ? (
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Jarak Hari Antar Sesi
                </label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={customIntervalDays}
                  onChange={(e) =>
                    setCustomIntervalDays(Math.max(1, Number(e.target.value) || 1))
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
                />
              </div>
            ) : (
              <div className="flex items-end pb-2">
                <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={skipWeekends}
                    disabled={pattern === 'same-day'}
                    onChange={(e) => setSkipWeekends(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                  />
                  <span>Lewati akhir pekan (Sabtu & Minggu)</span>
                </label>
              </div>
            )}

            <div className="grid grid-cols-3 gap-3 sm:col-span-2">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Jam Mulai
                </label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Durasi (menit)
                </label>
                <input
                  type="number"
                  min={5}
                  max={360}
                  step={5}
                  value={durationMinutes}
                  onChange={(e) =>
                    setDurationMinutes(Math.max(5, Number(e.target.value) || 30))
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Jeda Sesi (menit)
                </label>
                <input
                  type="number"
                  min={0}
                  max={120}
                  step={5}
                  value={breakMinutes}
                  onChange={(e) =>
                    setBreakMinutes(Math.max(0, Number(e.target.value) || 0))
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-700">
                Format Materi Awal (gunakan <code className="font-mono text-blue-700">{'{n}'}</code> untuk nomor urut)
              </label>
              <input
                type="text"
                value={materiTemplate}
                onChange={(e) => setMateriTemplate(e.target.value)}
                placeholder="Contoh: Pertemuan Bimbingan ke-{n}"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
              />
            </div>
          </div>

          {/* Live Preview */}
          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-xs font-semibold tracking-wide text-slate-600 uppercase">
                Pratinjau Jadwal ({previewSessions.length} Sesi)
              </h3>
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={replaceExisting}
                  onChange={(e) => setReplaceExisting(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-slate-300 text-blue-700"
                />
                <span>Ganti seluruh daftar sesi saat ini</span>
              </label>
            </div>
            <div className="max-h-52 overflow-y-auto rounded-lg border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 border-b border-slate-200 bg-slate-50 text-slate-600">
                  <tr>
                    <th className="w-10 px-3 py-2 text-center font-semibold">NO</th>
                    <th className="px-3 py-2 font-semibold">Hari / Tanggal</th>
                    <th className="px-3 py-2 font-semibold">Materi</th>
                    <th className="px-3 py-2 text-right font-semibold">Waktu Otomatis</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {previewSessions.map((item, idx) => (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="px-3 py-2 text-center font-mono text-slate-500 tabular-nums">
                        {replaceExisting ? idx + 1 : existingCount + idx + 1}
                      </td>
                      <td className="px-3 py-2 text-slate-900 whitespace-nowrap">
                        {formatHariTanggal(item.date, timeConfig.dateFormat)}
                      </td>
                      <td className="max-w-xs truncate px-3 py-2 text-slate-600">
                        {item.materi}
                      </td>
                      <td className="px-3 py-2 text-right font-mono text-slate-800 whitespace-nowrap tabular-nums">
                        {formatTimeRange(
                          item.startTime,
                          item.durationMinutes,
                          timeConfig.timezone
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800"
            >
              {replaceExisting
                ? `Terapkan ${previewSessions.length} Sesi Baru`
                : `Tambahkan ${previewSessions.length} Sesi`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
