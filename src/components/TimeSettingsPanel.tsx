import { RefreshCw } from 'lucide-react';
import type {
  DateFormatStyle,
  TimeCalculationMode,
  TimeConfig,
  TimeZoneSuffix,
} from '../types/guidance';
import { formatHariTanggal, formatTimeRange } from '../utils/timeUtils';

interface TimeSettingsPanelProps {
  timeConfig: TimeConfig;
  onUpdateTimeConfig: (patch: Partial<TimeConfig>) => void;
  onRecalculateAll: () => void;
}

const MODE_OPTIONS: {
  id: TimeCalculationMode;
  title: string;
  description: string;
}[] = [
  {
    id: 'chain-per-date',
    title: 'Berurutan Otomatis per Tanggal',
    description:
      'Sesi pertama di setiap tanggal dimulai dari Jam Mulai Default. Sesi berikutnya di tanggal yang sama otomatis menyambung setelah durasi sesi + jeda.',
  },
  {
    id: 'fixed-start',
    title: 'Jam Mulai Seragam',
    description:
      'Setiap sesi dimulai pada Jam Mulai Default (kecuali Anda mengunci jam khusus di baris tertentu), lalu jam selesai dihitung otomatis dari durasi.',
  },
  {
    id: 'manual-per-row',
    title: 'Atur Jam Mulai per Baris',
    description:
      'Setiap baris menyimpan jam mulainya sendiri, sementara jam selesai tetap dihitung otomatis berdasarkan durasi sesi.',
  },
];

export function TimeSettingsPanel({
  timeConfig,
  onUpdateTimeConfig,
  onRecalculateAll,
}: TimeSettingsPanelProps) {
  const sampleDate = '2026-12-07';

  return (
    <div className="max-w-3xl space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-lg font-semibold text-slate-900">
          Pengaturan Waktu Otomatis & Format Penulisan
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Atur logika perhitungan jam selesai berdasarkan durasi sesi serta
          format tampilan tanggal dan waktu untuk ekspor Word.
        </p>
      </div>

      {/* Mode Perhitungan Waktu */}
      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-slate-900">
          Mode Penjadwalan Waktu
        </h3>
        <div className="grid grid-cols-1 gap-3">
          {MODE_OPTIONS.map((opt) => {
            const active = timeConfig.mode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onUpdateTimeConfig({ mode: opt.id })}
                className={`w-full rounded-lg border p-4 text-left transition-colors ${
                  active
                    ? 'border-blue-600 bg-blue-50/50'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm font-semibold text-slate-900">
                    {opt.title}
                  </span>
                  <span
                    className={`text-xs font-medium ${
                      active ? 'text-blue-700' : 'text-slate-400'
                    }`}
                  >
                    {active ? 'Aktif' : 'Pilih'}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {opt.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Parameter Durasi & Jam */}
      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <h3 className="text-sm font-semibold text-slate-900">
          Parameter Durasi Sesi
        </h3>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Jam Mulai Default
            </label>
            <input
              type="time"
              value={timeConfig.defaultStartTime}
              onChange={(e) =>
                onUpdateTimeConfig({ defaultStartTime: e.target.value })
              }
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Durasi Default (menit)
            </label>
            <input
              type="number"
              min={5}
              max={480}
              step={5}
              value={timeConfig.defaultDurationMinutes}
              onChange={(e) =>
                onUpdateTimeConfig({
                  defaultDurationMinutes: Math.max(
                    5,
                    Number(e.target.value) || 30
                  ),
                })
              }
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Jeda Antar Sesi (menit)
            </label>
            <input
              type="number"
              min={0}
              max={180}
              step={5}
              value={timeConfig.breakMinutes}
              onChange={(e) =>
                onUpdateTimeConfig({
                  breakMinutes: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <p className="text-xs text-slate-500">
            Contoh hasil kolom Waktu:{' '}
            <span className="font-mono font-semibold text-slate-800 tabular-nums">
              {formatTimeRange(
                timeConfig.defaultStartTime,
                timeConfig.defaultDurationMinutes,
                timeConfig.timezone,
                timeConfig.includeDurationInWord
              )}
            </span>
          </p>
          <button
            type="button"
            onClick={onRecalculateAll}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Terapkan & Hitung Ulang Semua Baris</span>
          </button>
        </div>
      </section>

      {/* Format Tanggal & Zona Waktu */}
      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <h3 className="text-sm font-semibold text-slate-900">
          Format Kolom Hari/Tanggal & Waktu di Dokumen Word
        </h3>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Format Hari / Tanggal
            </label>
            <select
              value={timeConfig.dateFormat}
              onChange={(e) =>
                onUpdateTimeConfig({
                  dateFormat: e.target.value as DateFormatStyle,
                })
              }
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              <option value="long">
                Nama Bulan Lengkap ({formatHariTanggal(sampleDate, 'long')})
              </option>
              <option value="short-month">
                Bulan Singkat ({formatHariTanggal(sampleDate, 'short-month')})
              </option>
              <option value="numeric">
                Angka ({formatHariTanggal(sampleDate, 'numeric')})
              </option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Zona Waktu Indonesia
            </label>
            <select
              value={timeConfig.timezone}
              onChange={(e) =>
                onUpdateTimeConfig({
                  timezone: e.target.value as TimeZoneSuffix,
                })
              }
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              <option value="WIB">WIB (Waktu Indonesia Barat)</option>
              <option value="WITA">WITA (Waktu Indonesia Tengah)</option>
              <option value="WIT">WIT (Waktu Indonesia Timur)</option>
              <option value="">Tanpa label zona waktu</option>
            </select>
          </div>
        </div>

        <div className="mt-4">
          <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={timeConfig.includeDurationInWord}
              onChange={(e) =>
                onUpdateTimeConfig({ includeDurationInWord: e.target.checked })
              }
              className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
            />
            <span>
              Sertakan keterangan durasi (contoh: <span className="font-mono text-xs">(45 mnt)</span>) di kolom Waktu pada dokumen Word
            </span>
          </label>
        </div>
      </section>
    </div>
  );
}
