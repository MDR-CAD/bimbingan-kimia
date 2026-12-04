export type TimeZoneSuffix = 'WIB' | 'WITA' | 'WIT' | '';

export type DateFormatStyle = 'long' | 'short-month' | 'numeric';

export type TimeCalculationMode = 'chain-per-date' | 'fixed-start' | 'manual-per-row';

export interface GuidanceSession {
  id: string;
  date: string; // YYYY-MM-DD
  materi: string;
  startTime: string; // HH:mm
  durationMinutes: number;
  useDefaultDuration: boolean;
  customStartTime: boolean;
}

export interface TimeConfig {
  defaultStartTime: string; // HH:mm
  defaultDurationMinutes: number;
  breakMinutes: number;
  mode: TimeCalculationMode;
  timezone: TimeZoneSuffix;
  dateFormat: DateFormatStyle;
  includeDurationInWord: boolean;
}

export interface DocumentIdentity {
  institution: string;
  faculty: string;
  department: string;
  documentTitle: string;
  studentName: string;
  studentId: string;
  supervisorName: string;
  supervisorId: string;
  thesisTitle: string;
  academicYear: string;
  city: string;
  signDate: string; // YYYY-MM-DD
  includeKop: boolean;
  includeIdentityBlock: boolean;
  includeSignatureBlock: boolean;
  logoDataUrl?: string;
  logoPosition?: 'left' | 'top';
  logoSizePx?: number;
}

export interface GuidanceJournal {
  id: string;
  name: string;
  updatedAt: string;
  identity: DocumentIdentity;
  timeConfig: TimeConfig;
  sessions: GuidanceSession[];
}

export type ActiveView = 'editor' | 'time-settings' | 'identity' | 'preview';
