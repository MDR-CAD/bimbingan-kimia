import { Image as ImageIcon, Trash2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import type { DocumentIdentity } from '../types/guidance';
import { normalizeLogoFile } from '../utils/imageUtils';

interface IdentityPanelProps {
  identity: DocumentIdentity;
  journalName: string;
  onUpdateJournalName: (name: string) => void;
  onUpdateIdentity: (patch: Partial<DocumentIdentity>) => void;
}

export function IdentityPanel({
  identity,
  journalName,
  onUpdateJournalName,
  onUpdateIdentity,
}: IdentityPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [isProcessingLogo, setIsProcessingLogo] = useState(false);

  const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setLogoError(null);
    setIsProcessingLogo(true);
    try {
      const normalizedDataUrl = await normalizeLogoFile(file);
      onUpdateIdentity({
        logoDataUrl: normalizedDataUrl,
        logoPosition: identity.logoPosition ?? 'left',
        logoSizePx: identity.logoSizePx ?? 72,
      });
    } catch (err) {
      setLogoError(
        err instanceof Error
          ? err.message
          : 'Gagal memproses file logo. Pastikan format PNG, JPG, atau SVG.'
      );
    } finally {
      setIsProcessingLogo(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-lg font-semibold text-slate-900">
          Identitas Dokumen & Kop Sekolah
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Lengkapi informasi sekolah, logo kop, dan guru pembimbing untuk hasil
          ekspor dokumen Word yang siap cetak.
        </p>
      </div>

      {/* Nama Workspace Jurnal */}
      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <label className="block text-xs font-medium text-slate-700">
          Nama Daftar Jurnal (untuk penyimpanan di aplikasi)
        </label>
        <input
          type="text"
          value={journalName}
          onChange={(e) => onUpdateJournalName(e.target.value)}
          placeholder="Misal: Bimbingan Belajar SMA (SNBT)"
          className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
        />
      </section>

      {/* Kop & Judul Dokumen */}
      <section className="rounded-lg border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-900">
            Kop Sekolah & Judul Dokumen
          </h3>
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={identity.includeKop}
              onChange={(e) =>
                onUpdateIdentity({ includeKop: e.target.checked })
              }
              className="h-4 w-4 rounded border-slate-300 text-blue-700"
            />
            <span>Tampilkan Kop di Word</span>
          </label>
        </div>

        {/* Upload Logo Kop */}
        <div className="border-b border-slate-100 pb-4">
          <label className="block text-xs font-medium text-slate-700">
            Logo Kop Sekolah (Opsional)
          </label>
          <div className="mt-2 flex flex-wrap items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
              {identity.logoDataUrl ? (
                <img
                  src={identity.logoDataUrl}
                  alt="Logo Kop Sekolah"
                  referrerPolicy="no-referrer"
                  className="max-h-14 max-w-14 object-contain"
                />
              ) : (
                <ImageIcon className="h-6 w-6 text-slate-300" />
              )}
            </div>

            <div className="flex flex-1 flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                onChange={handleLogoChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isProcessingLogo}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60"
              >
                <Upload className="h-3.5 w-3.5 text-slate-500" />
                <span>
                  {isProcessingLogo
                    ? 'Memproses...'
                    : identity.logoDataUrl
                      ? 'Ubah Logo Kop'
                      : 'Upload Logo Kop'}
                </span>
              </button>

              {identity.logoDataUrl && (
                <button
                  type="button"
                  onClick={() =>
                    onUpdateIdentity({
                      logoDataUrl: undefined,
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Hapus Logo</span>
                </button>
              )}
            </div>

            {identity.logoDataUrl && (
              <div className="flex flex-wrap items-center gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-slate-500">
                    Posisi Logo
                  </label>
                  <select
                    value={identity.logoPosition ?? 'left'}
                    onChange={(e) =>
                      onUpdateIdentity({
                        logoPosition: e.target.value as 'left' | 'top',
                      })
                    }
                    className="mt-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-800 focus:border-blue-600 focus:outline-none"
                  >
                    <option value="left">Di Kiri Teks Kop</option>
                    <option value="top">Di Atas Tengah</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-500">
                    Ukuran Logo
                  </label>
                  <select
                    value={identity.logoSizePx ?? 72}
                    onChange={(e) =>
                      onUpdateIdentity({
                        logoSizePx: Number(e.target.value),
                      })
                    }
                    className="mt-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-800 focus:border-blue-600 focus:outline-none"
                  >
                    <option value={56}>Kecil</option>
                    <option value={72}>Sedang</option>
                    <option value={92}>Besar</option>
                  </select>
                </div>
              </div>
            )}
          </div>
          {logoError && (
            <p className="mt-2 text-xs text-red-600">{logoError}</p>
          )}
          <p className="mt-1.5 text-[11px] text-slate-500">
            Mendukung format PNG, JPG, SVG, atau WebP. Logo akan otomatis
            disematkan pada dokumen Word (.docx).
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Dinas Pendidikan / Yayasan
            </label>
            <input
              type="text"
              value={identity.institution}
              onChange={(e) =>
                onUpdateIdentity({ institution: e.target.value })
              }
              placeholder="Contoh: PEMERINTAH PROVINSI · DINAS PENDIDIKAN"
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Nama Sekolah (SMA / MA)
            </label>
            <input
              type="text"
              value={identity.faculty}
              onChange={(e) => onUpdateIdentity({ faculty: e.target.value })}
              placeholder="Contoh: SMA NEGERI 1 NUSANTARA"
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Alamat Sekolah / Keterangan Unit
            </label>
            <input
              type="text"
              value={identity.department}
              onChange={(e) => onUpdateIdentity({ department: e.target.value })}
              placeholder="Contoh: Jl. Pendidikan No. 12 · Program Kelas XII"
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Tahun Pelajaran
            </label>
            <input
              type="text"
              value={identity.academicYear}
              onChange={(e) =>
                onUpdateIdentity({ academicYear: e.target.value })
              }
              placeholder="Ganjil 2026/2027"
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700">
              Judul Dokumen Word
            </label>
            <input
              type="text"
              value={identity.documentTitle}
              onChange={(e) =>
                onUpdateIdentity({ documentTitle: e.target.value })
              }
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Identitas Guru Pembimbing */}
      <section className="rounded-lg border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-900">
            Data Guru Pembimbing & Program
          </h3>
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={identity.includeIdentityBlock}
              onChange={(e) =>
                onUpdateIdentity({ includeIdentityBlock: e.target.checked })
              }
              className="h-4 w-4 rounded border-slate-300 text-blue-700"
            />
            <span>Sertakan Blok Identitas di Word</span>
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Nama Guru Pembimbing
            </label>
            <input
              type="text"
              value={identity.supervisorName}
              onChange={(e) =>
                onUpdateIdentity({ supervisorName: e.target.value })
              }
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">
              NIP / NUPTK Pembimbing
            </label>
            <input
              type="text"
              value={identity.supervisorId}
              onChange={(e) =>
                onUpdateIdentity({ supervisorId: e.target.value })
              }
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700">
              Bidang / Program Bimbingan
            </label>
            <textarea
              rows={2}
              value={identity.thesisTitle}
              onChange={(e) =>
                onUpdateIdentity({ thesisTitle: e.target.value })
              }
              placeholder="Contoh: Bimbingan Belajar Matematika, OSN, Konseling BK, atau Proyek P5"
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Pengesahan / Tanda Tangan */}
      <section className="rounded-lg border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-900">
            Kolom Pengesahan & Tanda Tangan
          </h3>
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={identity.includeSignatureBlock}
              onChange={(e) =>
                onUpdateIdentity({ includeSignatureBlock: e.target.checked })
              }
              className="h-4 w-4 rounded border-slate-300 text-blue-700"
            />
            <span>Sertakan Tanda Tangan di Word</span>
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Kota
            </label>
            <input
              type="text"
              value={identity.city}
              onChange={(e) => onUpdateIdentity({ city: e.target.value })}
              placeholder="Bandung"
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Tanggal Pengesahan
            </label>
            <input
              type="date"
              value={identity.signDate}
              onChange={(e) => onUpdateIdentity({ signDate: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
