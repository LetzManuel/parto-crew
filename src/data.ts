// Demo data for the clickable prototype. Everything here is fictional:
// no real customers, employees or addresses.

export const COMPANY = {
  name: 'Musterhandel Nord GmbH',
  short: 'Musterhandel Nord',
  site: 'Standort Lager Nord',
};

/** The demo "today" is Monday 30.11.2026 (KW 49). */
export const TODAY = new Date(2026, 10, 30);
/** The roster being planned: KW 50, Monday 07.12.2026 to Sunday 13.12.2026. */
export const WEEK_START = new Date(2026, 11, 7);
export const PLAN_WEEK = 50;
export const DAY_SHORT = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
export const DAY_LONG = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];

export function dayDate(i: number): Date {
  const d = new Date(WEEK_START);
  d.setDate(d.getDate() + i);
  return d;
}

export function fmtDate(d: Date, opts: Intl.DateTimeFormatOptions = { day: '2-digit', month: '2-digit' }): string {
  return d.toLocaleDateString('de-DE', opts);
}

export function fmtTime(d: Date): string {
  return d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
}

export type Area = 'lager' | 'touren';
export type WorkMode = 'app' | 'terminal' | 'papier' | 'vorgesetzt';
export type Qualification = 'stapler' | 'fs_c1';

export interface Employee {
  id: string;
  name: string;
  first: string;
  job: string;
  area: Area;
  quals: Qualification[];
  weeklyHours: number;
  mode: WorkMode;
  pin: string; // demo PIN for the terminal
  minijob?: boolean;
}

export const MODE_LABEL: Record<WorkMode, string> = {
  app: 'Eigenes Gerät / Firmenhandy',
  terminal: 'Terminal am Standort',
  papier: 'Papier + Terminal',
  vorgesetzt: 'Erfassung durch Vorgesetzte',
};

export const QUAL_LABEL: Record<Qualification, string> = {
  stapler: 'Staplerschein',
  fs_c1: 'Führerschein C1',
};

export const EMPLOYEES: Employee[] = [
  { id: 'aylin', name: 'Aylin Kaya', first: 'Aylin', job: 'Lager', area: 'lager', quals: ['stapler'], weeklyHours: 38.5, mode: 'terminal', pin: '1111' },
  { id: 'piotr', name: 'Piotr Nowak', first: 'Piotr', job: 'Lager', area: 'lager', quals: ['stapler'], weeklyHours: 38.5, mode: 'terminal', pin: '2222' },
  { id: 'tobias', name: 'Tobias Schulz', first: 'Tobias', job: 'Lager', area: 'lager', quals: ['stapler'], weeklyHours: 38.5, mode: 'app', pin: '3333' },
  { id: 'kevin', name: 'Kevin Brandt', first: 'Kevin', job: 'Lager', area: 'lager', quals: ['stapler'], weeklyHours: 38.5, mode: 'terminal', pin: '4444' },
  { id: 'sven', name: 'Sven Richter', first: 'Sven', job: 'Lager', area: 'lager', quals: [], weeklyHours: 38.5, mode: 'vorgesetzt', pin: '5555' },
  { id: 'julia', name: 'Julia Neumann', first: 'Julia', job: 'Lager (Teilzeit)', area: 'lager', quals: [], weeklyHours: 30, mode: 'app', pin: '6666' },
  { id: 'lena', name: 'Lena Hoffmann', first: 'Lena', job: 'Lager (Teilzeit)', area: 'lager', quals: [], weeklyHours: 22.5, mode: 'terminal', pin: '7777' },
  { id: 'maria', name: 'Maria Popescu', first: 'Maria', job: 'Lager (Minijob)', area: 'lager', quals: [], weeklyHours: 7.5, mode: 'vorgesetzt', pin: '8888', minijob: true },
  { id: 'jonas', name: 'Jonas Weber', first: 'Jonas', job: 'Fahrer', area: 'touren', quals: ['fs_c1'], weeklyHours: 38.5, mode: 'app', pin: '1212' },
  { id: 'mehmet', name: 'Mehmet Demir', first: 'Mehmet', job: 'Fahrer', area: 'touren', quals: ['fs_c1'], weeklyHours: 38.5, mode: 'papier', pin: '2323' },
  { id: 'anna', name: 'Anna Becker', first: 'Anna', job: 'Fahrerin', area: 'touren', quals: ['fs_c1'], weeklyHours: 38.5, mode: 'app', pin: '3434' },
  { id: 'daniel', name: 'Daniel Wolf', first: 'Daniel', job: 'Fahrer', area: 'touren', quals: ['fs_c1'], weeklyHours: 38.5, mode: 'terminal', pin: '4545' },
  { id: 'felix', name: 'Felix Graf', first: 'Felix', job: 'Fahrer', area: 'touren', quals: [], weeklyHours: 30, mode: 'app', pin: '5656' },
];

/** The team lead uses the terminal in supervisor mode and plans the roster. */
export const LEAD = { id: 'sabine', name: 'Sabine Krüger', first: 'Sabine', job: 'Teamleitung Lager & Touren', pin: '9999' };

export function emp(id: string): Employee {
  const e = EMPLOYEES.find((x) => x.id === id);
  if (!e) throw new Error(`Unknown employee ${id}`);
  return e;
}

// ---------------------------------------------------------------------------
// Shifts and demand

export type ShiftCode = 'F' | 'S' | 'T';

export interface ShiftDef {
  code: ShiftCode;
  label: string;
  area: Area;
  start: number; // hours
  end: number;
  paidHours: number; // after 30 min break
}

export const SHIFTS: Record<ShiftCode, ShiftDef> = {
  F: { code: 'F', label: 'Früh', area: 'lager', start: 6, end: 14, paidHours: 7.5 },
  S: { code: 'S', label: 'Spät', area: 'lager', start: 14, end: 22, paidHours: 7.5 },
  T: { code: 'T', label: 'Tour', area: 'touren', start: 7, end: 15, paidHours: 7.5 },
};

export function shiftTime(s: ShiftDef): string {
  const f = (h: number) => `${String(Math.floor(h)).padStart(2, '0')}:${h % 1 ? '30' : '00'}`;
  return `${f(s.start)}–${f(s.end)}`;
}

export interface Demand {
  min: number;
  stapler?: number;
}

/** Minimum staffing per shift and weekday (index 0 = Monday). Sunday closed. */
export const DEMAND: Record<ShiftCode, (Demand | null)[]> = {
  F: [{ min: 3, stapler: 2 }, { min: 3, stapler: 2 }, { min: 3, stapler: 2 }, { min: 3, stapler: 2 }, { min: 3, stapler: 2 }, { min: 2, stapler: 1 }, null],
  S: [{ min: 3, stapler: 1 }, { min: 3, stapler: 1 }, { min: 3, stapler: 1 }, { min: 3, stapler: 1 }, { min: 3, stapler: 1 }, null, null],
  T: [{ min: 4 }, { min: 4 }, { min: 4 }, { min: 4 }, { min: 4 }, { min: 2 }, null],
};

/** The current, already published week (KW 49), one entry per weekday. */
export const CURRENT_WEEK: Record<string, (ShiftCode | 'abw' | null)[]> = {
  aylin: ['F', 'F', 'F', 'S', 'S', null, null],
  piotr: ['F', 'F', 'S', 'S', 'S', null, null],
  tobias: ['F', 'F', 'F', 'F', null, 'F', null],
  kevin: ['F', 'S', 'S', 'F', 'F', null, null],
  sven: ['S', 'S', 'F', 'F', 'F', null, null],
  julia: ['F', 'F', null, 'S', 'S', null, null],
  lena: ['S', null, 'F', null, 'F', null, null],
  maria: [null, null, null, null, null, 'F', null],
  jonas: ['T', 'T', 'T', 'T', 'T', null, null],
  mehmet: ['T', 'T', 'T', 'T', null, 'T', null],
  anna: ['T', 'T', 'abw', 'abw', 'T', null, null],
  daniel: ['T', null, 'T', 'T', 'T', 'T', null],
  felix: [null, 'T', 'T', 'T', 'T', null, null],
};

/** Approved absences. The planner only sees "abwesend", never the reason. */
export const ABSENCES: Record<string, number[]> = {
  piotr: [0, 1, 2],
  anna: [3, 4],
};

export type WishKind = 'kann_nicht' | 'gern';
export interface Wish {
  emp: string;
  day: number;
  kind: WishKind;
  shift?: ShiftCode;
}

export const WISHES: Wish[] = [
  { emp: 'lena', day: 1, kind: 'kann_nicht' },
  { emp: 'tobias', day: 2, kind: 'gern', shift: 'S' },
  { emp: 'tobias', day: 3, kind: 'gern', shift: 'S' },
  { emp: 'julia', day: 5, kind: 'kann_nicht' },
  { emp: 'maria', day: 5, kind: 'gern', shift: 'F' },
  { emp: 'daniel', day: 4, kind: 'kann_nicht' },
];

/** Entries the team lead placed by hand before asking for a suggestion. */
export const INITIAL_PLAN: Record<string, ShiftCode> = {
  'aylin:0': 'S',
  'aylin:1': 'F', // deliberately violates the 11 h rest period
  'kevin:0': 'F',
  'tobias:0': 'F',
  'jonas:0': 'T',
  'mehmet:0': 'T',
  'anna:0': 'T',
  'daniel:0': 'T',
  'lena:1': 'F', // conflicts with Lena's "kann nicht" wish
};

// ---------------------------------------------------------------------------
// Tours

export type ProofKind = 'Unterschrift' | 'Foto' | 'Code';

export interface Stop {
  id: string;
  window: string;
  customer: string;
  street: string;
  city: string;
  note?: string;
  service: string;
  proof: ProofKind;
}

export interface Tour {
  id: string;
  name: string;
  driver: string;
  vehicle: string;
  depart: string;
  stops: Stop[];
}

export const TOURS: Tour[] = [
  {
    id: 'T3',
    name: 'Tour 3 · Innenstadt Ost',
    driver: 'jonas',
    vehicle: 'HH-PC 203 (Transporter 3,5 t)',
    depart: '07:00',
    stops: [
      { id: 'T3-1', window: '07:30–08:30', customer: 'Bäckerei Sonnenkorn', street: 'Lindenweg 4', city: '20001 Musterstadt', note: 'Hintereingang, klingeln', service: 'Lieferung 6 Kolli', proof: 'Unterschrift' },
      { id: 'T3-2', window: '08:00–09:00', customer: 'Café Hafenblick', street: 'Kaistraße 17', city: '20002 Musterstadt', service: 'Lieferung 3 Kolli', proof: 'Unterschrift' },
      { id: 'T3-3', window: '08:30–10:00', customer: 'Praxis Dr. Albers', street: 'Am Markt 9', city: '20001 Musterstadt', note: '2. OG, Aufzug', service: 'Lieferung 1 Kolli', proof: 'Code' },
      { id: 'T3-4', window: '09:00–11:00', customer: 'Getränke Meyer', street: 'Industriering 22', city: '20005 Musterstadt', note: 'Rampe 1', service: 'Abholung Leergut 4 Paletten', proof: 'Unterschrift' },
      { id: 'T3-5', window: '10:00–12:00', customer: 'Blumen Rosengarten', street: 'Gartenstraße 3', city: '20003 Musterstadt', service: 'Lieferung 2 Kolli', proof: 'Foto' },
      { id: 'T3-6', window: '11:00–12:30', customer: 'Hotel Elbblick', street: 'Uferpromenade 1', city: '20002 Musterstadt', note: 'Anlieferung Tiefgarage, Code 4711', service: 'Lieferung 8 Kolli', proof: 'Unterschrift' },
      { id: 'T3-7', window: '12:30–14:00', customer: 'Autohaus Lindner', street: 'Ringstraße 88', city: '20006 Musterstadt', service: 'Lieferung 1 Palette', proof: 'Unterschrift' },
      { id: 'T3-8', window: '13:00–15:00', customer: 'Kita Sonnenschein', street: 'Schulweg 12', city: '20004 Musterstadt', note: 'nur bis 14:30 besetzt', service: 'Lieferung 2 Kolli', proof: 'Foto' },
    ],
  },
  {
    id: 'T5',
    name: 'Tour 5 · Gewerbegebiet Süd',
    driver: 'mehmet',
    vehicle: 'HH-PC 205 (Lkw 7,5 t)',
    depart: '07:15',
    stops: [
      { id: 'T5-1', window: '07:45–09:00', customer: 'Metallbau Krause', street: 'Werkstraße 5', city: '20010 Musterstadt', note: 'Tor 2', service: 'Lieferung 2 Paletten', proof: 'Unterschrift' },
      { id: 'T5-2', window: '08:30–10:00', customer: 'Druckerei Blattwerk', street: 'Papierweg 11', city: '20010 Musterstadt', service: 'Lieferung 5 Kolli', proof: 'Unterschrift' },
      { id: 'T5-3', window: '09:00–11:00', customer: 'Tischlerei Holzmann', street: 'Sägewerk 2', city: '20011 Musterstadt', service: 'Abholung Retoure 1 Palette', proof: 'Unterschrift' },
      { id: 'T5-4', window: '10:00–12:00', customer: 'Baumarkt Nordstern', street: 'Handelsallee 40', city: '20012 Musterstadt', note: 'Warenannahme rechts', service: 'Lieferung 3 Paletten', proof: 'Code' },
      { id: 'T5-5', window: '11:30–13:00', customer: 'Kantine Südpark', street: 'Südring 7', city: '20012 Musterstadt', service: 'Lieferung 4 Kolli', proof: 'Unterschrift' },
      { id: 'T5-6', window: '13:00–15:00', customer: 'Fahrradhaus Speiche', street: 'Radweg 19', city: '20013 Musterstadt', service: 'Lieferung 1 Kolli', proof: 'Foto' },
    ],
  },
];

export const PROBLEM_REASONS = [
  { code: 'A', label: 'Kunde nicht angetroffen' },
  { code: 'B', label: 'Adresse / Zufahrt falsch' },
  { code: 'C', label: 'Ware beschädigt oder fehlt' },
  { code: 'D', label: 'Annahme verweigert' },
  { code: 'E', label: 'Sonstiges' },
];

// ---------------------------------------------------------------------------
// Warehouse tasks (no stock, only people and tasks)

export interface WarehouseTask {
  id: string;
  kind: string;
  title: string;
  detail: string;
  time: string;
}

export const WAREHOUSE_TASKS: WarehouseTask[] = [
  { id: 'L1', kind: 'Wareneingang', title: 'Wareneingang Rampe 2', detail: 'Lieferant Nordkontor · 6 Paletten, Sichtprüfung', time: '06:15' },
  { id: 'L2', kind: 'Verladen', title: 'Tour 3 verladen', detail: 'HH-PC 203 · Ladeliste in umgekehrter Stopp-Reihenfolge', time: '06:30' },
  { id: 'L3', kind: 'Verladen', title: 'Tour 5 verladen', detail: 'HH-PC 205 · 3 Paletten, 12 Kolli', time: '06:45' },
  { id: 'L4', kind: 'Retouren', title: 'Retouren sortieren', detail: 'Rückläufer vom Freitag · 14 Kolli', time: '09:00' },
  { id: 'L5', kind: 'Kommissionieren', title: 'Kommissionieren für Dienstag', detail: 'Ladeliste Tour 1 und 2 · 38 Positionen', time: '11:00' },
];
