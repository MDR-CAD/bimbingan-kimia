import { FileDown, Printer } from 'lucide-react';
import type { GuidanceJournal } from '../types/guidance';
import {
  formatHariTanggal,
  formatIndonesianDateOnly,
  formatTimeRange,
} from '../utils/timeUtils';

interface WordPreviewProps {
  journal: GuidanceJournal;
  onExportWord: () => void;
  isExporting: boolean;
}

export function WordPreview({
  journal,
  onExportWord,
  isExporting,
}: WordPreviewProps) {
  const { identity, timeConfig, sessions } = journal;
  const formattedSignDate = formatIndonesianDateOnly(identity.signDate);
  const cityDateLine = [identity.city.trim(), formattedSignDate]
    .filter(Boolean)
    .join(', ');

  return (
    <div className="space-y-4">
      <div className="no-print flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Pratinjau Dokumen Word (A4)
          </h2>
          <p className="text-sm text-slate-500">
            Tata letak ini mencerminkan struktur dokumen .docx yang akan diunduh.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <Printer className="h-4 w-4 text-slate-500" />
            <span>Cetak / PDF</span>
          </button>
          <button
            type="button"
            onClick={onExportWord}
            disabled={isExporting}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800 disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <FileDown className="h-4 w-4" />
            <span>{isExporting ? 'Menyiapkan...' : 'Unduh Format Word (.docx)'}</span>
          </button>
        </div>
      </div>

      {/* A4 Paper Sheet */}
      <div className="mx-auto w-full max-w-[794px] overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm print:border-none print:shadow-none">
        <div
          className="min-h-[1040px] px-10 py-12 text-slate-900 sm:px-14 sm:py-14"
          style={{ fontFamily: 'var(--font-serif)' }}
        >
          {/* Kop Surat */}
          {identity.includeKop && (
            <div className="mb-6 border-b-2 border-double border-slate-800 pb-3">
              {identity.logoDataUrl && (identity.logoPosition ?? 'left') === 'left' ? (
                <div className="flex items-center gap-4">
                  <div className="flex shrink-0 items-center justify-center">
                    <img
                      src={identity.logoDataUrl}
                      alt="Logo Kop Sekolah"
                      referrerPolicy="no-referrer"
                      style={{
                        maxWidth: `${identity.logoSizePx ?? 72}px`,
                        maxHeight: `${identity.logoSizePx ?? 72}px`,
                      }}
                      className="object-contain"
                    />
                  </div>
                  <div className="flex-1 text-center">
                    {identity.institution.trim() && (
                      <p className="text-xs font-bold tracking-wide text-slate-800 uppercase sm:text-sm">
                        {identity.institution}
                      </p>
                    )}
                    {identity.faculty.trim() && (
                      <p className="text-base font-bold text-slate-900 uppercase sm:text-lg">
                        {identity.faculty}
                      </p>
                    )}
                    {identity.department.trim() && (
                      <p className="mt-0.5 text-xs text-slate-700 sm:text-sm">
                        {identity.department}
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center">
                  {identity.logoDataUrl && (
                    <div className="mb-2 flex justify-center">
                      <img
                        src={identity.logoDataUrl}
                        alt="Logo Kop Sekolah"
                        referrerPolicy="no-referrer"
                        style={{
                          maxWidth: `${identity.logoSizePx ?? 72}px`,
                          maxHeight: `${identity.logoSizePx ?? 72}px`,
                        }}
                        className="object-contain"
                      />
                    </div>
                  )}
                  {identity.institution.trim() && (
                    <p className="text-xs font-bold tracking-wide text-slate-800 uppercase sm:text-sm">
                      {identity.institution}
                    </p>
                  )}
                  {identity.faculty.trim() && (
                    <p className="text-base font-bold text-slate-900 uppercase sm:text-lg">
                      {identity.faculty}
                    </p>
                  )}
                  {identity.department.trim() && (
                    <p className="mt-0.5 text-xs text-slate-700 sm:text-sm">
                      {identity.department}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Judul Dokumen */}
          <div className="mb-6 text-center">
            <h3 className="text-base font-bold tracking-wide text-slate-900 uppercase sm:text-lg">
              {identity.documentTitle || 'JURNAL KEGIATAN BIMBINGAN SISWA'}
            </h3>
            {identity.academicYear.trim() && (
              <p className="mt-1 text-sm text-slate-700">
                Tahun Pelajaran {identity.academicYear}
              </p>
            )}
          </div>

          {/* Blok Identitas */}
          {identity.includeIdentityBlock && (
            <table className="mb-6 w-full text-sm text-slate-900">
              <tbody>
                <tr>
                  <td className="w-40 py-0.5 align-top">Guru Pembimbing</td>
                  <td className="w-4 py-0.5 text-center align-top">:</td>
                  <td className="py-0.5 font-semibold align-top">
                    {identity.supervisorName || '-'}
                  </td>
                </tr>
                <tr>
                  <td className="py-0.5 align-top">NIP / NUPTK</td>
                  <td className="py-0.5 text-center align-top">:</td>
                  <td className="py-0.5 align-top tabular-nums">
                    {identity.supervisorId || '-'}
                  </td>
                </tr>
                <tr>
                  <td className="py-0.5 align-top">Bidang / Program</td>
                  <td className="py-0.5 text-center align-top">:</td>
                  <td className="py-0.5 align-top">
                    {identity.thesisTitle || '-'}
                  </td>
                </tr>
              </tbody>
            </table>
          )}

          {/* Tabel Utama Jurnal Bimbingan */}
          <table className="w-full border-collapse border border-slate-800 text-sm">
            <thead>
              <tr className="bg-slate-200/80">
                <th className="w-12 border border-slate-800 px-2.5 py-2 text-center font-bold text-slate-900">
                  NO
                </th>
                <th className="w-48 border border-slate-800 px-3 py-2 text-center font-bold text-slate-900">
                  Hari / Tanggal
                </th>
                <th className="border border-slate-800 px-3 py-2 text-center font-bold text-slate-900">
                  Materi Bimbingan
                </th>
                <th className="w-44 border border-slate-800 px-3 py-2 text-center font-bold text-slate-900">
                  Waktu
                </th>
              </tr>
            </thead>
            <tbody>
              {sessions.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="border border-slate-800 px-4 py-8 text-center italic text-slate-500"
                  >
                    Belum ada data sesi bimbingan.
                  </td>
                </tr>
              ) : (
                sessions.map((session, index) => (
                  <tr key={session.id}>
                    <td className="border border-slate-800 px-2.5 py-2.5 text-center align-top tabular-nums">
                      {index + 1}
                    </td>
                    <td className="border border-slate-800 px-3 py-2.5 align-top">
                      {formatHariTanggal(session.date, timeConfig.dateFormat)}
                    </td>
                    <td className="border border-slate-800 px-3 py-2.5 whitespace-pre-line align-top">
                      {session.materi || '-'}
                    </td>
                    <td className="border border-slate-800 px-3 py-2.5 text-center align-top tabular-nums">
                      {formatTimeRange(
                        session.startTime,
                        session.durationMinutes,
                        timeConfig.timezone,
                        timeConfig.includeDurationInWord
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          {/* Tanda Tangan */}
          {identity.includeSignatureBlock && (
            <div className="mt-12 flex justify-end text-sm text-slate-900">
              <div className="w-64 text-center">
                <p>{cityDateLine || '...................., ....................'}</p>
                <p>Guru Pembimbing</p>
                <div className="h-20" />
                <p className="font-bold underline underline-offset-4">
                  {identity.supervisorName || '........................................'}
                </p>
                <p className="mt-0.5 text-xs tabular-nums">
                  {identity.supervisorId
                    ? `NIP/NUPTK. ${identity.supervisorId}`
                    : 'NIP/NUPTK. ............................'}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
