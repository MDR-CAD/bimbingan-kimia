import type {
  DateFormatStyle,
  GuidanceSession,
  TimeConfig,
  TimeZoneSuffix,
} from '../types/guidance';

const HARI_INDONESIA = [
  'Minggu',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
];

const BULAN_PANJANG = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const BULAN_PENDEK = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

export function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `sesi_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function parseTimeToMinutes(hhmm: string): number {
  const match = /^(\d{1,2}):(\d{2})$/.exec((hhmm || '').trim());
  if (!match) return 9 * 60;
  const hours = Math.min(23, Math.max(0, Number(match[1])));
  const mins = Math.min(59, Math.max(0, Number(match[2])));
  return hours * 60 + mins;
}

export function minutesToTime(totalMinutes: number): string {
  const normalized = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const hours = Math.floor(normalized / 60);
  const mins = normalized % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

export function computeEndTime(startTime: string, durationMinutes: number): string {
  const safeDuration = Math.max(1, Number(durationMinutes) || 1);
  return minutesToTime(parseTimeToMinutes(startTime) + safeDuration);
}

export function formatTimeRange(
  startTime: string,
  durationMinutes: number,
  timezone: TimeZoneSuffix,
  includeDuration = false
): string {
  const safeStart = minutesToTime(parseTimeToMinutes(startTime));
  const safeDuration = Math.max(1, Number(durationMinutes) || 1);
  const end = computeEndTime(safeStart, safeDuration);
  const tzPart = timezone ? ` ${timezone}` : '';
  const durationPart = includeDuration ? ` (${safeDuration} mnt)` : '';
  return `${safeStart} – ${end}${tzPart}${durationPart}`;
}

export function parseLocalDate(dateStr: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec((dateStr || '').trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const date = new Date(year, month, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

export function formatLocalDateISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatHariTanggal(
  dateStr: string,
  style: DateFormatStyle = 'long'
): string {
  const date = parseLocalDate(dateStr);
  if (!date) return 'Tanggal belum diatur';

  const hari = HARI_INDONESIA[date.getDay()];
  const day = date.getDate();
  const dayPadded = String(day).padStart(2, '0');
  const monthIdx = date.getMonth();
  const monthPadded = String(monthIdx + 1).padStart(2, '0');
  const year = date.getFullYear();

  if (style === 'numeric') {
    return `${hari}, ${dayPadded}/${monthPadded}/${year}`;
  }
  if (style === 'short-month') {
    return `${hari}, ${dayPadded} ${BULAN_PENDEK[monthIdx]} ${year}`;
  }
  return `${hari}, ${day} ${BULAN_PANJANG[monthIdx]} ${year}`;
}

export function formatIndonesianDateOnly(dateStr: string): string {
  const date = parseLocalDate(dateStr);
  if (!date) return '';
  return `${date.getDate()} ${BULAN_PANJANG[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatTotalDuration(totalMinutes: number): string {
  const safe = Math.max(0, Math.round(totalMinutes));
  const hours = Math.floor(safe / 60);
  const mins = safe % 60;
  if (hours === 0) return `${mins} menit`;
  if (mins === 0) return `${hours} jam`;
  return `${hours} jam ${mins} menit`;
}

export function recalculateSessions(
  sessions: GuidanceSession[],
  config: TimeConfig,
  options?: { resetCustomStartTimes?: boolean }
): GuidanceSession[] {
  const defaultDuration = Math.max(5, Number(config.defaultDurationMinutes) || 45);
  const breakMins = Math.max(0, Number(config.breakMinutes) || 0);
  const defaultStartMins = parseTimeToMinutes(config.defaultStartTime);

  // Track the next available minute cursor per date for chain-per-date mode
  const dateCursors = new Map<string, number>();

  return sessions.map((session) => {
    const durationMinutes = session.useDefaultDuration
      ? defaultDuration
      : Math.max(5, Number(session.durationMinutes) || defaultDuration);

    const isCustomStart = options?.resetCustomStartTimes
      ? false
      : session.customStartTime;

    if (config.mode === 'manual-per-row') {
      return {
        ...session,
        durationMinutes,
        customStartTime: isCustomStart,
        startTime: minutesToTime(parseTimeToMinutes(session.startTime)),
      };
    }

    if (config.mode === 'fixed-start') {
      const startMins = isCustomStart
        ? parseTimeToMinutes(session.startTime)
        : defaultStartMins;
      return {
        ...session,
        durationMinutes,
        customStartTime: isCustomStart,
        startTime: minutesToTime(startMins),
      };
    }

    // chain-per-date mode:
    // Same date sessions chain automatically using duration + breakMinutes
    const dateKey = session.date || '__nodate__';
    let startMins: number;

    if (isCustomStart) {
      startMins = parseTimeToMinutes(session.startTime);
    } else if (dateCursors.has(dateKey)) {
      startMins = dateCursors.get(dateKey)!;
    } else {
      startMins = defaultStartMins;
    }

    const nextCursor = startMins + durationMinutes + breakMins;
    dateCursors.set(dateKey, nextCursor);

    return {
      ...session,
      durationMinutes,
      customStartTime: isCustomStart,
      startTime: minutesToTime(startMins),
    };
  });
}

export type BatchIntervalPattern = 'same-day' | 'daily' | 'weekly' | 'custom-days';

export function generateBatchDates(
  startDateStr: string,
  count: number,
  pattern: BatchIntervalPattern,
  customIntervalDays = 7,
  skipWeekends = true
): string[] {
  const baseDate = parseLocalDate(startDateStr) ?? new Date();
  const safeCount = Math.min(50, Math.max(1, count));
  const dates: string[] = [];

  if (pattern === 'same-day') {
    const iso = formatLocalDateISO(baseDate);
    for (let i = 0; i < safeCount; i++) {
      dates.push(iso);
    }
    return dates;
  }

  const stepDays =
    pattern === 'daily' ? 1 : pattern === 'weekly' ? 7 : Math.max(1, customIntervalDays);

  let current = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
  for (let i = 0; i < safeCount; i++) {
    if (i > 0) {
      current = new Date(
        current.getFullYear(),
        current.getMonth(),
        current.getDate() + stepDays
      );
    }
    if (skipWeekends) {
      while (current.getDay() === 0 || current.getDay() === 6) {
        current = new Date(
          current.getFullYear(),
          current.getMonth(),
          current.getDate() + 1
        );
      }
    }
    dates.push(formatLocalDateISO(current));
  }

  return dates;
}
