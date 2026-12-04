import {
  FileDown,
  FileText,
  FolderPlus,
  Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { BatchScheduleModal } from './components/BatchScheduleModal';
import { IdentityPanel } from './components/IdentityPanel';
import { ScheduleTable } from './components/ScheduleTable';
import { TimeSettingsPanel } from './components/TimeSettingsPanel';
import { WordPreview } from './components/WordPreview';
import {
  createEmptyJournal,
  createSameDayBatchPreset,
  createSmaDefaultPreset,
} from './data/presets';
import type {
  ActiveView,
  DocumentIdentity,
  GuidanceJournal,
  GuidanceSession,
  TimeConfig,
} from './types/guidance';
import {
  createId,
  formatHariTanggal,
  formatTotalDuration,
  recalculateSessions,
} from './utils/timeUtils';
import { exportJournalToWord } from './utils/wordExport';

const STORAGE_KEY = 'jurnal_bimbingan_sma_v1';

interface StoredWorkspace {
  activeJournalId: string;
  journals: GuidanceJournal[];
}

function loadInitialWorkspace(): StoredWorkspace {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoredWorkspace;
      if (
        parsed &&
        Array.isArray(parsed.journals) &&
        parsed.journals.length > 0
      ) {
        return {
          activeJournalId:
            parsed.activeJournalId || parsed.journals[0].id,
          journals: parsed.journals,
        };
      }
    }
  } catch {
    // Fallback to default preset
  }

  const defaultJournal = createSmaDefaultPreset();
  return {
    activeJournalId: defaultJournal.id,
    journals: [defaultJournal],
  };
}

const NAV_ITEMS: { id: ActiveView; label: string }[] = [
  { id: 'editor', label: 'Jadwal & Materi' },
  { id: 'time-settings', label: 'Pengaturan Waktu' },
  { id: 'identity', label: 'Identitas Dokumen' },
  { id: 'preview', label: 'Pratinjau Word' },
];

export default function App() {
  const [workspace, setWorkspace] = useState<StoredWorkspace>(
    loadInitialWorkspace
  );
  const [activeView, setActiveView] = useState<ActiveView>('editor');
  const [isBatchOpen, setIsBatchOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(workspace));
    } catch {
      // Ignore storage quota errors
    }
  }, [workspace]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 3200);
    return () => clearTimeout(timer);
  }, [notice]);

  const activeJournal = useMemo(() => {
    return (
      workspace.journals.find((j) => j.id === workspace.activeJournalId) ??
      workspace.journals[0]
    );
  }, [workspace]);

  const updateActiveJournal = (
    updater: (journal: GuidanceJournal) => GuidanceJournal
  ) => {
    setWorkspace((prev) => ({
      ...prev,
      journals: prev.journals.map((j) =>
        j.id === activeJournal.id
          ? { ...updater(j), updatedAt: new Date().toISOString() }
          : j
      ),
    }));
  };

  const handleUpdateTimeConfig = (
    patch: Partial<TimeConfig>,
    resetCustomStarts = false
  ) => {
    updateActiveJournal((journal) => {
      const nextConfig: TimeConfig = { ...journal.timeConfig, ...patch };
      return {
        ...journal,
        timeConfig: nextConfig,
        sessions: recalculateSessions(journal.sessions, nextConfig, {
          resetCustomStartTimes: resetCustomStarts,
        }),
      };
    });
  };

  const handleRecalculateAll = () => {
    updateActiveJournal((journal) => ({
      ...journal,
      sessions: recalculateSessions(journal.sessions, journal.timeConfig, {
        resetCustomStartTimes: true,
      }),
    }));
    setNotice('Waktu seluruh sesi telah dihitung ulang secara otomatis.');
  };

  const handleAddSession = () => {
    updateActiveJournal((journal) => {
      const lastSession = journal.sessions[journal.sessions.length - 1];
      let nextDate = new Date().toISOString().slice(0, 10);

      if (lastSession?.date) {
        nextDate = lastSession.date;
      }

      const newSession: GuidanceSession = {
        id: createId(),
        date: nextDate,
        materi: '',
        startTime: journal.timeConfig.defaultStartTime,
        durationMinutes: journal.timeConfig.defaultDurationMinutes,
        useDefaultDuration: true,
        customStartTime: false,
      };

      const updatedSessions = recalculateSessions(
        [...journal.sessions, newSession],
        journal.timeConfig
      );

      return {
        ...journal,
        sessions: updatedSessions,
      };
    });
  };

  const handleUpdateSession = (
    id: string,
    patch: Partial<GuidanceSession>
  ) => {
    updateActiveJournal((journal) => {
      const mapped = journal.sessions.map((s) =>
        s.id === id ? { ...s, ...patch } : s
      );
      return {
        ...journal,
        sessions: recalculateSessions(mapped, journal.timeConfig),
      };
    });
  };

  const handleDeleteSession = (id: string) => {
    updateActiveJournal((journal) => {
      const filtered = journal.sessions.filter((s) => s.id !== id);
      return {
        ...journal,
        sessions: recalculateSessions(filtered, journal.timeConfig),
      };
    });
  };

  const handleDuplicateSession = (id: string) => {
    updateActiveJournal((journal) => {
      const idx = journal.sessions.findIndex((s) => s.id === id);
      if (idx === -1) return journal;
      const source = journal.sessions[idx];
      const clone: GuidanceSession = {
        ...source,
        id: createId(),
        customStartTime: false,
      };
      const next = [...journal.sessions];
      next.splice(idx + 1, 0, clone);
      return {
        ...journal,
        sessions: recalculateSessions(next, journal.timeConfig),
      };
    });
  };

  const handleMoveSession = (id: string, direction: 'up' | 'down') => {
    updateActiveJournal((journal) => {
      const idx = journal.sessions.findIndex((s) => s.id === id);
      if (idx === -1) return journal;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= journal.sessions.length) return journal;

      const next = [...journal.sessions];
      const [item] = next.splice(idx, 1);
      next.splice(targetIdx, 0, item);

      return {
        ...journal,
        sessions: recalculateSessions(next, journal.timeConfig),
      };
    });
  };

  const handleApplyBatch = (
    newSessions: GuidanceSession[],
    replaceExisting: boolean
  ) => {
    updateActiveJournal((journal) => {
      const combined = replaceExisting
        ? newSessions
        : [...journal.sessions, ...newSessions];
      return {
        ...journal,
        sessions: recalculateSessions(combined, journal.timeConfig),
      };
    });
    setNotice(`${newSessions.length} sesi berhasil ditambahkan ke jadwal.`);
  };

  const handleUpdateIdentity = (patch: Partial<DocumentIdentity>) => {
    updateActiveJournal((journal) => ({
      ...journal,
      identity: { ...journal.identity, ...patch },
    }));
  };

  const handleCreateNewJournal = () => {
    const created = createEmptyJournal(
      `Jurnal Bimbingan ${workspace.journals.length + 1}`
    );
    setWorkspace((prev) => ({
      activeJournalId: created.id,
      journals: [...prev.journals, created],
    }));
    setActiveView('editor');
    setNotice('Jurnal bimbingan baru dibuat.');
  };

  const handleDeleteJournal = (journalId: string) => {
    if (workspace.journals.length <= 1) return;
    setWorkspace((prev) => {
      const remaining = prev.journals.filter((j) => j.id !== journalId);
      const nextActive =
        prev.activeJournalId === journalId
          ? remaining[0].id
          : prev.activeJournalId;
      return {
        activeJournalId: nextActive,
        journals: remaining,
      };
    });
  };

  const handleLoadPreset = (type: 'sma-snbt' | 'same-day') => {
    const preset =
      type === 'sma-snbt' ? createSmaDefaultPreset() : createSameDayBatchPreset();
    const freshPreset: GuidanceJournal = {
      ...preset,
      id: createId(),
    };
    setWorkspace((prev) => ({
      activeJournalId: freshPreset.id,
      journals: [...prev.journals, freshPreset],
    }));
    setActiveView('editor');
    setNotice(`Template "${freshPreset.name}" dimuat.`);
  };

  const handleExportWord = async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      await exportJournalToWord(activeJournal);
      setNotice('File Word (.docx) berhasil dibuat dan diunduh.');
    } catch {
      setNotice('Gagal mengekspor dokumen Word. Silakan coba lagi.');
    } finally {
      setIsExporting(false);
    }
  };

  const totalDurationMinutes = useMemo(
    () =>
      activeJournal.sessions.reduce(
        (sum, s) => sum + (Number(s.durationMinutes) || 0),
        0
      ),
    [activeJournal.sessions]
  );

  const lastSessionDate =
    activeJournal.sessions[activeJournal.sessions.length - 1]?.date;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="no-print border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveView('editor');
            }}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Jurnal Bimbingan
          </a>

          {/* Zone 2: 4 single-line navigation links */}
          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-6 md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveView(item.id)}
                  className={`border-b-2 py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'border-blue-700 text-blue-700'
                      : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleExportWord}
              disabled={isExporting}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-800 disabled:opacity-60 whitespace-nowrap shrink-0 sm:text-sm"
            >
              <FileDown className="h-4 w-4" />
              <span>
                {isExporting ? 'Mengekspor...' : 'Export Word (.docx)'}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Strip */}
        <nav
          aria-label="Navigasi mobile"
          className="flex items-center gap-4 overflow-x-auto border-t border-slate-100 px-4 py-2 md:hidden"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveView(item.id)}
                className={`text-xs font-medium whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'font-semibold text-blue-700'
                    : 'text-slate-600'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Workspace */}
      <div className="mx-auto flex max-w-[1440px] flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8">
        {/* Sidebar */}
        <aside className="no-print w-full shrink-0 space-y-6 lg:w-64">
          {/* Daftar Jurnal */}
          <section className="rounded-lg border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                Daftar Jurnal
              </h2>
              <button
                type="button"
                onClick={handleCreateNewJournal}
                title="Buat jurnal bimbingan baru"
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0"
              >
                <FolderPlus className="h-3.5 w-3.5" />
                <span>Baru</span>
              </button>
            </div>

            <ul className="mt-3 space-y-1">
              {workspace.journals.map((journal) => {
                const isSelected = journal.id === activeJournal.id;
                return (
                  <li key={journal.id} className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        setWorkspace((prev) => ({
                          ...prev,
                          activeJournalId: journal.id,
                        }))
                      }
                      className={`flex min-w-0 flex-1 items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm transition-colors ${
                        isSelected
                          ? 'bg-blue-50 font-semibold text-blue-800'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <FileText
                        className={`h-4 w-4 shrink-0 ${
                          isSelected ? 'text-blue-700' : 'text-slate-400'
                        }`}
                      />
                      <span className="truncate">{journal.name}</span>
                    </button>
                    {workspace.journals.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleDeleteJournal(journal.id)}
                        title="Hapus jurnal ini"
                        aria-label={`Hapus ${journal.name}`}
                        className="rounded p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Ringkasan Statis (Zero-Pill Unboxed Metadata) */}
          <section className="rounded-lg border border-slate-200 bg-white p-4">
            <h2 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Ringkasan Sesi
            </h2>
            <dl className="mt-3 divide-y divide-slate-100 text-sm">
              <div className="flex items-center justify-between py-2">
                <dt className="text-slate-500">Jumlah Sesi</dt>
                <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                  {activeJournal.sessions.length}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2">
                <dt className="text-slate-500">Total Durasi</dt>
                <dd className="font-mono font-medium text-slate-900 tabular-nums">
                  {formatTotalDuration(totalDurationMinutes)}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2">
                <dt className="text-slate-500">Durasi Default</dt>
                <dd className="font-mono font-medium text-slate-900 tabular-nums">
                  {activeJournal.timeConfig.defaultDurationMinutes} mnt
                </dd>
              </div>
              <div className="py-2">
                <dt className="text-xs text-slate-500">Sesi Terakhir</dt>
                <dd className="mt-0.5 text-xs font-medium text-slate-800">
                  {lastSessionDate
                    ? formatHariTanggal(
                        lastSessionDate,
                        activeJournal.timeConfig.dateFormat
                      )
                    : '-'}
                </dd>
              </div>
            </dl>
          </section>

          {/* Template Contoh */}
          <section className="rounded-lg border border-slate-200 bg-white p-4">
            <h2 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Muat Template Contoh SMA
            </h2>
            <div className="mt-3 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => handleLoadPreset('sma-snbt')}
                className="w-full rounded-md border border-slate-200 px-3 py-2 text-left text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                Bimbingan Belajar / SNBT (8 Sesi)
              </button>
              <button
                type="button"
                onClick={() => handleLoadPreset('same-day')}
                className="w-full rounded-md border border-slate-200 px-3 py-2 text-left text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                Bimbingan Proyek P5 / OSN (1 Hari)
              </button>
            </div>
          </section>
        </aside>

        {/* Main Viewport */}
        <main className="min-w-0 flex-1">
          {/* Context Title & Metadata Header (Zero-Pill) */}
          <div className="no-print mb-5 flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                {activeJournal.name}
              </h1>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>
                  Guru Pembimbing:{' '}
                  {activeJournal.identity.supervisorName || 'Belum diisi'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {activeJournal.sessions.length} sesi tercatat
                </span>
              </div>
            </div>

            {notice && (
              <div
                role="status"
                className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-800"
              >
                {notice}
              </div>
            )}
          </div>

          {activeView === 'editor' && (
            <ScheduleTable
              sessions={activeJournal.sessions}
              timeConfig={activeJournal.timeConfig}
              onUpdateTimeConfig={handleUpdateTimeConfig}
              onRecalculateAll={handleRecalculateAll}
              onAddSession={handleAddSession}
              onUpdateSession={handleUpdateSession}
              onDeleteSession={handleDeleteSession}
              onDuplicateSession={handleDuplicateSession}
              onMoveSession={handleMoveSession}
              onOpenBatchModal={() => setIsBatchOpen(true)}
            />
          )}

          {activeView === 'time-settings' && (
            <TimeSettingsPanel
              timeConfig={activeJournal.timeConfig}
              onUpdateTimeConfig={(patch) => handleUpdateTimeConfig(patch)}
              onRecalculateAll={handleRecalculateAll}
            />
          )}

          {activeView === 'identity' && (
            <IdentityPanel
              identity={activeJournal.identity}
              journalName={activeJournal.name}
              onUpdateJournalName={(name) =>
                updateActiveJournal((j) => ({ ...j, name }))
              }
              onUpdateIdentity={handleUpdateIdentity}
            />
          )}

          {activeView === 'preview' && (
            <WordPreview
              journal={activeJournal}
              onExportWord={handleExportWord}
              isExporting={isExporting}
            />
          )}
        </main>
      </div>

      {/* Batch Schedule Generator Modal */}
      <BatchScheduleModal
        isOpen={isBatchOpen}
        onClose={() => setIsBatchOpen(false)}
        timeConfig={activeJournal.timeConfig}
        existingCount={activeJournal.sessions.length}
        onApply={handleApplyBatch}
      />
    </div>
  );
}
