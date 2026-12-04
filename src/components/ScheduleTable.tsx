import {
  ArrowDown,
  ArrowUp,
  CalendarPlus,
  Copy,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import type {
  GuidanceSession,
  TimeCalculationMode,
  TimeConfig,
} from '../types/guidance';
import {
  formatHariTanggal,
  formatTimeRange,
} from '../utils/timeUtils';

interface ScheduleTableProps {
  sessions: GuidanceSession[];
  timeConfig: TimeConfig;
  onUpdateTimeConfig: (patch: Partial<TimeConfig>, resetCustomStarts?: boolean) => void;
  onRecalculateAll: () => void;
  onAddSession: () => void;
  onUpdateSession: (id: string, patch: Partial<GuidanceSession>) => void;
  onDeleteSession: (id: string) => void;
  onDuplicateSession: (id: string) => void;
  onMoveSession: (id: string, direction: 'up' | 'down') => void;
  onOpenBatchModal: () => void;
}

const DURATION_QUICK_OPTIONS = [15, 30, 45, 60, 90, 120];

export function ScheduleTable({
  sessions,
  timeConfig,
  onUpdateTimeConfig,
  onRecalculateAll,
  onAddSession,
  onUpdateSession,
  onDeleteSession,
  onDuplicateSession,
  onMoveSession,
  onOpenBatchModal,
}: ScheduleTableProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredSessions = sessions
    .map((session, originalIndex) => ({ session, originalIndex }))
    .filter(({ session }) => {
      if (!normalizedQuery) return true;
      const formattedDate = formatHariTanggal(
        session.date,
        timeConfig.dateFormat
      ).toLowerCase();
      return (
        session.materi.toLowerCase().includes(normalizedQuery) ||
        formattedDate.includes(normalizedQuery) ||
        session.date.includes(normalizedQuery)
      );
    });

  return (
    <div className="space-y-5">
      {/* Quick Automatic Time Control Bar */}
      <section
        aria-label="Pengaturan Durasi & Waktu Otomatis"
        className="rounded-lg border border-slate-200 bg-white p-4"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-end sm:gap-4">
            <div>
              <label
                htmlFor="quick-start-time"
                className="block text-xs font-medium text-slate-600"
              >
                Jam Mulai Default
              </label>
              <input
                id="quick-start-time"
                type="time"
                value={timeConfig.defaultStartTime}
                onChange={(e) =>
                  onUpdateTimeConfig({ defaultStartTime: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none sm:w-32"
              />
            </div>

            <div>
              <label
                htmlFor="quick-duration"
                className="block text-xs font-medium text-slate-600"
              >
                Durasi Sesi (menit)
              </label>
              <div className="mt-1 flex items-center gap-1.5">
                <input
                  id="quick-duration"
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
                  className="w-20 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
                />
                <select
                  aria-label="Pilih preset durasi"
                  value={
                    DURATION_QUICK_OPTIONS.includes(
                      timeConfig.defaultDurationMinutes
                    )
                      ? String(timeConfig.defaultDurationMinutes)
                      : 'custom'
                  }
                  onChange={(e) => {
                    if (e.target.value !== 'custom') {
                      onUpdateTimeConfig({
                        defaultDurationMinutes: Number(e.target.value),
                      });
                    }
                  }}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
                >
                  {DURATION_QUICK_OPTIONS.map((mins) => (
                    <option key={mins} value={mins}>
                      {mins} mnt
                    </option>
                  ))}
                  {!DURATION_QUICK_OPTIONS.includes(
                    timeConfig.defaultDurationMinutes
                  ) && <option value="custom">Kustom</option>}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="quick-break"
                className="block text-xs font-medium text-slate-600"
              >
                Jeda Antar Sesi (mnt)
              </label>
              <input
                id="quick-break"
                type="number"
                min={0}
                max={180}
                step={5}
                value={timeConfig.breakMinutes}
                disabled={timeConfig.mode !== 'chain-per-date'}
                onChange={(e) =>
                  onUpdateTimeConfig({
                    breakMinutes: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none disabled:bg-slate-100 disabled:text-slate-400 sm:w-28"
              />
            </div>

            <div>
              <label
                htmlFor="quick-mode"
                className="block text-xs font-medium text-slate-600"
              >
                Mode Hitung Waktu
              </label>
              <select
                id="quick-mode"
                value={timeConfig.mode}
                onChange={(e) =>
                  onUpdateTimeConfig({
                    mode: e.target.value as TimeCalculationMode,
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none sm:w-52"
              >
                <option value="chain-per-date">Berurutan per Tanggal</option>
                <option value="fixed-start">Jam Mulai Seragam</option>
                <option value="manual-per-row">Atur Jam per Baris</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onRecalculateAll}
              title="Reset penyesuaian jam manual dan hitung ulang semua waktu otomatis"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <RefreshCw className="h-3.5 w-3.5 text-slate-500" />
              <span>Susun Ulang Waktu</span>
            </button>
            <button
              type="button"
              onClick={onOpenBatchModal}
              className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50/70 px-3 py-1.5 text-xs font-medium text-blue-800 transition-colors hover:bg-blue-100/80 whitespace-nowrap shrink-0"
            >
              <CalendarPlus className="h-3.5 w-3.5 text-blue-700" />
              <span>Generate Jadwal Otomatis</span>
            </button>
          </div>
        </div>
      </section>

      {/* Toolbar: Search & Add Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari materi atau tanggal..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={onAddSession}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>Tambah Sesi</span>
        </button>
      </div>

      {/* Main Schedule & Journal Table */}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        {sessions.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-base font-semibold text-slate-900">
              Belum ada sesi bimbingan tercatat
            </p>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
              Tambahkan sesi satu per satu atau gunakan generator otomatis untuk
              membuat rangkaian jadwal beserta waktu berbasis durasi.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onAddSession}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800"
              >
                <Plus className="h-4 w-4" />
                <span>Tambah Sesi Pertama</span>
              </button>
              <button
                type="button"
                onClick={onOpenBatchModal}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                <CalendarPlus className="h-4 w-4 text-slate-500" />
                <span>Generate Jadwal Otomatis</span>
              </button>
            </div>
          </div>
        ) : filteredSessions.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-800">
              Tidak ada sesi yang cocok dengan pencarian &ldquo;{searchQuery}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="mt-3 text-xs font-medium text-blue-700 hover:underline"
            >
              Tampilkan semua sesi
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wide text-slate-600 uppercase">
                  <th className="w-14 px-3 py-3 text-center">NO</th>
                  <th className="w-56 px-3 py-3">Hari / Tanggal</th>
                  <th className="px-3 py-3">Materi</th>
                  <th className="w-64 px-3 py-3">Waktu (Otomatis)</th>
                  <th className="w-32 px-3 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredSessions.map(({ session, originalIndex }) => {
                  const formattedDate = formatHariTanggal(
                    session.date,
                    timeConfig.dateFormat
                  );
                  const formattedTime = formatTimeRange(
                    session.startTime,
                    session.durationMinutes,
                    timeConfig.timezone
                  );

                  return (
                    <tr
                      key={session.id}
                      className="group align-top transition-colors hover:bg-slate-50/80"
                    >
                      {/* NO */}
                      <td className="px-3 py-3.5 text-center font-mono text-sm font-medium text-slate-600 tabular-nums">
                        {originalIndex + 1}
                      </td>

                      {/* Hari / Tanggal */}
                      <td className="px-3 py-3">
                        <input
                          type="date"
                          aria-label={`Tanggal sesi ${originalIndex + 1}`}
                          value={session.date}
                          onChange={(e) =>
                            onUpdateSession(session.id, {
                              date: e.target.value,
                            })
                          }
                          className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 tabular-nums focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
                        />
                        <div className="mt-1.5 text-xs font-medium text-slate-700">
                          {formattedDate}
                        </div>
                      </td>

                      {/* Materi */}
                      <td className="px-3 py-3">
                        <textarea
                          rows={2}
                          aria-label={`Materi sesi ${originalIndex + 1}`}
                          value={session.materi}
                          onChange={(e) =>
                            onUpdateSession(session.id, {
                              materi: e.target.value,
                            })
                          }
                          placeholder="Tuliskan pokok bahasan atau hasil bimbingan..."
                          className="w-full resize-y rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none"
                        />
                      </td>

                      {/* Waktu (Otomatis dari Jam Mulai + Durasi) */}
                      <td className="px-3 py-3">
                        <div className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                          {formattedTime}
                        </div>
                        <div className="mt-1.5 flex items-center gap-1.5">
                          <input
                            type="time"
                            aria-label={`Jam mulai sesi ${originalIndex + 1}`}
                            value={session.startTime}
                            onChange={(e) =>
                              onUpdateSession(session.id, {
                                startTime: e.target.value,
                                customStartTime: true,
                              })
                            }
                            className="w-24 rounded border border-slate-200 bg-slate-50 px-1.5 py-1 font-mono text-xs text-slate-800 tabular-nums focus:border-blue-600 focus:bg-white focus:outline-none"
                          />
                          <div className="flex items-center rounded border border-slate-200 bg-slate-50 px-1.5 py-1 focus-within:border-blue-600 focus-within:bg-white">
                            <input
                              type="number"
                              min={5}
                              max={480}
                              step={5}
                              aria-label={`Durasi menit sesi ${originalIndex + 1}`}
                              value={session.durationMinutes}
                              onChange={(e) => {
                                const val = Math.max(
                                  5,
                                  Number(e.target.value) || 5
                                );
                                onUpdateSession(session.id, {
                                  durationMinutes: val,
                                  useDefaultDuration: false,
                                });
                              }}
                              className="w-11 bg-transparent font-mono text-xs text-slate-800 tabular-nums focus:outline-none"
                            />
                            <span className="text-[11px] text-slate-500">
                              mnt
                            </span>
                          </div>
                          {(session.customStartTime ||
                            !session.useDefaultDuration) && (
                            <button
                              type="button"
                              title="Kembalikan ke pengaturan waktu & durasi default"
                              onClick={() =>
                                onUpdateSession(session.id, {
                                  customStartTime: false,
                                  useDefaultDuration: true,
                                })
                              }
                              className="rounded p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-blue-700"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                        <p className="mt-1 text-[11px] text-slate-500">
                          {session.customStartTime ? 'Jam mulai kustom' : 'Otomatis'}
                          <span aria-hidden="true"> · </span>
                          {session.useDefaultDuration
                            ? 'Durasi default'
                            : 'Durasi kustom'}
                        </p>
                      </td>

                      {/* Aksi */}
                      <td className="px-3 py-3 text-right">
                        <div className="inline-flex items-center justify-end gap-0.5">
                          <button
                            type="button"
                            onClick={() => onMoveSession(session.id, 'up')}
                            disabled={originalIndex === 0 || Boolean(normalizedQuery)}
                            title="Geser ke atas"
                            aria-label="Geser ke atas"
                            className="rounded p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
                          >
                            <ArrowUp className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onMoveSession(session.id, 'down')}
                            disabled={
                              originalIndex === sessions.length - 1 ||
                              Boolean(normalizedQuery)
                            }
                            title="Geser ke bawah"
                            aria-label="Geser ke bawah"
                            className="rounded p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
                          >
                            <ArrowDown className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDuplicateSession(session.id)}
                            title="Duplikasi sesi"
                            aria-label="Duplikasi sesi"
                            className="rounded p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                          >
                            <Copy className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteSession(session.id)}
                            title="Hapus sesi"
                            aria-label="Hapus sesi"
                            className="rounded p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
