import type { GuidanceJournal } from '../types/guidance';
import { createId, recalculateSessions } from '../utils/timeUtils';

export function createSmaDefaultPreset(): GuidanceJournal {
  const timeConfig = {
    defaultStartTime: '14:00',
    defaultDurationMinutes: 45,
    breakMinutes: 15,
    mode: 'chain-per-date' as const,
    timezone: 'WIB' as const,
    dateFormat: 'long' as const,
    includeDurationInWord: false,
  };

  const rawSessions = [
    {
      id: createId(),
      date: '2026-10-05',
      materi: 'Pemetaan kemampuan awal, sistem persamaan linear, serta fungsi kuadrat.',
      startTime: '14:00',
      durationMinutes: 45,
      useDefaultDuration: true,
      customStartTime: false,
    },
    {
      id: createId(),
      date: '2026-10-12',
      materi: 'Pendalaman materi barisan, deret aritmetika/geometri, dan aplikasi soal cerita.',
      startTime: '14:00',
      durationMinutes: 45,
      useDefaultDuration: true,
      customStartTime: false,
    },
    {
      id: createId(),
      date: '2026-10-19',
      materi: 'Latihan soal kaidah pencacahan, permutasi, kombinasi, dan peluang kejadian.',
      startTime: '14:00',
      durationMinutes: 45,
      useDefaultDuration: true,
      customStartTime: false,
    },
    {
      id: createId(),
      date: '2026-10-26',
      materi: 'Pembahasan limit fungsi aljabar serta turunan dan nilai stasioner.',
      startTime: '14:00',
      durationMinutes: 60,
      useDefaultDuration: false,
      customStartTime: false,
    },
    {
      id: createId(),
      date: '2026-11-02',
      materi: 'Latihan soal geometri bidang datar, sudut, dan bangun ruang tiga dimensi.',
      startTime: '14:00',
      durationMinutes: 45,
      useDefaultDuration: true,
      customStartTime: false,
    },
    {
      id: createId(),
      date: '2026-11-09',
      materi: 'Pembahasan paket soal Penalaran Kuantitatif dan manajemen waktu pengerjaan.',
      startTime: '14:00',
      durationMinutes: 45,
      useDefaultDuration: true,
      customStartTime: false,
    },
    {
      id: createId(),
      date: '2026-11-16',
      materi: 'Evaluasi hasil Try Out 1 serta pembahasan butir soal yang masih keliru.',
      startTime: '14:00',
      durationMinutes: 45,
      useDefaultDuration: true,
      customStartTime: false,
    },
    {
      id: createId(),
      date: '2026-11-23',
      materi: 'Simulasi akhir, pemantapan strategi ujian, dan refleksi target nilai rapor/SNBT.',
      startTime: '14:00',
      durationMinutes: 45,
      useDefaultDuration: true,
      customStartTime: false,
    },
  ];

  return {
    id: 'sma-default',
    name: 'Bimbingan Belajar SMA (SNBT)',
    updatedAt: new Date().toISOString(),
    identity: {
      institution: 'DINAS PENDIDIKAN · SATUAN PENDIDIKAN MENENGAH ATAS',
      faculty: 'SMA NEGERI 1 NUSANTARA',
      department: 'Jl. Pendidikan No. 12 · Program Pendalaman Materi Kelas XII',
      documentTitle: 'JURNAL KEGIATAN BIMBINGAN SISWA',
      studentName: 'Rizky Pratama Wijaya (XII IPA 2)',
      studentId: '242510084 / 0084519230',
      supervisorName: 'Dra. Siti Aminah, M.Pd.',
      supervisorId: '197506142005012008',
      thesisTitle: 'Bimbingan Intensif Matematika & Persiapan UTBK-SNBT',
      academicYear: 'Ganjil 2026/2027',
      city: 'Bandung',
      signDate: '2026-12-03',
      includeKop: true,
      includeIdentityBlock: true,
      includeSignatureBlock: true,
    },
    timeConfig,
    sessions: recalculateSessions(rawSessions, timeConfig),
  };
}

export function createSameDayBatchPreset(): GuidanceJournal {
  const timeConfig = {
    defaultStartTime: '13:00',
    defaultDurationMinutes: 30,
    breakMinutes: 10,
    mode: 'chain-per-date' as const,
    timezone: 'WIB' as const,
    dateFormat: 'long' as const,
    includeDurationInWord: true,
  };

  const rawSessions = [
    {
      id: createId(),
      date: '2026-12-07',
      materi: 'Sesi 1 — Penyusunan ide proyek dan pembagian peran kelompok P5',
      startTime: '13:00',
      durationMinutes: 30,
      useDefaultDuration: true,
      customStartTime: false,
    },
    {
      id: createId(),
      date: '2026-12-07',
      materi: 'Sesi 2 — Observasi bahan dan penulisan rancangan proposal karya tulis',
      startTime: '13:00',
      durationMinutes: 30,
      useDefaultDuration: true,
      customStartTime: false,
    },
    {
      id: createId(),
      date: '2026-12-07',
      materi: 'Sesi 3 — Review draf laporan dan pengecekan kelengkapan dokumentasi',
      startTime: '13:00',
      durationMinutes: 30,
      useDefaultDuration: true,
      customStartTime: false,
    },
    {
      id: createId(),
      date: '2026-12-08',
      materi: 'Sesi 4 — Latihan presentasi gelar karya dan tanya jawab',
      startTime: '13:00',
      durationMinutes: 45,
      useDefaultDuration: false,
      customStartTime: false,
    },
  ];

  return {
    id: 'sma-paralel-harian',
    name: 'Jadwal Bimbingan Proyek / OSN (Beruntun)',
    updatedAt: new Date().toISOString(),
    identity: {
      institution: 'DINAS PENDIDIKAN · SATUAN PENDIDIKAN MENENGAH ATAS',
      faculty: 'SMA NEGERI 1 NUSANTARA',
      department: 'Pembinaan KTI, OSN & Projek Penguatan Profil Pelajar Pancasila (P5)',
      documentTitle: 'JADWAL & JURNAL BIMBINGAN KEGIATAN SISWA',
      studentName: 'Nadia Putri Lestari (XI-F3)',
      studentId: '252610112 / 0093827411',
      supervisorName: 'Bambang Hermawan, S.Pd.',
      supervisorId: '198409202010011014',
      thesisTitle: 'Bimbingan Karya Tulis Ilmiah Remaja & Persiapan Lomba',
      academicYear: 'Ganjil 2026/2027',
      city: 'Bandung',
      signDate: '2026-12-08',
      includeKop: true,
      includeIdentityBlock: true,
      includeSignatureBlock: true,
    },
    timeConfig,
    sessions: recalculateSessions(rawSessions, timeConfig),
  };
}

export function createEmptyJournal(name = 'Jurnal Bimbingan SMA Baru'): GuidanceJournal {
  return {
    id: createId(),
    name,
    updatedAt: new Date().toISOString(),
    identity: {
      institution: 'DINAS PENDIDIKAN / YAYASAN',
      faculty: 'NAMA SEKOLAH (SMA)',
      department: 'Alamat Sekolah / Program Bimbingan',
      documentTitle: 'JURNAL KEGIATAN BIMBINGAN SISWA',
      studentName: '',
      studentId: '',
      supervisorName: '',
      supervisorId: '',
      thesisTitle: '',
      academicYear: '2026/2027',
      city: 'Jakarta',
      signDate: new Date().toISOString().slice(0, 10),
      includeKop: true,
      includeIdentityBlock: true,
      includeSignatureBlock: true,
    },
    timeConfig: {
      defaultStartTime: '14:00',
      defaultDurationMinutes: 45,
      breakMinutes: 15,
      mode: 'chain-per-date',
      timezone: 'WIB',
      dateFormat: 'long',
      includeDurationInWord: false,
    },
    sessions: [],
  };
}
